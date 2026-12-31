---
title: "Add it up again"
deck: "The same two hundred numbers, added in five hundred different orders by a machine that keeps only a few digits."
order: 3
about: [computer-arithmetic, ai-hardware]
essay: the-sum-that-stopped
project: fp8-exact-dot
problem: first-missing-number
tries:
  - "Lower the digits to 8, which is what one popular AI format keeps, and count the different answers."
  - "Raise them slowly until there is one answer left."
  - "Add the number 1 to itself 4,096 times with 8 digits. Then carry the crumbs."
  - "Compare smallest first with largest first on the restaurant bills."
model: "Every addition is rounded to the number of binary digits you choose, with ties going to the even neighbour, which is how real hardware does it. The lists are invented."
real: "On the project’s 440 test lists, a sum kept to 24 digits gave more than one answer for 63 of them. The exact unit gave one answer for every list."
---
Each bar is an answer that some order of adding produced. They are all correct, in the sense that every single addition was rounded properly. They just don't agree.

The lower chart follows one order from start to finish. When the rust line separates from the pale one, the running total has become so large that it can no longer feel the small numbers being added to it.

<details class="working"><summary>What carrying the crumbs means</summary>
<p>After adding <i>x</i> to a total <i>s</i>, the machine has some <i>t</i> that isn't quite <i>s</i> + <i>x</i>. The missing part is (<i>t</i> − <i>s</i>) − <i>x</i>, and as long as the total is the larger of the two, this can be calculated without any error. Subtract it from the next number and nothing is lost for long. This is Kahan's method, from 1965. Adding in pairs is simpler and nearly as good, because no number goes through more than about eight additions instead of two hundred.</p>
</details>
