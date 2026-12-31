---
title: "Scan it from one side"
deck: "Cut holes in a disc, choose how far the scanner may turn, and compare two ways of working out what is inside."
order: 2
about: [inverse-problems, medical-imaging, numerical-linear-algebra]
essay: what-a-clean-image-hides
project: limited-angle-ct
problem: hexagon
tries:
  - "Choose the three slots with an arc of 60°. Then keep the arc the same and change where it starts."
  - "Clear the disc and cut one hole of your own. Which side of it goes wrong first as the arc shrinks?"
  - "At 30°, mark the wrong pixels. Then look again at how confident the picture was."
model: "Your disc is measured by calculation, with parallel rays, no noise and 128 pixels on a side. Both reconstructions happen in your browser as you watch."
real: "The project used measured X-ray data from the Helsinki Tomography Challenge, with a fan-shaped beam and real noise. It placed ahead of the third-placed entry at every range from 90° down to 30°, and behind the best two."
---
The first reconstruction is the standard formula. It is exact when the scanner has gone all the way round, and it makes no assumptions, so when directions are missing it has nothing to put there.

The second is told one extra fact, that the object is a disc of a single material with holes in it. It starts with an empty guess and improves it a couple of hundred times. Watch what it does with an edge that no ray runs along. It has to put the edge somewhere.

<details class="working"><summary>What the second method is minimizing</summary>
{% include math/ct-objective.html %}
<p>The first term asks the picture to agree with the measurements. The second counts the length of its edges, so it prefers simple shapes. The third pushes every pixel towards either air or solid, and on this page it is switched on gradually, once the shapes have settled.</p>
</details>
