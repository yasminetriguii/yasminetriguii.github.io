---
title: "Four errors that raised no error"
deck: "After a million tests, the software reported that 101.6 per cent of its answers were fine. The report that ought to worry you is the one that says 99.8."
summary: "A swallowed command, a shortened scan, a macro that did nothing and a success rate above 100 per cent. Each was caught by a number that could not be true."
date: 2026-12-30
revised: 2026-12-31
order: 10
thumb: /assets/img/plate-uniform.webp
topics: "Method, scientific software"
about: [verification, computer-arithmetic, thermal-design]
problem: volume
related: the-arithmetic-of-nothing
---

```
finite results 29090 of 28640
```

It takes a second look to see what is wrong with that line. A testing program for a small arithmetic unit had finished a million random steps without a complaint, and was reporting how many of the answers had been ordinary numbers and not infinities. The proportion works out to 101.6 per cent.

The unit was fine. The report was counting two different things, tests that had been started and answers that had come back, and a reset in the middle of a test discards whatever is still on its way. When both halves counted the same thing the figure was 41.0 per cent. The theory had said 41.2.

Now imagine that the resets had been slightly rarer. The line might have said 28,590 of 28,640, which looks like excellent news. It would have been the same bug, and it would have gone into a table.

Every project on this site has a log of what went wrong, and reading them together you notice that the crashes are the dull entries. A program that stops is asking for help. The entries that matter are about programs that finished, printed something reasonable, and had done the wrong thing. Here are three more.

## The comment that ate a command

Three statistical tests were missing from the output of a survival analysis in SPSS. There was no error message. There were dozens of other tables, all in order, and where these three should have been there was nothing.

In SPSS a comment begins with an asterisk and continues until a line that ends in a period. My comments were phrased as questions:

```
* Does the physician still matter once the model is known?
COXREG time180 WITH logit_model logit_phys ...
```

*(A reconstruction of the pattern, not the original line.)*

A question mark is not a period. As far as SPSS was concerned the comment was still going, so it read the next command as more commentary, all the way to its own final period, and carried on from there.

The gap showed only when the output was read against the plan, which said that a test belonged in that place. If the plan had been written after the results, nothing would have looked missing.

## The scan that was ten degrees long

A CT reconstruction was being tuned on partial scans of 30, 45 and 60 degrees. The average score was 0.92 out of 1, which was very good. The only odd thing was that 60 degrees did no better than 30.

Twice the data ought to help. If it doesn't, either the method is ignoring the data or the data are not what you think, and here it was the second. Some of the partial scans had been told to start close to the end of the full one. They ran off the edge at 360 degrees, and the program supplied as much as there was. One of the 60-degree scans was 10 degrees long.

{% include fig/clipped.html %}

Asking for too much of an array and quietly being given less is a convenience, and most languages for scientific work have it. This replaced it:

```matlab
assert(startDeg >= a(1) - 1e-9 && startDeg + arcDeg <= a(end) + 1e-9, ...
    'Arc %g to %g deg leaves the measured range.', startDeg, startDeg + arcDeg);
```

The entire parameter search was thrown away and repeated. The scores had been good. That was the difficulty with them.

## The part that weighed the same

In a cold plate for a computer chip, a macro was supposed to switch the design from one pattern of channels to another by editing its dimensions. It ran. There was a cold plate on the screen before, and there was one on the screen after.

On paper, the new design should have had a volume of 12,689.5 cubic millimetres. The one on the screen had 14,331.1. The macro had changed nothing at all.

Volume makes an excellent witness. It is a single number, it takes a minute to work out by hand, and nearly any mistake in the geometry disturbs it. It caught another one later, when the parts were rebuilt on a machine whose template had a different axis pointing up. The coolant ports had been turned through 90 degrees and missed their holes, and the cover came out 804 cubic millimetres too large. Both times the picture looked perfectly good.

## Something to be surprised by

A physicist would call these order-of-magnitude checks, a bookkeeper would call them control totals, and neither would think them worth an essay. They have one property that is easy to overlook. Each number was written down *before* the program ran.

That matters because an answer, once you have seen it, is very persuasive. Shown a volume of 14,331, most of us would find it a reasonable sort of volume. Shown 0.92, we would be pleased. The estimate made beforehand is the only part of the process that the software hasn't had a chance to influence, and it is what gives you the opportunity to be surprised.

It is a limited kind of protection. It works on answers that are impossible, or at least odd, and the worst mistake would be one that gives an answer very close to what you had expected. I would list some of those too, if I knew where they were.

*The original accounts are in the development logs for the [prognosis](https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/DEVELOPMENT_LOG.md), [CT](https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/DEVELOPMENT_LOG.md), [cold plate](https://github.com/yasminetriguii/zoned-cold-plate/blob/main/DEVELOPMENT_LOG.md) and [FP8](https://github.com/yasminetriguii/fp8-exact-dot/blob/main/DEVELOPMENT_LOG.md) projects.*
