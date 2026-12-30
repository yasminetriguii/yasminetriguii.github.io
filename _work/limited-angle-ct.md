---
title: "Limited-angle CT"
order: 5
description: "CT reconstruction from 30 to 90 degrees of real X-ray data, written from scratch in MATLAB without training data."
lead: "How much of an image can you recover when the scanner only sees part of the circle?"
tools: "MATLAB R2024b."
repo: "https://github.com/yasminetriguii/limited-angle-ct-matlab"
figure: "ct"
caption: "One test object from the Helsinki Tomography Challenge 2022. Measurements by Meaney, Silva de Moura, Juvonen and Siltanen, CC BY 4.0."
report: "https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/docs/report/limited_angle_ct_report.pdf"
---

## Problem

Breast tomosynthesis, X-ray arms beside an operating table and circuit board inspection share a limit. Part of the circle is blocked. The standard algorithm then fills the image with streaks, and more computing does not help, because an edge that no measured ray touches side-on leaves almost no trace in the data.

## Approach

What the data cannot supply has to come from knowledge about the object. Here that knowledge is short enough to write down: a round disc, one material, with holes. The method finds the disc from the rays that graze it, then solves for an image that fits the measurements, has short edges and takes only two values.

## Architecture

The scanner model is built from scratch as a sparse matrix with an exact adjoint. A calibration step corrects for the way X-ray beams harden as they pass through material. The reconstruction runs on a coarse grid first and is refined at 512 by 512 pixels.

## What went wrong

The first parameter search was thrown away. Its scores looked good, but 60-degree scans did no better than 30-degree scans, which should not happen. Some of the arcs ran past 360 degrees and had been silently cut, in one case to 10 degrees. The code now rejects such an arc and a test covers it.

## Outcome

Scores are out of 3, for three test objects at each level.

| Range | 90° | 70° | 50° | 30° |
|---|---|---|---|---|
| Standard method | 1.962 | 1.903 | 1.559 | 0.851 |
| Third place | 2.934 | 2.923 | 2.841 | 2.178 |
| **This work** | **2.951** | **2.939** | **2.855** | **2.330** |
| Second place | 2.987 | 2.963 | 2.943 | 2.405 |
| First place | 2.959 | 2.932 | 2.926 | 2.410 |

It scores above third place at all seven levels. The errors also sit where the theory says they must. Where a ray touches the edge side-on, 96% of the boundary is within half a millimetre. For the least visible directions it is 18%.

![All 21 test reconstructions, three at each of seven angular ranges. Errors are marked in colour and grow as the range shrinks.](/assets/img/ct-gallery.webp){: srcset="/assets/img/ct-gallery-small.webp 900w, /assets/img/ct-gallery.webp 1797w" sizes="(min-width: 60rem) 70vw, 92vw" width="1797" height="932" loading="lazy" .wide}

## Limits

The comparison is retrospective, because challenge teams could not see the test scans. The two trained networks are still ahead overall. Edges outside the visible range are filled in by the method’s assumptions, so they can look clean and still be wrong.
