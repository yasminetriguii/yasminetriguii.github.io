---
key: "gpu-hall-layout"
title: "Nearly half the cable was a choice"
name: "GPU hall layout"
order: 6
about: [optimization, data-centres, verification]
lab: hall
essay: "a-hundred-millimetres-of-concrete"
description: "Rack placement and cable routing for a 127-node GPU cluster, solved and audited inside AutoCAD."
lead: "An AI cluster needs a great deal of cable, and it is easy to assume the hardware dictates how much. In this hall, the floor plan was responsible for almost half of it."
finding: "Cables over the recommended length went from 111 to none, without moving an aisle."
significance: "NVIDIA’s design guide says how long a cable may be. It does not say how much cable the floor plan is responsible for, which struck me as the more useful thing to know. I set the problem in a hall with six awkward columns, solved it inside AutoCAD, and wrote a separate auditor that reads the finished drawing without trusting the solver. The auditor found a cable tray running straight through a column."
tools: "AutoLISP, AutoCAD 2023"
repo: "https://github.com/yasminetriguii/gpu-hall-layout"
plate: "/assets/img/plates/hall.svg"
caption: "Drawn from the project’s rack schedule. The four tints mark the server groups, the darkest racks hold the network switches and the grey squares are columns. Real cables follow overhead trays, so the straight lines show which rack connects to which switch."
evidence:
  - {name: "Results summary", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/results/summary.csv"}
  - {name: "Data dictionary and sources", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/docs/DATA_DICTIONARY.md"}
  - {name: "Drawings", url: "https://github.com/yasminetriguii/gpu-hall-layout/tree/main/drawings"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/gpu-hall-layout/blob/main/DEVELOPMENT_LOG.md"}
---

NVIDIA’s design guide for the DGX H100 SuperPOD allows 50 metres on its multimode links and recommends 30. Rack positions, meanwhile, are often settled by convention. I wanted to know what that convention costs, so I set up a test case: a 24 by 18 metre hall, interrupted by six structural columns, that must hold 127 servers and eight network racks.

## Eight racks instead of 135

My first idea was to let simulated annealing move all 135 racks at once. It would have run, and there would have been no good way of telling whether the answer was any good.

Splitting the problem changed that. Once the eight network racks are fixed, placing the servers is an assignment problem, and assignment problems can be solved exactly. The random search is left with eight racks to move and an exact answer waiting inside every step.

## The optimization

For network rack positions *P*, let *L*<sub>*i*</sub>(*P*) be the switch that server *i* must reach and *d* the cable length along the trays. The layout solves

{% include math/hall-assignment.html %}

The inner minimum is a transportation problem, solved by cancelling negative cycles. The outer one uses simulated annealing. Before either begins, a dynamic program lines the rows up against the column grid to find how many rack positions the hall can hold. I had expected that step to show a gain from shifting the rows. It showed that the conventional spacing already gives the most positions six rows can have, so convention was right about that part.

## An auditor that does not trust the solver

Everything is written in AutoLISP and runs inside the drawing. The solver places racks and trays, draws the finished plan with dimensions and exports the schedules. A second program then starts from the drawing alone. It reads back the racks, trays and columns, routes every cable again with Dijkstra’s algorithm and checks twelve design rules.

It justified itself almost immediately. The tightest layout passed the solver and failed the audit, because a cable tray ran straight through a line of columns. The solver had placed trays at a fixed distance from the racks and had never been told that columns were solid. I changed the tray rule and solved that layout again from the start.

| Layout | Installed cable | Cables over 30 m | Audit |
|---|---|---|---|
| Racks in reading order | 42,460 m | 111 | Fails one rule |
| Network racks moved to mid-row | 39,644 m | 60 | Fails one rule |
| Rack positions optimized | 28,913 m | 0 | 12 of 12 |
| Racks and cross trays optimized | 21,708 m | 0 | 12 of 12 |

The best layout uses 48.9% less cable with the aisles exactly where they were. Solver and audit totals agree to 0.1 metres on all five layouts, and none of 24,875 rack swaps shortened a finished one. Eighteen boundary tests, most of them a millimetre either side of a rule, all gave the right verdict.

## A hundred millimetres of concrete

I added a check on column size late in the project as a sanity test, and it turned out to be one of the more important results. With columns of 600 mm where I had assumed 500, the six rows drop to 125 rack positions and the cluster no longer fits. A detail that belongs to the structural engineer decides whether the network engineer’s problem has a solution.

<figure class="wide">
<img src="/assets/img/evidence/hall-tray.webp" width="1270" height="927" loading="lazy" alt="AutoCAD window showing a plan of the hall in which a horizontal cable tray passes through a line of columns.">
<figcaption>The first drawing of the final layout in AutoCAD, with the tray running through the columns. The auditor found it.</figcaption>
</figure>

## What the drawing leaves out

The hall is synthetic, and airflow, power, floor loading and fire code are not assessed. The search does not prove that the best layout found is the best possible one. Pulling the network racks together also has a cost that cable length cannot express, since a single leak or power fault could now reach more of them.
