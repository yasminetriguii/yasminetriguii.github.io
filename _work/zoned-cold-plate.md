---
title: "Zoned cold plate"
order: 7
description: "A liquid cold plate for a 1,200 W accelerator, with separate channel patterns over the processor and the memory. In progress."
lead: "An AI accelerator puts a hot processor beside cooler memory, under one cold plate. Should they share the same channels?"
tools: "SOLIDWORKS 2025, Flow Simulation, VBA."
repo: "https://github.com/yasminetriguii/zoned-cold-plate"
figure: "plate"
caption: "The two base designs. Only the channels over the memory change."
report: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/report/cold_plate_technical_report.pdf"
---

## Status

In progress. The thermal design is simulated and the mounting flange has been revised. The flow simulations have to be repeated with the revised cover. No prototype has been built.

## Problem

Evenly spaced channels send the memory more coolant than its heat needs. If the two regions have different patterns under the same pressure, more of the flow goes to the processor. The measure of success is how warm the incoming coolant can be while the processor stays under 105 °C and the memory under 95 °C.

## Approach

A fast plate model, written as a SOLIDWORKS macro, searched channel widths, fins, depth and base thickness. The two best designs were then modelled in full and solved in Flow Simulation with about 0.8 million cells each. The mounting load was checked separately.

![Exploded view of the cold plate over the processor, stiffener and backplate.](/assets/img/plate-exploded.webp){: width="590" height="675" loading="lazy"}

## What went wrong

The optimizer kept choosing the thickest base it was allowed. The model had left out conduction through the base, which is worth about 17 °C at 4 mm. With that included, the best base became the thinnest one, and every earlier number was discarded.

The original 1.5 mm flange was then found to exceed the yield stress of the copper at the screw load. A 4 mm flange brings the peak from 303 MPa to 62.

## Results so far

| Simulated at 1,200 W and 2 litres a minute | Uniform | Zoned |
|---|---|---|
| Processor peak at 40 °C supply | 102.9 °C | 99.9 °C |
| Memory peak at 40 °C supply | 81.0 °C | 85.2 °C |
| Warmest usable supply | 42.1 °C | 45.1 °C |
| Pressure drop | 2.46 kPa | 3.69 kPa |

Zoning gains 3.0 °C of supply temperature for 50% more pressure drop. The fast model had predicted 4.7, and the simulated figure is the one reported.

## Limits

Chip powers, sizes and contact resistances are assumptions. No mesh sensitivity study has been run.
