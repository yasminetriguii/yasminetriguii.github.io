---
key: "zoned-cold-plate"
title: "Zoned cold plate"
order: 7
description: "A liquid cold plate for a 1,200 W accelerator, with separate channel patterns over the processor and the memory. In progress."
lead: "An AI accelerator puts a hot processor beside cooler memory under one cold plate. This design gives each its own cooling channels."
finding: "Lets coolant arrive 3.0 °C warmer at a 1,200 W load, in simulation."
significance: "Warmer supply water means less energy spent on chilling. Sizing the channels separately sends more of the flow to where the heat is. The design is in progress, since its flow simulations have to be repeated with a stronger cover."
tools: "SOLIDWORKS 2025, Flow Simulation, VBA"
repo: "https://github.com/yasminetriguii/zoned-cold-plate"
figure: "plate"
plate: "/assets/img/plate-zoned.webp"
caption: "The two base designs. Only the channels over the memory change."
report: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/report/cold_plate_technical_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/report/cold_plate_technical_report.pdf"}
  - {name: "CAD files", url: "https://github.com/yasminetriguii/zoned-cold-plate/tree/main/cad"}
  - {name: "Simulation results", url: "https://github.com/yasminetriguii/zoned-cold-plate/tree/main/results"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/DEVELOPMENT_LOG.md"}
---

## Status

In progress. The thermal design is simulated and the mounting flange has been revised. The flow simulations have to be repeated with the revised cover. No prototype has been built.

## Problem

Evenly spaced channels send the memory more coolant than its heat needs. If the two regions have different patterns under the same pressure, more of the flow goes to the processor. The measure of success is how warm the incoming coolant can be while the processor stays under 105 °C and the memory under 95 °C.

## Approach

A full fluid simulation is too slow to search hundreds of shapes. A fast finite-difference model did the searching, and three-dimensional simulation then checked the two best designs. Where the two disagree, the simulated number is the one reported.

## Mathematics

The fast model couples heat conduction in the copper with coolant that warms along each channel. All channels share one pressure drop, so each zone draws flow according to its resistance. The main relations are the laminar pressure drop and the overall coolant temperature rise:

{% include math/plate-flow.html %}

Friction and heat transfer use the Shah and London fits for rectangular ducts. At the chosen design the processor channels run at a Reynolds number of 179, well inside laminar flow.

## Implementation

The model runs as a SOLIDWORKS macro and searches channel widths, fins, depth and base thickness. The parts are parametric, so either design can be rebuilt by changing two variables. Flow Simulation solved each design with about 0.8 million cells, and the mounting load was checked separately.

![Exploded view of the cold plate over the processor, stiffener and backplate.](/assets/img/plate-exploded.webp){: width="590" height="675" loading="lazy"}

## Validation

The two methods agree on processor temperature within 1.3 °C and on memory temperature within 3.1 °C. The simulation gives a higher pressure drop, because the fast model has no ports or plenums. This compares two calculations and is not an experimental test.

## Results so far

| Simulated at 1,200 W and 2 litres a minute | Uniform | Zoned |
|---|---|---|
| Processor peak at 40 °C supply | 102.9 °C | 99.9 °C |
| Memory peak at 40 °C supply | 81.0 °C | 85.2 °C |
| Warmest usable supply | 42.1 °C | 45.1 °C |
| Pressure drop | 2.46 kPa | 3.69 kPa |

Zoning gains 3.0 °C of supply temperature for 50% more pressure drop. The fast model had predicted 4.7.

## What went wrong

The optimizer kept choosing the thickest base it was allowed. The model had left out conduction through the base, which is worth about 17 °C at 4 mm. With that included the best base became the thinnest one, and every earlier number was discarded.

The original 1.5 mm flange was then found to exceed the yield stress of the copper at the screw load. A 4 mm flange brings the peak from 303 MPa to 62.

## Limits

Chip powers, sizes and contact resistances are assumptions. No mesh sensitivity study has been run.
