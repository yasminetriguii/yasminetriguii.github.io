---
key: "fp8-exact-dot"
title: "Why two correct chips can disagree"
name: "Exact FP8 dot product"
order: 3
about: [computer-arithmetic, ai-hardware, verification]
lab: sums
essay: "the-sum-that-stopped"
description: "An FP8 dot-product unit in SystemVerilog that sums exactly and rounds once, with a fault-injection study of its own testbench."
lead: "Give two AI accelerators the same numbers and they may return different sums, with neither of them at fault. This hardware unit removes the disagreement, and then turns to the harder matter of whether its own tests can be believed."
finding: "One answer for all 440 test vectors, in whatever order the numbers were added."
significance: "The specification for 8-bit floating point defines the numbers and leaves the arithmetic to whoever builds the chip. Because rounding depends on order, two correct designs can return different sums for the same inputs. The range of FP8 is small enough that an exact accumulator needs only 80 bits, so I built one. Then I injected 25 deliberate faults to find out which mistakes my own tests would have missed."
tools: "SystemVerilog, ModelSim-Altera 10.1d, Quartus II 13.0sp1"
repo: "https://github.com/yasminetriguii/fp8-exact-dot"
plate: "/assets/img/plates/ones.svg"
caption: "The total is rounded after every step of four, as a chip with an 8-bit accumulator would do it."
report: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/fp8_exact_dot_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/fp8_exact_dot_report.pdf"}
  - {name: "Verification plan", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/VERIFICATION_PLAN.md"}
  - {name: "Order experiment data", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/results/order_summary.csv"}
  - {name: "Fault-injection data", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/results/mutation_summary.csv"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/DEVELOPMENT_LOG.md"}
---

AI accelerators spend most of their time on dot products, and 8-bit floating point has become a common input format for them. The specification settles what the numbers are and leaves the arithmetic open. Since rounding depends on order, two correct chips can disagree about the same inputs, and a single chip can disagree with itself when the work is divided differently.

{% include fig/spacing.html %}

That raised a question about numbers and another about testing. How often does order change the answer, and can it be predicted from the format alone? And if my unit had a bug, how long would it take my tests to notice?

## An accumulator wide enough to be exact

The unit adds products in a fixed-point register with enough bits that no addition is ever rounded, then rounds once at the end. For most formats this would be extravagant. FP8 covers a small enough range that 80 bits are sufficient, which also makes it possible to compare exactness directly with the alternative. Two further accumulators, which round at every step the way conventional designs do, serve that purpose.

## How much fits

Every product of two FP8 numbers is a whole multiple of 2<sup>−32</sup>, so both formats fit one grid. The largest product is 49 × 2<sup>58</sup> grid units. With four products per step and a signed 80-bit register, the worst case fits for

{% include math/fp8-capacity.html %}

steps. The hardware agrees, holding 10,699 worst-case steps and raising its overflow flag on the next one. The same reasoning says when an ordinary 24-bit accumulator can be trusted. If every partial sum *S* stays below 2<sup>24</sup> times the smallest possible product, nothing is rounded and order cannot matter:

{% include math/fp8-exact.html %}

That condition held for 152 of the vectors, and none of them showed any disagreement.

## The unit

There are five pipeline stages: multiply, align and add, accumulate, normalize, round. One four-element step enters on each clock cycle and the result appears five cycles later. On a mid-size FPGA the 80-bit version takes 2,418 logic elements and reaches 74.4 MHz. All 27 directed tests pass, including every pair of FP8 operands in both formats, and one million random steps produced 109,982 results without a mismatch.

| Accumulator | Vectors with more than one answer | Sum of 4,096 ones |
|---|---|---|
| Exact, 80 bits | 0 of 440 | 4,096 |
| Rounded to 24 bits each step | 63 of 440 | 4,096 |
| Rounded to 8 bits each step | about 6 to 13 different answers per 16 orders | 1,024 |

## Testing the tests

The first run of the directed suite passed completely, which proved less than it appeared to, because a testbench that cannot fail also passes completely. I wrote 25 realistic faults into the design, switched them on one at a time, and attacked each with four kinds of random input and 20 seeds. The faulty and correct versions share one source, and the fault hooks disappear in a normal compile.

Plain uniform random input missed seven faults altogether. More than half of its packets ended in infinity or “not a number”, which hid the arithmetic underneath. Rationing those special values solved that problem and promptly broke the detection of faults in the special values themselves. No single random profile was best everywhere.

One fault survived all 80 random runs for a more interesting reason. It affects the result only after at least 84 worst-case steps, and my longest random packet had 64. The checker would have caught the error had it ever been shown one. Two directed tests added after the study bring the total to 25 of 25.

## What this does not show

These are simulation and synthesis results, and nothing has been measured on silicon. I chose the faults by hand, so the detection rates describe that list and should not be read as a general rate. The inputs for the order experiment are synthetic.
