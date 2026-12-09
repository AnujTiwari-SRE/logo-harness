#!/usr/bin/env python3
"""wordmark.py — DEPRECATED. Do not use for new lockups.

Builds crisp stroked geometric letterforms (no <text>, no fonts) for a
brand name and emits a horizontal lockup SVG with a dynamically
calculated viewBox width, so names of any length never clip.

DEPRECATED by the anti-clip-art upgrade: hand-drawn stick-figure
letter paths fail `verification/verify-logo.mjs` gate 8 (no counter
holes in closed letters). Use `scripts/outline-text.mjs` instead,
which renders the name in a real geometric font (Plus Jakarta Sans
600 / Space Grotesk 700, bundled in `references/fonts/`) and
outlines the glyphs to true cubic Bezier paths. This file is kept
only so existing lockups can be regenerated for comparison; it must
not be used for new brands. `scripts/new-brand.sh` and
`scripts/export-icon-bundle.mjs` no longer call it.

How big brands do it (research, see core/WORDMARK-SYSTEM.md):
  - A wordmark is drawn or heavily modified lettering, never a typed
    retail font. Google drew Product Sans in-house (2015); Coca-Cola
    is Spencerian hand lettering; IBM redrew City Medium; Airbnb and
    Netflix commissioned proprietary families (Cereal, Netflix Sans).
    An unmodified font is available to anyone, so it is hard to
    protect and easy to imitate.
  - Process: explore type directions, draw custom letterforms, kern
    every pair by hand, apply optical corrections, test at extremes
    (16px to signage, mono, reversed, low-res), and keep a separate
    small-size master with looser spacing and heavier hairlines.
  - Optical corrections: round letters (O, C, G, S, o, e, a) overshoot
    cap/x-height by ~1.5% (0.4 units on a 26px cap), pointed letters
    (A, V, W, Y) by ~3% (0.8 units); horizontal bars are 88% of
    vertical stems; round letters take tighter side bearings; spacing
    is judged by equal area, not equal gaps.

Geometry (lockup, 64px reference height):
  padX = 16, emblem 48x48 at x=16 y=8, gap = 14, wordmark starts x=78.
  Cap height 26px (cap top y=19, baseline y=45), x-height 20px
  (lowercase top y=25), stroke-width 3.4, tracking -0.025em.
  W = max_path_x + stroke_half + 16, rounded to the nearest integer,
  so the right margin equals the left margin (16px).
  Small master (--small): tracking 0, stroke 3.6, for lockups shown
  under ~120px wide.

Glyphs live in local coordinates: cap top y=0, baseline y=26,
x-height top y=6, descender y=32. Each glyph is (advance, [d, ...]).
Usage:
  python3 scripts/wordmark.py --name "frontend-ui-harness" --variant light --out lockup-horizontal-light.svg
  python3 scripts/wordmark.py --name "Wexra" --variant dark --small --out lockup-horizontal-dark-small.svg
  python3 scripts/wordmark.py --mark --variant mono --out mark-mono.svg
"""
import argparse, math, re, sys

STROKE = 3.4
SMALL_STROKE = 3.6
BAR_RATIO = 0.88  # crossbars are 88% of vertical stems; terminal bars (T, 7 top) take the full stem — measured terminal bars ~100% (Google G 99%, Netflix E 102%), crossbars 73-85% (Stripe t 85%, e 73%)
TRACKING = -0.65  # -0.025em of 26px cap height
SMALL_TRACKING = 0.0  # small master: looser spacing, heavier hairlines
CAP_TOP = 19
WORDMARK_X = 78
PAD_X = 16
ROUND_TIGHTEN = -0.25  # round letters take tighter side bearings — measured: round-round gaps ~0.9% of cap tighter than flat gaps (Google oo 5.38% vs le 6.29%), ~0.25 units
EMBLEM = {
    "light": ("#2563EB", "#60A5FA"),
    "dark": ("#60A5FA", "#BFDBFE"),
    "mono": ("currentColor", "currentColor"),
}
WORDMARK_STROKE = {
    "light": "#0F172A",
    "dark": "#F8FAFC",
    "mono": "currentColor",
}

