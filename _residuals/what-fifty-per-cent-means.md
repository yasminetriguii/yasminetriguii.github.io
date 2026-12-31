---
title: "What doctors mean by fifty per cent"
deck: "Physicians wrote down the chance that each of 7,472 seriously ill people would live six months. The numbers they chose are as interesting as the ones they avoided."
summary: "Thousands of real medical predictions cluster on a handful of round numbers. One of the most popular turns out to mean several different things at once."
date: 2026-12-31
order: 1
thumb: /assets/img/plates/fifty.svg
topics: "Probability, medicine"
about: [calibration, clinical-prediction, uncertainty]
lab: forecast
related: right-about-different-people
---

Nobody has ever had a 51.2 per cent chance of surviving. More precisely, seven people have, out of the 7,472 in this story, and one suspects that somebody was dividing.

Between 1989 and 1994, an American study called SUPPORT asked physicians to put a number on something they normally express with a pause. For each seriously ill patient, they wrote down the probability that the person would be alive in six months. The records are public,[^uci] and a good deal has been written about whether the doctors were right. A more basic question gets less attention, and it is which numbers they used.

There were a hundred and one whole percentages available, and any fraction in between. Almost three quarters of the answers were multiples of ten. Nine in ten were multiples of five. The favourite, chosen for 1,100 patients, was fifty.

{% include fig/fifty.html %}

The shape of that chart is mostly empty space. Between 50 and 60 there are nine whole numbers, all perfectly usable, and together with every fraction among them they were chosen 39 times. The model that SUPPORT built for the same patients had no such habits and produced 928 different values. A computer will tell you 0.5479 without embarrassment. A person who said it would be asked where the rest came from.

## A number that is also a shrug

Rounding by itself does little harm. If a doctor thinks 62 and writes 60, the patient has lost nothing. The trouble with fifty is that it has a second job. It is a number, and it is also an expression, "fifty-fifty", which most people use to mean that they have no idea.

Psychologists have a name for the pile-up this causes. Baruch Fischhoff and Wändi Bruine de Bruin called it a blip, and in 1999 they showed that it largely disappears when people are given a scale with the options marked on it instead of a blank to fill in.[^blip] Their explanation was that a blank invites people to translate a feeling into a figure, and the feeling of having no idea translates into 50.

If some of the fifties in SUPPORT were shrugs, there is a way to tell. A genuine 50 per cent is a claim about the patient. Collect everybody who received one, and they ought to resemble each other in the respect that matters. A shrug is a claim about the doctor, and people who get one could be in any condition at all.

As a group, the 1,100 look like a triumph. Of the patients given an even chance, 54 per cent were alive six months later, which is about as well as anyone could ask.

Now sort the same patients by what the statistical model thought of them, and cut the list into four. Among the quarter the model was most worried about, 68 per cent died. Among the quarter it was least worried about, 25 per cent did. All of them had been given the same number by a physician who had seen them in person.

So the average was right and the individuals were scattered on either side of it, in a way that information already sitting in the chart could have detected. An average of shrugs is quite a good estimate of the average patient. It is just no use to any of them.

## Certain, more or less

The other end of the scale is stranger. For 157 patients, the physician wrote 100. No qualification is available at 100. It says that the patient will be alive in six months, and that there is no chance of anything else.

Twenty-six of them died.

That is one in six. Patients given 90 per cent did about as well as the ones given 100, and patients given 99 did a good deal better, with 51 of 53 surviving. If you had to choose a prognosis from this dataset, you would want your doctor to be nearly certain and to stop there.

At the bottom of the scale, 346 people were given no chance whatsoever, and by coincidence the number who confounded it is the same. Twenty-six of them lived.

I would be careful about explaining this. Some of the hundreds may be slips of the pen or errors of transcription, and the public files don't record how the question was laid out on the page. But there is a plausible difference between a person who writes 99 and one who writes 100. The first has thought about what might go wrong and decided that it is small. The second may have been answering a different question, along the lines of "are you worried about this one?" A form with a blank for a probability will accept the answer to either.

## The longer you have known someone

It would be easy to turn this into a complaint about doctors, and the evidence would not support it. Taken together, their predictions in this study were as good as the model's at telling who was in more danger. [Another essay](/residuals/right-about-different-people/) is about that result.

What the numbers show is that a forecast given aloud passes through a person on its way out. A study of hospice referrals in Chicago makes the point more sharply than anything here. Doctors were asked how long their terminally ill patients would live, and on average they overestimated by a factor of 5.3. Accuracy was not improved by familiarity. It got worse the longer the doctor had known the patient.[^chicago]

There is no arithmetic that will fix this. There is a small practical suggestion in the 1999 paper, though, which is to print the scale on the form. And there is one for the rest of us, for the next time somebody says that something is fifty-fifty. It is a perfectly good answer. You only have to find out which of the two questions it belongs to.

<details class="working"><summary>How the counting was done</summary>
<p>The data are the SUPPORT2 records from the UCI Machine Learning Repository. I kept the 7,472 patients who have both a physician's six-month estimate and a model estimate, and counted a death if it happened within 180 days. Physicians recorded the chance of survival, so the percentages here are chances of living. The four groups at 50 per cent each contain 275 patients, and the shares who died are 67.6, 47.3, 42.9 and 25.5 per cent.</p>
<p>With 157 patients, the survival rate among those given 100 per cent is 83.4 per cent, with a margin of about six points either way. That is enough to separate it from the 99 per cent group and not from the 90 per cent group, where it was 85.2. The script is <a href="https://github.com/yasminetriguii/yasminetriguii.github.io/blob/main/scripts/essays/fifty.py">in this site's repository</a>.</p>
</details>

[^blip]: B. Fischhoff and W. Bruine de Bruin, "Fifty-fifty = 50%?", *Journal of Behavioral Decision Making* 12(2), 149–163, 1999.
[^chicago]: N. A. Christakis and E. B. Lamont, [Extent and determinants of error in doctors' prognoses in terminally ill patients](https://pmc.ncbi.nlm.nih.gov/articles/PMC27288/), *BMJ* 320, 469–473, 2000.
[^uci]: [SUPPORT2](https://archive.ics.uci.edu/dataset/880/support2), UCI Machine Learning Repository, CC BY 4.0. The original study is W. A. Knaus et al., "The SUPPORT prognostic model", *Annals of Internal Medicine* 122(3), 191–203, 1995.
