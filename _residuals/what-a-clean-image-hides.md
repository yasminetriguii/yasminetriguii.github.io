---
title: "Be suspicious of the clean edge"
deck: "The CT scanner was worked out in the spare time of a Cape Town physicist, and almost nobody wrote to ask about it. One who did wanted to X-ray a mountain."
summary: "When a scanner sees only part of the circle, some edges leave no trace in its data. A good reconstruction draws them anyway, as crisply as all the others."
date: 2026-12-30
revised: 2026-12-31
order: 7
project: limited-angle-ct
thumb: /assets/img/ct-split.webp
topics: "Medical imaging, inverse problems"
about: [inverse-problems, medical-imaging, uncertainty]
lab: scan
problem: hexagon
related: right-about-different-people
---

In 1963 a physicist called Allan Cormack put a disc of aluminium and plastic between a radioactive source and a detector, and spent two days measuring how much radiation came through it from different directions. From those measurements he calculated what was inside. It was one of the first working demonstrations of what would become the CT scan.

He published it, and then waited for the mail. There was, he recalled in his Nobel lecture sixteen years later, virtually no response. The most interesting request for a copy came from the Swiss Centre for Avalanche Research. If a source or a detector could be placed inside a mountain, the method might show how the snow was lying on top of it.[^cormack]

It was a perceptive letter. The Swiss had understood the mathematics and also spotted its weakness, since you can walk all the way around an aluminium disc. You can't walk all the way around a mountain.

## Three quarters of the way round

A scan in a hospital works because the machine circles the patient. Often it can't. An arm for breast imaging swings through a limited arc. A scanner in an operating theatre has to share the room with a table and a surgeon. When some directions are missing, the standard calculation smears the picture along the beams it did get, and the natural hope is that a better calculation would clean it up.

It will. The picture can be made perfectly clean. What it can't be, in certain places, is known to be right, and the places are settled before anyone chooses a method.

The reason is almost physical. An X-ray measurement adds up everything along a line. Slide the line sideways across an object, and the total changes smoothly, with one exception, which is when the line runs *along* an edge. At that instant a whole length of material enters or leaves the sum at once. An edge that no ray ever runs along produces no such moment. It leaves only a smooth change that a thousand other shapes could have caused.

{% include fig/edges.html %}

So for any arc you can list the edges that will be visible before switching the machine on. With 30 degrees of data, they are little more than a fifth of the possible directions. The others aren't blurred or faint. Whatever you see there has been supplied by someone.

<details class="working"><summary>The precise statement</summary>
<p>If the measured directions run from θ<sub>1</sub> to θ<sub>2</sub>, the visible edges are those whose perpendicular direction ν satisfies</p>
{% include math/ct-visible.html %}
<p>The extra β, about 4.9 degrees, is there because this scanner's rays fan out from a point. The result belongs to microlocal analysis, and the standard reference is Quinto's paper of 1993.<sup><a href="https://doi.org/10.1137/0524069">SIAM J. Math. Anal. 24(5)</a></sup></p>
</details>

## Owning up to the guess

"Someone" is the right word, because the missing edges are filled in by an assumption, and assumptions have authors.

In 2022 a group in Helsinki invited people to reconstruct plastic discs with holes in them from very little data.[^htc] The leading entries used neural networks that had been shown a great many similar objects. What those networks assume is spread across millions of numbers and can't be written down. They are extremely good.

I tried the opposite, an assumption short enough for an index card. *The object is a disc of one material, with holes in it.* Among all the pictures that fit the measurements, the program looks for one made of only two values, with short boundaries. It has seen no examples of anything. It finished ahead of the third-placed team at all seven angular ranges, and behind the best two.

The index card has an advantage beyond honesty. If you know what was assumed, you can work out where it will be wrong, and go and check.

I measured how far each reconstructed edge was from the true one, and sorted them by direction. Along edges that some ray had grazed, 96 per cent of the boundary was within half a millimetre. For the edges farthest out of view it was 18 per cent.

<figure class="wide">
<img src="/assets/img/ct-gallery.webp" srcset="/assets/img/ct-gallery-small.webp 900w, /assets/img/ct-gallery.webp 1797w" sizes="(min-width: 60rem) 70vw, 92vw" width="1797" height="932" loading="lazy" alt="All 21 reconstructions, three at each of seven angular ranges, with errors marked in colour. The errors grow as the range shrinks.">
<figcaption>All 21 test objects, from 90 degrees of data down to 30. The marked pixels are wrong. The wrong edges are exactly as sharp as the right ones.</figcaption>
</figure>

Look at the bottom of that figure for a while. The method is only allowed two values, plastic and air, so every edge it draws is a perfect one. Where rays ran along the edge, its position was dictated by evidence. Where they didn't, it was dictated by a taste for short boundaries, with nothing in the data to object. The two kinds are drawn in the same ink.

A blurry image is at least candid. It shows you roughly where it has stopped knowing.

## The curve that bent the wrong way

There was a second lesson in the scanner, in the part of the work that is usually dismissed as calibration.

An X-ray beam is a mixture of energies, and the weaker ones are absorbed first. Double the thickness of plastic and the signal rather less than doubles. To turn signals into thicknesses you need that curve, and to measure the curve you need the size of a test disc, which had to be worked out from the same signals.

The first attempt gave a disc, a curve and a decent fit. It also said that thin plastic absorbs less for each millimetre than thick plastic does. For a mixed beam this can't happen, and the reason is lovely. The bend in the curve equals minus the variance of something:

<p class="display">p″(L) = −Var<sub>L</sub>(μ) ≤ 0</p>

A variance can't be negative, so the curve can only bend one way, whatever the beam and whatever the plastic. This one had bent the other.

Allowing only curves that a variance permits gave a radius of 34.859 millimetres. The reference value, which the procedure had never been shown, was 34.866. No extra measurements were taken. The data had been quite content with an impossible answer, and more of the same data would have been content with it too.

## Fifty years on

Cormack found out in the early 1970s that he hadn't been first. The mathematics had been published in 1917 by Johann Radon, and then rediscovered by statisticians, by radio astronomers and by people studying viruses, mostly unaware of one another. He shared the Nobel Prize in 1979 with Godfrey Hounsfield, who had built the machine.

His lecture doesn't say whether anything came of the Swiss idea. The difficulty they had put their finger on is still there. If you can only look from one side, some of what you see will be snow, and some of it will be what you expected snow to look like.

You can cut your own holes and choose your own arc [in the laboratory](/lab/scan/). Try three horizontal slots, and then turn the scanner by ninety degrees.

[^cormack]: A. M. Cormack, [Early two-dimensional reconstruction and recent topics stemming from it](https://www.nobelprize.org/uploads/2018/06/cormack-lecture.pdf), Nobel lecture, 8 December 1979.
[^htc]: A. Meaney, F. Silva de Moura, M. Juvonen and S. Siltanen, [Helsinki Tomography Challenge 2022 open tomographic dataset](https://doi.org/10.5281/zenodo.8041800), CC BY 4.0.
