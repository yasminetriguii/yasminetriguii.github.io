---
title: "Be suspicious of the clean edge"
deck: "When a scanner sees only part of the circle, some edges leave no trace in its data. A good reconstruction will draw them anyway, and they may be the neatest lines in the picture."
summary: "Which edges a partial CT scan can see is decided by geometry before any algorithm is chosen. That makes it possible to predict where an image will be wrong."
date: 2026-12-30
order: 4
field: cobalt
project: limited-angle-ct
thumb: /assets/img/ct-method-small.webp
topics: "Inverse problems, medical imaging"
---

A CT scan works by taking X-ray measurements from every direction and solving for the object that would explain them. The mathematics behind this is over a century old and very satisfactory, provided that "every direction" means what it says.

Often it cannot. A breast imaging arm swings through a limited arc. An X-ray machine beside an operating table has to share the space with the table. When the directions run out, the standard algorithm smears its picture along the beam, and the natural assumption is that a cleverer algorithm would clean it up.

A cleverer algorithm will certainly produce a cleaner picture. Whether it is a truer one depends on something settled much earlier.

## An edge has to be grazed

An X-ray measurement adds up all the material along a line. Slide that line gradually across an object and the total changes gradually too, except at one kind of moment, which is when the line runs along an edge. Pass a ray across an edge at right angles and the measurement barely notices.

So an edge announces itself only to rays that travel along it. This has a precise form in a branch of mathematics called microlocal analysis.[^quinto] If the measured directions run from θ<sub>1</sub> to θ<sub>2</sub>, the visible edges are those whose perpendicular direction ν satisfies

{% include math/ct-visible.html %}

The extra β of about 4.9 degrees is there because this scanner's rays fan out from a point. Everything outside the interval is invisible. It isn't faint or blurred. The data are simply not sensitive to it.

Try it. The object is a disc with holes, like the ones I worked with, and the solid parts of each outline are the edges that the chosen arc can see.

{% include fig/edges.html %}

At 30 degrees, about 40 of the 180 possible edge directions are visible, and the rest have to come from somewhere else. A related measurement says the same thing in the language of linear algebra. For that arc, fewer than half of the independent components of the image change the data by more than one percent of what the strongest one does.

## Confessing the assumption

"Somewhere else" means prior knowledge, and the only choice is whether to admit to it. The teams that led the Helsinki Tomography Challenge in 2022, whose data I used,[^htc] trained neural networks on examples of similar objects. The networks learned what discs with holes tend to look like. They are very good, and the best two are still ahead of anything I managed.

I wanted an assumption that could be written on an index card, so mine reads: *the object is a disc of one material, with holes in it*. The reconstruction looks for an image that fits the measurements, has short edges, and is made of two values only. Without having seen a single training example, it scored above the third-placed entry at all seven angular ranges.

There is a cost to working this way. It is also what makes the next part possible, because when you know what you assumed, you can work out where it will hurt.

## The errors were where they were supposed to be

I measured the distance from every true hole edge to the reconstructed one, and grouped the results by the direction of the edge. Where a measured ray had grazed the edge, 96% of the boundary was within half a millimetre. The proportion then fell steadily as the edges turned away from the measured range, and for the least visible directions it was 18%.

<figure class="wide">
<img src="/assets/img/ct-gallery.webp" srcset="/assets/img/ct-gallery-small.webp 900w, /assets/img/ct-gallery.webp 1797w" sizes="(min-width: 60rem) 70vw, 92vw" width="1797" height="932" loading="lazy" alt="All 21 reconstructions, three at each of seven angular ranges, with errors marked in colour. The errors grow as the range shrinks.">
<figcaption>All 21 test objects, from 90 degrees of data down to 30. The marked pixels are wrong. The wrong edges are exactly as sharp as the right ones.</figcaption>
</figure>

This matters more than the scores. The theory says where the information is missing, and the mistakes were found in that place.

It also explains why a clean image deserves suspicion. The method produces only two values, material and air, so every edge in the picture is equally sharp whether or not anything was measured there. Where the scanner could see, the position of an edge is decided by data. Where it could not, the position is decided by a preference for short, tidy boundaries, with no evidence present to argue the point. Nothing in the image itself tells you which kind of edge you are looking at.

## A curve that could not exist

The calibration of the scanner has its own small lesson. X-ray beams contain many energies, and the softer ones are absorbed first, so the beam "hardens" on its way through. Double the thickness and you get rather less than double the signal. To convert signal into thickness you need that curve, and to measure the curve you need to know the size of the calibration disc, which has to be estimated from the same signal.

My first attempt estimated the disc and then the curve. The fit was decent. The curve, however, said that thin material absorbs less per millimetre than thick material does. For a beam with a mixture of energies that is impossible, and there is a neat reason. If *p*(*L*) is the signal after a thickness *L*, then

<p class="display">p″(L) = −Var<sub>L</sub>(μ) ≤ 0</p>

The bend in the curve is minus the variance of the absorption coefficient across the energies still present in the beam. A variance cannot be negative, so the curve can bend only one way. Mine bent the other.

The second attempt alternated between disc and curve, and the estimated radius wandered from 34.9 to 36.1 mm without settling. The third fitted both together, restricting the curve to shapes that a variance allows. It gave 34.859 mm. A reference that the procedure had never seen says 34.866.

The physics was more useful as a constraint than any amount of extra data would have been, because the data had been perfectly happy with an answer that could not be true.

## Things I left alone

The third term in the method pushes pixels towards pure material or pure air. On the teaching scans it helped at every range. On the test scans it helped at 30 degrees and slightly hurt from 40 to 90. I could have switched it off for the wider arcs and collected a better score, but that would have meant tuning the method on the exam, so the number stands.

The gallery also contains a failure I did not foresee. On two of the objects, thin crescents were shaved off the rim of the disc. My formulation places no penalty on an edge at the rim, so removing a crescent costs nothing there, and the optimizer noticed before I did.

[^quinto]: E. T. Quinto, [Singularities of the X-ray transform and limited data tomography in R² and R³](https://doi.org/10.1137/0524069), *SIAM Journal on Mathematical Analysis* 24(5), 1993.
[^htc]: A. Meaney, F. Silva de Moura, M. Juvonen and S. Siltanen, [Helsinki Tomography Challenge 2022 open tomographic dataset](https://doi.org/10.5281/zenodo.8041800), CC BY 4.0.
