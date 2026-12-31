// A service, its queue and its impatient clients, simulated one event at a time.
// The rules are those of the simulator in the Separatrix repository.
import { random } from "./kit.js";

export class Service {
  constructor(params, seed = 1) {
    Object.assign(this, { rate: 56, workers: 8, speed: 10, timeout: 2, retries: 3, backoff: .5, budget: null, limit: null, maxWait: null, surge: 1, ...params });
    this.random = random(seed);
    this.now = 0; this.queue = []; this.serving = []; this.heap = []; this.tokens = 0;
    this.useful = this.wasted = this.offered = this.fresh = 0;
    this.at(this.gap(this.rate), "arrive");
  }
  gap(rate) { return -Math.log(1 - this.random()) / rate; }

  at(delay, kind, item) { // binary heap ordered by time
    const h = this.heap, e = [this.now + delay, kind, item];
    let i = h.push(e) - 1;
    while (i && h[(i - 1) >> 1][0] > e[0]) { h[i] = h[(i - 1) >> 1]; i = (i - 1) >> 1; }
    h[i] = e;
  }
  pop() {
    const h = this.heap, top = h[0], e = h.pop();
    if (h.length) {
      let i = 0;
      for (let k; (k = 2 * i + 1) < h.length; i = k) { if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k++; if (h[k][0] >= e[0]) break; h[i] = h[k]; }
      h[i] = e;
    }
    return top;
  }

  fail(item) {
    if (item.tries >= this.retries) return;
    if (this.budget !== null) { if (this.tokens < 1) return; this.tokens--; }
    this.at(this.backoff ? this.gap(1 / this.backoff) : 0, "retry", { tries: item.tries + 1 });
  }
  submit(tries) {
    this.offered++;
    const item = { since: this.now, tries, gone: false };
    if (this.limit !== null && this.queue.length + this.serving.length >= this.limit) return this.fail(item);
    this.queue.push(item);
    this.at(this.timeout, "deadline", item);
  }

  /** Move the clock forward to `until`. */
  run(until) {
    while (this.heap[0][0] <= until) {
      const [t, kind, item] = this.pop();
      this.now = t;
      if (kind === "arrive") {
        this.at(this.gap(this.rate * this.surge), "arrive");
        this.fresh++;
        if (this.budget !== null) this.tokens = Math.min(10, this.tokens + this.budget);
        this.submit(0);
      } else if (kind === "retry") this.submit(item.tries);
      else if (kind === "deadline") { if (!item.done) { item.gone = true; this.fail(item); } }
      else {
        this.serving.splice(this.serving.indexOf(item), 1);
        if (item.gone) this.wasted++; else { item.done = true; this.useful++; }
      }
      while (this.queue.length && this.serving.length < this.workers) {
        const next = this.queue.shift();
        if (this.maxWait !== null && t - next.since > this.maxWait) continue;
        this.serving.push(next);
        this.at(this.gap(this.speed), "finish", next);
      }
    }
    this.now = until;
  }
}
