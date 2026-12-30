---
title: "Separatrix"
order: 1
description: "A model that predicts the longest traffic surge a cloud service can survive, tested by collapsing a real service on Azure."
lead: "How large a surge of traffic can a cloud service take before retries keep it down for good?"
tools: "Python, NumPy and SciPy, Azure Container Apps, Azure Functions, Bicep."
repo: "https://github.com/yasminetriguii/separatrix"
figure: "surges"
caption: "Nineteen runs on Azure without safeguards, at double the normal traffic. The shaded band covers the limits predicted from each run’s own telemetry."
live: "https://func-separatrix-wjpp3rlavrsh6.azurewebsites.net/"
---

## Problem

A short surge fills a queue. Clients time out and retry. The server then spends its time on requests nobody is waiting for, and the retries keep the queue full after the surge has ended. The service stays down at a load it was handling easily a minute earlier.

These outages are called metastable failures. [A study of public incident reports](https://www.usenix.org/conference/osdi22/presentation/huang-lexiang) linked them to at least 4 of 15 major AWS outages over a decade. Dashboards show utilization, latency and errors. None of them shows how close a service is to the point of no return.

## Approach

The service has two long-run states, healthy and collapsed. Between them sits a saddle point, and the curve through it divides situations that recover from those that do not. That curve is the separatrix, and it is the boundary in the figure on the home page.

Three models check one another. A fluid model gives closed formulas, a Markov chain gives probabilities, and an event-driven simulator makes the fewest assumptions. The input is six measurable parameters, including arrival rate, service rate, timeout and number of retries.

## Architecture

A Container Apps job sends the surge to a small service in the same environment and records what happens. Each run is written to Blob Storage, and a queue message triggers an Azure Function that estimates the parameters, predicts the limit and compares it with the outcome. Storage keys are disabled and every connection uses a managed identity. The whole system is defined in one Bicep template.

## What went wrong

A test asserted that throwing away expired requests would bring the service back. It failed, and the test was wrong, not the code. Under overload the queue settles where the first request has waited almost exactly the timeout, so every request is still served just too late. Dropping requests half a second earlier does restore the service. Both cases were then measured on Azure.

The first deployment also failed, because new Container Apps environments default to a type that rejects jobs and TCP traffic.

## Outcome

| Check | Result |
|---|---|
| Azure runs without safeguards | 19 of 19 predicted correctly |
| Azure runs with a safeguard | 4 of 4 predicted correctly |
| Twelve simulated configurations | Predicted limit within 8.7% of the simulated one |
| Time for a full analysis | From about 1.7 s to 0.1 s after profiling |

A 30-minute campaign costs about 0.10 USD at list price.

## Limits

This covers one service and one queue, with random arrivals and service times. Near the limit the outcome is partly chance. The odds of all six near-limit runs matching were about 0.12, so a larger campaign would include some misses.
