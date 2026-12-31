---
title: "How many anomalies would you like?"
deck: "Software that finds unusual things will find them in anything. It helps to know who decided how many."
summary: "Anomaly detectors are often described as discovering problems. Most of them rank everything by strangeness and stop at a number that somebody typed in."
date: 2026-12-31
order: 3
thumb: /assets/img/plates/anomalies.svg
topics: "Machine learning, auditing"
about: [anomaly-detection, uncertainty, public-finance]
lab: audit
problem: five-per-cent
related: the-arithmetic-of-nothing
---

One of the most widely used anomaly detectors in the world takes a setting called `contamination`. The documentation explains that it is the proportion of outliers in the data set.[^sk]

Think about what is being requested. You have a pile of records and a suspicion that some of them are wrong. You don't know which, and that is why you are using the software. The software would like to know how many.

There is a default for people who can't say. For some years it was 10 per cent, so that anyone who fed in a thousand perfectly ordinary records and changed nothing would be told, with no hint of uncertainty, about a hundred anomalies.

{% include fig/anomalies.html %}

Every dot in that figure was drawn from the same distribution. Nothing is wrong with any of them. Move the slider and the machine will find you exactly as many outliers as you asked for, and some of them will look quite guilty.

## Strange compared with what

The algorithm, which is called an isolation forest, is a lovely idea.[^liu] Pick a feature at random, cut the data at a random value, and keep cutting until each record is alone. A record in a crowd takes many cuts to separate. One that stands apart is isolated almost at once. Average over a few hundred rounds of random cutting and you have a score for how alone each record is, without having to say what normal looks like.

It is a good measure of aloneness. The question is what you were hoping aloneness would mean.

Suppose the records are the budgets of two hundred offices. The loneliest one belongs, very likely, to the only laboratory, or to the only office that pays all its grants in March. Those are facts about what the offices do. They were true last year and nobody minded. Meanwhile an office that used to spend evenly, and quietly stopped in September, has produced twelve monthly figures that would look unremarkable almost anywhere else in the building.

I made some invented offices to see how large this effect is. Two hundred budgets, ten with a planted problem, and enough time to visit ten of them. Choosing the offices least like everybody else found 18 per cent of the problems. Comparing each one with its own previous year found 68 per cent. Comparing it with a dozen offices that had behaved similarly in the past found 87 per cent. The mathematics is the same all three times, a distance between two lists of twelve numbers. All of the improvement came from deciding what to subtract.

You can try it yourself in [the laboratory](/lab/audit/), where you will also find out how well you do by eye. The offices are fictional, and so are the reviewers.

## The visit costs something

Once there is a ranking, the natural question is where to draw the line, and at this point it is common to look for a statistical answer. Three standard deviations is popular.

But the line isn't really in the data. If it takes a day to look into a case and you have three people for two weeks, you can look into thirty. The thirty-first most suspicious record may be nearly as suspicious as the thirtieth, and it will have to wait. A threshold is a staffing decision wearing a lab coat, and I think it goes better when it is introduced that way, because people are good at arguing about staffing and tend to go quiet in front of a lab coat.

It also changes what counts as success. Suppose a thousand records contain ten real problems, and the detector is excellent, so that eight of the ten land in the top fifty. Somebody then visits fifty offices and finds nothing the matter with forty-two. This is a spectacular result, sixteen times better than visiting at random. Everyone involved will remember it as a system that is wrong most of the time.

## What the list is for

I think the honest description of an anomaly detector is that it puts things in an order. It takes a pile that would have been read from the top, or from the biggest, or from whoever complained last, and suggests a better place to start.

That is worth a great deal. It is also less than what the word *detector* promises, and the difference tends to get lost somewhere between the person who built the thing and the person who receives the list. Anyone whose name appears on it would be within their rights to ask two questions. The first is what they were being compared with. The second is how long the list was going to be, whatever was found.

<details class="working"><summary>What the default does now</summary>
<p>In version 0.22 of scikit-learn, the default for <code>contamination</code> changed from 0.1 to <code>"auto"</code>, which uses a fixed cut-off on the score, as the original paper did. That no longer guarantees a certain number of outliers. It does still flag records in data where nothing is wrong, because a finite sample always has edges and the score measures distance from the crowd.</p>
<p>The figure on this page flags the points farthest from the centre, which for round clouds of data gives nearly the same order as an isolation forest and is easier to check. The three percentages come from twenty invented years, and <a href="https://github.com/yasminetriguii/yasminetriguii.github.io/blob/main/assets/js/lab/audit-model.js">the code</a> is what runs in the laboratory.</p>
</details>

[^sk]: [IsolationForest](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html), scikit-learn documentation.
[^liu]: F. T. Liu, K. M. Ting and Z.-H. Zhou, "Isolation forest", *Eighth IEEE International Conference on Data Mining*, 413–422, 2008.
