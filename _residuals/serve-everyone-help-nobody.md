---
title: "How to serve every request and help nobody"
deck: "During one experiment on Azure, eight workers spent almost a minute answering requests at full speed. Not one answer reached a client who was still listening."
summary: "The obvious safeguard against a retry storm is to throw away expired requests. It failed, and the reason is a small piece of queueing theory."
date: 2026-12-30
order: 1
field: night
project: separatrix
thumb: /assets/img/plates/phase.svg
topics: "Queueing theory, cloud reliability"
---

The service was not down in any sense its own machinery would recognise. The container was running. The workers were busy. Requests went in, were processed in the order they arrived, and came out again with correct responses attached.

Every one of those responses was late. The clients had a two-second timeout, the queue in front of them was longer than two seconds, and so each client gave up, asked again, and joined the back of the line it had just abandoned. In the run with no safeguards, doubled traffic lasted ten seconds. Useful throughput then fell to zero and stayed there until the experiment ended 53 seconds later, by which point the backlog had passed 8,500 requests. The original traffic had been back to normal for almost all of that time.

This is called a metastable failure, and it has a respectable history. A study of public incident reports linked it to at least 4 of 15 major AWS outages over a decade.[^huang] The term itself is only a few years old.[^bronson] Very little has to go wrong for it to happen. No server crashes and no code misbehaves. Each client does something entirely sensible, and the sum of all that good sense is an outage.

## The arithmetic of asking again

Some numbers make the trap easier to see. The service had 8 workers, each finishing about 10 requests a second, so its capacity was 80 a second. Normal traffic was 56. That is a comfortable 70% load.

Now suppose everything times out and clients retry up to three times. Each original request becomes four attempts, and 56 a second becomes 224. The service is now almost three times over capacity, and the thing keeping it there is its own slowness. Removing the surge that started this changes nothing, because the surge is no longer what is feeding the queue.

In general, a service at load ρ whose clients make up to *r* retries can become stuck when

{% include math/separatrix-saddle.html %}

The left-hand condition says when the trap exists at all. The right-hand one locates its edge, by giving the backlog *q*\* at which the probability of timing out, *p*, reaches a critical value. With ρ = 0.7 and three retries that value is exactly 0.4. Once two in five arrivals are timing out, the retries they generate use up all the spare capacity, and the service is balanced on a point from which it can fall either way.

There is something pleasing about how exact that balance is. At the tipping point the retries arrive at 24 a second. The spare capacity is 80 minus 56, which is also 24. The equilibrium comes out of a page of probability, and it can be checked with one line of subtraction.

## The sensible fix

If the problem is that the server keeps answering people who have left, the remedy looks obvious. Before starting work on a request, check how long it has been waiting. If that is more than two seconds, the client is gone, so throw the request away.

The project had a test asserting that this would bring the service back. The test failed, and the mistake turned out to be in the assertion and not in the code. What remains in the repository is the same test with its conclusion reversed:

```python
def test_discarding_only_expired_requests_does_not_restore_service():
    guard = Safeguard(max_wait=BASE.timeout)
    assert simulate(BASE, 120, 1, (15, 10.0, 2.0), guard).collapsed(BASE)
```

Here is the reasoning that the first version of the test had missed. Under overload, more requests arrive than can be served, so waiting times climb until something stops them. The new rule does stop them, at two seconds. Nobody at the front of the queue has waited longer than that, because anyone who had would have been discarded. But the pressure of arrivals means that nobody has waited much less, either. The queue settles in the one place where the rule only just permits it to exist, with each request reaching a worker at an age of roughly 1.99 seconds.

Then the worker takes about a tenth of a second to do the job. The answer is ready at 2.09.

The safeguard is doing exactly what it was asked to do. It guarantees that every request is still alive when its processing begins, and it has nothing to say about when the processing ends. So the workers stay fully occupied, producing replies that miss by a tenth of a second, all day long if necessary.

## What Azure did with it

A simulated failure can be blamed on the simulator, so both versions went to Azure, along with two other common protections. All of them faced the same ten seconds of doubled traffic.

{% include fig/safeguards.html %}

With the maximum wait set to the timeout, useful throughput ended at 3% of normal. With it set half a second lower, the service came through as if nothing had happened. Service times here average a tenth of a second, so half a second of slack is enough for almost all of them. For exponential service times at this rate, the chance of needing longer is about e<sup>−5</sup>, or 0.7%.

The two configurations look uncomfortably alike. They are the same feature with the same intent, separated by one number, and the value that fails is the one a careful engineer would choose. The timeout is two seconds, so the limit is two seconds. It reads like consistency.

## Twenty-five seconds of nothing

The retry budget produced a result that nobody had asked about. A budget limits retries to some fraction of fresh traffic, and theory says that fewer than 1/ρ − 1 retries per new request, about 43% here, rules out permanent collapse. The experiment used 20%. The theory held, and the service recovered.

Before it recovered, though, it delivered no useful response for 25 consecutive seconds. The Azure trace has a run of zeros in it so clean that it could pass for a logging fault.

The budget had prevented new damage without touching what was already in the queue. When the surge ended there were several hundred requests ahead of anyone newly arrived, most of them already abandoned, and a first-come, first-served queue will work through every one. A rough estimate gives the right scale. Traffic with its permitted retries was about 67 a second against a capacity of 80, so the queue drained at 13 a second. It had peaked at 418 and needed to fall to about 160 before new arrivals could be answered in time, which takes around 20 seconds.

A limit on queue length has no such gap, because the queue never grows long enough to need draining. "It recovers by itself" can evidently mean very different things to the people waiting.

## What I would not claim

All 23 outcomes on Azure matched the prediction, and that should be read with some restraint. Six of the runs were close enough to the limit for chance to matter, and simulation puts the odds of all six landing correctly at about 0.12. A longer campaign would include some misses. The model also describes one service with one queue, and real systems call one another in chains, where a timeout in one place becomes a surge somewhere else.

Still, the central lesson does not depend on the third decimal place. A server's idea of being busy and a client's idea of being helped are separate quantities. For most of a service's life they move together closely enough that nobody has to distinguish them, and dashboards are built on that assumption. The interesting failures are the ones that begin when they part.

[^huang]: L. Huang et al., [Metastable failures in the wild](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang), OSDI 2022.
[^bronson]: N. Bronson, A. Aghayev, A. Charapko and T. Zhu, [Metastable failures in distributed systems](https://doi.org/10.1145/3458336.3465286), HotOS 2021.
