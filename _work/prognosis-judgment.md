---
key: "prognosis-judgment"
title: "Physician and model prognosis"
order: 4
description: "A survival analysis comparing physicians with a physiology-based model at predicting six-month outcomes in 7,472 patients."
lead: "If a doctor and a statistical model both estimate a patient’s chances, does the model tell the doctor anything new?"
finding: "Showed that doctors and a model hold different information. Combined, their AUC rises to 0.826."
significance: "Clinical models are usually judged alone, as if no doctor were in the room. This study asks what a model adds for someone who has already examined the patient, across 7,472 seriously ill adults whose outcomes are known."
tools: "IBM SPSS Statistics, Python, scikit-learn, statsmodels"
repo: "https://github.com/yasminetriguii/prognosis-judgment-spss"
figure: "calibration"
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

## Problem

A decision-support tool is normally judged by its own accuracy. On a ward the useful question is a different one. Does the model add anything to what the clinician already knows, and which should be trusted when they disagree?

The SUPPORT study recorded a doctor’s estimate and a model’s estimate for the same patients on the same day, then followed every patient. That makes it one of very few public datasets that can answer this.

## Approach

The cohort is 7,472 seriously ill adults in hospital, of whom 3,468 died within six months. The questions and the analysis plan were written before any model was run.

The analysis separates three things that are often merged into “accuracy”. Discrimination is whether higher-risk patients are ranked above lower-risk ones. Calibration is whether a stated 80% means 80%. Added information is whether one estimate still helps once the other is known.

## Mathematics

Discrimination is compared with a paired ROC analysis, which accounts for both estimates coming from the same patients. Calibration is measured by a slope β:

{% include math/prognosis-calibration.html %}

A slope of 1 is ideal, and a slope below 1 means the estimates are too extreme. Added information is tested with nested Cox proportional hazards models, entered in both orders. Adding the physician to the model gives a likelihood ratio χ² of 982, and adding the model to the physician gives 822, each with one degree of freedom. Each source matters after the other.

## Implementation

Eight stages of SPSS syntax run end to end in about two minutes. The first downloads the data and verifies its checksum, and later stages cover ROC and calibration, survival models, logistic models, the drivers of disagreement and agreement statistics.

## Validation

A separate Python script derives 20 headline estimates again with scikit-learn, statsmodels and SciPy, and all 20 match SPSS within rounding. Diagnostics include proportional-hazards tests, influence analysis with refitting and two alternative versions of the disagreement model.

## Results

| Question | Finding |
|---|---|
| Who separates patients better? | Neither. AUC 0.787 for physicians, 0.785 for the model |
| Do they know the same things? | No. Combined, the AUC rises to 0.826 |
| Who is better calibrated? | The model, with a slope of 0.94 against 0.62 |
| Who is right when they differ by 20 points or more? | Neither. The truth lies between them |

The practical reading is that a tool should show both estimates and treat a large disagreement as a reason to talk. After adjusting for illness, physicians were also about 2.3 points more pessimistic for Black patients. The effect is small, but a system trained on clinical judgment would inherit it.

## What went wrong

Three analyses produced no output and no error. In SPSS a comment runs until a line that ends in a period, and those comments ended in question marks, so the next command was swallowed as part of the comment.

A common rule for finding influential patients also flagged 39.8% of them. It belongs to linear regression and does not carry over to logistic models. The replacement flags 4.3%, and removing those patients leaves the conclusions unchanged.

## Limits

The data are from 1989 to 1994 and this is not clinical guidance. The model was developed on part of the same cohort, which may favour it. Equal discrimination and the gain from combining replicate the original study. The calibration, disagreement and agreement analyses extend it.
