---
title: "Exact FP8 dot product"
order: 2
description: "An FP8 dot-product unit in SystemVerilog that sums exactly and rounds once, with a fault-injection study of its own testbench."
lead: "AI chips add up millions of tiny rounded numbers. Do they get the same answer twice?"
tools: "SystemVerilog, ModelSim-Altera 10.1d, Quartus II 13.0sp1."
repo: "https://github.com/yasminetriguii/fp8-exact-dot"
figure: "ones"
caption: "Adding 4,096 ones, four per step. The rounded total reaches 1,024 and stops."
report: "https://github.com/yasminetriguii/fp8-exact-dot/blob/main/docs/fp8_exact_dot_report.pdf"
---

## Problem

AI accelerators spend most of their time on dot products, and 8-bit floating point is now a common input format. The specification defines the numbers but leaves the arithmetic to the chip designer. Because rounding depends on order, two correct chips can return different answers for the same inputs.

The project asks two things. How often does the answer depend on order? And if the unit had a bug, how many tests would it take to notice?

## Approach

The unit adds products in an 80-bit fixed-point register that never rounds, then rounds once at the end. To judge the testbench, 25 realistic faults were switched on one at a time and attacked by four kinds of random input, 20 seeds each.

## Architecture

There are five pipeline stages: multiply, align and add, accumulate, normalize, round. One four-element beat enters per clock cycle and the result appears five cycles later. The faulty and correct designs share one source, and the fault hooks disappear when the design is compiled normally.

## What went wrong

Uniform random input missed seven faults completely. More than half of its packets ended in infinity or “not a number”, which hid the arithmetic. Limiting those special values fixed that and broke the detection of the special-value faults.

One fault survived all 80 random runs. It only matters after at least 84 worst-case steps, and the longest random packet had 64. The gap was in the input, not the checker, and one directed test closed it.

## Outcome

| Accumulator | Vectors with more than one answer | Sum of 4,096 ones |
|---|---|---|
| Exact, 80 bits | 0 of 440 | 4,096 |
| Rounded to 24 bits each step | 63 of 440 | 4,096 |
| Rounded to 8 bits each step | about 6 to 13 different answers per 16 orders | 1,024 |

All 27 directed tests pass, including every pair of FP8 operands in both formats. One million random beats produced no mismatch. With two directed tests added, all 25 faults are caught.

## Limits

These are simulation and synthesis results, and nothing was measured on silicon. The faults were chosen by hand, so the detection rates describe this list and not bugs in general.
