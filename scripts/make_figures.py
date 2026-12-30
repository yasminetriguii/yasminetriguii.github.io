"""Draw the site's figures as inline SVG from the CSV files in data/.

    pip install numpy scipy matplotlib pillow
    python scripts/make_figures.py

Output goes to _includes/figures/ and assets/js/phase-data.js. Colours come from
the stylesheet, so those SVG files carry class names and no fills of their own.
Small standalone versions for the home page contents go to assets/img/plates/.
"""

import csv
import json
import math
import re
from pathlib import Path

import matplotlib
import numpy as np
from PIL import Image
from scipy.integrate import solve_ivp
from scipy.special import gammainc, gammaincc

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data", ROOT / "_includes" / "figures"
PLATES = ROOT / "assets" / "img" / "plates"

# Standalone copies cannot see the stylesheet, so each carries its rules and its project's colours.
INK, PALE, BLUE, RUST = "#172d49", "#edf2f7", "#345d8a", "#b4532a"
COLOURS = {  # line, accent
    "phase": ("#dfe8f1", "#e8a585"), "ones": (INK, RUST), "calibration": (INK, BLUE), "archive": (INK, BLUE), "hall": (INK, "#8b9bad"),
}
PLATE_STYLE = """path{fill:none;stroke:INK;stroke-width:1.6}text{display:none}
.flow{stroke-width:1.3;opacity:.38}.boundary{stroke-width:3;stroke-dasharray:10 8}.rest,.run circle{fill:INK}
.run path{stroke-width:5}.lost path{stroke:HOT}.lost circle{fill:HOT}
.rounded{stroke:HOT;stroke-width:7}.exact{stroke-width:3}.axis,.tick{stroke-width:1.6}.diag{stroke-dasharray:3 6;opacity:.6}
.model circle{fill:HOT}.model path{stroke:HOT;stroke-width:4}.doctor circle{fill:INK}.doctor path{stroke-width:4}
.wall{fill:none}.column{fill:HOT}.cables path{stroke-width:1.2;opacity:.6}
.racks rect{stroke:INK;stroke-width:1.3}.u1{fill:#345d8a}.u2{fill:#fff}.u3{fill:#c3d1df}.u4{fill:#86a0bb}.net{fill:#172d49}"""


def rows(name):
    with open(DATA / name, newline="") as f:
        return list(csv.DictReader(f))


def write(name, body, w, h, label, cls=""):
    svg = (f'<svg class="fig {cls}" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">\n'
           f"{body}\n</svg>\n")
    (OUT / f"{name}.svg").write_text(svg)
    print(name, len(svg))


