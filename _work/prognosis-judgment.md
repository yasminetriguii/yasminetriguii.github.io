---
title: "Physician and model prognosis"
order: 4
description: "A statistical comparison of physicians and a physiology-based model at predicting six-month survival in 7,472 patients."
lead: "If a doctor and a model both estimate a patient’s chances, does the model tell the doctor anything new?"
tools: "IBM SPSS Statistics, Python, scikit-learn, statsmodels."
repo: "https://github.com/yasminetriguii/prognosis-judgment-spss"
figure: "calibration"
caption: "Ten groups of patients, by predicted risk. Points on the diagonal would be perfect."
report: "https://github.com/yasminetriguii/prognosis-judgment-spss/blob/main/report/technical_report.pdf"
---

## Problem

Clinical decision tools are usually judged on the model alone. In a hospital the question is different. Does the model add anything to what the clinician already knows, and which should be trusted when they disagree?

The SUPPORT study recorded both estimates for the same patients on the same day, then followed every patient. That makes it one of very few public datasets that can answer this.

## Approach

The cohort is 7,472 seriously ill adults in hospital, of whom 3,468 died within six months. The questions and the analysis plan were written before any model was run. The analysis covers paired ROC curves, calibration, nested Cox regression in both orders, and a regression on what pushes doctors away from the model.

## Architecture

Eight stages of SPSS syntax run end to end in about two minutes. The first downloads the data and verifies its checksum. A Python script then re-derives 20 headline estimates with separate software, and all 20 match.

## What went wrong

Three analyses produced no output and no error. In SPSS a comment runs until a line that ends in a period, and those comments ended in question marks, so the next command became part of the comment.

A common rule for finding influential patients also flagged 39.8% of them. The rule belongs to linear regression and does not carry over to logistic models. The replacement flags 4.3%, and removing those patients leaves the conclusions unchanged.

## Outcome

| Question | Finding |
|---|---|
| Who separates patients better? | Neither. AUC 0.787 for physicians, 0.785 for the model |
| Do they know the same things? | No. Combined, the AUC rises to 0.826 |
| Who is better calibrated? | The model, with a slope of 0.94 against 0.62 |
| Who is right when they differ by 20 points or more? | Neither. The truth lies between them |

After adjusting for illness, physicians were also about 2.3 points more pessimistic for Black patients. The effect is small, but a tool that learns from clinical judgment would inherit it.

## Limits

The data are from 1989 to 1994 and this is not clinical guidance. The model was developed on part of the same cohort, which may favour it. The equal discrimination and the gain from combining replicate the original study. The calibration, disagreement and agreement analyses extend it.
