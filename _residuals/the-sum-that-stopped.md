---
title: "The sum that stopped at 1,024"
deck: "In 1983 a stock exchange discovered that half of its index had been lost to rounding. The chips that train AI models use far fewer digits than it did."
summary: "Computers don't add quite the way arithmetic says they should. Usually it doesn't matter, and it is possible to work out exactly when it will."
date: 2026-12-30
revised: 2026-12-31
order: 5
project: fp8-exact-dot
thumb: /assets/img/plates/ones.svg
topics: "Computer arithmetic, AI hardware"
about: [computer-arithmetic, ai-hardware, verification]
lab: sums
problem: first-missing-number
related: the-arithmetic-of-nothing
---

In January 1982 the Vancouver Stock Exchange launched an index and set it to 1,000. The market did reasonably well. The index fell, and went on falling, and by the end of November 1983 it stood at 524.811.

Somebody eventually looked at the program. After every trade, the index was recalculated to four decimal places and stored with three, and the way it was stored was by cutting off the last digit. Not rounding it. Cutting it off. Each time, the index lost a little under half of a thousandth of a point on average, which is nothing, and it did this about three thousand times a day for twenty-two months. Over one weekend the error was corrected, and on Monday the index opened at 1,098.892.[^vse]

You can check the story on the back of an envelope, and it holds up. The remarkable part is the size of the culprit. No one could have watched the index lose 0.00045 points and felt that something was wrong.

## Counting on an AI chip

The numbers inside the chips that train AI models have less precision than that index did. A common format called BF16 keeps eight significant binary digits, which is between two and three decimal ones. Neural networks turn out not to mind, and short numbers are faster to move and cheaper to multiply.

Adding is another matter. Take a running total in this format and add ones to it, four at a time. It climbs to 1,024 and stops. You can go on adding fours for the rest of the afternoon and the total will still be 1,024.

{% include fig/spacing.html %}

The numbers a computer can represent are not evenly spaced. With eight binary digits there are 128 of them between 512 and 1,024, which puts them 4 apart, and another 128 between 1,024 and 2,048, which puts them 8 apart. So 1,028 falls exactly between two numbers that exist. The rule for ties sends it to whichever has an even last digit, and that is the one it came from.

{% include fig/stagnation.html %}

Unlike Vancouver's truncation, this rounding is perfectly fair. It isn't biased in either direction and it has been done correctly every time. The total stops anyway.

## Whichever way you add it up

There is a more general oddity underneath. If a small number can vanish when added to a large one, then it matters whether the small numbers are added to each other first. Everyone learns at about the age of six that you can add things up in any order. For a computer that is approximately true, which is to say that it's false.

This would be a curiosity if chips agreed on an order. A processor adding up a few thousand products will split them among however many adding units it has, and a different processor, or the next model of the same one, will split them differently. Neither is wrong. The specification for the 8-bit formats used in AI describes the numbers and says in so many words that the arithmetic is out of scope.[^ofp8]

So two correct machines, given the same model and the same data, can produce different last digits. During training those digits feed into the next step, and the next. Eventually somebody has two runs that ought to be identical and aren't, and has to decide whether that is because of the change they made on Tuesday.

## Keep everything

The usual response is to do the adding with more digits and hope. For 8-bit formats there is a neater way out, because their range is so modest. The product of any two such numbers is a whole multiple of 2<sup>−32</sup>, and none is larger than 49 × 2<sup>58</sup> of those units. An integer of 80 bits can hold thousands of them with nothing rounded off at all.

I built that, as a circuit description, along with the ordinary rounding versions for comparison, and gave them 440 lists of numbers to add in sixteen different orders each. The exact unit gave one answer for each list. The version that keeps 24 binary digits, the ordinary precision of most computing, gave more than one answer for 63 of the lists. The 8-bit version typically gave between six and thirteen.

Better still, you can say when the trouble begins. If the running total never exceeds 2<sup>24</sup> times the smallest possible product, a 24-digit sum has room for everything, nothing is ever rounded, and order can't matter. For one of the two formats, that works out to a total of 64.

When I sorted the lists by the largest total each had reached, the first one to give two different answers had reached 67.1. Guarantees like this are usually cautious, with a wide margin between what can be proved and what actually goes wrong. In this case the ground gave way about where the sign said it would.

<details class="working"><summary>The guarantee, and what the exact version costs</summary>
<p>With <i>S<sub>k</sub></i> the running total after <i>k</i> products and <i>u</i><sub>min</sub> the smallest unit any product can have:</p>
{% include math/fp8-exact.html %}
<p>All 152 lists that satisfied the condition gave a single answer. The exact accumulator needs an 80-bit register, and it can take 10,699 of the largest possible products before that register could overflow. The code, tests and results are in <a href="https://github.com/yasminetriguii/fp8-exact-dot">the repository</a>.</p>
</details>

## Crumbs

There is an older trick, which needs no special hardware. After each addition, work out what the rounding just threw away, and add it to the next number before continuing. The method is usually credited to William Kahan. Applied to the sum at the top of this essay, it walks straight past 1,024 and arrives at 4,096, in the same eight digits that couldn't get there before. You can watch it do so [in the laboratory](/lab/sums/), under the name "carry the crumbs".

It costs a few extra operations for every number, which is why it isn't always used, and why it was presumably not under discussion in Vancouver. Their fix was cheaper. They rounded.

[^vse]: K. Quinn, "Ever had problems rounding off figures? This stock exchange has", *The Wall Street Journal*, 8 November 1983, and W. Lilley, "Vancouver stock index has right number at last", *The Toronto Star*, 29 November 1983. The figures are collected at [Vancouver Stock Exchange](https://en.wikipedia.org/wiki/Vancouver_Stock_Exchange).
[^ofp8]: [OCP 8-bit Floating Point Specification (OFP8)](https://www.opencompute.org/documents/ocp-8-bit-floating-point-specification-ofp8-revision-1-1-final-pdf/), Rev. 1.1, Open Compute Project.
