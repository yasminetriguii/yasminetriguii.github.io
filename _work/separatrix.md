---
key: "separatrix"
title: "The outage that outlives its cause"
name: "Separatrix"
order: 1
about: [queueing, cloud-reliability, dynamical-systems, markov-chains]
lab: storm
essay: "serve-everyone-help-nobody"
description: "A queueing model that predicts the longest traffic surge a cloud service can survive, tested by collapsing a real service on Azure."
lead: "Once enough clients are retrying, a cloud service can stay down at a load it was handling comfortably a minute earlier. I wanted to know exactly how long it has before that happens."
finding: "All 23 outcomes on Azure matched the prediction, including the services that never recovered."
significance: "When a service slows down, its clients give up and ask again, and those repeated requests can keep it overloaded long after the original spike has passed. The effect is well documented. What I could not find was a way to state, in seconds, how much of a surge a particular service can take. I derived one from queueing theory and tested it by overloading a small Azure service 23 times."
tools: "Python, NumPy, SciPy, Azure Container Apps, Azure Functions, Bicep"
repo: "https://github.com/yasminetriguii/separatrix"
plate: "/assets/img/plates/phase.svg"
caption: "Nineteen runs on Azure without safeguards, at double the normal traffic. The shaded band covers the limits predicted from each run’s own telemetry."
live: "https://func-separatrix-wjpp3rlavrsh6.azurewebsites.net/"
evidence:
  - {name: "Architecture and rejected alternatives", url: "https://github.com/yasminetriguii/separatrix/blob/main/docs/ARCHITECTURE.md"}
  - {name: "Test plan", url: "https://github.com/yasminetriguii/separatrix/blob/main/docs/TESTING.md"}
  - {name: "Raw campaign results", url: "https://github.com/yasminetriguii/separatrix/blob/main/results/azure_campaign.json"}
  - {name: "Cost analysis", url: "https://github.com/yasminetriguii/separatrix/blob/main/docs/COST_AND_SCALING.md"}
  - {name: "Development log", url: "https://github.com/yasminetriguii/separatrix/blob/main/DEVELOPMENT_LOG.md"}
---

A short surge fills a queue. Clients time out and send the same request again, so the server spends its time answering people who have already left, and the retries that replace them keep the queue full. The surge ends and nothing improves.

{% include fig/retries.html %}

Engineers call this a metastable failure. [A study of public incident reports](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang) linked it to at least 4 of 15 major AWS outages over a decade. Load testing is the usual defence, and it answers a slightly different question. It tells you whether a service passes at a given load, and says nothing about how close that service is to the point where removing the load no longer helps.

## Treating an outage as geometry

The approach that worked was to stop thinking about requests one at a time and treat the service as a dynamical system. It has two states it can settle into, healthy and collapsed. Between them sits a saddle point, and a curve through that saddle divides every situation that recovers from every situation that does not. The curve is called a separatrix, which gave the project its name. Asking how long a surge can last then becomes a question about distance, because it is the time the system takes to be pushed across that line.

I did not want to rely on one set of simplifying assumptions, so three models check each other. A fluid model gives closed formulas, a Markov chain gives probabilities, and an event-driven simulator assumes the least and runs the slowest.

## The equations

Let *q* be the requests in the system and *o* the clients waiting to retry. With arrival rate λ, *c* workers of rate μ, up to *r* retries, and retries returning at rate θ:

{% include math/separatrix-model.html %}

Here *p*(*q*) is the probability that a request arriving behind *q* others will time out. A service with load ρ can become stuck only when the first condition below holds, and the critical backlog *q*\* solves the second:

{% include math/separatrix-saddle.html %}

The algebra has practical consequences. Limiting clients to fewer than 1/ρ − 1 retries per new request rules out permanent collapse, and a service that is already stuck can be released by cutting its traffic below *c*μ/(*r* + 1).

## Breaking a real service on purpose

A model of an outage is not worth much until it has met an actual one. On Azure, a Container Apps job sends the surge to a small service in the same environment and records what happens. Each run lands in Blob Storage, and a queue message wakes an Azure Function that estimates the parameters from telemetry, predicts the limit and compares it with the outcome. Every connection uses a managed identity, storage keys are disabled, and a single Bicep template defines the system. A 30-minute campaign costs about 0.10 USD at list price.

The models put the limit between 4.7 and 5.6 seconds of doubled traffic. Every surge of 4.5 seconds or less was survived, and every surge of 5.5 seconds or more ended in permanent collapse.

| Check | Result |
|---|---|
| Azure runs without safeguards | 19 of 19 predicted correctly |
| Azure runs with a safeguard | 4 of 4 predicted correctly |
| Twelve simulated configurations | Predicted limit within 8.7% of the simulated one |

<figure class="wide">
<img src="/assets/img/evidence/separatrix-app.webp" width="1120" height="660" loading="lazy" alt="The Separatrix web application. Sliders on the left set traffic, workers and retries, and the chart shows the boundary between recovering and never recovering.">
<figcaption>The live application. With these settings, five seconds of doubled traffic is enough.</figcaption>
</figure>

## The safeguard that does not work

The most useful result came from a failing test. I had asserted that discarding expired requests would bring the service back, since there is no sense in serving clients who have left. The code turned out to be right and the assertion wrong. Under overload the queue settles at a length where the request at the front has waited almost exactly the timeout, so everything is still served, just slightly too late to matter. Discarding requests half a second sooner does restore the service.

An engineer could reasonably deploy the first version and trust it, so I measured both on Azure. The version that waits for the full timeout ended with 3% of its useful throughput. The campaign also showed something I had not anticipated. A retry budget prevents permanent collapse but still leaves about 25 seconds with nothing useful served while the old queue drains, whereas a limit on queue length has no such gap.

## Where the model stops

This is one service with one queue, random arrivals and exponential service times. Close to the limit the outcome is partly chance, and the odds of all six near-limit runs matching were only about 0.12. A longer campaign would include some misses, and a perfect score should be read with that in mind.
