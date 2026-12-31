---
title: "How to serve every request and help nobody"
deck: "At 2:19 one Sunday morning, a brief network fault touched part of Amazon's cloud. The fault went away. The outage stayed for almost five hours."
summary: "Some failures outlive whatever caused them. The reason is a small piece of queueing theory, and the obvious cure for it fails by a tenth of a second."
date: 2026-12-30
revised: 2026-12-31
order: 4
project: separatrix
thumb: /assets/img/plates/phase.svg
topics: "Queueing theory, cloud reliability"
about: [queueing, cloud-reliability, dynamical-systems]
lab: storm
problem: spare-capacity
related: the-arithmetic-of-nothing
---

On the twentieth of September 2015, at 2:19 in the morning in Seattle, some of the machines behind Amazon's DynamoDB lost touch with the rest of the network for a moment. This happens. When they came back, each did what it was supposed to do and asked a central service to confirm which pieces of data it was responsible for.

The replies had grown long over the previous months, for unrelated reasons, and a few took longer to arrive than the machines were prepared to wait. A machine that doesn't hear back in time does two sensible things. It stops serving customers, in case its information is out of date, and it asks again.

By 2:37, more than half of all requests to the database were failing. The network had been fine for some time. What was wrong now was the asking. So many machines were repeating the question that the central service couldn't finish answering any of them before they gave up and repeated it once more. The engineers couldn't even add capacity, because the instruction to add capacity was itself a request, and it had to wait in the same line.[^aws]

This is called a metastable failure, and the unnerving thing about it is that nothing is broken. Every part is working as designed. If you could freeze the scene and inspect each machine in turn, you would find no fault to repair.

## A trap you can work out on paper

I built a small version of this on Azure, partly to see whether the edge of the trap could be calculated in advance. It has eight workers that each finish about ten requests a second, so it can manage eighty. Ordinary traffic is 56. Clients wait two seconds for an answer and then try again, up to three times.

{% include fig/retries.html %}

At 56 out of 80, this is a comfortable service. But if everyone starts timing out, each request turns into four, and 56 becomes 224. The service is suddenly at nearly three times its capacity, and what keeps it there is its own slowness.

Somewhere between those two conditions there must be a tipping point, and it has a pleasing exactness. For the service to be balanced on the edge, retries have to arrive at precisely the rate of its spare capacity, 80 minus 56, which is 24 a second. That happens when two in every five attempts are timing out. From there you can calculate how long the queue must be, and from that, how long a surge of doubled traffic it takes to build one. The answer came to about five seconds. On Azure, every surge of four and a half seconds or less was survived, and every surge of five and a half or more was not.

<details class="working"><summary>The condition in general</summary>
<p>For a service at load ρ whose clients make up to <i>r</i> retries, a second, stuck state exists when the left-hand condition holds, and its edge is the backlog <i>q</i>* that satisfies the right-hand one, where <i>p</i>(<i>q</i>) is the chance of timing out behind <i>q</i> others:</p>
{% include math/separatrix-saddle.html %}
<p>With ρ = 0.7 and three retries, the critical value of <i>p</i> is exactly 0.4. The derivation is in <a href="https://github.com/yasminetriguii/separatrix">the project's repository</a>.</p>
</details>

## Throwing away the dead letters

Look at what the workers are doing while the service is stuck. They are answering people who have left. Each request at the front of the queue has been waiting for more than two seconds, so its client has gone, and the careful, correct reply is delivered to nobody.

The cure seems to suggest itself. Before starting on a request, check how old it is. If it is more than two seconds old, throw it away.

The project had a test asserting that this would bring the service back. The test failed, and the bug turned out to be in the assertion.

Picture the queue under this rule. Requests are arriving faster than they can be served, so the wait gets longer and longer until something stops it, and the something is the rule. Nobody at the front has waited more than two seconds, because anyone who had would have been discarded. But the pressure behind them means nobody has waited much less, either. The queue comes to rest in the one place where the rule only just allows it to exist, with each request reaching a worker at the age of about 1.99 seconds.

The worker then takes a tenth of a second to do the job, and the answer is ready at 2.09.

{% include fig/safeguards.html %}

On Azure this safeguard left the service delivering 3 per cent of its normal useful output. Setting the limit half a second lower made the same surge invisible. The two configurations are the same feature with the same intention, and the one that fails is the one that looks tidier in a configuration file, where the timeout is two seconds and so is the limit.

## A twenty-five second silence

The other surprise was a success. A common piece of advice is to budget retries, so that they can never be more than some small share of new traffic. Theory says that anything under 43 per cent would do here. I used 20, and the service recovered, as promised.

It just took its time. For 25 consecutive seconds after the surge had ended, not one useful reply came out.

The budget had stopped things from getting worse without doing anything about the hundreds of requests already in line, most of them abandoned. A queue that serves people in order of arrival will work through every one. It drains at the difference between what the service can do and what is still coming in, about 13 a second, and there were some 260 to get rid of before a new arrival could be seen in time. Divide one by the other and you get 20 seconds of silence, give or take.

Both designs could be described as recovering automatically. One of them recovers automatically while the phones ring.

## What Amazon did

At 5:06, after nearly three hours, the engineers stopped the machines from asking. They paused requests to the central service altogether. The load fell away, the service could breathe, capacity was added, and the questions were let back in. By 7:10 it was over.

From the outside, that looks like an admission of defeat, turning the thing off and on again. The model says that it was close to the only move available. A service in the stuck state is stable there. It will not drift out, and adding a little capacity will not dislodge it. The way back is to push the traffic below a second, much lower threshold, which for my example is a quarter of capacity, and hold it there until the queue has gone.

It is an odd thing to have to do to a system whose original problem lasted a few moments and fixed itself. You can [try it here](/lab/storm/). Double the traffic for ten seconds and then see how long you can stand to watch.

[^aws]: [Summary of the Amazon DynamoDB service disruption and related impacts in the US-East region](https://aws.amazon.com/message/5467D2/), Amazon Web Services, 2015. The general phenomenon is described in N. Bronson et al., [Metastable failures in distributed systems](https://doi.org/10.1145/3458336.3465286), HotOS 2021, and L. Huang et al., [Metastable failures in the wild](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang), OSDI 2022.
