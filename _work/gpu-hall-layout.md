---
title: "GPU hall layout"
order: 3
description: "Rack placement and cable routing for a 127-node GPU cluster, solved and audited inside AutoCAD."
lead: "A 127-server AI cluster has to fit around six structural columns. How much of its cabling is decided by where the racks go?"
tools: "AutoLISP, AutoCAD 2023."
repo: "https://github.com/yasminetriguii/gpu-hall-layout"
figure: "hall"
caption: "Drawn from the project’s rack schedule. Yellow, white and grey mark the four server groups, and black marks the network racks. Real cables follow overhead trays, so the straight lines show which rack connects to which switch."
---

## Problem

NVIDIA’s design guide for the DGX H100 SuperPOD allows 50 metres on its multimode links and recommends 30. It does not say how much cable the layout itself is responsible for. The test case is a 24 by 18 metre hall with six columns that must hold 127 servers and eight network racks.

## Approach

The problem splits in two. If the eight network racks are fixed, assigning the server racks is a transportation problem that can be solved exactly. The search then only has to move eight racks, which simulated annealing does well. An earlier plan to anneal all 135 racks was dropped.

## Architecture

Everything is written in AutoLISP and runs in the drawing. The solver places racks and trays, draws the finished plan with dimensions, and exports schedules. A separate audit shares no data with the solver. It reads the racks, trays and columns back from the drawing, routes every cable again and checks twelve rules.

## What went wrong

The audit earned its place. The tightest layout passed the solver but failed the audit, because a cable tray ran straight through a line of columns. The tray rule was changed and the layout solved again.

AutoLISP also ignores case, so a matrix called W and a list called w turned out to be the same variable.

## Outcome

| Layout | Installed cable | Cables over 30 m | Audit |
|---|---|---|---|
| Racks in reading order | 42,460 m | 111 | Fails one rule |
| Network racks moved to mid-row | 39,644 m | 60 | Fails one rule |
| Rack positions optimized | 28,913 m | 0 | 12 of 12 |
| Racks and cross trays optimized | 21,708 m | 0 | 12 of 12 |

The best layout uses 48.9% less cable with no change to the aisles. Eighteen boundary tests, most of them one millimetre either side of a rule, all gave the right verdict.

The layout is sensitive to the columns. At 600 mm instead of 500 mm, the six rows drop to 125 rack positions and the cluster no longer fits.

## Limits

The hall is synthetic. Airflow, power, floor loading and fire code are not assessed. The search does not prove that the best layout found is the best possible one.
