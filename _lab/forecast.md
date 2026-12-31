---
title: "The overconfident forecaster"
deck: "You are in charge of a machine that predicts who will survive. Make it more dramatic, and see who notices."
order: 5
about: [calibration, clinical-prediction, survival-analysis, uncertainty]
essay: right-about-different-people
project: prognosis-judgment
problem: two-examiners
tries:
  - "Turn the confidence all the way up. The first number doesn’t move, and it is the one that usually gets reported."
  - "Now watch how many people are treated needlessly while you do it."
  - "Reduce the patients to 200. How sure are you now that the forecaster is any good?"
  - "Lose half the patients before six months, and see how much of the survival curves is left."
model: "The patients are invented, and each one’s true risk is known to the program, which is never the case in life."
real: "In the SUPPORT data, physicians scored 0.787 with a calibration slope of 0.62, and the statistical model scored 0.785 with a slope of 0.94. Set the confidence to about 1.6 times too much to get something like the physicians."
---
There are two separate things that a forecaster can be good at. One is putting people in the right order, with the ones in most danger at the top. The other is meaning what it says, so that among people given a 70 per cent risk, about 70 in 100 die.

The most widely reported score, the AUC, measures only the first. You can take a good forecaster, double its confidence and leave every score in the press release unchanged.

It matters as soon as somebody uses the number. The last slider sets the risk above which patients receive a treatment that is worth having only if they need it.

<details class="working"><summary>What confidence does to a probability</summary>
<p>The forecaster's risk <i>p</i> is turned into log-odds, ln(<i>p</i>/(1 − <i>p</i>)), multiplied by the confidence, shifted by the mood, and turned back. The order of the patients can't change, because this is an increasing function. The calibration slope is the multiplier that would undo it.</p>
<p>The survival curves are Kaplan–Meier estimates. When someone leaves the study early, they count among the living until the day they left, and after that not at all. The vertical bars on the calibration chart cover about 95 per cent of what chance alone would do with that many patients.</p>
</details>
