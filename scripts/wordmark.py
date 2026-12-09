#!/usr/bin/env python3
"""wordmark.py — geometric <path> wordmark generator for logo-harness.

Builds crisp stroked geometric letterforms (no <text>, no fonts) for a
brand name and emits a horizontal lockup SVG with a dynamically
calculated viewBox width, so names of any length never clip.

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
BAR_RATIO = 0.88  # horizontal bars are 88% of vertical stems
TRACKING = -0.65  # -0.025em of 26px cap height
SMALL_TRACKING = 0.0  # small master: looser spacing, heavier hairlines
CAP_TOP = 19
WORDMARK_X = 78
PAD_X = 16
ROUND_TIGHTEN = -0.5  # round letters take tighter side bearings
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
    "A": (20, ["M2 26 L10 -0.8 L18 26", "M5.5 17 H14.5"]),
    "B": (18, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2", "M11 13 a6.5 6.5 0 0 1 0 13 H2"]),
    "C": (18, ["M16 4.6 C9 -0.4 2 4.6 2 13 C2 21.4 9 26.4 16 21.4"]),
    "D": (19, ["M2 26 V0 H9 a13 13 0 0 1 0 26 H2"]),
    "E": (16, ["M16 0 H2 V26 H16", "M2 13 H12"]),
    "F": (16, ["M2 26 V0 H16", "M2 13 H12"]),
    "G": (19, ["M16 5.6 A10.4 10.4 0 1 0 16 20.4 H11 V13 H16"]),
    "H": (20, ["M2 26 V0", "M18 26 V0", "M2 13 H18"]),
    "I": (8, ["M4 26 V0"]),
    "J": (16, ["M13 0 V18 a5 5 0 0 1 -10 0"]),
    "K": (18, ["M2 26 V0", "M16 0 L3 13 L16 26"]),
    "L": (16, ["M2 0 V26 H16"]),
    "M": (23, ["M2 26 V0 L11.5 17 L21 0 V26"]),
    "N": (20, ["M2 26 V0 L18 26 V0"]),
    "O": (20, ["M10 -0.4 a10 13.4 0 1 0 0 26.8 a10 13.4 0 1 0 0 -26.8"]),
    "P": (18, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2"]),
    "Q": (20, ["M10 -0.4 a10 13.4 0 1 0 0 26.8 a10 13.4 0 1 0 0 -26.8", "M14 18 L20 26"]),
    "R": (18, ["M2 26 V0 H11 a6.5 6.5 0 0 1 0 13 H2", "M11 13 L18 26"]),
    "S": (18, ["M16 4.6 C8 -0.4 2 4.6 4 10 C6 14 16 13 18 18 C20 23.4 13 27.4 6 25.4"]),
    "T": (18, ["M1 0 H17", "M9 0 V26"]),
    "U": (20, ["M2 0 V18 a8 8.4 0 0 0 16 0 V0"]),
    "V": (20, ["M2 -0.8 L10 26.8 L18 -0.8"]),
    "W": (25, ["M2 -0.8 L6.5 26.8 L12.5 8 L18.5 26.8 L23 -0.8"]),
    "X": (20, ["M2 0 L18 26", "M18 0 L2 26"]),
    "Y": (20, ["M2 -0.8 L10 13 L18 -0.8", "M10 13 V26"]),
    "Z": (18, ["M2 0 H16 L2 26 H16"]),
    "a": (16, ["M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0", "M15.5 5.6 V26.4"]),
    "b": (16, ["M2 0 V26", "M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0"]),
    "c": (16, ["M14 9.6 C7 5.6 1.5 10 1.5 16 C1.5 22 7 26.4 14 22.4"]),
    "d": (16, ["M16 0 V26", "M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0"]),
    "e": (16, ["M14 9.6 C7 5.6 1.5 10 1.5 16 C1.5 22 7 26.4 14 22.4", "M2 17 H16"]),
    "f": (12, ["M8 26 V8 a4 4 0 0 1 4 -4", "M2 12 H10"]),
    "g": (16, ["M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0", "M15.5 16 V25 a6 6 0 0 1 -12 0"]),
    "h": (16, ["M2 0 V26", "M2 13 a7 7 0 0 1 14 0 V26"]),
    "i": (8, ["M4 26 V11", "M4 3 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "j": (8, ["M5 11 V25 a4 4 0 0 1 -4 4", "M5 3 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "k": (16, ["M2 0 V26", "M14 6 L3 16 L14 26"]),
    "l": (8, ["M4 0 V26"]),
    "m": (25, ["M2 26 V11 a5.5 5.5 0 0 1 11 0 V26", "M13 11 a5.5 5.5 0 0 1 11 0 V26"]),
    "n": (16, ["M2 26 V11 a7 7 0 0 1 14 0 V26"]),
    "o": (16, ["M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0"]),
    "p": (16, ["M2 6 V32", "M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0"]),
    "q": (16, ["M16 6 V32", "M1.5 16 a7 10.4 0 1 0 14 0 a7 10.4 0 1 0 -14 0"]),
    "r": (12, ["M2 26 V11 a6 6 0 0 1 10 -2"]),
    "s": (14, ["M12 9.6 C5 5.6 2 9.6 4 13 C6 16 12 16 14 19 C16 22.4 11 26.4 5 25.4"]),
    "t": (12, ["M7 26 V7 a4 4 0 0 1 4 -4", "M2 12 H11"]),
    "u": (16, ["M2 11 V20 a7 6.4 0 0 0 14 0 V11"]),
    "v": (16, ["M2 11 L9 26.8 L16 11"]),
    "w": (24, ["M2 11 L6 26.8 L12 15 L18 26.8 L22 11"]),
    "x": (16, ["M2 11 L16 26", "M16 11 L2 26"]),
    "y": (16, ["M2 11 L8 25 L14 11", "M8 25 L4 32"]),
    "z": (14, ["M2 11 H14 L2 26 H14"]),
    "0": (16, ["M8 -0.4 a8 13.4 0 1 0 0 26.8 a8 13.4 0 1 0 0 -26.8"]),
    "1": (14, ["M7 26 V0", "M3 5 L7 0"]),
    "2": (16, ["M3 5.6 C3 -0.4 13 -0.4 13 5.6 C13 11 3 14 3 19 V26 H14"]),
    "3": (16, ["M4 3.6 A6 6.5 0 0 1 12 7.6 A6 6.5 0 0 1 4 22.4"]),
    "4": (16, ["M12 0 V26", "M2 11 H14", "M12 0 L2 11"]),
    "5": (16, ["M14 0 H2 V11 H11 a7.5 7.5 0 0 1 0 15 H2"]),
    "6": (16, ["M13 5.6 A7.5 7.5 0 1 0 13 19.6", "M2 19 a7 7.4 0 1 0 14 0 a7 7.4 0 1 0 -14 0"]),
    "7": (16, ["M2 0 H14", "M12 0 L5 26"]),
    "8": (16, ["M8 -0.4 a6.5 6.5 0 1 0 0 13 a6.5 6.5 0 1 0 0 -13", "M8 12.6 a7 6.9 0 1 0 0 13.8 a7 6.9 0 1 0 0 -13.8"]),
    "9": (16, ["M2 7 a7 7.4 0 1 1 14 0 a7 7.4 0 1 1 -14 0", "M16 0 V26"]),
    "-": (12, ["M2 16 H10"]),
    ".": (8, ["M4 24 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
    "_": (16, ["M2 30 H14"]),
    "/": (14, ["M12 0 L2 26"]),
    ":": (8, ["M4 10 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0", "M4 22 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0"]),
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
    bar of E/F/T/e/f/t). Horizontal bars take 88% of the stem width."""
    cmds = [t for t in NUM.findall(d) if t.isalpha()]
    return "H" in cmds and set(cmds) <= {"M", "H"}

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
            w = bar_width if is_horizontal_bar(d) else stroke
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
