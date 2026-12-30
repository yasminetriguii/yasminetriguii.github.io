---
key: "limited-angle-ct"
title: "Limited-angle CT"
order: 2
description: "CT reconstruction from 30 to 90 degrees of real X-ray data using total variation and convex optimization, without training data."
lead: "Reconstructing the inside of an object from X-rays when most of the circle around it is out of reach."
finding: "Outscored the third-placed Helsinki challenge entry at all seven levels, with no training data."
significance: "When a scanner cannot circle its subject, part of the image never reaches the data and more computing cannot bring it back. This method supplies the missing part from a short, explicit description of the object, and its errors fall where the theory says they should."
tools: "MATLAB R2024b"
repo: "https://github.com/yasminetriguii/limited-angle-ct-matlab"
figure: "ct"
plate: "/assets/img/ct-method-small.webp"
caption: "One test object from the Helsinki Tomography Challenge 2022. Measurements by Meaney, Silva de Moura, Juvonen and Siltanen, CC BY 4.0."
report: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/report/limited_angle_ct_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/report/limited_angle_ct_report.pdf"}
  - {name: "Full derivations", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/MATHEMATICS.md"}
  - {name: "Benchmark scores", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/results/benchmark_levels.csv"}
  - {name: "Ablation study", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/results/ablation.csv"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/DEVELOPMENT_LOG.md"}
---

## Problem

Breast tomosynthesis, X-ray arms beside an operating table and circuit board inspection share a limit. Part of the circle is blocked. The standard algorithm then fills the image with streaks.

The difficulty is mathematical. An edge that no measured ray touches side-on leaves almost no trace in the data. For a 30-degree arc, fewer than half of the image components change the measurements by more than 1% of the strongest one. The rest has to come from knowledge about the object.

## Approach

Neural networks can learn that knowledge from examples. Here it is short enough to write down, as a round disc of one material with holes in it. Stating the assumption openly has a cost in accuracy against the best trained networks. The gain is that every part of the result can be traced to the data or to a named assumption.

The method finds the disc from the rays that graze it, then searches for an image that agrees with the measurements, has short edges and takes only two values. All settings were fixed on separate teaching scans before the test set was scored.

## Mathematics

The reconstruction *x* minimizes three terms. They measure disagreement with the data, edge length weighted by direction, and distance from a two-valued image:

{% include math/ct-objective.html %}

The first two terms are convex and are solved by the primal-dual hybrid gradient method with diagonal step sizes. The third is concave, so it is replaced by its tangent and tightened in stages, which guarantees that the objective never increases. Microlocal analysis gives the edge directions ν that an arc from θ<sub>1</sub> to θ<sub>2</sub> can show:

{% include math/ct-visible.html %}

## Implementation

The scanner model is written from scratch as a sparse matrix with an exact adjoint, using Joseph’s method. X-ray beams harden as they pass through material, so a calibration step fits that curve and the disc geometry together by variable projection. The reconstruction runs on a 256 by 256 grid and is refined at 512 by 512.

## Validation

Filtered backprojection with this scanner model matches the organizers’ full-scan image with a correlation of 1.0000. The calibrated disc radius is 34.859 mm, against 34.866 mm in a reference that the fit never saw. Thirteen unit tests compare each component with an exact answer.

The errors also sit where the theory puts them. For edges the arc can see, 96% of the boundary is within half a millimetre. For the least visible directions the figure is 18%.

## Results

Scores are out of 3, for three test objects at each level.

| Range | 90° | 70° | 50° | 30° |
|---|---|---|---|---|
| Standard method | 1.962 | 1.903 | 1.559 | 0.851 |
| Third place, model-based | 2.934 | 2.923 | 2.841 | 2.178 |
| **This work** | **2.951** | **2.939** | **2.855** | **2.330** |
| Second place, model and network | 2.987 | 2.963 | 2.943 | 2.405 |
| First place, trained network | 2.959 | 2.932 | 2.926 | 2.410 |

![All 21 test reconstructions, three at each of seven angular ranges. Errors are marked in colour and grow as the range shrinks.](/assets/img/ct-gallery.webp){: srcset="/assets/img/ct-gallery-small.webp 900w, /assets/img/ct-gallery.webp 1797w" sizes="(min-width: 60rem) 70vw, 92vw" width="1797" height="932" loading="lazy" .wide}

## What went wrong

The first parameter search was thrown away. Its scores looked good, but 60-degree scans did no better than 30-degree scans, which should not happen. Some arcs ran past 360 degrees and had been silently cut, in one case to 10 degrees. The code now rejects such an arc and a test covers it.

## Limits

The comparison is retrospective, because challenge teams could not see the test scans. The two trained networks are still ahead overall. Edges outside the visible range are filled in by the assumptions, so they can look clean and still be wrong.
