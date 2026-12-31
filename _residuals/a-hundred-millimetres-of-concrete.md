---
title: "A hundred millimetres of concrete"
deck: "In 1776 a French geometer read a paper about moving earth. Two and a half centuries later it decides where to stand the servers."
summary: "Nearly half the cable in a data centre turned out to be a choice that nobody had described as one. The most important number belonged to the building."
date: 2026-12-30
revised: 2026-12-31
order: 9
project: gpu-hall-layout
thumb: /assets/img/plates/hall.svg
topics: "Optimization, data centres"
about: [optimization, data-centres, verification]
lab: hall
problem: middle-rack
related: serve-everyone-help-nobody
---

If you are building a fort, you will need to dig earth out of some places and pile it up in others. Somebody has to carry it. In 1776 Gaspard Monge read a paper to the Academy in Paris about how to do this with the least total carrying, and noticed that in the best plan, no two routes ever cross.

You can see why with a pencil. If two routes cross, swap their destinations and both paths get shorter.

The problem was then more or less left alone until 1939, when a plywood trust in Leningrad asked a young mathematician how to divide work among its machines. Leonid Kantorovich found a general method, realized how many other questions had the same shape, and in 1942 published a paper on the moving of masses without having heard of Monge.[^kant] It was among the work for which he shared a Nobel Prize in economics in 1975. A computer now solves problems of this kind, exactly, in the time it takes to lift a finger.

That last fact is easy to forget, because problems don't arrive with a label saying which kind they are.

## 127 servers and somewhere to put them

NVIDIA publishes a guide to the buildings that house its largest machines. It says how long a cable may be, 50 metres on the links that concerned me, and how long it should be, which is 30. It doesn't say how much of the cable is your own fault.

I took a room 24 metres by 18, with six columns in it, 127 racks of servers and eight racks of network equipment. In the conventional arrangement they need 42,460 metres of cable. How much of that is unavoidable?

The number of ways to fill the room is absurd, and the usual advice for absurd problems is a random search, which tries things, keeps what helps and never quite knows how well it has done. But look at what happens once the eight network racks have been placed. Each server must be wired to a particular group of switches. Each empty position is a known distance from them. What remains is a pile of servers, a set of holes, and a cost for carrying each one to each hole.

It is the fort. So the random search only has to place eight racks, and behind each of its guesses the other 127 are arranged perfectly.

{% include fig/hall.html %}

The answer was 21,708 metres. The room, the aisles and the number of racks hadn't changed. Nearly half the cable had been a decision, and it had been made by whoever first drew the network racks together at the end of a row, probably because that is where network racks go.

You can move them yourself [in the laboratory](/lab/hall/). It is harder than it looks to do better than the computer, and easier than it looks to do better than the convention.

<details class="working"><summary>The two layers, written down</summary>
<p>The outer minimum is over the positions <i>P</i> of eight racks and is searched at random. The inner one is a transportation problem and is solved exactly, in 20 to 40 milliseconds:</p>
{% include math/hall-assignment.html %}
<p>I can't prove that the eight positions are the best possible. No layout can use less than 5,440.8 metres of tray, and this one uses 10,878.8, but that bound is generous. It lets every group of servers have the best spot in the room at the same time.</p>
</details>

## In praise of whoever drew it first

Encouraged by this, it would be natural to suspect every other convention in the room. The aisles, for instance. There was an earlier stage of the project in which an exact algorithm slid the rows back and forth against the columns, looking for the spacing that lost the fewest positions.

It found the standard spacing. Aisles of 1,800 and 1,200 millimetres already give the most positions that six rows can have in this room, and no cleverness will find another. So one habit was costing twenty kilometres of cable, and the habit next to it was perfect. From the outside they had looked exactly alike.

## Minus four hundred

There is a difficulty in checking an optimizer you wrote yourself. If you have misunderstood a rule, the program that searches and the program that checks will share the misunderstanding, and will congratulate each other.

So the checking was done from the drawing. The solver produces a plan in AutoCAD, and then a second program opens the plan with no knowledge of how it was made. It finds the racks, the trays and the columns as shapes on a page, measures every cable again, and tests twelve rules. The total agreed to a tenth of a metre. Then it reached the tightest layout and reported a clearance of minus 400 millimetres.

<figure class="wide">
<img src="/assets/img/evidence/hall-tray.webp" width="1270" height="927" loading="lazy" alt="AutoCAD window showing a plan of the hall in which a horizontal cable tray passes through a line of columns.">
<figcaption>The rejected drawing, with a cable tray passing through a row of columns.</figcaption>
</figure>

A cable tray had been drawn through a line of concrete columns. The solver had been told where to put trays, and it had been told where the columns were, and nobody had mentioned that columns are solid. In every other layout the question hadn't come up.

A person looking at the drawing would have seen it in a second. A person looking at the results table wouldn't have seen it at all, because by every number in the table it was a very good layout.

## The edge of the table

Near the end, one assumption was varied to see how much it mattered. The columns had been taken to be 500 millimetres across. What if they were 600?

Then the room holds 125 racks. The cluster needs 135.

There is no better arrangement to look for, and no cable to save. A hundred millimetres of concrete, about the width of a hand, takes the project from a comfortable optimum to nothing at all. The aisles behave the same way. The hall holds 142 racks with aisles of 1,800 and 125 with aisles of 1,900.

Optimization has a way of drawing the eye to the slope, where a little more effort buys a little more improvement, and the slope here was worth twenty kilometres. But the slope was on a table, and the table had an edge. Nothing in the optimizer's reports mentioned it, because the optimizer only ever described the part of the table it was standing on.

The convention may also have reasons that my model doesn't know about. Short cables come from gathering the network racks together, and one leak in the wrong place would then reach more of them. A total length can't express that. Monge's soldiers might have had a view on it too, since the shortest way to carry the earth isn't necessarily the one you would choose while somebody is shooting at you.

[^kant]: The history is told in A. M. Vershik, [Kantorovich metric: initial history and little-known applications](https://arxiv.org/abs/math/0503035), 2005. Monge's paper is "Mémoire sur la théorie des déblais et des remblais", 1781. The design guide is NVIDIA's [DGX SuperPOD data center design](https://docs.nvidia.com/dgx-superpod/design-guides/dgx-superpod-data-center-design-h100/latest/layouts.html).
