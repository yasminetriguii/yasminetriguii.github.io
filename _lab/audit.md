---
title: "Who would you audit?"
deck: "A hundred and sixty offices, a few of them with something wrong, and time to visit eight. Choose by eye, and then see how a formula does."
order: 4
about: [anomaly-detection, public-finance, uncertainty]
essay: how-many-anomalies
problem: five-per-cent
tries:
  - "Pick eight by eye before you try any of the methods. Everyone goes for the spikes."
  - "Compare “unlike everybody” with “unlike its peers” over several years."
  - "Set the number of real problems to none, and send the reviewers anyway."
model: "All of the offices, budgets and problems are invented by a random number generator in your browser. Nothing here comes from any organization."
real: "There is no measured result behind this one. It illustrates a method, and how well the methods do here depends on how the problems were invented."
---
The dark line in each square is this year's spending, month by month, and the pale one is last year's. There are four ordinary patterns. Some offices spend evenly, some have a project in the summer, some pay two large grants, and some hurry at the end of the year. All of these are fine.

Three kinds of problem may be hidden among them. An office may have stopped spending in the autumn, or entered a payment twice, or pushed its money into the last month. After the visits, click any office to see what was going on.

<details class="working"><summary>How the methods work</summary>
<p>Each office is a list of twelve numbers, the share of its budget spent in each month. All three formulas measure the ordinary distance between two such lists. They differ in what they measure from: the average of all offices, the same office last year, or the average of the twelve offices whose last year was most similar. The offices are then sorted by distance and you visit as many as you can afford.</p>
<p>Over twenty invented years with 200 offices, ten problems and ten visits, these found 18, 68 and 87 per cent of the problems. Visiting the largest budgets found 6 per cent.</p>
</details>
