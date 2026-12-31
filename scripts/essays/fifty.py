"""Counts behind "What doctors mean by fifty per cent".

Usage: python fifty.py support2.csv
The file is SUPPORT2 from the UCI Machine Learning Repository (CC BY 4.0).
Columns used: prg6m (physician's chance of living six months), surv6m (the
model's), death and d.time (days to death or last contact).
"""
import json
import sys

import pandas as pd

d = pd.read_csv(sys.argv[1]).dropna(subset=["prg6m", "surv6m"])
d["pct"] = (d.prg6m * 100).round(4)
d["lived"] = ~((d.death == 1) & (d["d.time"] <= 180))
whole = lambda k: ((d.pct / k).sub((d.pct / k).round()).abs() < 1e-6).mean()

print("patients", len(d), "distinct physician values", d.pct.nunique(), "model", d.surv6m.nunique())
print(f"multiples of ten {whole(10):.3f}, of five {whole(5):.3f}, whole numbers {whole(1):.3f}")
print("strictly between 50 and 60:", int(((d.pct > 50) & (d.pct < 60)).sum()))
print("not whole:", d.pct[(d.pct - d.pct.round()).abs() > 1e-6].value_counts().head(12).to_dict())
for p in (0, 50, 90, 95, 99, 100):
    g = d[(d.pct - p).abs() < 1e-6]
    print(p, "n", len(g), "lived", int(g.lived.sum()), "died", int((~g.lived).sum()), f"{100 * g.lived.mean():.1f}%")
g = d[(d.pct - 50).abs() < 1e-6]
q = pd.qcut(g.surv6m, 4, labels=False)
print("the 50s by model quarter, share who died:", (100 * (1 - g.lived.groupby(q).mean())).round(1).tolist(), q.value_counts().tolist())
n = d.pct.round().astype(int).value_counts().sort_index()
if len(sys.argv) > 2:
    lived = d.groupby(d.pct.round().astype(int)).lived.agg(["size", "sum"])
    quart = [[int(x) for x in pair] for pair in g.lived.groupby(q).agg(["size", "sum"]).values]
    json.dump({"answers": [[int(i), int(a), int(b)] for i, (a, b) in zip(lived.index, lived.values)], "fifties": quart}, open(sys.argv[2], "w"))
