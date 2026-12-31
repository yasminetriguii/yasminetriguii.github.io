---
title: "The arithmetic of nothing"
deck: "Laplace once worked out the odds that the sun would rise tomorrow. His sum is still in daily use, and so is his mistake, which he pointed out himself."
summary: "What can you conclude from a million tests in which nothing went wrong? Slightly less than you would think, and in one case nothing at all."
date: 2026-12-31
order: 2
thumb: /assets/img/plates/nothing.svg
topics: "Probability, testing"
about: [uncertainty, verification, computer-arithmetic]
project: fp8-exact-dot
problem: enough-tests
related: four-errors-that-raised-no-error
---

In 1814 Pierre-Simon Laplace offered odds on the sunrise. History, he reasoned, went back five thousand years, or 1,826,213 days, and the sun had come up on every one of them. A rule he had derived earlier says that after *n* successes in a row, the odds on another are *n* + 1 to 1. It followed that you could bet 1,826,214 to 1 that the sun would rise tomorrow.[^laplace]

People have been making fun of this for two centuries, which is unfair, because the rule is good and we use its relatives constantly. Every time a drug is described as having no serious side effects in trials, or a program as having passed all its tests, somebody is standing where Laplace stood, with a long record of nothing happening and a need to say what it is worth.

## Three over *n*

The most useful version fits on a sticky note. If you try something *n* times and the bad thing never happens, you can be 95 per cent confident that its true rate is below 3/*n*.

It was put in front of doctors in 1983, in a paper with one of the best titles in statistics, "If nothing goes wrong, is everything all right?"[^hanley] A new procedure has been done on 14 patients with no complications. The rule says the complication rate could comfortably be as high as one in five. The surgeon has a perfect record and very little evidence.

{% include fig/nothing.html %}

The rule runs in reverse, too, and that is where it becomes expensive. To be fairly sure that something goes wrong less than once in a million times, you need three million uneventful trials, and if you improve the thing until it fails once in a billion, you will need three billion to notice.

## A million quiet steps

A computer chip is an ideal place to collect uneventful trials, since it doesn't mind and is never tired. While building a small arithmetic unit for AI hardware, I ran it through a million random steps beside a slow, careful software model that was known to be right. The steps produced 109,982 finished answers. The two never disagreed.

Laplace's reasoning turns this into a sentence with a number in it. The error rate is probably below three in 110,000.

I then broke the chip on purpose. Twenty-five plausible mistakes were hidden behind switches and turned on one at a time, and the same random testing was asked to find them. For some it needed only a few dozen steps. One of them survived all eighty runs, and it would have survived eighty thousand.

The fault was in the last stage, where an exact total is cut down to a shorter number. To round correctly, the hardware has to know whether anything at all was left over below the cut, and it does this by checking whether any of the discarded bits is a 1. My sabotaged version ignored the lowest eight.

Those eight bits are nearly always zero. They come into play only when the total has grown beyond 2<sup>72</sup> of the smallest unit, and getting there takes at least 84 steps of the largest numbers the format can hold. My longest random sequence was 64 steps. The dangerous situation could not arise at all, and every hour of testing would have added to a record that had no bearing on it.

## Where the rule keeps its assumption

The arithmetic was never wrong. Three over *n* is a theorem. It says that *if* every trial has the same chance of showing the problem, then a long silence is informative. In my test, that chance was zero from start to finish. What I had measured, with great precision, was how often the chip fails when it isn't asked anything difficult.

The assumption is hard to see because it is about the trials and not about the result. A drug trial that excludes pregnant women will report no harm in pregnancy. A bridge that has carried traffic for forty years has been tested by forty years of ordinary traffic. A language model that never says anything alarming to its evaluators has established something about evaluators.

What found my missing case was a pencil. Working out how large the total could get in 64 steps, and how large it needed to be, takes a few minutes and shows that the two don't meet. After that a single test, built for the purpose and 257 steps long, did what a million random ones could not.

## The sentence after the sunrise

Laplace knew all this. The passage about the sunrise is quoted so often by itself that you could be forgiven for thinking he stopped there. He went on, in the very next sentence, to say that the number is incomparably greater for someone who recognizes the principle that governs days and seasons, and who sees that nothing at present can interrupt it.

Counting is what you do when you don't know how the thing works. A person who understands why the sun appears to rise has better grounds for confidence than any quantity of mornings, and they also know what would stop it. For my chip, the page of reasoning that says which cases exist, together with one test for each, is better evidence than the million steps.

I kept the million steps. It would be foolish not to run them. They are very good at catching the mistakes that nobody thought to reason about, provided the mistakes are of a kind that turns up in the first 64 steps.

<details class="working"><summary>Why three?</summary>
<p>If something happens with probability <i>p</i> on each independent trial, the chance of never seeing it in <i>n</i> trials is (1 − <i>p</i>)<sup><i>n</i></sup>, which is close to e<sup>−<i>np</i></sup>. Rates that would make a clean record a less than 5 per cent event are those with e<sup>−<i>np</i></sup> below 0.05, or <i>np</i> above 2.996. Statisticians round this to three and are not ashamed.</p>
<p>Laplace's rule gives the expected chance of failure on the next trial, 1/(<i>n</i> + 2), if every rate was considered equally likely beforehand. It answers a slightly different question and is about three times smaller.</p>
</details>

[^laplace]: P.-S. Laplace, *Essai philosophique sur les probabilités*, 1814. The passage is quoted, with the sentence that follows it, in G. D'Agostini, [More lessons from the six box toy experiment](https://arxiv.org/abs/1701.01143), 2017.
[^hanley]: J. A. Hanley and A. Lippman-Hand, "If nothing goes wrong, is everything all right? Interpreting zero numerators", *JAMA* 249(13), 1743–1745, 1983.
