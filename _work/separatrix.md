---
key: "separatrix"
title: "Separatrix"
order: 1
description: "A queueing model that predicts the longest traffic surge a cloud service can survive, tested by collapsing a real service on Azure."
lead: "Some outages outlive their cause. This project calculates how long a traffic surge can last before a cloud service can no longer recover without help."
finding: "Predicted the outcome of all 23 overload experiments on Azure."
significance: "Retries can hold a service down long after a traffic spike has passed, and ordinary dashboards do not show how close that point is. Separatrix computes it in seconds from six measurable parameters, then tests the answer by collapsing a real service."
tools: "Python, NumPy, SciPy, Azure Container Apps, Azure Functions, Bicep"
repo: "https://github.com/yasminetriguii/separatrix"
figure: "surges"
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

## Problem

A short surge fills a queue. Clients time out and send the same request again. The server spends its time on work nobody is waiting for, and those retries keep the queue full after the surge has ended. The service stays down at a load it was handling comfortably a minute earlier.

These are called metastable failures. [A study of public incident reports](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang) linked them to at least 4 of 15 major AWS outages over a decade. Load testing shows whether a service passes at a given load. It does not show how far the service is from the point where removing the load no longer helps, and that distance is what an operator needs to know.

## Approach

The service is treated as a dynamical system with two long-run states, healthy and collapsed. Between them sits a saddle point, and the curve running through the saddle divides every situation that recovers from every situation that does not. That curve is the separatrix. The question of how long a surge can last becomes a geometric one, since it is the time the system takes to be pushed across the curve.

Three models check one another. A fluid model gives closed formulas, a Markov chain gives probabilities, and an event-driven simulator makes the fewest assumptions. Agreement between models built on different simplifications is stronger evidence than precision in any one of them.

## Mathematics

Let *q* be the requests in the system and *o* the clients waiting to retry. With arrival rate λ, *c* workers of rate μ, up to *r* retries, and retries returning at rate θ:

{% include math/separatrix-model.html %}

Here *p*(*q*) is the probability that a request arriving behind *q* others will time out. A service with load ρ can become stuck only when the first condition below holds, and the critical backlog *q*\* solves the second:

{% include math/separatrix-saddle.html %}

The same algebra answers practical questions. A retry budget below 1/ρ − 1 retries per new request prevents permanent collapse, and escaping one means cutting traffic below *c*μ/(*r* + 1).

## Implementation

A Container Apps job sends the surge to a small service in the same environment and records what happens. Each run is written to Blob Storage, and a queue message triggers an Azure Function that estimates the parameters from telemetry, predicts the limit and compares it with the outcome. Storage keys are disabled, every connection uses a managed identity, and one Bicep template defines the whole system. A 30-minute campaign costs about 0.10 USD at list price.

## Validation

The predicted limit was 4.7 to 5.6 seconds. Every surge of 4.5 seconds or less was survived, and every surge of 5.5 seconds or more caused permanent collapse. A further four runs tested safeguards. The suite has 36 automated tests.

| Check | Result |
|---|---|
| Azure runs without safeguards | 19 of 19 predicted correctly |
| Azure runs with a safeguard | 4 of 4 predicted correctly |
| Twelve simulated configurations | Predicted limit within 8.7% of the simulated one |

## What went wrong

One test asserted that discarding expired requests would bring the service back. It failed, and the test was wrong, not the code. Under overload the queue settles where the first request has waited almost exactly the timeout, so everything is still served just too late. Dropping requests half a second earlier does restore the service. That is a safeguard an engineer could reasonably deploy and be let down by, so both versions were measured on Azure.

## Limits

The study covers one service and one queue, with random arrivals and exponential service times. Near the limit the outcome is partly chance. The odds of all six near-limit runs matching were about 0.12, so a larger campaign would include some misses.
