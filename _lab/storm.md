---
title: "Keep it alive"
deck: "A small online service is coping well. Double its traffic for a few seconds, put everything back as it was, and see whether it recovers."
order: 1
about: [queueing, cloud-reliability, dynamical-systems]
essay: serve-everyone-help-nobody
project: separatrix
problem: spare-capacity
tries:
  - "Double the traffic for 4 seconds, and wait. Then do it for 10."
  - "Once it is stuck, bring normal traffic down until it recovers. You will have to go a long way below the level that it was handling happily."
  - "Set retries to never. Then find out whether any surge can break it."
  - "Compare the first two protections. They differ by half a second."
model: "This is a simulation of one queue, running in your browser at four times life speed. Requests arrive at random and take a random time to serve."
real: "The same settings were run on a real service on Azure 23 times. Surges of up to 4.5 seconds were survived, and those of 5.5 seconds or more were not. With requests discarded at the timeout it stayed stuck at 3% of normal, and a retry budget took 25 seconds to recover."
---
Each blue dot is a person waiting for an answer. They fade as they wait, and after the timeout they turn rust, which means that the person has given up and sent the request again. The old one is still in the line. The workers can't tell the difference, so they serve it anyway.

That is the whole mechanism. A worker drawn in rust is busy preparing an answer for somebody who has left.

<details class="working"><summary>Where is the point of no return?</summary>
<p>On the edge, the service is receiving exactly as many attempts as it can answer, 80 a second. With 3 retries allowed, three of every four attempts that time out are sent again, so a share <i>p</i> of timeouts brings back 80 × <i>p</i> × ¾ a second. The spare capacity is 80 − 56 = 24. The two are equal at <i>p</i> = 0.4.</p>
<p>In general, with load ρ and up to <i>r</i> retries:</p>
{% include math/separatrix-saddle.html %}
<p>The derivation, and the three models that were used to check it, are in <a href="https://github.com/yasminetriguii/separatrix">the repository</a>.</p>
</details>
