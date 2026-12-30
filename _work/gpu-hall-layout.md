---
key: "gpu-hall-layout"
title: "GPU hall layout"
order: 6
description: "Rack placement and cable routing for a 127-node GPU cluster, solved and audited inside AutoCAD."
lead: "Fitting a 127-server AI cluster around six structural columns, and finding out how much of its cabling is decided by where the racks go."
finding: "Brought 111 over-length cables down to zero without moving an aisle."
significance: "Cable length limits how a GPU cluster can be built, and rack positions are usually chosen by convention. This project treats them as an optimization problem, solves it inside AutoCAD and has a separate program audit the finished drawing."
tools: "AutoLISP, AutoCAD 2023"
repo: "https://github.com/yasminetriguii/gpu-hall-layout"
figure: "hall"
plate: "/assets/img/plates/hall.svg"
caption: "Drawn from the project’s rack schedule. The four tints mark the server groups, black marks the network racks and burgundy marks the columns. Real cables follow overhead trays, so the straight lines show which rack connects to which switch."
evidence:
  - {name: "Results summary", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/results/summary.csv"}
  - {name: "Data dictionary and sources", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/docs/DATA_DICTIONARY.md"}
  - {name: "Drawings", url: "https://github.com/yasminetriguii/gpu-hall-layout/tree/main/drawings"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/DEVELOPMENT_LOG.md"}
---

## Problem

NVIDIA’s design guide for the DGX H100 SuperPOD allows 50 metres on its multimode links and recommends 30. It does not say how much cable the layout itself is responsible for. The test case is a 24 by 18 metre hall with six columns that must hold 127 servers and eight network racks.

## Approach

An early plan was to anneal all 135 racks at once. Splitting the problem was better. If the eight network racks are fixed, placing the servers is an assignment problem that can be solved exactly, so the random search only has to move eight racks. A search over eight positions with an exact answer inside it is far easier to trust than a search over 135.

## Mathematics

For network rack positions *P*, let *L*<sub>*i*</sub>(*P*) be the switch that server *i* must reach and *d* the cable length along the trays. The layout solves

{% include math/hall-assignment.html %}

The inner minimum is a transportation problem, solved exactly by cancelling negative cycles. The outer one uses simulated annealing. Before either, a dynamic program registers the rows against the column grid to find how many rack positions the hall can hold.

## Implementation

Everything is written in AutoLISP and runs in the drawing. The solver places racks and trays, draws the finished plan with dimensions, and exports schedules. The audit shares no data with the solver. It reads racks, trays and columns back from the drawing, routes every cable again with Dijkstra’s algorithm and checks twelve rules.

## Validation

Eighteen boundary tests, most of them one millimetre either side of a rule, all gave the right verdict. None of 24,875 rack swaps shortened a finished layout. Solver and audit totals agree to 0.1 metres on all five layouts.

## Results

| Layout | Installed cable | Cables over 30 m | Audit |
|---|---|---|---|
| Racks in reading order | 42,460 m | 111 | Fails one rule |
| Network racks moved to mid-row | 39,644 m | 60 | Fails one rule |
| Rack positions optimized | 28,913 m | 0 | 12 of 12 |
| Racks and cross trays optimized | 21,708 m | 0 | 12 of 12 |

The best layout uses 48.9% less cable with no change to the aisles. It also depends on the columns. At 600 mm instead of 500 mm, the six rows drop to 125 rack positions and the cluster no longer fits.

## What went wrong

The tightest layout passed the solver and failed the audit, because a cable tray ran straight through a line of columns. The tray rule was changed and the layout solved again. That one defect justified building the audit as a separate program.

## Limits

The hall is synthetic. Airflow, power, floor loading and fire code are not assessed. The search does not prove that the best layout found is the best possible one, and pulling network racks together also concentrates the risk of a leak or power fault.
