---
title: "A hundred millimetres of concrete"
deck: "I set out to optimize the cabling of an AI data centre. The most important number in the project belonged to the building."
summary: "Arranging 135 racks around six columns sounds like a packing puzzle. It contains an exact subproblem, an impolite auditor and a cliff."
date: 2026-12-30
order: 6
field: cobalt
project: gpu-hall-layout
thumb: /assets/img/plates/hall.svg
topics: "Combinatorial optimization, data centres"
---

NVIDIA publishes a design guide for the buildings that hold its largest machines. It has a short chapter about what to do when a row of racks is interrupted by a column, and a table of how long a cable may be. Fifty metres is allowed on the links I was interested in. Thirty is recommended.

The guide does not say how much of the cable is your own doing. If you put 127 servers and eight network racks in a room, some length is unavoidable, and the rest depends on where you chose to stand things. This project was an attempt to measure the second part.

## The search that should not be attempted

The room is 24 metres by 18, with six columns, and it needs 135 racks. Deciding which rack goes where is a problem with a truly ridiculous number of answers. My first idea was simulated annealing, a method that shuffles things at random, keeps the improvements, and accepts the occasional bad move so as not to get stuck. It works on almost anything, and it can never tell you how well it did.

But most of the problem isn't hard. Suppose somebody has already placed the eight network racks. Every server must be cabled to one particular group of switches, and the cost of standing it in any given position is known. Matching 127 servers to positions at the lowest total cost is a transportation problem, and those have been solvable exactly since the middle of the last century.

{% include math/hall-assignment.html %}

The difficult part is the outer minimum, over the positions *P* of eight racks. The random search handles that, and behind each of its guesses the best possible arrangement of everything else is computed exactly, in 20 to 40 milliseconds. The search did not become smarter. It was given much less to be stupid about.

{% include fig/hall.html %}

The result was 21,708 metres of installed cable where the conventional arrangement used 42,460. The room, the aisles and the number of racks are the same in both. Nearly half the cable had been a decision that nobody had described as one.

## An optimization that found nothing

Before the racks could be assigned, I had to know where they could stand, so there was an earlier step. A dynamic program slid the rows back and forth against the grid of columns, looking for the arrangement that lost the fewest positions. The plan was to report the gain.

There wasn't one. The conventional spacing, with 1,800 mm cold aisles and 1,200 mm hot ones, already gives the most positions that six rows can have in this room. The algorithm was exact, so there was no arguing with it. Convention had simply been right, and I had written a program to discover this.

I kept the result in the report. It is a useful correction to the general tone of a project like this one, in which it is easy to start believing that everything ordinary is a mistake.

## The auditor

There is an awkwardness in checking your own optimizer. If it has misunderstood a rule, and you test it with code that shares the misunderstanding, the two will agree with each other in perfect confidence.

So the check starts from the drawing. The solver produces a finished plan in AutoCAD, and then a second program opens that plan knowing nothing about how it was made. It reads back the racks, the trays and the columns as geometry, routes every cable again along the trays it finds, and tests twelve design rules. It is, in effect, a stranger with a tape measure.

Its cable totals agreed with the solver's to the last tenth of a metre. Then it reached the tightest layout, and reported a clearance of minus 400 millimetres.

<figure class="wide">
<img src="/assets/img/evidence/hall-tray.webp" width="1270" height="927" loading="lazy" alt="AutoCAD window showing a plan of the hall in which a horizontal cable tray passes through a line of columns.">
<figcaption>The rejected drawing. The solver was pleased with it.</figcaption>
</figure>

A negative clearance is an interesting quantity. A cable tray had been drawn straight through a line of concrete columns. The solver places each tray 300 mm from the rear of its racks, and I had never told it that columns are solid. In every other layout no column stood inside a row, so the omission had been invisible.

The repair is a few lines of AutoLISP, about half of them comment:

```lisp
;; Tray centreline: 300 in from the rear face; where a column stands in the row,
;; slide toward the front until it clears
(setq off 300.)
(while (column-in-the-way off) (setq off (+ off 50.)))
```

*(The condition is abbreviated here. The [original](https://github.com/yasminetriguii/gpu-hall-layout/blob/main/src/placement.lsp) spells out the geometry.)*

## The cliff

Late in the project I added a sensitivity check, as a sanity test. I had assumed columns 500 mm across. What if they were 600?

The room then holds 125 racks. The cluster needs 135. It does not fit.

The building had been the background to the problem. A change of a hundred millimetres in something a structural engineer specified, probably years earlier and for reasons involving the roof, takes the project from a comfortable optimum to no solution of any kind. And it does so suddenly. Widening the cold aisles behaves the same way. The hall holds 142 racks at 1,800 mm, and 125 at 1,900. There is no gentle slope on which to notice that you are getting into trouble.

Optimization tends to train your attention on the smooth part of a problem, where a bit more effort buys a bit more improvement. Here the smooth part was worth twenty kilometres of cable, which is not nothing. But the first question ought to have been how far away the edge was.

## What I can't promise

Eight racks were placed by a random search, and I cannot prove that the answer is the best one. I do have a lower bound. No layout could use less than 5,440.8 metres of tray distance, and the best I found uses 10,878.8. That gap is embarrassing until you see where the bound comes from. It lets every group of servers have the best spot in the room at the same time, which they have so far declined to do.

There is also a cost that the model cannot see. Short cables come from huddling the network racks together, and a leak or a power fault in the wrong place would now reach more of them. I minimized the thing I had written down. That is all an optimizer ever does, and it is worth remembering when admiring the result.

*Source: NVIDIA, [DGX SuperPOD data center design featuring DGX H100 systems](https://docs.nvidia.com/dgx-superpod/design-guides/dgx-superpod-data-center-design-h100/latest/layouts.html).*
