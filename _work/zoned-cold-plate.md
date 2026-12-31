---
key: "zoned-cold-plate"
title: "One cold plate, two very different sources of heat"
name: "Zoned cold plate"
order: 7
about: [thermal-design, ai-hardware, optimization]
essay: "four-errors-that-raised-no-error"
description: "A liquid cold plate for a 1,200 W accelerator, with separate channel patterns over the processor and the memory. In progress."
lead: "An AI accelerator puts a hot processor and cooler memory under the same piece of copper. Most of the design effort went into treating them differently."
finding: "Coolant can arrive 3.0 °C warmer at a 1,200 W load, in simulation. Still in progress."
significance: "Under a single cold plate sit a processor that runs hot and memory that needs far less flow, and uniform channels treat them the same. Giving each its own pattern sends the coolant where the heat is, which allows warmer supply water and less energy spent chilling it. The design is still in progress, because a structural check led me to thicken the cover and the flow simulations have to be repeated."
tools: "SOLIDWORKS 2025, Flow Simulation, VBA"
repo: "https://github.com/yasminetriguii/zoned-cold-plate"
plate: "/assets/img/plate-zoned.webp"
caption: "The two base designs. Only the channels over the memory change."
report: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/report/cold_plate_technical_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/report/cold_plate_technical_report.pdf"}
  - {name: "CAD files", url: "https://github.com/yasminetriguii/zoned-cold-plate/tree/main/cad"}
  - {name: "Simulation results", url: "https://github.com/yasminetriguii/zoned-cold-plate/tree/main/results"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/zoned-cold-plate/blob/main/DEVELOPMENT_LOG.md"}
---

Liquid cooling is often described in terms of how much heat it can remove. For a data centre the more useful figure is how warm the water can be when it arrives, because every degree is a degree that somebody does not have to pay to chill.

Evenly spaced channels work against that. They send the memory more coolant than its heat calls for, while the processor beside it sets the limit for the whole plate. If the two regions have different patterns under the same pressure, more of the flow goes to the processor. I measured success by how warm the incoming coolant could be with the processor under 105 °C and the memory under 95 °C.

This project is still in progress. The thermal design has been simulated and the mounting flange revised, the flow simulations have to be repeated with the revised cover, and no prototype has been built.

## A fast model to search, a slow one to check

A full fluid simulation takes far too long to try hundreds of shapes. I wrote a finite-difference model, which runs as a SOLIDWORKS macro, to search channel widths, fins, depth and base thickness, and then used three-dimensional simulation on the two best designs. Where the two disagree, I report the simulated number.

The fast model couples heat conduction in the copper with coolant that warms along each channel. All channels share one pressure drop, so each zone draws flow according to its resistance. The main relations are the laminar pressure drop and the overall coolant temperature rise:

{% include math/plate-flow.html %}

Friction and heat transfer use the Shah and London fits for rectangular ducts. At the chosen design the processor channels run at a Reynolds number of 179, well inside laminar flow.

![Exploded view of the cold plate over the processor, stiffener and backplate.](/assets/img/plate-exploded.webp){: width="590" height="675" loading="lazy"}

## What zoning buys

| Simulated at 1,200 W and 2 litres a minute | Uniform | Zoned |
|---|---|---|
| Processor peak at 40 °C supply | 102.9 °C | 99.9 °C |
| Memory peak at 40 °C supply | 81.0 °C | 85.2 °C |
| Warmest usable supply | 42.1 °C | 45.1 °C |
| Pressure drop | 2.46 kPa | 3.69 kPa |

Zoning gains 3.0 °C of supply temperature and costs 50% more pressure drop. The fast model had promised 4.7. The two methods agree on processor temperature within 1.3 °C and on memory within 3.1 °C, and the simulated pressure drop is higher because the fast model has no ports or plenums. That is a comparison between two calculations, and it should not be mistaken for an experiment.

## An optimizer with a suspicious preference

For a while the optimizer kept choosing the thickest base it was allowed. An answer pressed against the edge of its range usually means the model is missing a cost, and here it was conduction through the base, worth about 17 °C at 4 mm. Once that was included, the thickest base stopped winning and the thinnest one took its place. I threw out every earlier number.

The second correction was structural. My hand estimate for the original 1.5 mm mounting flange was comfortable. The stress model put the peak at 303 MPa, above the yield strength of the copper. Thickening the flange to 4 mm brings the peak down to 62 MPa, and it is also the reason the flow simulations have to be run again.

<figure>
<img src="/assets/img/evidence/plate-stress.webp" width="1100" height="780" loading="lazy" alt="Simulated stress in the cold plate flange, mostly deep blue with small bright areas at the inner corners.">
<figcaption>Stress in the revised 4 mm flange, simulated in SOLIDWORKS.</figcaption>
</figure>

## Before this could be built

Chip powers, sizes and contact resistances are assumptions, and no mesh sensitivity study has been run. Those come next, along with a check on the cover’s strength under internal pressure.
