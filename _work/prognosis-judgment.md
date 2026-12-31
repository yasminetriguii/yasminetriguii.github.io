---
key: "prognosis-judgment"
title: "What a doctor knows that a model does not"
name: "Physician and model prognosis"
order: 4
about: [clinical-prediction, survival-analysis, calibration]
lab: forecast
essay: "right-about-different-people"
description: "A survival analysis comparing physicians with a physiology-based model at predicting six-month outcomes in 7,472 patients."
lead: "On paper, physicians and a statistical model were equally good at predicting who would survive six months. They were right about different patients."
finding: "Equally accurate apart, better together. Combining the two raised the AUC from about 0.79 to 0.826."
significance: "Clinical models are usually judged alone, as though no physician had already seen the patient. The SUPPORT study makes a fairer comparison possible, because it recorded a doctor’s estimate and a model’s estimate for the same person on the same day. Working with 7,472 seriously ill adults, I asked what each source still adds once the other is known."
tools: "IBM SPSS Statistics, Python, scikit-learn, statsmodels"
repo: "https://github.com/yasminetriguii/prognosis-judgment-spss"
plate: "/assets/img/plates/calibration.svg"
caption: "Ten groups of patients, by predicted risk. Points on the diagonal would be perfect."
report: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/report/technical_report.pdf"
evidence:
  - {name: "Technical report (PDF)", url: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/report/technical_report.pdf"}
  - {name: "Methodology", url: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/docs/methodology.md"}
  - {name: "Independent validation", url: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/validation/validation_results.csv"}
  - {name: "SPSS syntax", url: "https://github.com/yasminetriguii/prognosis-judgment-spss/tree/main/syntax"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/DEVELOPMENT_LOG.md"}
---

A decision-support tool is normally judged by its own accuracy, but nobody on a ward uses it that way. A physician has already examined the patient by the time the number appears. What matters is whether the model adds anything to that judgment, and which of the two deserves more weight when they disagree.

The SUPPORT study is one of very few public datasets that can answer this. It recorded a doctor’s estimate and a model’s estimate for the same patients on the same day, then followed every patient. I worked with the 7,472 adults who had both, of whom 3,468 died within six months, and wrote down the questions and the analysis plan before running any model.

## Three things that get called accuracy

Discrimination asks whether higher-risk patients are ranked above lower-risk ones. Calibration asks whether a stated 80% turns out to mean 80%. Added information asks whether one estimate still helps once the other is known. A tool can do well on the first and badly on the second, and the third is the one that decides whether it is worth having, so the analysis keeps them apart.

Discrimination is compared with a paired ROC analysis, which accounts for both estimates coming from the same patients. Calibration is measured by a slope β:

{% include math/prognosis-calibration.html %}

A slope of 1 is ideal, and anything below it means the estimates are too extreme. Added information is tested with nested Cox proportional hazards models, entered in both orders. Adding the physician to the model gives a likelihood ratio χ² of 982, and adding the model to the physician gives 822, each with one degree of freedom. Whichever source comes first, the other still contributes.

## What the two sources know

| Question | Finding |
|---|---|
| Who separates patients better? | Neither. AUC 0.787 for physicians, 0.785 for the model |
| Do they know the same things? | No. Combined, the AUC rises to 0.826 |
| Who is better calibrated? | The model, with a slope of 0.94 against 0.62 |
| Who is right when they differ by 20 points or more? | Neither. The truth lies between them |

{% include fig/disagreement.html %}

I read this as an argument against showing a clinician a single blended score. The disagreement is itself informative, so a useful tool would display both estimates and treat a large gap as a reason to talk about the patient.

One result deserves more attention than its size suggests. After adjusting for illness, physicians were about 2.3 points more pessimistic for Black patients. A system trained to imitate clinical judgment would inherit that, and nothing in its accuracy figures would give it away.

## Checking the software

Eight stages of SPSS syntax run end to end in about two minutes, beginning with a download whose checksum is verified. A separate Python script then derives 20 headline estimates again with scikit-learn, statsmodels and SciPy. All 20 match within rounding.

The checks earned their keep. Three analyses had produced no output and no error, which is easy to miss in a long run. In SPSS a comment continues until a line that ends in a period. Mine ended in question marks, so the next command had been swallowed as part of the comment.

The other mistake was statistical. A common rule for finding influential patients flagged 39.8% of them, and a group that large cannot be exceptional. The rule belongs to linear regression and does not carry over to logistic models. Its replacement flags 4.3%, and removing those patients leaves the conclusions where they were.

## How far this goes

The data are from 1989 to 1994, and none of this is clinical guidance. The model was developed on part of the same cohort, which may favour it. Equal discrimination and the gain from combining replicate the original study, while the calibration, disagreement and agreement analyses extend it.
