---
title: "Four errors that raised no error"
deck: "Across seven projects, the bugs that crashed were a nuisance. The ones that finished normally and printed a number were the dangerous kind."
summary: "A swallowed command, a shortened scan, a macro that did nothing and a success rate above 100%. Each was caught by a number that could not be true."
date: 2026-12-30
order: 7
field: ice
thumb: /assets/img/evidence/plate-stress.webp
topics: "Method, scientific software"
---

Every project on this site has a development log that records what went wrong. Read together, the logs show that the worst mistakes had something in common. The software had been entirely happy.

What follows are four of them, from four different programs. In each case something was badly wrong, the computer said nothing about it, and the thing that gave it away was a number that had no business existing.

## 1. The comment that ate a command

The first is from a survival analysis in SPSS. Three statistical tests had vanished from the output. They had not failed, and there was no message. The section where each should have been was simply absent, in a run that had finished successfully and produced dozens of other tables.

SPSS has its own idea of what a comment is. It begins with an asterisk and continues until a line that ends in a period. My comments were phrased as questions:

```
* Does the physician still matter once the model is known?
COXREG time180 WITH logit_model logit_phys ...
```

*(A reconstruction of the pattern, not the original line.)*

A question mark is not a period. As far as SPSS was concerned the comment was still going, so it read the next command as further commentary, politely, to its end. The analysis had been turned into prose by a punctuation mark.

The gap showed only when the output was read against the plan, which said that a test belonged in that place. If the plan had been written after the results, as plans sometimes are, I might never have noticed that anything was missing.

## 2. More data, no better

The second comes from the CT project. I was choosing settings by testing reconstructions from arcs of 30, 45 and 60 degrees, and the average score, 0.92 out of 1, was very good.

One detail was odd. The 60-degree scans were doing no better than the 30-degree scans.

Twice the data ought to help. If it doesn't, either the method is ignoring the data or the data are not what you think. Plotting the reconstructions showed whole holes displaced along the beam, which 60 degrees of measurements should make impossible. The explanation was that some of the arcs had been told to start near the end of the scan. They ran past 360 degrees, there was nothing there, and the code gave me whatever remained. In one case my 60-degree arc was 10 degrees long.

Selecting too much of an array and receiving a shorter array is a perfectly ordinary convenience. This is what replaced it:

```matlab
assert(startDeg >= a(1) - 1e-9 && startDeg + arcDeg <= a(end) + 1e-9, ...
    'Arc %g to %g deg leaves the measured range.', startDeg, startDeg + arcDeg);
```

The entire parameter search was thrown away and repeated. The unsettling part is that the scores had been good. Had I looked only at the average, which was the number I had asked for, the mistake would have been built into everything afterwards.

## 3. The macro that changed nothing

In the cold plate project, a macro was supposed to switch the design between two channel layouts by editing its dimensions. It ran, and there was still a cold plate on the screen afterwards.

The part's volume was 14,331.1 cubic millimetres. By hand, I had worked out that the uniform design should have 12,689.5. The macro had changed nothing at all, and I was looking at the old design.

Volume turns out to be an excellent witness. It is one number, it takes a minute to work out on paper, and nearly any geometric mistake will disturb it. It caught a second error later on, when the parts were rebuilt on another machine whose template had a different axis pointing up. The coolant ports had been turned through 90 degrees and no longer met their holes. The cover was 804 mm³ too large.

<figure>
<img src="/assets/img/evidence/plate-stress.webp" width="1100" height="780" loading="lazy" alt="Simulated stress in the cold plate flange, mostly deep blue with small bright areas at the inner corners.">
<figcaption>The same project, in a calculation that did complain. The peak stress of the original 1.5 mm flange was above the yield strength of its copper. This is the 4 mm version.</figcaption>
</figure>

## 4. Better than perfect

In the last one the hardware was fine and the mistake was in the report. After a million random tests of an arithmetic unit, my testbench printed this:

```
finite results 29090 of 28640
```

It takes a second look to see the difficulty. Apparently 101.6% of the results were finite.

The first number counted packets that had been sent. The second counted results that had come back, and a reset in the middle of a packet discards whatever is still in the pipeline. They were two different populations dressed as a fraction. Once both counted packets sent, the figure was 41.0%, and the theory had said 41.2%.

Suppose the resets had been a little rarer. The line might have read "28,590 of 28,640", and it would have looked like excellent news. The bug was identical. It was only exposed because it happened to push the number over a line that numbers of that kind cannot cross.

## The number you worked out beforehand

It would be easy to call these lucky catches, but the luck has a pattern. In each case there was some idea of what the answer should be before it appeared. There was a list of the tests that were meant to appear, an expectation that more data should help, a volume on a piece of paper, and the knowledge that a proportion stops at one.

None of that is sophisticated. It can all be done before the software is even open. A rough estimate is usually treated as a substitute for the calculation, something to use when the real thing is unavailable. It may be more valuable alongside the real thing, because it is the one part of the process that the software had no hand in.

There is a class of bug this will never catch, of course, and that is the kind that produces a plausible number. I would list those as well, if I knew where they were.

*The original accounts are in the development logs for the [prognosis](https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/DEVELOPMENT_LOG.md), [CT](https://github.com/yasminetriguii/limited-angle-ct-matlab/blob/main/DEVELOPMENT_LOG.md), [cold plate](https://github.com/yasminetriguii/zoned-cold-plate/blob/main/DEVELOPMENT_LOG.md) and [FP8](https://github.com/yasminetriguii/fp8-exact-dot/blob/main/DEVELOPMENT_LOG.md) projects.*