def plate(name, body, w, h):
    body = re.sub(r' data-[ad]="[^"]*"', "", body)
    ink, hot = COLOURS[name]
    style = PLATE_STYLE.replace("INK", ink).replace("HOT", hot)
    (PLATES / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><style>{style}</style>{body}</svg>\n')


def text(x, y, s, anchor="start", cls=""):
    c = f' class="{cls}"' if cls else ""
    return f'<text x="{x:g}" y="{y:g}" text-anchor="{anchor}"{c}>{s}</text>'


# --- Phase portrait (Separatrix) -------------------------------------------------------
# The fluid model of a service whose clients time out and retry, with the parameters
# used in the Azure experiments.
LAM, MU, C, TAU, RETRIES, BACKOFF = 56.0, 10.0, 8, 2.0, 3, 0.5
GAMMA, THETA = RETRIES / (RETRIES + 1), 1 / (TAU + BACKOFF)
Q_MAX, O_MAX = 380.0, 300.0
W, H = 1000.0, 860.0


def timeout_prob(q):
    """P(wait + service > TAU) for an arrival that finds q requests in the system."""
    n = q - C + 1.0
    if n <= 0:
        return math.exp(-MU * TAU)
    total = C * MU
    ratio = total / (total - MU)
    tail = math.exp(-MU * TAU + n * math.log(ratio)) * gammainc(n, (total - MU) * TAU)
    return min(1.0, float(gammaincc(n, total * TAU)) + tail)


TABLE = np.array([timeout_prob(q) for q in np.arange(0, 601, 2)])


def p(q):
    return np.interp(q, np.arange(0, 601, 2), TABLE)


def rhs(q, o):
    offered = LAM + THETA * o
    return offered - MU * np.minimum(np.maximum(q, 0), C), GAMMA * p(q) * offered - THETA * o


def _leaves(t, y):
    return max(y[0] - Q_MAX, y[1] - O_MAX)


def _settles(t, y):
    return y[1] - 0.5


_leaves.terminal = _settles.terminal = True


def phase_portrait():
    def sx(q):
        return q / Q_MAX * W

    def sy(o):
        return H - o / O_MAX * H

    gx, gy = np.linspace(0, Q_MAX, 160), np.linspace(0, O_MAX, 140)
    qq, oo = np.meshgrid(gx, gy)
    dq, do = rhs(qq, oo)
    u, v = dq / Q_MAX * W, do / O_MAX * H
    fig, ax = plt.subplots(figsize=(10, 8.6))
    sp = ax.streamplot(gx / Q_MAX * W, gy / O_MAX * H, u, v, density=2.3, minlength=0.06,
                       arrowsize=0, linewidth=1)
    lines, current = [], []
    for seg in sp.lines.get_segments():  # whole lines or single steps, by matplotlib version
        if current and np.allclose(current[-1], seg[0], atol=1e-6):
            current.extend(seg[1:])
        else:
            lines.append(current)
            current = list(seg)
    lines = [np.array(k) for k in [*lines, current] if len(k) > 6]
    plt.close(fig)

    def path(pts):
        keep = [pts[0]]
        for i in range(1, len(pts) - 1):
            if np.hypot(*(pts[i] - keep[-1])) > 13:
                keep.append(pts[i])
        keep.append(pts[-1])
        return "M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in keep)

    flow = "".join(path(np.column_stack([l[:, 0], H - l[:, 1]])) for l in lines)

    # Stable manifold of the saddle, integrated backwards in time.
    qs, os_ = 156.2519550410323, 60.0
    h = 1e-3 * qs
    slope = (p(qs + 4) - p(qs - 4)) / 8
    offered = LAM + THETA * os_
    jac = np.array([[0, THETA], [GAMMA * slope * offered, GAMMA * p(qs) * THETA - THETA]])
    vals, vecs = np.linalg.eig(jac)
    d = np.real(vecs[:, int(np.argmin(np.real(vals)))])
    parts = []
    for sign in (-1, 1):
        sol = solve_ivp(lambda t, y: [-k for k in rhs(y[0], y[1])], (0, 14),
                        np.array([qs, os_]) + sign * h * d, max_step=0.02)
        parts.append(sol.y.T)
    curve = np.vstack([parts[0][::-1], parts[1]])
    if curve[0, 1] < curve[-1, 1]:
        curve = curve[::-1]
    curve = curve[(curve[:, 1] >= -4) & (curve[:, 0] >= -2) & (curve[:, 1] <= O_MAX + 8)]
    pts = np.column_stack([sx(curve[:, 0]), sy(curve[:, 1])])
    body = (f'<path class="flow" d="{flow}"/>'
            f'<path class="boundary" d="{path(pts)}"/>'
            f'<circle class="rest" cx="{sx(5.6):.1f}" cy="{sy(0):.1f}" r="9"/>'
            '<g class="runs"></g>')
    write("phase", body, int(W), int(H),
          "Flow lines of a queueing model. Lines on the lower left run back to rest. "
          "Lines on the upper right leave the page.", "phase")

    def run(q, o):  # one start followed forward, for the plate
        sol = solve_ivp(lambda t, y: rhs(y[0], y[1]), (0, 40), (q, o), max_step=0.02,
                        events=[_leaves, _settles])
        keep = sol.y.T
        lost = keep[-1, 0] > Q_MAX * 0.99 or keep[-1, 1] > O_MAX * 0.99
        line = path(np.column_stack([sx(keep[:, 0]), sy(keep[:, 1])]))
        return f'<g class="run{" lost" if lost else ""}"><path d="{line}"/><circle cx="{sx(q):.0f}" cy="{sy(o):.0f}" r="11"/></g>'

    plate("phase", body + run(112, 104) + run(176, 92), int(W), int(H))
    data = {"lam": LAM, "mu": MU, "c": C, "gamma": GAMMA, "theta": THETA, "qMax": Q_MAX,
            "oMax": O_MAX, "saddle": [round(qs, 2), os_], "step": 2,
            "p": [float(f"{x:.4g}") for x in TABLE]}
    (ROOT / "assets/js/phase-data.js").write_text(
        "// Written by scripts/make_figures.py\nexport default " + json.dumps(data) + ";\n")


# --- GPU hall --------------------------------------------------------------------------
def hall():
    s = 0.05  # px per mm
    racks, links = rows("hall_racks.csv"), rows("hall_links.csv")
    pos = {o: {r["id"]: r for r in racks if r["option"] == o} for o in "AD"}
    w, h = 24000 * s, 18000 * s

    def at(r):  # centre of an 800 by 1200 mm rack given its lower left corner
        return (float(r["x_mm"]) + 400) * s, h - (float(r["y_mm"]) + 600) * s

    out = [f'<rect class="wall" x="1" y="1" width="{w - 2:g}" height="{h - 2:g}"/>']
    for x in (6000, 12000, 18000):
        for y in (6000, 12000):
            out.append(f'<rect class="column" x="{(x - 250) * s:g}" y="{h - (y + 250) * s:g}" '
                       f'width="{500 * s:g}" height="{500 * s:g}"/>')
    leaf = {o: {l["from"]: l["to"] for l in links if l["option"] == o and l["to"].startswith("L")}
            for o in "AD"}
    out.append('<g class="cables">')
    for rid in sorted(k for k in pos["D"] if pos["D"][k]["role"] == "DGX"):
        c = []
        for o in "AD":
            c.append([round(v, 1) for v in (*at(pos[o][rid]), *at(pos[o][leaf[o][rid]]))])
        a, d = c
        out.append(f'<path d="M{d[0]:g} {d[1]:g}L{d[2]:g} {d[3]:g}" data-a="{" ".join(f"{v:g}" for v in a)}" '
                   f'data-d="{" ".join(f"{v:g}" for v in d)}"/>')
    out.append("</g><g class=\"racks\">")
    rw, rd = 700 * s, 1100 * s
    for rid, r in sorted(pos["D"].items()):
        if r["role"] == "SPARE":
            continue
        a, d = at(pos["A"][rid]), at(r)
        cls = "net" if r["role"] in ("LEAF", "SPINE") else f'u{r["su"]}'
        out.append(f'<rect class="{cls}" x="{-rw / 2:g}" y="{-rd / 2:g}" width="{rw:g}" height="{rd:g}" '
                   f'transform="translate({d[0]:g} {d[1]:g})" data-a="{a[0]:g} {a[1]:g}" data-d="{d[0]:g} {d[1]:g}"/>')
    out.append("</g>")
    plate("hall", "".join(out), int(w), int(h))
    write("hall", "\n".join(out), int(w), int(h),
          "Plan of a 24 by 18 metre hall with six rows of racks and six columns. "
          "Lines join each server rack to its network switch.", "hall")


# --- Physician and model calibration ---------------------------------------------------
def calibration():
    w, h, m, r = 720, 660, 64, 24
    iw, ih = w - m - r, h - m - r

    def x(v):
        return m + v * iw

    def y(v):
        return r + (1 - v) * ih

    out = [f'<path class="diag" d="M{x(0):g} {y(0):g}L{x(1):g} {y(1):g}"/>']
    for t in (0, 0.25, 0.5, 0.75, 1):
        out.append(f'<path class="tick" d="M{x(t):g} {y(0):g}v7M{x(0):g} {y(t):g}h-7"/>')
        out.append(text(x(t), y(0) + 26, f"{t:.0%}", "middle"))
        out.append(text(x(0) - 12, y(t) + 5, f"{t:.0%}", "end"))
    out.append(f'<path class="axis" d="M{x(0):g} {y(1):g}V{y(0):g}H{x(1):g}"/>')
    for name, cls in (("model", "model"), ("physician", "doctor")):
        d = [(float(k["mean_pred"]), float(k["obs_rate"])) for k in rows(f"calibration_{name}.csv")]
        out.append(f'<g class="{cls}"><path d="M' + "L".join(f"{x(a):.1f} {y(b):.1f}" for a, b in d) + '"/>')
        out += [f'<circle cx="{x(a):.1f}" cy="{y(b):.1f}" r="6.5"/>' for a, b in d]
        out.append("</g>")
    out.append(text(x(.83), y(.665), "Physicians", "start", "lab-doctor"))
    out.append(text(x(.40), y(.485), "Model", "end", "lab-model"))
    out.append(text(x(.5), h - 6, "Predicted chance of death within six months", "middle"))
    out.append(text(x(0) + 10, y(1) + 12, "Observed"))
    plate("calibration", "".join(out), w, h)
    write("calibration", "".join(out), w, h,
          "Predicted against observed six month mortality in ten groups. The model stays close to the "
          "diagonal. Physicians fall below it at the high end and above it at the low end.", "calibration")


# --- Surge experiments on Azure --------------------------------------------------------
def surges():
    w, h, m, r = 760, 380, 60, 24
    iw, base, top = w - m - r, h - 62, 44

    def x(v):
        return m + v / 30 * iw

    def y(v):
        return base - v * (base - top)

    d = [k for k in rows("azure_runs.csv") if not k["safeguard"]]
    lo = min(float(k["predicted_limit_s"]) for k in d)
    hi = max(float(k["predicted_limit_s"]) for k in d)
    out = [f'<rect class="band" x="{x(lo):.1f}" y="{top - 26:g}" width="{x(hi) - x(lo):.1f}" height="{base - top + 26:g}"/>',
           f'<path class="axis" d="M{x(0):g} {base:g}H{x(30):g}"/>']
    for t in (0, 5, 10, 15, 20, 25, 30):
        out.append(f'<path class="tick" d="M{x(t):g} {base:g}v7"/>' + text(x(t), base + 26, str(t), "middle"))
    out.append(text(x(15), h - 8, "Seconds of doubled traffic", "middle"))
    seen = {}
    for k in sorted(d, key=lambda k: float(k["surge_s"])):
        s, good = float(k["surge_s"]), float(k["tail_goodput_ratio"])
        i = seen[s] = seen.get(s, -1) + 1
        cls = "up" if good > .5 else "down"
        out.append(f'<circle class="{cls}" cx="{x(s):.1f}" cy="{y(min(good, 1)) + (i * 17 if good > .5 else -i * 17) + (0 if good > .5 else -12):.1f}" r="7"/>')
    out.append(text(x(4.3), y(1) - 14, "Recovered", "end"))
    out.append(text(x(10.7), base - 26, "Never recovered", "start", "lab-down"))
    out.append(text(x(hi) + 10, top - 12, f"Predicted limit, {lo:.1f} to {hi:.1f} s", "start"))
    write("surges", "".join(out), w, h,
          "Nineteen experiments. Every surge of 4.5 seconds or less recovered and every surge of 5.5 "
          "seconds or more did not. The predicted limit falls between them.", "surges")


# --- Adding 4,096 ones -----------------------------------------------------------------
def ones():
    """Four ones per beat, rounded to an 8 bit significand after each beat."""
    w, h, m, r = 760, 440, 70, 30

    def rnd(v):
        if v == 0:
            return 0
        e = math.floor(math.log2(v)) - 7
        return round(v / 2 ** e) * 2 ** e if e > 0 else v  # Python rounds ties to even

    total, series = 0, [(0, 0)]
    for beat in range(1024):
        total = rnd(total + 4)
        series.append((4 * (beat + 1), total))
    assert series[-1][1] == 1024
    iw, ih = w - m - r, h - 60 - 30

    def x(v):
        return m + v / 4096 * iw

    def y(v):
        return 30 + (1 - v / 4096) * ih

    knee = next(a for a, b in series if b == 1024)
    out = [f'<path class="axis" d="M{x(0):g} {y(4096):g}V{y(0):g}H{x(4096):g}"/>']
    for t in (0, 1024, 2048, 3072, 4096):
        out.append(f'<path class="tick" d="M{x(t):g} {y(0):g}v7"/>' + text(x(t), y(0) + 26, f"{t:,}", "middle"))
    for t in (1024, 4096):
        out.append(text(x(0) - 10, y(t) + 5, f"{t:,}", "end"))
    out.append(f'<path class="exact" pathLength="1" d="M{x(0):g} {y(0):g}L{x(4096):g} {y(4096):g}"/>')
    out.append(f'<path class="rounded" pathLength="1" d="M{x(0):g} {y(0):g}L{x(knee):g} {y(1024):g}H{x(4096):g}"/>')
    out.append(text(x(2900), y(3180), "Exact", "end"))
    out.append(text(x(4096), y(1024) - 14, "Rounded to 8 bits", "end", "lab-down"))
    out.append(text(x(2048), h - 6, "Ones added so far", "middle"))
    plate("ones", "".join(out), w, h)
    write("ones", "".join(out), w, h,
          "Running total against ones added. The exact sum reaches 4,096. The rounded sum stops at 1,024.", "ones")


# --- Cost-centre profiles --------------------------------------------------------------
def profiles():
    """One dot per profile. Only the two counts are real. Positions are random."""
    total, flagged, cols, step = 1351, 68, 64, 14
    chosen = set(np.random.default_rng(7).choice(total, flagged, replace=False).tolist())
    nrows = math.ceil(total / cols)

    def dots(keep):
        return "".join(f"M{i % cols * step + 7} {i // cols * step + 7}h0" for i in range(total) if keep(i))

    write("profiles", f'<path class="rest-dots" d="{dots(lambda i: i not in chosen)}"/>'
          f'<path class="flagged" d="{dots(chosen.__contains__)}"/>', cols * step, nrows * step,
          "A field of 1,351 dots, one for each cost-centre fiscal profile. 68 are picked out.", "profiles")


def count(name, total, cols, label, one=None):
    """A grid with exactly one dot per thing counted, drawn with a pattern to keep the file small."""
    full, rest, r = total // cols, total % cols, 10
    rects = f'<rect width="{cols * r}" height="{full * r}" fill="url(#{name})"/>'
    if rest:
        rects += f'<rect y="{full * r}" width="{rest * r}" height="{r}" fill="url(#{name})"/>'
    if one:
        rects += f'<circle class="one" cx="{one[0] * r + 5}" cy="{one[1] * r + 5}" r="13"/>'
    write(name, f'<defs><pattern id="{name}" width="{r}" height="{r}" patternUnits="userSpaceOnUse">'
          f'<circle cx="5" cy="5" r="2.9"/></pattern></defs>{rects}', cols * r, (full + bool(rest)) * r, label, "count-dots-svg")


# --- Archive sizes ---------------------------------------------------------------------
def archive_plate():
    side = 600
    ink, hot = COLOURS["archive"]
    xz, arc = side / math.sqrt(18.2), side / math.sqrt(28.5)
    plate("archive", f'<rect width="{side}" height="{side}" fill="#d3deea"/>'
          f'<rect x="2" y="{side - xz - 2:.1f}" width="{xz:.1f}" height="{xz:.1f}" fill="none" stroke="{ink}" stroke-width="3" stroke-dasharray="8 6"/>'
          f'<rect y="{side - arc:.1f}" width="{arc:.1f}" height="{arc:.1f}" fill="{hot}"/>', side, side)


# --- The scan on the home page ----------------------------------------------------------
def duotone(name, air):
    """A CT image printed in ink, with the material dark and the air light."""
    grey = np.asarray(Image.open(ROOT / f"assets/img/{name}.webp").convert("L"), float)[..., None] / 255
    rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
    return Image.fromarray((grey * rgb(INK) + (1 - grey) * rgb(air)).round().astype("uint8"))


def scan():
    """A reconstruction from 50 degrees of data, inside a diagram of the arc the source travelled."""
    duotone("ct-method", "#ffffff").save(ROOT / "assets/img/ct-disc.webp", quality=86, method=6)
    left, right = duotone("ct-standard", PALE), duotone("ct-method", PALE)
    right.paste(left.crop((0, 0, 361, 722)), (0, 0))
    right.save(ROOT / "assets/img/ct-split.webp", quality=84, method=6)

    c, disc, ring = 400, 262, 372
    size = disc / 333 * 722  # the disc is 333 pixels in radius at (360, 372) in the 722 pixel image

    def at(deg, r):
        return c + r * math.cos(math.radians(deg)), c - r * math.sin(math.radians(deg))

    sx, sy = at(152, ring)
    rays = ""
    for a in np.radians(np.arange(-14, 72, 4)):  # each ray stops where it meets the ring again
        along = -2 * ((sx - c) * math.cos(a) + (sy - c) * math.sin(a)) - 14
        rays += f"M{sx:.1f} {sy:.1f}l{along * math.cos(a):.1f} {along * math.sin(a):.1f}"
    ticks = {True: "", False: ""}
    for deg in range(0, 360, 5):
        on = 130 <= deg <= 180
        (x, y), (u, v) = at(deg, ring), at(deg, ring + (12 if on else 5))
        ticks[on] += f"M{x:.1f} {y:.1f}L{u:.1f} {v:.1f}"
    (x, y), (u, v) = at(180, ring), at(130, ring)
    write("scan", f'<path class="rays" d="{rays}"/>'
          f'<clipPath id="disc"><circle cx="{c}" cy="{c}" r="{disc + 1}"/></clipPath>'
          f'<image href="/assets/img/ct-disc.webp" x="{c - 360 / 722 * size:.1f}" y="{c - 372 / 722 * size:.1f}" '
          f'width="{size:.1f}" height="{size:.1f}" clip-path="url(#disc)"/>'
          f'<path class="missing" d="{ticks[False]}"/><path class="ticks" d="{ticks[True]}"/>'
          f'<path class="arc" d="M{x:.1f} {y:.1f}A{ring} {ring} 0 0 1 {u:.1f} {v:.1f}"/>'
          f'<circle class="source" cx="{sx:.1f}" cy="{sy:.1f}" r="7"/>'
          + text(18, 92, "50° measured") + text(782, 726, "310° missing", "end"),
          800, 790, "A dark disc with nine pale holes, some with ragged edges. Around it, a short arc marks the 50 degrees "
          "from which it was scanned and faint ticks mark the 310 degrees that were never measured.", "scan")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    PLATES.mkdir(parents=True, exist_ok=True)
    phase_portrait()
    hall()
    calibration()
    surges()
    ones()
    profiles()
    count("projects", 3600, 90, "3,600 dots, one for each project entered. One is picked out.", (57, 13))
    count("students", 3349, 85, "3,349 dots, one for each young person in the programs.")
    archive_plate()
    scan()
