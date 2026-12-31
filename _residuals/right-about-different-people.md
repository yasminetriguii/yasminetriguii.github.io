---
title: "Right about different people"
deck: "Every few months a computer is reported to have drawn level with doctors. The interesting question is which patients each of them got right."
summary: "Physicians and a statistical model predicted six-month survival equally well for 7,472 patients. When they disagreed badly, the truth was usually sitting near the middle."
date: 2026-12-30
revised: 2026-12-31
order: 6
project: prognosis-judgment
thumb: /assets/img/plates/calibration.svg
topics: "Medicine, prediction"
about: [clinical-prediction, calibration, survival-analysis]
lab: forecast
problem: two-examiners
related: what-fifty-per-cent-means
---

Every few months a computer is reported to have drawn level with doctors. The claim is nearly always made in the same way. A set of cases is given to both, a score is calculated, and the two scores turn out to be close. Then there is a discussion about what this means for doctors.

Two exam scripts can both be marked 79 per cent. If one candidate failed the algebra and the other failed the geometry, nobody would call them interchangeable, and a sensible teacher would sit them next to each other.

It is unusually hard to find out which of these situations you are in, because most studies compare a machine with doctors on cases that have already been settled. One that didn't was carried out in five American hospitals in the early 1990s. For thousands of seriously ill people, the SUPPORT investigators recorded the physician's estimate of the chance of surviving six months, and also the estimate of a statistical model that had seen the laboratory results, the vital signs and the diagnosis. Then they waited.

The scores were 0.787 for the physicians and 0.785 for the model.[^knaus]

## Letting them confer

That score has a friendly meaning. Take one patient who died and one who lived, and ask which had been given the worse outlook. Both the physicians and the model got such a pair the right way round nearly four times in five.

Put the two estimates together and it becomes 0.826. The gain has a confidence interval from 0.035 to 0.048, which for this kind of measure is generous. They hadn't been making the same mistakes.

The doctors were also much too sure of themselves, in both directions. Where they gave the gravest outlook, an average risk of 99.8 per cent, about one patient in ten was still alive at six months. Where they were most hopeful, more people died than they had allowed for.

{% include fig/stated.html %}

<details class="working"><summary>Too sure by how much?</summary>
<p>Plot the true log-odds against the stated ones, and a forecaster who means exactly what they say has a slope of 1:</p>
{% include math/prognosis-calibration.html %}
<p>The model's slope is 0.94. The physicians' is 0.62, so to use a physician's number in a calculation you would first shrink its log-odds by something close to 40 per cent. The order of the patients isn't affected by this at all, and so neither is the score of 0.787. A forecaster can be brilliant at ranking and hopeless at percentages. <a href="/lab/forecast/">The laboratory</a> has one you can adjust.</p>
</details>

## The 3,211

The patients worth looking at are the ones about whom the two sources did not just differ but clashed, by twenty percentage points or more. There were 3,211.

For 1,828 of them the physician was the pessimist. On average the doctor said 77 per cent would die, and the model said 39. For the other 1,383 it was the reverse, with the doctor saying 26 and the model 61.

It is tempting to guess who won. Perhaps the physician noticed something the instruments had missed, or perhaps the instruments were immune to a bad feeling.

{% include fig/disagreement.html %}

In the first group, 55.5 per cent died. The halfway point between the two estimates was 58.0. In the second group 42.6 per cent died, and halfway was 43.4. Both sources had been badly wrong about both groups, in opposite directions and by about the same amount.

I don't know of a principle that says it had to come out so neatly. But it does tell you what a large disagreement is worth. When a doctor and a model are far apart about a patient, the least useful thing to do is to decide which of them to believe.

It also means that the usual way of deploying such a model would waste it. A tidy score that blends everything into a single figure gives the right number for these patients and conceals the most informative fact about them, which is that two competent observers looked and saw different things.

## What the doctors could see

The model had measurements. The physicians had the measurements and also the person in the bed, and some traces of what they noticed can be recovered. They were less hopeful than the model about people who needed more help with daily life. They were 12 to 13 points less hopeful where there was a do-not-resuscitate order, though whether the order caused the pessimism or the pessimism caused the order cannot be told from a table.

They were also less hopeful about Black patients. The gap was about 2.3 percentage points, with measured physiology and diagnosis held equal.

This is a small number in a large study, and it matters more than its size suggests. The case for learning from clinicians' judgment is strong, and the 0.826 is part of it. A system trained on that judgment would acquire the 2.3 points along with the wisdom, and no accuracy score would change by enough to mention it. It would have to be looked for by somebody who suspected that it was there.

## Thirty years later

These patients were treated between 1989 and 1994, the model was partly built on the same cohort, and nothing here is clinical guidance. Several of the diseases have been transformed since. The comparison has aged better than the medicine.

So the next time a machine equals the experts, there is one more table to ask for. It has two rows and two columns: the cases both got right, the cases neither did, and the ones that only one of them could manage. If the last two boxes are empty, the headline is correct and the machine is a cheaper copy. If they aren't, somebody has found a colleague.

[^knaus]: W. A. Knaus et al., "The SUPPORT prognostic model: objective estimates of survival for seriously ill hospitalized adults", *Annals of Internal Medicine* 122(3), 191–203, 1995, which also reported that the two sources were better together. The scores and everything after them are from [my reanalysis](https://github.com/yasminetriguii/prognosis-judgment-spss) of [SUPPORT2](https://archive.ics.uci.edu/dataset/880/support2), UCI Machine Learning Repository, CC BY 4.0.
