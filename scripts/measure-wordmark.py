#!/usr/bin/env python3
"""Measure real wordmark SVGs: overshoot, stem/bar ratio, x-height,
tracking, and pair gaps — as % of cap height (or x-height where a
word has no caps) — so the harness's wordmark numbers rest on
measured files, not quoted rules of thumb.

Usage:
  python3 scripts/measure-wordmark.py [--explore] [--json]

Reads core/research/wordmarks/*.svg (Google 2015, Netflix 2015,
Stripe 2016, Airbnb Bélo), each a real brand wordmark from
Wikimedia Commons, kept as a measurement reference.
"""
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIR = ROOT / "core" / "research" / "wordmarks"

BRANDS = {
    "google-2015-logo": "Google",
    "netflix-2015-logo": "NETFLIX",
    "stripe-2016-logo": "stripe",
    "airbnb-belo-logo": "airbnb",
}

TOKEN_RE = re.compile(r"[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?")
ARITY = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "A": 7, "Z": 0}


def parse_path(d):
    """Return list of subpaths; each is a list of sampled (x, y) points."""
    tokens = TOKEN_RE.findall(d)
    subpaths, pts = [], []
    cmd, i = None, 0
    x, y = 0.0, 0.0
    sx, sy = 0.0, 0.0
    prev_cx, prev_cy = None, None
    prev_qx, prev_qy = None, None

    def cubic(p0, p1, p2, p3, n=33):
        for k in range(1, n + 1):
            t = k / n
            mt = 1 - t
            pts.append((mt ** 3 * p0[0] + 3 * mt * mt * t * p1[0]
                        + 3 * mt * t * t * p2[0] + t ** 3 * p3[0],
                        mt ** 3 * p0[1] + 3 * mt * mt * t * p1[1]
                        + 3 * mt * t * t * p2[1] + t ** 3 * p3[1]))

    def quad(p0, p1, p2, n=17):
        for k in range(1, n + 1):
            t = k / n
            mt = 1 - t
            pts.append((mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
                        mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1]))

    def arc(x1, y1, rx, ry, rot, large, sweep, x2, y2, n=33):
        if rx == 0 or ry == 0:
            pts.append((x2, y2))
            return
        rx, ry = abs(rx), abs(ry)
        cosr, sinr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
        x1p = cosr * dx + sinr * dy
        y1p = -sinr * dx + cosr * dy
        lam = (x1p ** 2) / (rx ** 2) + (y1p ** 2) / (ry ** 2)
        if lam > 1:
            s = math.sqrt(lam)
            rx, ry = rx * s, ry * s
        num = rx ** 2 * ry ** 2 - rx ** 2 * y1p ** 2 - ry ** 2 * x1p ** 2
        den = rx ** 2 * y1p ** 2 + ry ** 2 * x1p ** 2
        co = math.sqrt(max(0, num / den)) if den else 0
        if large == sweep:
            co = -co
        cxp = co * rx * y1p / ry
        cyp = -co * ry * x1p / rx
        cx = cosr * cxp - sinr * cyp + (x1 + x2) / 2
        cy = sinr * cxp + cosr * cyp + (y1 + y2) / 2
        th1 = math.atan2((y1p - cyp) / ry, (x1p - cxp) / rx)
        dth = math.atan2((-y1p - cyp) / ry, (-x1p - cxp) / rx) - th1
        if not sweep and dth > 0:
            dth -= 2 * math.pi
        if sweep and dth < 0:
            dth += 2 * math.pi
        for k in range(1, n + 1):
            th = th1 + dth * k / n
            pts.append((cx + rx * math.cos(th) * cosr - ry * math.sin(th) * sinr,
                        cy + rx * math.cos(th) * sinr + ry * math.sin(th) * cosr))

    while i < len(tokens):
        t = tokens[i]
        if re.fullmatch(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                if pts:
                    pts.append((sx, sy))
                prev_cx = prev_cy = prev_qx = prev_qy = None
                continue
            if cmd in "Mm":
                if pts:
                    subpaths.append(pts)
                pts = []
        if cmd is None:
            raise ValueError(f"path starts with number: {d[:40]}")
        up, rel = cmd.upper(), cmd.islower()
        a = ARITY[up]
        group = [float(v) for v in tokens[i:i + a]]
        i += a
        if up == "M":
            nx = group[0] + (x if rel else 0)
            ny = group[1] + (y if rel else 0)
            x, y, sx, sy = nx, ny, nx, ny
            pts.append((nx, ny))
            cmd = "l" if rel else "L"
        elif up == "L":
            nx = group[0] + (x if rel else 0)
            ny = group[1] + (y if rel else 0)
            pts.append((nx, ny))
            x, y = nx, ny
        elif up == "H":
            nx = group[0] + (x if rel else 0)
            pts.append((nx, y))
            x = nx
        elif up == "V":
            ny = group[0] + (y if rel else 0)
            pts.append((x, ny))
            y = ny
        elif up == "C":
            g = [group[0] + (x if rel else 0), group[1] + (y if rel else 0),
                 group[2] + (x if rel else 0), group[3] + (y if rel else 0),
                 group[4] + (x if rel else 0), group[5] + (y if rel else 0)]
            cubic((x, y), (g[0], g[1]), (g[2], g[3]), (g[4], g[5]))
            prev_cx, prev_cy = g[2], g[3]
            x, y = g[4], g[5]
        elif up == "S":
            cx1 = (2 * x - prev_cx) if prev_cx is not None else x
            cy1 = (2 * y - prev_cy) if prev_cy is not None else y
            g = [group[0] + (x if rel else 0), group[1] + (y if rel else 0),
                 group[2] + (x if rel else 0), group[3] + (y if rel else 0)]
            cubic((x, y), (cx1, cy1), (g[0], g[1]), (g[2], g[3]))
            prev_cx, prev_cy = g[0], g[1]
            x, y = g[2], g[3]
        elif up == "Q":
            g = [group[0] + (x if rel else 0), group[1] + (y if rel else 0),
                 group[2] + (x if rel else 0), group[3] + (y if rel else 0)]
            quad((x, y), (g[0], g[1]), (g[2], g[3]))
            prev_qx, prev_qy = g[0], g[1]
            x, y = g[2], g[3]
        elif up == "T":
            qx = (2 * x - prev_qx) if prev_qx is not None else x
            qy = (2 * y - prev_qy) if prev_qy is not None else y
            g = [group[0] + (x if rel else 0), group[1] + (y if rel else 0)]
            quad((x, y), (qx, qy), (g[0], g[1]))
            prev_qx, prev_qy = qx, qy
            x, y = g[0], g[1]
        elif up == "A":
            g = [group[0], group[1], group[2], int(group[3]), int(group[4]),
                 group[5] + (x if rel else 0), group[6] + (y if rel else 0)]
            arc(x, y, g[0], g[1], g[2], g[3], g[4], g[5], g[6])
            x, y = g[5], g[6]
        if up not in "CS":
            prev_cx = prev_cy = None
        if up not in "QT":
            prev_qx = prev_qy = None
    if pts:
        subpaths.append(pts)
    return subpaths


def bbox(pts):
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return {"minX": min(xs), "maxX": max(xs), "minY": min(ys), "maxY": max(ys),
            "w": max(xs) - min(xs), "h": max(ys) - min(ys)}


def load_shapes(svg_path):
    """All drawable outlines as subpath point lists.

    Paths give subpaths; <rect>/<polygon>/<circle>/<ellipse> are
    converted to point lists too (Stripe draws its 'i' this way).
    """
    text = svg_path.read_text(encoding="utf-8")
    subs = []
    for d in re.findall(r'<path[^>]*\sd="([^"]+)"', text):
        subs.extend(parse_path(d))
    for m in re.finditer(r'<rect[^>]*>', text):
        tag = m.group(0)
        x = float(re.search(r'\bx="([\d.]+)"', tag).group(1))
        y = float(re.search(r'\by="([\d.]+)"', tag).group(1))
        w = float(re.search(r'\bwidth="([\d.]+)"', tag).group(1))
        h = float(re.search(r'\bheight="([\d.]+)"', tag).group(1))
        subs.append([(x, y), (x + w, y), (x + w, y + h), (x, y + h), (x, y)])
    for m in re.finditer(r'<polygon[^>]*points="([^"]+)"', text):
        nums = [float(v) for v in re.findall(r"[-+]?(?:\d+\.?\d*|\.\d+)",
                                              m.group(1))]
        subs.append([(nums[i], nums[i + 1]) for i in range(0, len(nums), 2)])
    for m in re.finditer(r'<circle[^>]*>', text):
        tag = m.group(0)
        cx = float(re.search(r'\bcx="([\d.]+)"', tag).group(1))
        cy = float(re.search(r'\bcy="([\d.]+)"', tag).group(1))
        r = float(re.search(r'\br="([\d.]+)"', tag).group(1))
        subs.append([(cx + r * math.cos(a), cy + r * math.sin(a))
                     for a in [2 * math.pi * k / 24 for k in range(25)]])
    for m in re.finditer(r'<ellipse[^>]*>', text):
        tag = m.group(0)
        cx = float(re.search(r'\bcx="([\d.]+)"', tag).group(1))
        cy = float(re.search(r'\bcy="([\d.]+)"', tag).group(1))
        rx = float(re.search(r'\brx="([\d.]+)"', tag).group(1))
        ry = float(re.search(r'\bry="([\d.]+)"', tag).group(1))
        subs.append([(cx + rx * math.cos(a), cy + ry * math.sin(a))
                     for a in [2 * math.pi * k / 24 for k in range(25)]])
    return subs


def load_letters(svg_path):
    """Group subpaths into letters, left to right.

    A letter's counter (hole) or dot is a subpath inside the letter's
    x-range, so subpaths merge into the current letter until one
    starts at or beyond the current letter's right edge. Each letter
    keeps its subpath bboxes (needed to tell a dot from a stem).
    Returns a list of {"bbox": ..., "subs": [bbox, ...]}.
    """
    boxes = [bbox(p) for p in load_shapes(svg_path) if len(p) >= 2]
    boxes.sort(key=lambda b: (round(b["minX"], 2), b["minY"]))
    letters = []
    for b in boxes:
        if not letters or b["minX"] >= letters[-1]["bbox"]["maxX"] - 0.5:
            letters.append({"bbox": dict(b), "subs": [dict(b)]})
        else:
            cur = letters[-1]
            cur["subs"].append(dict(b))
            bb = cur["bbox"]
            bb["minX"] = min(bb["minX"], b["minX"])
            bb["maxX"] = max(bb["maxX"], b["maxX"])
            bb["minY"] = min(bb["minY"], b["minY"])
            bb["maxY"] = max(bb["maxY"], b["maxY"])
            bb["w"] = bb["maxX"] - bb["minX"]
            bb["h"] = bb["maxY"] - bb["minY"]
    return letters


def h_segments(svg_path):
    """Horizontal straight edges: (y, x0, x1) — for bar thickness."""
    text = svg_path.read_text(encoding="utf-8")
    segs = []
    for d in re.findall(r'<path[^>]*\sd="([^"]+)"', text):
        tokens = TOKEN_RE.findall(d)
        cmd, i, x, y = None, 0, 0.0, 0.0
        sx, sy = 0.0, 0.0
        while i < len(tokens):
            t = tokens[i]
            if re.fullmatch(r"[A-Za-z]", t):
                cmd = t
                i += 1
                if cmd in "Zz":
                    continue
                if cmd in "Mm":
                    x = float(tokens[i]) + (x if cmd.islower() else 0)
                    y = float(tokens[i + 1]) + (y if cmd.islower() else 0)
                    sx, sy = x, y
                    i += 2
                    cmd = "l" if cmd.islower() else "L"
                    continue
            up, rel = cmd.upper(), cmd.islower()
            a = ARITY[up]
            g = [float(v) for v in tokens[i:i + a]]
            i += a
            if up == "H":
                nx = g[0] + (x if rel else 0)
                segs.append((round(y, 3), min(x, nx), max(x, nx)))
                x = nx
            elif up == "L":
                nx, ny = g[0] + (x if rel else 0), g[1] + (y if rel else 0)
                if abs(ny - y) < 0.01:
                    segs.append((round(y, 3), min(x, nx), max(x, nx)))
                x, y = nx, ny
            elif up == "V":
                y = g[0] + (y if rel else 0)
            elif up in ("C", "S", "Q", "T"):
                x = g[-2] + (x if rel else 0)
                y = g[-1] + (y if rel else 0)
            elif up == "A":
                x = g[5] + (x if rel else 0)
                y = g[6] + (y if rel else 0)
    return segs


def pct(v, ref):
    return round(100 * v / ref, 2)


def gaps_pct(boxes, ref):
    return [pct(b["minX"] - a["maxX"], ref) for a, b in zip(boxes, boxes[1:])]


def measure(name):
    word = BRANDS[name]
    path = DIR / f"{name}.svg"
    letters = load_letters(path)
    boxes = [L["bbox"] for L in letters]
    out = {"brand": name, "word": word}
    if name == "google-2015-logo":
        # G o o g l e — 'l' is the flat cap reference.
        cap, cap_top, baseline = boxes[4]["h"], boxes[4]["minY"], boxes[4]["maxY"]
        ov_bot = boxes[1]["maxY"] - baseline  # 'o' round bottom
        xh_top = boxes[1]["minY"] + ov_bot
        xh = baseline - xh_top
        segs = h_segments(path)
        g_segs = sorted({s[0] for s in segs
                         if boxes[0]["minX"] - 1 <= s[1]
                         and s[2] <= boxes[0]["maxX"] + 1})
        e_segs = sorted({s[0] for s in segs
                         if boxes[5]["minX"] - 1 <= s[1]
                         and s[2] <= boxes[5]["maxX"] + 1})
        out.update({
            "cap_height": round(cap, 2), "x_height": round(xh, 2),
            "x_height_pct_cap": pct(xh, cap),
            "overshoot_round_bottom_pct_cap": pct(ov_bot, cap),
            "overshoot_G_top_pct_cap": pct(cap_top - boxes[0]["minY"], cap),
            "overshoot_G_bottom_pct_cap": pct(boxes[0]["maxY"] - baseline, cap),
            "overshoot_e_top_pct_cap": pct(xh_top - boxes[5]["minY"], cap),
            "stem_l_width_pct_cap": pct(boxes[4]["w"], cap),
            "G_bar_edge_ys": [round(v, 2) for v in g_segs],
            "e_bar_edge_ys": [round(v, 2) for v in e_segs],
            "g_descender_pct_cap": pct(boxes[3]["maxY"] - baseline, cap),
            "pair_gaps_pct_cap": gaps_pct(boxes, cap),
            "letter_widths_pct_cap": [pct(b["w"], cap) for b in boxes],
        })
    if name == "netflix-2015-logo":
        # N E T F L I X — ANOMALY: tops align at y=0 but bottoms range
        # 239.72 (F) to 276.74 (N, X), a 13% spread, so this file has
        # no single cap height or baseline. Overshoot is not calibrated
        # from it; only within-letter ratios are used (E bars, I stem).
        cap_e = boxes[1]["h"]  # E's own height as its yardstick
        segs = [s for s in h_segments(path)
                if boxes[1]["minX"] - 1 <= s[1] and s[2] <= boxes[1]["maxX"] + 1]
        ys = sorted({s[0] for s in segs})
        out.update({
            "ANOMALY": "tops align at y=0, bottoms 239.72..276.74; "
                       "no single cap height/baseline in this file",
            "letter_heights": [round(b["h"], 2) for b in boxes],
            "E_height": round(cap_e, 2),
            "E_horizontal_edge_ys": [round(v, 2) for v in ys],
            "stem_I_width_pct_E_height": pct(boxes[5]["w"], cap_e),
            "pair_gaps_pct_E_height": gaps_pct(boxes, cap_e),
        })
        if len(ys) >= 2:
            out["E_top_bar_pct_E_height"] = pct(ys[1] - ys[0], cap_e)
            out["E_bottom_bar_pct_E_height"] = pct(ys[-1] - ys[-2], cap_e)
    if name == "stripe-2016-logo":
        # s t r i p e — 'i' stem rect is the flat x-height reference.
        # i stem: the tallest subpath of letter 3 that is not the dot.
        i_subs = sorted(letters[3]["subs"], key=lambda b: -b["h"])
        i_stem = i_subs[0]
        xh_top, baseline = i_stem["minY"], i_stem["maxY"]
        xh = baseline - xh_top
        out.update({
            "x_height": round(xh, 2),
            "t_height": round(baseline - boxes[1]["minY"], 2),
            "t_over_xh_pct": pct(baseline - boxes[1]["minY"], xh),
            "stem_i_width_pct_xh": pct(i_stem["w"], xh),
            "overshoot_e_top_pct_xh": pct(xh_top - boxes[5]["minY"], xh),
            "overshoot_s_top_pct_xh": pct(xh_top - boxes[0]["minY"], xh),
            "overshoot_s_bottom_pct_xh": pct(boxes[0]["maxY"] - baseline, xh),
            "overshoot_e_bottom_pct_xh": pct(boxes[5]["maxY"] - baseline, xh),
            "p_descender_pct_xh": pct(boxes[4]["maxY"] - baseline, xh),
            "pair_gaps_pct_xh": gaps_pct(boxes, xh),
            "letter_widths_pct_xh": [pct(b["w"], xh) for b in boxes],
        })
        # t crossbar + e crossbar thickness from horizontal edges.
        segs = h_segments(path)
        t_ys = sorted({s[0] for s in segs
                       if boxes[1]["minX"] - 1 <= s[1]
                       and s[2] <= boxes[1]["maxX"] + 1})
        e_ys = sorted({s[0] for s in segs
                       if boxes[5]["minX"] - 1 <= s[1]
                       and s[2] <= boxes[5]["maxX"] + 1})
        out["t_horizontal_edge_ys"] = [round(v, 2) for v in t_ys]
        out["e_horizontal_edge_ys"] = [round(v, 2) for v in e_ys]
    if name == "airbnb-belo-logo":
        # group 0 is the Bélo symbol; groups 1-6 are a i r b n b.
        wletters = letters[1:]
        wboxes = [L["bbox"] for L in wletters]
        # x-height: 'i' stem top (letter 1, tallest subpath is the stem;
        # the dot is the shorter, higher subpath).
        i_subs = sorted(wletters[1]["subs"], key=lambda b: -b["h"])
        i_stem = i_subs[0]
        baseline = max(b["maxY"] for b in wboxes if b["minY"] > 30)  # flat bottoms
        # flat bottom letters: i stem, r, n (a/b bowls are round)
        flat_bottom = max(i_stem["maxY"], wboxes[2]["maxY"], wboxes[4]["maxY"])
        baseline = flat_bottom
        xh_top = i_stem["minY"]
        xh = baseline - xh_top
        ov_a_bot = wboxes[0]["maxY"] - baseline
        out.update({
            "symbol_group": "group 0 is the Bélo symbol, excluded",
            "x_height": round(xh, 2),
            "ascender_b_height": round(baseline - wboxes[3]["minY"], 2),
            "ascender_over_xh_pct": pct(baseline - wboxes[3]["minY"], xh),
            "stem_i_width_pct_xh": pct(i_stem["w"], xh),
            "overshoot_a_top_pct_xh": pct(xh_top - wboxes[0]["minY"], xh),
            "overshoot_a_bottom_pct_xh": pct(ov_a_bot, xh),
            "overshoot_n_arch_pct_xh": pct(xh_top - wboxes[4]["minY"], xh),
            "pair_gaps_pct_xh": gaps_pct(wboxes, xh),
            "letter_widths_pct_xh": [pct(b["w"], xh) for b in wboxes],
        })
    return out


def main():
    explore = "--explore" in sys.argv
    as_json = "--json" in sys.argv
    results = {}
    for name in BRANDS:
        letters = load_letters(DIR / f"{name}.svg")
        if explore:
            print(f"== {name} ({BRANDS[name]}): {len(letters)} groups")
            for i, L in enumerate(letters):
                b = L["bbox"]
                subs = "; ".join(
                    f"x{s['minX']:.1f}..{s['maxX']:.1f} y{s['minY']:.1f}..{s['maxY']:.1f}"
                    for s in L["subs"])
                print(f"   [{i}] x {b['minX']:.2f}..{b['maxX']:.2f} "
                      f"y {b['minY']:.2f}..{b['maxY']:.2f} "
                      f"w {b['w']:.2f} h {b['h']:.2f} | {subs}")
            continue
        results[name] = measure(name)
    if explore:
        return 0
    if as_json:
        print(json.dumps(results, indent=2))
    else:
        for name, r in results.items():
            print(f"== {name} ({r.get('word')})")
            for k, v in r.items():
                if k in ("brand", "word"):
                    continue
                print(f"   {k}: {v}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