# Optical kerning: extra x offset per letter pair (negative = tighter).
# Pairs the research calls out: AV, VA, To, Ta, Wa, Yo, Fo, plus the
# same shapes wherever they occur (T before round lowercase, W/Y/F
# before round lowercase, P before A/round, f before i/l).
KERN = {
    ("A", "V"): -2.0, ("V", "A"): -2.0, ("A", "W"): -1.5, ("W", "A"): -1.0,
    ("A", "T"): -1.0, ("V", "T"): -1.0,
    ("T", "o"): -2.0, ("T", "a"): -2.0, ("T", "e"): -1.5, ("T", "y"): -1.5,
    ("T", "w"): -1.0,
    ("W", "a"): -1.5, ("W", "e"): -1.5, ("W", "o"): -1.5, ("W", "y"): -1.0,
    ("Y", "o"): -1.5, ("Y", "a"): -1.5, ("Y", "e"): -1.0,
    ("F", "o"): -1.5, ("F", "a"): -1.5, ("F", "e"): -1.0,
    ("P", "A"): -1.0, ("P", "o"): -1.0, ("P", "a"): -1.0,
    ("f", "i"): -1.5, ("f", "l"): -1.0,
    ("r", "n"): -0.5, ("r", "m"): -0.5,
    ("L", "T"): -1.0, ("L", "V"): -1.0, ("L", "W"): -1.0, ("L", "Y"): -1.0,
    ("-", "o"): -0.5, ("-", "a"): -0.5,
    ("J", "a"): -1.0, ("J", "o"): -1.0,
}
# Round letters: overshoot 1.5% and tighter bearings.
ROUND = set("OCGQSoceags08963")

