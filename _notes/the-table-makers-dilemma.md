---
title: "The table-maker's dilemma"
date: 2026-12-31
about: [computer-arithmetic]
source: "V. Lefèvre and J.-M. Muller, “Worst cases for correct rounding of the elementary functions in double precision”, *15th IEEE Symposium on Computer Arithmetic*, 2001."
link: https://doi.org/10.1109/ARITH.2001.930110
---
Suppose you are compiling a table of sines to four decimal places, and your calculation for one of them comes out as 0.38465. Up or down? You had better work out another digit. It is a zero. So is the next. How long do you go on?

William Kahan named this the table-maker's dilemma. The awkward part is that you can't say in advance how much extra work will be needed. For most entries, one more digit settles it. For a few it takes many more, and nothing about the entry warns you.

Computers have the same difficulty every time they calculate a sine or an exponential. For ordinary double precision, Vincent Lefèvre and Jean-Michel Muller dealt with it by going looking for the worst cases. Once you know the most stubborn number there is, you know how many digits are always enough.
