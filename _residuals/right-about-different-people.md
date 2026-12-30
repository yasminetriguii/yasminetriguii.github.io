---
title: "Right about different people"
deck: "Two forecasters had almost identical records. When they disagreed badly about a patient, the truth was usually sitting near the middle."
summary: "Physicians and a statistical model predicted six-month survival equally well for 7,472 patients. The useful information was in the cases where they could not agree."
date: 2026-12-30
order: 3
field: ice
project: prognosis-judgment
thumb: /assets/img/plates/calibration.svg
topics: "Survival analysis, clinical prediction"
---

In the early 1990s, the investigators behind an American study called SUPPORT did something that is rarely done and enormously useful. For thousands of seriously ill people in hospital they wrote down two estimates of the chance of surviving six months. One came from the physician. The other came from a statistical model fed with laboratory values, vital signs and a diagnosis. Both were recorded on the same day. Then they waited to see what happened.

The data are public, and 7,472 patients have both estimates. The obvious thing to ask is which was better, and the fashionable guess would be the model.

By the standard measure the physicians scored 0.787 and the model scored 0.785. The difference is so far inside the margin of error that it is hardly worth the ink.

## What a tie leaves out

That measure is the area under the ROC curve, or AUC. It has a friendly interpretation. Choose one patient who died and one who survived, and the AUC is the probability that the forecaster gave the first a higher risk than the second. Both forecasters would put such a pair in the right order nearly four times out of five.

It would be natural to conclude that they are interchangeable. If hospitals already have physicians, and the model is no better, the model adds nothing.

The flaw is that an AUC counts the pairs a forecaster got right without recording which pairs they were. Two students can both score 79% on an exam while getting entirely different questions wrong, and if they are allowed to confer, they will do better than either.

Physicians and model, allowed to confer, reach 0.826. The improvement of 0.041 has a confidence interval from 0.035 to 0.048, which leaves very little room for luck. The same thing appears in a survival model whichever source is entered first. Adding the physician to the model improves the fit by a likelihood ratio χ² of 982, and adding the model to the physician improves it by 822. Each knows something the other does not.

This much was reported by the original investigators in 1995.[^knaus] It was reassuring to find it again. The rest of this is about what they had not reported.

## The cost of sounding sure

Discrimination concerns the order of patients. Calibration concerns the numbers themselves, and asks whether events given a 90% chance happen nine times in ten. Move the slider to see what became of patients whose physicians, and whose model, made a given prediction.

{% include fig/stated.html %}

When physicians were most certain, giving an average risk of 99.8%, about 90% of those patients died. At the other end, when they put the risk near 6%, it was 13%. The model wanders from the truth as well, but not in the same consistent direction.

A single number summarises this. If the true log-odds are plotted against the stated ones, a perfectly calibrated forecaster has a slope of 1:

{% include math/prognosis-calibration.html %}

The model's slope is 0.94. The physicians' is 0.62. Their estimates have the right order and too much conviction, stretched towards zero and towards certainty. If you wanted to use a physician's estimate in a calculation, you would first need to shrink its log-odds by something close to 40%.

It would be a mistake to draw a moral about doctors from this. A person asked for a percentage in the middle of a working day may well say "a hundred" and mean "I would be very surprised". The model has never had to say a number aloud to anyone.

## Where they part company

The most informative patients are the ones on whom the two sources differ by 20 percentage points or more. There were 3,211 of them.

| Patients | Physician said | Model said | What happened |
|---|---|---|---|
| Physician more pessimistic, 1,828 patients | 76.8% | 39.1% | 55.5% |
| Within 20 points, 4,261 patients | 46.5% | 46.7% | 43.7% |
| Physician more hopeful, 1,383 patients | 25.5% | 61.3% | 42.6% |

*Average predicted risk of death within six months, and the share who died.*

Look at the first row and try averaging the two estimates. You get 58.0%, and 55.5% of those patients died. Do the same for the last row and you get 43.4%, against 42.6%. In both cases neither source was close, and the midpoint very nearly was.

So there was no winner to report. Nor was there an exception to report, because the value of combining the two did not differ detectably between cancer, organ failure, coma and chronic disease. The disagreement itself carried the information. A system that quietly blended the two sources into one tidy score would throw away the clearest signal in the dataset, which is the fact that they did not match.

## What the physicians were seeing

Presumably they were seeing the patient. The model had a set of physiological measurements and a diagnosis. The physician had those, and also the person in the bed.

Some of what moved them can be measured. Physicians were less hopeful than the model when a do-not-resuscitate order was in place, by 12 to 13 points after adjusting for physiology and diagnosis. That is hard to interpret, because pessimism can lead to such an order just as easily as the order can lead to pessimism. They were less hopeful about patients who needed more help with daily activities, which seems like real knowledge.

And they were less hopeful about Black patients, by about 2.3 percentage points, with the measured physiology and diagnosis held equal.

It is a small effect with a long reach. Suppose somebody builds a tool that learns from clinicians' judgment, on the reasonable grounds that this study shows how much such judgment is worth. The tool would absorb those 2.3 points along with everything else. No accuracy score would mention it. You would have to go and look.

## What this cannot say

These patients were treated between 1989 and 1994. Medicine has changed, and so has the meaning of six months with several of these diseases. The model was developed partly on the same cohort, which may flatter it. None of this is clinical guidance.

The question travels better than the data. When a new model is announced as equal to the experts, the comparison that has been made is usually of two totals. It would be more useful to know whether they are right about the same people.

[^knaus]: W. A. Knaus et al., "The SUPPORT prognostic model: objective estimates of survival for seriously ill hospitalized adults", *Annals of Internal Medicine* 122(3), 191–203, 1995. Data: [SUPPORT2](https://archive.ics.uci.edu/dataset/880/support2), UCI Machine Learning Repository, CC BY 4.0.
