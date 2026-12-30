---
key: "fp8-exact-dot"
title: "Exact FP8 dot product"
order: 3
description: "An FP8 dot-product unit in SystemVerilog that sums exactly and rounds once, with a fault-injection study of its own testbench."
lead: "Two correct AI chips can add the same numbers and disagree. This hardware unit removes the disagreement, then measures how well its own tests would catch a mistake."
finding: "Gave one answer for all 440 test vectors, whatever the order of addition."
significance: "Rounding makes addition depend on order, which makes results on AI hardware hard to reproduce. The unit sums exactly in 80 bits and rounds once. Switching on 25 deliberate faults then showed which bugs an ordinary random testbench would have missed."
tools: "SystemVerilog, ModelSim-Altera 10.1d, Quartus II 13.0sp1"
repo: "https://github.com/yasminetriguii/fp8-exact-dot"
figure: "ones"
plate: "/assets/img/plates/ones.svg"
caption: "Adding 4,096 ones, four per step. The rounded total reaches 1,024 and stops."
report: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/fp8_exact_dot_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/fp8_exact_dot_report.pdf"}
  - {name: "Verification plan", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/VERIFICATION_PLAN.md"}
  - {name: "Order experiment data", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/results/order_summary.csv"}
  - {name: "Fault-injection data", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/results/mutation_summary.csv"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/DEVELOPMENT_LOG.md"}
---

## Problem

AI accelerators spend most of their time on dot products, and 8-bit floating point is now a common input format. The specification defines the numbers and leaves the arithmetic to the chip designer. Since rounding depends on order, two correct chips can return different answers for the same inputs, and one chip can return different answers when the work is divided differently.

Two questions follow. How often does the answer depend on order, and can that be predicted from the format alone? And if the unit had a bug, how many tests would it take to notice?

## Approach

The unit adds products in a fixed-point register wide enough that no addition is ever rounded, then rounds once at the end. Two accumulators that round at every step serve as comparisons.

The second half turns the question on the testbench. Twenty-five realistic faults were switched on one at a time and attacked by four kinds of random input with 20 seeds each. A passing test suite says little until it is known what the suite would fail to see.

## Mathematics

Every product of two FP8 numbers is a whole multiple of 2<sup>−32</sup>, so both formats fit one grid. The largest product is 49 × 2<sup>58</sup> grid units. With four products per step and a signed 80-bit register, the worst case fits for

{% include math/fp8-capacity.html %}

steps. The hardware agrees. 10,699 worst-case steps fit, and step 10,700 raises the overflow flag. The same reasoning says when an ordinary 24-bit accumulator is safe. If every partial sum *S* stays below 2<sup>24</sup> times the smallest possible product, nothing is rounded and order cannot matter:

{% include math/fp8-exact.html %}

That condition held for 152 vectors and none of them disagreed.

## Implementation

There are five pipeline stages: multiply, align and add, accumulate, normalize, round. One four-element step enters per clock cycle and the result appears five cycles later. Correct and faulty designs share one source, and the fault hooks disappear in a normal compile. On a mid-size FPGA the 80-bit version takes 2,418 logic elements and reaches 74.4 MHz.

## Validation

All 27 directed tests pass, including every pair of FP8 operands in both formats. One million random steps gave 109,982 results with no mismatch. With two directed tests added after the fault study, all 25 faults are caught.

| Accumulator | Vectors with more than one answer | Sum of 4,096 ones |
|---|---|---|
| Exact, 80 bits | 0 of 440 | 4,096 |
| Rounded to 24 bits each step | 63 of 440 | 4,096 |
| Rounded to 8 bits each step | about 6 to 13 different answers per 16 orders | 1,024 |

## What went wrong

Uniform random input missed seven faults completely. More than half of its packets ended in infinity or “not a number”, which hid the arithmetic. Limiting those special values fixed that and broke the detection of the special-value faults. No single random profile was best everywhere.

One fault survived all 80 random runs. It only matters after at least 84 worst-case steps, and the longest random packet had 64. The checker was fine. The input could never reach the bug.

## Limits

These are simulation and synthesis results, and nothing was measured on silicon. The faults were chosen by hand, so the detection rates describe this list and not bugs in general. The inputs for the order experiment are synthetic.
