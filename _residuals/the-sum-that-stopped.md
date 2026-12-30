---
title: "The sum that stopped at 1,024"
deck: "Ask one common kind of AI arithmetic to add the number one 4,096 times and it will give up a quarter of the way through, without complaint."
summary: "Rounding makes addition depend on order. Working out exactly when it matters turned out to be easier than finding out whether my own tests could be trusted."
date: 2026-12-30
order: 2
field: sky
project: fp8-exact-dot
thumb: /assets/img/plates/ones.svg
topics: "Computer arithmetic, hardware verification"
---

There is a number that some AI hardware cannot count past, and it is smaller than you would like.

Keep a running total in a format with 8 bits of precision, which is what the popular BF16 format offers, and start adding ones to it, four at a time. All goes well up to 1,024. Then the total stops moving. You can add four more, and four more again, for as long as you have patience, and the answer remains 1,024.

No overflow has occurred and no flag is raised. The format can represent numbers vastly larger than this. It has merely run out of ways to say "slightly more".

## Why it stops there

Floating-point numbers are not evenly spaced. With 8 significant bits there are 128 representable values between 512 and 1,024, so neighbours are 4 apart. Between 1,024 and 2,048 there are again 128, and neighbours are 8 apart. Adding 4 to 1,024 therefore lands exactly halfway between two numbers that exist. The standard rule sends ties to whichever neighbour has an even last digit. That is 1,024, so the total rounds back to where it started, and it will do so every time.

You can move the wall by changing the precision or the size of each step.

{% include fig/stagnation.html %}

The pattern is worth a moment. A single extra bit doubles the reach. Adding more ones per step also helps, which is slightly absurd when you consider that the ones themselves have not changed, only the order in which they are combined.

And that is the real subject. Addition is supposed to be indifferent to order. Rounded addition is not, which means that two chips can both follow the rules and still disagree.

## Whose fault is that?

Nobody's, as it happens. The specification for 8-bit floating point says what the numbers are and explicitly leaves the arithmetic out of scope.[^ofp8] How wide the running total should be, when to round it and in what order to add are left to whoever builds the hardware. An AI accelerator performs these sums, called dot products, more or less continuously. Divide the same work between a different number of units and the last digits may change.

In most engineering this would be shrugged off as noise. It becomes a serious nuisance when you are trying to find out whether a model changed because you changed it.

The usual response is to use a wider total and hope. FP8 allows something better. Its numbers cover such a modest range that every product of two of them is a whole multiple of 2<sup>−32</sup>, and the largest is 49 × 2<sup>58</sup> of those units. An 80-bit integer can hold thousands of them with no rounding at all, so I built a unit in SystemVerilog that adds exactly and rounds once, at the very end. Across 440 test vectors, each summed in 16 different orders, it gave one answer per vector. The accumulator that rounds to 24 bits gave more than one answer for 63 of them, and the 8-bit version averaged between roughly 6 and 13 different answers for the same numbers.

## A guarantee that expires on schedule

The exact unit is not always necessary, and it is possible to say precisely when. If every partial sum stays below 2<sup>24</sup> times the smallest possible product, a 24-bit total never has to discard anything, and order cannot matter:

{% include math/fp8-exact.html %}

For the FP8 variant called E4M3, that limit works out to 64. Sort the vectors by the largest partial sum they reach, and the first one to give two different answers had peaked at 67.1.

Theory is not usually so punctual. A sufficient condition usually leaves a generous margin, and one might reasonably have seen the first disagreement at several hundred. Here the guarantee ran out at 64 and the trouble began almost immediately. Of the 152 vectors that satisfied the condition, none disagreed.

## If nothing goes wrong, is everything all right?

That question is the title of a 1983 paper in a medical journal, on how to interpret a trial in which no patient suffers a side effect.[^hanley] Its rule of thumb is that zero events in *n* trials is consistent with a true rate as high as 3/*n*. My random test had compared 109,982 results with a reference model and found no mismatch. By that rule, an error rate of nearly three in a hundred thousand could still be hiding.

And the rule assumes that the tests are capable of hitting the bug in the first place.

To find out, I sabotaged the design. Twenty-five realistic mistakes were built into the source behind switches, turned on one at a time, and attacked with four kinds of random input using 20 seeds each. Plain random bytes, the first thing anyone would try, missed seven of the twenty-five completely.

<figure class="wide">
<img src="/assets/img/evidence/fp8-faults.webp" width="1443" height="1190" loading="lazy" alt="Heat map of 25 faults against four stimulus profiles, showing the median number of test steps before each fault was noticed. Several cells read never.">
<figcaption>Each row is a deliberate fault and each column a kind of random input. The cells show how long the bug took to be noticed. The cells marked "never" are the ones worth worrying about.</figcaption>
</figure>

The reason was slightly embarrassing. FP8 has few numbers, and a noticeable share of them are infinities or "not a number". A long packet of random bytes will probably contain at least one, and once it does, the answer is decided and the arithmetic underneath no longer matters. Only 41% of the packets had a finite result. The remaining 59% were testing whether the unit could recognise nonsense.

So I rationed the special values, which exposed the arithmetic and promptly hid the faults in how special values are handled. No single recipe for random input was best at everything.

## Fault 18

One fault survived all 80 random runs for a reason that no amount of extra running would have fixed. This is the line, with the correct expression first and the sabotaged one second:

```verilog
r_s = `FLT(18, |s4_norm[AW-26:0], |s4_norm[AW-26:8]);
```

It computes the *sticky bit*, which records whether anything non-zero was left behind when the exact total was cut down to size. It is what separates a true tie from something slightly more than a tie. The faulty version ignores the lowest eight bits.

Those bits are nearly always zero. They matter only once the total has grown past 2<sup>72</sup> units, and reaching that takes at least 84 steps of the largest possible inputs. My longest random packet had 64.

The checker was perfectly good and would have caught the error the first time it appeared. A million random steps never produced the situation, and ten million would not have either, because the limit was in the shape of the test and not in its size. Running it for longer would have added confidence and no information, which is not a combination one should want.

A directed test of 257 steps now covers it, and all 25 faults are caught. That sentence means less than it seems to. I chose the faults, so the number describes my list. It says nothing about the twenty-sixth.

[^ofp8]: S. Oberman et al., [OCP 8-bit Floating Point Specification (OFP8)](https://www.opencompute.org/documents/ocp-8-bit-floating-point-specification-ofp8-revision-1-1-final-pdf/), Rev. 1.1, Open Compute Project.
[^hanley]: J. A. Hanley and A. Lippman-Hand, "If nothing goes wrong, is everything all right? Interpreting zero numerators", *JAMA* 249(13), 1743–1745, 1983.
