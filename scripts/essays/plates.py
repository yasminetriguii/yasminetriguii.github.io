"""Draws the static parts of the essay figures and their thumbnails.
Usage: python plates.py support2.csv   (run fifty.py first)"""
import json, math, random, sys
import pandas as pd
INK, BLUE, MID, PALE, RUST = "#172d49", "#345d8a", "#86a0bb", "#c5d2df", "#b4532a"
root = __file__.rsplit("/scripts/", 1)[0]
d = pd.read_csv(sys.argv[1]).dropna(subset=["prg6m", "surv6m"])
doctors = json.load(open(f"{root}/data/fifty.json"))["answers"]
model = (d.surv6m * 100).round().astype(int).value_counts().to_dict()

def bars(width, up, down, mid, left=0, on=None):
    step = (width - 2 * left) / 101
    a = "".join(f'<rect x="{left + i * step + step * .14:.1f}" y="{mid - n * up:.1f}" width="{step * .72:.1f}" height="{n * up:.1f}"{" class=on" if i == on else ""} data-i="{i}"/>' for i, n, _ in doctors)
    b = "".join(f'<rect x="{left + i * step + step * .14:.1f}" y="{mid + 3:.1f}" width="{step * .72:.1f}" height="{n * down:.1f}"/>' for i, n in sorted(model.items()))
    return a, b

a, b = bars(1000, .27, .27, 320)
ticks = "".join(f'<text x="{(i + .5) * 1000 / 101:.0f}" y="475" text-anchor="{"start" if i == 0 else "end" if i == 100 else "middle"}">{i}{"%" if i in (0, 100) else ""}</text>' for i in (0, 25, 50, 75, 100))
data = json.dumps([[i, n, k, int(model.get(i, 0))] for i, n, k in doctors] + [[i, 0, 0, int(n)] for i, n in model.items() if i not in {x[0] for x in doctors}], separators=(",", ":"))
open(f"{root}/_includes/fig/fifty.html", "w").write(f'''<figure class="wide panel field f-pale" data-fig="fifty" data-counts="{data}">
<label>Chance of living six months <output>50%</output><input type="range" min="0" max="100" value="50" aria-label="Chance of living six months"></label>
<svg class="fig fifty" viewBox="0 0 1000 480" role="img" aria-label="Two histograms of the same 7,472 patients. The physicians' estimates stand in tall separate bars at multiples of ten. The model's hang below them in a smooth low curve.">
<g class="doctors">{a}</g><g class="machine">{b}</g><path class="base" d="M0 321.5H1000"/><path class="here" d="M0 0"/>
<text x="0" y="22">What physicians wrote</text><text class="low" x="0" y="438">What the model said</text>{ticks}</svg>
<p class="reads" role="status">1,100 patients were given 50% by their physician. Of those, 54% were alive six months later.</p>
<figcaption>The same 7,472 patients, counted twice. Answers are rounded to the nearest whole per cent for the chart.</figcaption>
</figure>
''')
def plate(name, body, box="0 0 600 420"):
    open(f"{root}/assets/img/plates/{name}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}">{body}</svg>\n')
a, b = bars(600, .27, .27, 310)
plate("fifty", f'<g fill="{INK}">{a}</g><g fill="{MID}">{b}</g>'.replace("data-i", "id").replace('id="', 'data-n="'))
r = random.Random(8); pts = [(r.gauss(0, 1), r.gauss(0, 1)) for _ in range(170)]
far = set(sorted(range(170), key=lambda i: -math.hypot(*pts[i]))[:17])
plate("anomalies", "".join(f'<circle cx="{300 + 88 * x:.1f}" cy="{210 + 66 * y:.1f}" r="{8 if i in far else 6}" fill="{RUST if i in far else MID}"/>' for i, (x, y) in enumerate(pts)))
plate("nothing", "".join(f'<rect x="{12 + 24 * (i % 24)}" y="{12 + 24 * (i // 24)}" width="14" height="14" fill="{INK if i < 400 else "none"}" stroke="{INK}" stroke-width="1.5"/>' for i in range(408 - 8)) + f'<rect x="{12 + 24 * 16}" y="{12 + 24 * 16}" width="14" height="14" fill="none" stroke="{RUST}" stroke-width="3"/>')

# The mark of Residuals: what physicians said against what happened, with the distance to the line drawn in.
g = d.assign(p=1 - d.prg6m, died=(d.death == 1) & (d["d.time"] <= 180)); g = g.assign(b=(g.p * 20).round() / 20).groupby("b").agg(p=("p", "mean"), y=("died", "mean"), n=("p", "size"))
X = lambda v: 20 + 1360 * v
Y = lambda v: 440 - 410 * v
m = f'<path class="line" d="M{X(0)} {Y(0)}L{X(1)} {Y(1)}"/>' + "".join(f'<path class="stick" d="M{X(q.p):.1f} {Y(q.p):.1f}V{Y(q.y):.1f}"/>' for q in g.itertuples()) + "".join(f'<circle cx="{X(q.p):.1f}" cy="{Y(q.y):.1f}" r="{4 + math.sqrt(q.n) / 4:.1f}"/>' for q in g.itertuples())
open(f"{root}/_includes/fig/mark.html", "w").write(f'<svg class="mast" viewBox="0 0 1400 480" aria-hidden="true">{m}</svg>\n')
print(g)
