---
title: "Cable the hall"
deck: "Eight dark racks have to be reached by a hundred and twenty-seven others. Drag them about, and try to use less cable than the computer did."
order: 6
about: [optimization, data-centres]
essay: a-hundred-millimetres-of-concrete
project: gpu-hall-layout
problem: middle-rack
tries:
  - "Start by moving the four racks marked S. Each of the numbered ones has 64 cables going to every S."
  - "Move the cross-trays, which carry cable from one row to another. The best place for them depends on where the racks are."
  - "Let the computer make ten small moves, and see where it gets stuck."
model: "The room, the rack positions, the tray routes and the fixed lengths are the project’s own. The servers are assigned again, exactly, after each move."
real: "The conventional layout used 42,460 metres. You start at 37,977, because this page has already moved the servers to their best places. The best layout the project found used 21,708, and the same positions give 21,708 here."
---
Every rack on this plan is a real position in the project's 24 by 18 metre room, and the pale squares are its columns. The cables run in trays above the racks. To get from one row to another, they have to go to a cross-tray and come back.

A number shows which group of servers a rack looks after. The racks marked S connect the groups to one another, and they matter more than they appear to.

<details class="working"><summary>Why the computer only needs milliseconds</summary>
{% include math/hall-assignment.html %}
<p>There are about 10<sup>73</sup> ways to divide the servers among the four groups. The best can be found without trying them, by adding one server at a time and following the cheapest chain of swaps that makes room for it. Every step leaves the best arrangement for the servers placed so far, so the last step leaves the best one of all.</p>
<p>No such method is known for the eight dark racks, and this is where you come in.</p>
</details>