# (advance, [path d, ...]) — local coords, cap top 0, baseline 26.
# Round letters overshoot by 0.4 (1.5% of 26px cap); pointed letters
# (A, V, W, Y) overshoot by 0.8 at the apex / bottom point.
GLYPHS = {
    "A": (21, ["M2 26 L10 -0.8 L18 26", "M5.5 17 H14.5"]),
    "B": (20, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2", "M11 13 a6.5 6.5 0 0 1 0 13 H2"]),
    "C": (19, ["M16 4.5 C9 -0.5 2 4.5 2 13 C2 21.5 9 26.5 16 21.5"]),
    "D": (25, ["M2 26 V0 H9 a13 13 0 0 1 0 26 H2"]),
    "E": (19, ["M16 0 H2 V26 H16", "M2 13 H12"]),
    "F": (19, ["M2 26 V0 H16", "M2 13 H12"]),
    "G": (24, ["M21 5.5 A10.4 13.5 0 1 0 21 20.5 H16 V13 H21"]),
    "H": (21, ["M2 26 V0", "M18 26 V0", "M2 13 H18"]),
    "I": (8, ["M4 26 V0"]),
    "J": (16, ["M13 0 V18 a5 5 0 0 1 -10 0"]),
    "K": (19, ["M2 26 V0", "M16 0 L3 13 L16 26"]),
    "L": (19, ["M2 0 V26 H16"]),
    "M": (24, ["M2 26 V0 L11.5 17 L21 0 V26"]),
    "N": (21, ["M2 26 V0 L18 26 V0"]),
    "O": (25, ["M12 -0.5 a10 13.5 0 1 0 0 27 a10 13.5 0 1 0 0 -27"]),
    "P": (20, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2"]),
    "Q": (25, ["M12 -0.5 a10 13.5 0 1 0 0 27 a10 13.5 0 1 0 0 -27", "M16 18 L22 26"]),
    "R": (21, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2", "M11 13 L18 26"]),
    "S": (20, ["M 15 4.5 C 7 -7 1 4.5 3 10 C 5 14 15 13 17 18 C 19 23.5 12 29 5 25.5"]),
    "T": (21, ["M2 0 H18", "M10 0 V26"]),
    "U": (21, ["M2 0 V18 a8 8.4 0 0 0 16 0 V0"]),
    "V": (21, ["M2 -0.8 L10 26.8 L18 -0.8"]),
    "W": (26, ["M2 -0.8 L6.5 26.8 L12.5 8 L18.5 26.8 L23 -0.8"]),
    "X": (21, ["M2 -0.8 L18 26.8", "M18 -0.8 L2 26.8"]),
    "Y": (21, ["M2 -0.8 L10 13 L18 -0.8", "M10 13 V26"]),
    "Z": (19, ["M2 0 H16 L2 26 H16"]),
    "a": (19, ["M 2.5 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0", "M 16.5 5.5 V 26.5"]),
    "b": (19, ["M 3 0 V 26", "M 2.5 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0"]),
    "c": (17, ["M 14.75 9.5 C 7.75 0 2.25 10 2.25 16 C 2.25 22 7.75 32 14.75 22.5"]),
    "d": (19, ["M 16.75 0 V 26", "M 2.25 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0"]),
    "e": (19, ["M 14.75 9.5 C 7.75 0 2.25 10 2.25 16 C 2.25 22 7.75 32 14.75 22.5", "M 2.75 17 H 16.75"]),
    "f": (15, ["M8 26 V8 a4 4 0 0 1 4 -4", "M2 12 H10"]),
    "g": (19, ["M 2.5 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0", "M 16.5 16 V 25 a 6 6 0 0 1 -12 0"]),
    "h": (19, ["M2 0 V26", "M2 12.5 a7 7 0 0 1 14 0 V26"]),
    "i": (9, ["M4 26 V6", "M4 3 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "j": (11, ["M5 6 V25 a4 4 0 0 1 -4 4", "M5 3 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "k": (17, ["M2 0 V26", "M14 6 L3 16 L14 26"]),
    "l": (8, ["M4 0 V26"]),
    "m": (27, ["M2 26 V11 a5.5 5.5 0 0 1 11 0 V26", "M13 11 a5.5 5.5 0 0 1 11 0 V26"]),
    "n": (19, ["M2 26 V12.5 a7 7 0 0 1 14 0 V26"]),
    "o": (19, ["M 2.5 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0"]),
    "p": (19, ["M 3 6 V 32", "M 2.5 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0"]),
    "q": (19, ["M 16.75 6 V 32", "M 2.25 16 a 7 10.5 0 1 0 14 0 a 7 10.5 0 1 0 -14 0"]),
    "r": (15, ["M2 26 V9.5 a6 6 0 0 1 10 -2"]),
    "s": (16, ["M 11 9.5 C 4 0 1 9.5 3 13 C 5 16 11 16 13 19 C 15 22.5 10 29 4 25.5"]),
    "t": (14, ["M7 26 V7 a4 4 0 0 1 4 -4", "M2 12 H11"]),
    "u": (19, ["M2 6 V20 a7 6.5 0 0 0 14 0 V6"]),
    "v": (19, ["M2 6 L9 26.8 L16 6"]),
    "w": (25, ["M2 6 L6 26.8 L12 15 L18 26.8 L22 6"]),
    "x": (19, ["M2 5.5 L16 26.5", "M16 5.5 L2 26.5"]),
    "y": (17, ["M2 6 L8 25 L14 6", "M8 25 L4 32"]),
    "z": (17, ["M2 6 H14 L2 26 H14"]),
    "0": (21, ["M10 -0.5 a8 13.5 0 1 0 0 27 a8 13.5 0 1 0 0 -27"]),
    "1": (14, ["M7 26 V0", "M3 5 L7 0"]),
    "2": (16, ["M3 5.5 C3 -0.5 13 -0.5 13 5.5 C13 11 3 14 3 19 V26 H14"]),
    "3": (17, ["M 2.5 3.6 A 6 6.5 0 0 1 10.5 7.6 A 6 6.5 0 0 1 2.5 22.4"]),
    "4": (17, ["M12 0 V26", "M2 11 H14", "M12 0 L2 11"]),
    "5": (21, ["M14 0 H2 V11 H11 a7.5 7.5 0 0 1 0 15 H2"]),
    "6": (19, ["M13 5.5 A7.5 7.5 0 1 0 13 19.6", "M2 19 a7 7.5 0 1 0 14 0 a7 7.5 0 1 0 -14 0"]),
    "7": (17, ["M2 0 H14", "M12 0 L5 26"]),
    "8": (19, ["M 9 -0.5 a 6.55 6.55 0 1 0 0 13.1 a 6.55 6.55 0 1 0 0 -13.1", "M 9 12.6 a 7 6.95 0 1 0 0 13.9 a 7 6.95 0 1 0 0 -13.9"]),
    "9": (19, ["M2 7 a7 7.5 0 1 1 14 0 a7 7.5 0 1 1 -14 0", "M16 0 V26"]),
    "-": (13, ["M2 16 H10"]),
    ".": (9, ["M4 24 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "_": (17, ["M2 30 H14"]),
    "/": (15, ["M12 0 L2 26"]),
    ":": (9, ["M4 10 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", "M4 22 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    " ": (8, []),
}

NUM = re.compile(r"[A-Za-z]|-?\d*\.?\d+")

def fmt(v):
    v = round(v, 2)
    if v == int(v):
        return str(int(v))
    return f"{v:.2f}".rstrip("0").rstrip(".")

# How many numbers each command consumes per coordinate group.
CMD_ARITY = {"M": 2, "L": 2, "T": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "A": 7, "Z": 0}

def _walk(d):
    """Yield (cmd, is_relative, [numbers]) per coordinate group in path d."""
    tokens = NUM.findall(d)
    cmd = None
    i = 0
    while i < len(tokens):
        t = tokens[i]
        if t.isalpha():
            cmd = t
            yield ("CMD", t)
            i += 1
            continue
        arity = CMD_ARITY.get(cmd.upper(), 2) if cmd else 2
        if arity == 0:
            i += 1
            continue
        group = [float(x) for x in tokens[i:i + arity]]
        yield (cmd, cmd.islower(), group)
        i += arity
        # After an initial M/m, later pairs are implicit L/l.
        if cmd in ("M", "m"):
            cmd = "L" if cmd == "M" else "l"

def translate_path(d, dx, dy):
    """Translate absolute coordinates in path d by (dx, dy), rounding to 2dp.
    Relative commands (lowercase) are left untouched — their deltas are
    already relative to the translated absolute anchor."""
    out = []
    for item in _walk(d):
        if item[0] == "CMD":
            out.append(item[1])
            continue
        cmd, rel, group = item
        if rel:
            out.extend(fmt(v) for v in group)
            continue
        upper = cmd.upper()
        if upper == "A":
            vals = list(group)
            vals[5] += dx
            vals[6] += dy
            out.extend(fmt(v) for v in vals)
        elif upper == "H":
            out.append(fmt(group[0] + dx))
        elif upper == "V":
            out.append(fmt(group[0] + dy))
        else:
            for j, v in enumerate(group):
                out.append(fmt(v + (dx if j % 2 == 0 else dy)))
    return " ".join(out)

def path_max_x(d):
    """Largest absolute x coordinate in path d (tracks the current point,
    so relative arcs and moves resolve correctly)."""
    best = None
    cx, cy = 0.0, 0.0
    start_x = 0.0
    for item in _walk(d):
        if item[0] == "CMD":
            continue
        cmd, rel, group = item
        upper = cmd.upper()
        if upper == "Z":
            cx, cy = start_x, cy
            continue
        if upper == "A":
            ex = group[5] + (cx if rel else 0)
            ey = group[6] + (cy if rel else 0)
            cx, cy = ex, ey
            xs = [ex]
        elif upper == "H":
            cx = group[0] + (cx if rel else 0)
            xs = [cx]
        elif upper == "V":
            cy = group[0] + (cy if rel else 0)
            xs = []
        else:
            xs = []
            for j in range(0, len(group), 2):
                ax = group[j] + (cx if rel else 0)
                ay = group[j + 1] + (cy if rel else 0)
                xs.append(ax)
                cx, cy = ax, ay
            if upper in ("M",):
                start_x = xs[0] if xs else cx
        for x in xs:
            best = x if best is None else max(best, x)
    return best if best is not None else 0

def is_horizontal_bar(d):
    """True when a path is a single horizontal stroke (crossbar, hyphen,
    bar of E/F/T/e/f/t). Crossbars take 88% of the stem width; a
    terminal bar at the cap line (T, 7 top) takes the full stem."""
    cmds = [t for t in NUM.findall(d) if t.isalpha()]
    return "H" in cmds and set(cmds) <= {"M", "H"}


def _bar_top_y(d):
    """Y of the M command of a pure-horizontal bar path, else None."""
    m = re.match(r"\s*M\s*[-+]?[\d.]+ ([-+]?[\d.]+)", d)
    return float(m.group(1)) if m else None

def render_wordmark(name, stroke=STROKE, tracking=TRACKING):
    """Return (paths, wordmark_advance_width, max_x) for name.
    paths is a list of (d, stroke_width) tuples."""
    unsupported = sorted(set(c for c in name if c not in GLYPHS))
    if unsupported:
        raise ValueError(f"unsupported characters in brand name: {unsupported} (supported: a-z A-Z 0-9 - . _ / : space)")
    bar_width = round(stroke * BAR_RATIO, 2)
    x = WORDMARK_X
    paths = []
    max_x = 0
    for idx, ch in enumerate(name):
        advance, glyph_paths = GLYPHS[ch]
        for d in glyph_paths:
            td = translate_path(d, x, CAP_TOP)
            if is_horizontal_bar(d):
                # Terminal bar (T, 7 top, at the cap line y=0)
                # carries the full stem; crossbars stay at 88%.
                w = stroke if _bar_top_y(d) == 0 else bar_width
            else:
                w = stroke
            paths.append((td, w))
            max_x = max(max_x, x + path_max_x(d))
        step = advance + tracking
        if ch in ROUND:
            step += ROUND_TIGHTEN
        if idx + 1 < len(name):
            step += KERN.get((ch, name[idx + 1]), 0.0)
        x += step
    advance_width = x - WORDMARK_X
    return paths, advance_width, max_x

def lockup_svg(name, variant, small=False):
    accent, dot = EMBLEM[variant]
    stroke = WORDMARK_STROKE[variant]
    sw = SMALL_STROKE if small else STROKE
    tr = SMALL_TRACKING if small else TRACKING
    paths, advance_width, max_x = render_wordmark(name, stroke=sw, tracking=tr)
    width = int(round(max_x + sw / 2 + PAD_X))
    wordmark_advance = width - 94
    path_elems = "\n".join(
        f'  <path d="{d}" fill="none" stroke="{stroke}" stroke-width="{fmt(w)}" stroke-linecap="round" stroke-linejoin="round"/>'
        for d, w in paths
    )
    master = "small" if small else "standard"
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 64" role="img" aria-label="{name} horizontal lockup, {variant} variant, {master} master">
  <title>{name} horizontal lockup, {variant} variant, {master} master</title>
  <polygon points="40,8 64,56 52,56 40,28 28,56 16,56" fill="{accent}"/>
  <circle cx="40" cy="58" r="2.5" fill="{dot}"/>
{path_elems}
</svg>
""", width, wordmark_advance

def mark_svg(variant):
    accent, dot = EMBLEM[variant]
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Brand mark, {variant} variant">
  <title>Brand mark, {variant} variant</title>
  <polygon points="32,8 56,56 44,56 32,28 20,56 8,56" fill="{accent}"/>
  <circle cx="32" cy="58" r="2.5" fill="{dot}"/>
</svg>
"""

def main():
    ap = argparse.ArgumentParser(description="Geometric wordmark / lockup generator")
    ap.add_argument("--name", default="BRAND")
    ap.add_argument("--variant", choices=["light", "dark", "mono"], default="light")
    ap.add_argument("--out", required=True)
    ap.add_argument("--mark", action="store_true", help="emit the standalone 64x64 mark instead of a lockup")
    ap.add_argument("--small", action="store_true", help="small-size master: tracking 0, stroke 3.6")
    args = ap.parse_args()
    if args.mark:
        svg = mark_svg(args.variant)
        print(f"mark {args.variant}: viewBox 0 0 64 64")
    else:
        svg, width, advance = lockup_svg(args.name, args.variant, small=args.small)
        master = "small" if args.small else "standard"
        print(f"lockup {args.variant} {master}: name={args.name!r} viewBox 0 0 {width} 64 wordmarkAdvanceWidth={advance:.2f}")
    with open(args.out, "w", encoding="utf-8") as fh:
        fh.write(svg)

if __name__ == "__main__":
    main()
