---
key: "limited-angle-ct"
title: "Rebuilding a scan when most of the circle is missing"
name: "Limited-angle CT"
order: 2
about: [inverse-problems, medical-imaging, numerical-linear-algebra]
lab: scan
essay: "what-a-clean-image-hides"
description: "CT reconstruction from 30 to 90 degrees of real X-ray data using total variation and convex optimization, without training data."
lead: "CT assumes the scanner can travel all the way around its subject. Often it cannot, and what goes missing is lost in a very particular way."
finding: "Ahead of the third-placed challenge entry at all seven angular ranges, with no training data."
significance: "A scanner that cannot travel all the way around an object leaves some edges almost invisible in its data, and extra computing does not bring them back. The strongest entries in the 2022 Helsinki challenge learned from examples how to fill that gap. I wanted to see how far one plainly stated assumption could go, that the object is a disc of a single material with holes in it. It goes a long way, though the two trained networks at the top are still ahead overall."
tools: "MATLAB R2024b"
repo: "https://github.com/yasminetriguii/limited-angle-ct-matlab"
plate: "/assets/img/ct-split.webp"
caption: "One test object from the Helsinki Tomography Challenge 2022. Measurements by Meaney, Silva de Moura, Juvonen and Siltanen, CC BY 4.0."
report: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/report/limited_angle_ct_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/report/limited_angle_ct_report.pdf"}
  - {name: "Full derivations", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/MATHEMATICS.md"}
  - {name: "Benchmark scores", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/results/benchmark_levels.csv"}
  - {name: "Ablation study", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/results/ablation.csv"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/DEVELOPMENT_LOG.md"}
---

Breast tomosynthesis, X-ray arms beside an operating table and circuit board inspection share an inconvenience, which is that something is in the way of the full circle. Given a partial circle, the standard algorithm fills the image with streaks.

It is tempting to treat this as a computing problem, but the information is absent from the start. An edge that no measured ray touches side-on leaves almost no trace in the data. For a 30-degree arc, fewer than half of the image components change the measurements by more than 1% of the strongest one. Whatever fills the rest has to come from knowing something about the object beforehand.

## Saying the assumption out loud

A neural network can absorb that knowledge from examples. I chose to write it down instead, as a round disc of one material with holes in it, partly because it fits in a sentence and partly because it can then be argued with. The price is some accuracy against the best trained networks. In return, every part of the image can be traced either to a measurement or to a named assumption.

The method locates the disc from the rays that graze it, then searches for an image that agrees with the data, has short edges and takes only two values. I used the Helsinki Tomography Challenge 2022 because its organizers published the score of every entry, which meant the comparison would not be against a baseline I had chosen for myself. All settings were fixed on separate teaching scans, and the test set was scored once.

## The objective

The reconstruction *x* minimizes three terms, which measure disagreement with the data, edge length weighted by direction, and distance from a two-valued image:

{% include math/ct-objective.html %}

The first two are convex and are solved by the primal-dual hybrid gradient method with diagonal step sizes. The third is concave, so it is replaced by its tangent and tightened in stages, which guarantees that the objective never increases. Microlocal analysis then says which edge directions ν an arc from θ<sub>1</sub> to θ<sub>2</sub> is able to show:

{% include math/ct-visible.html %}

MATLAB’s fan-beam functions do not expose the matrix an iterative solver needs, so the scanner model is written from scratch as a sparse matrix with an exact adjoint, using Joseph’s method. The reconstruction runs on a 256 by 256 grid and is refined at 512 by 512.

## Three attempts at one radius

X-ray beams harden as they pass through material, so thickness and attenuation are not proportional, and both have to be calibrated. My first attempt fitted the disc and then the beam. The fit looked respectable, but it implied that thin material absorbs less than thick material, which a hardening beam cannot do. The second alternated between the two and wandered without converging. Fitting both together, with the physics imposed as a constraint, gave a radius of 34.859 mm against 34.866 mm in a reference the fit never saw.

## Results

Scores are out of 3, for three test objects at each range.

| Range | 90° | 70° | 50° | 30° |
|---|---|---|---|---|
| Standard method | 1.962 | 1.903 | 1.559 | 0.851 |
| Third place, model-based | 2.934 | 2.923 | 2.841 | 2.178 |
| **This work** | **2.951** | **2.939** | **2.855** | **2.330** |
| Second place, model and network | 2.987 | 2.963 | 2.943 | 2.405 |
| First place, trained network | 2.959 | 2.932 | 2.926 | 2.410 |

![All 21 test reconstructions, three at each of seven angular ranges. Errors are marked in colour and grow as the range shrinks.](/assets/img/ct-gallery.webp){: srcset="/assets/img/ct-gallery-small.webp 900w, /assets/img/ct-gallery.webp 1797w" sizes="(min-width: 60rem) 70vw, 92vw" width="1797" height="932" loading="lazy" .wide}

The scores matter less to me than the location of the errors. Along edges the arc can see, 96% of the boundary is within half a millimetre. For the least visible directions that falls to 18%, which is where the theory said the trouble would be. The scanner model itself was checked against the organizers’ full-scan image, with a correlation of 1.0000, and thirteen unit tests compare each component with an exact answer.

## The search I threw away

My first parameter search produced good scores and one result that made no sense, which was that 60 degrees of data did no better than 30. Plotting the reconstructions showed whole holes displaced along the beam. Some of the arcs ran past 360 degrees and had been silently cut, in one case down to 10 degrees. I discarded the search, made the code reject an arc outside the measured range, and added a test so that it cannot happen quietly again.

## What to distrust

The comparison is retrospective, since challenge teams could not see the test scans. The deeper caution applies to any method of this kind. Edges outside the visible range are drawn by the assumptions, so they can look clean and still be wrong. On two of the test objects the method also removed thin crescents at the rim of the disc, a failure I had not foreseen.
