import { slider, controls, canvas, loop, fmt, font, still, INK, BLUE, MID, PALE, RUST, SOFT } from "./kit.js";
import { Service } from "./storm-model.js";

const GUARDS = {
  none: {}, late: s => ({ maxWait: s.timeout }), early: s => ({ maxWait: s.timeout * .75 }), budget: { budget: .2 }, limit: s => ({ limit: Math.max(s.workers + 1, Math.round(s.workers * 10 * s.timeout * .49)) }),
};
export default function (el) {
  el.innerHTML = `<div class="view"><canvas class="crowd" role="img" aria-label="Requests waiting in a queue in front of the workers"></canvas>
    <canvas class="replies" role="img" aria-label="Useful and useless replies per second over the last ninety seconds"></canvas>
    <p class="state" role="status"></p></div>
  <div class="dials">
    <div class="surge"><button type="button" class="main">Double the traffic</button>${slider("length", "for", 1, 20, 10)}</div>
    ${slider("rate", "Normal traffic", 10, 110, 56)}${slider("workers", "Workers", 2, 14, 8)}${slider("timeout", "Clients give up after", .5, 5, 2, .5)}${slider("retries", "Times they ask again", 0, 5, 3)}
    <label class="dial">Protection <select name="guard"><option value="none">None</option><option value="late">Discard requests older than the timeout</option><option value="early">Discard them a little earlier, at 75%</option><option value="budget">Retries limited to 20% of new traffic</option><option value="limit">Short queue, refuse the rest</option></select></label>
    <p class="acts"><button type="button" class="pause">Pause</button> <button type="button" class="reset">Start again</button></p>
  </div>`;
  const $ = s => el.querySelector(s), state = $(".state");
  let service, history, surgeEnds, paused = still.matches, acc = 0, mark, calm = 0;

  const settle = v => { const g = GUARDS[v.guard], extra = typeof g === "function" ? g(v) : g; Object.assign(service, { rate: v.rate, workers: v.workers, timeout: v.timeout, retries: v.retries, budget: null, limit: null, maxWait: null }, extra); };
  const reset = () => { service = new Service({}, 1 + Math.floor(Math.random() * 1e6)); settle(read()); service.run(4); history = []; surgeEnds = -1; mark = [service.useful, service.wasted]; tell(); crowd(); chart(); };
  const read = controls($(".dials"), {
    length: x => `${x} seconds`, rate: x => `${x} a second`, timeout: x => `${x} s`, retries: x => x === 1 ? "once" : x ? `${x} times` : "never",
    workers: (x, v) => `${x}, enough for ${x * 10} a second`,
  }, (v, name) => { if (name !== "length") settle(v); tell(); });

  const crowd = canvas($(".crowd"), (c, w, h) => {
    const s = 11, right = 118, cols = Math.max(8, Math.floor((w - right) / s)), rows = Math.floor((h - 26) / s), fits = cols * rows;
    font(c, 14, 500); c.fillStyle = INK; c.textBaseline = "top";
    const gone = service.queue.filter(q => q.gone).length;
    c.fillText(`${fmt(service.queue.length)} waiting` + (gone ? `, ${fmt(gone)} of them abandoned` : ""), 0, 0);
    if (w > 420) c.fillText("Workers", w - right + 34, 0);
    service.queue.slice(0, fits).forEach((q, i) => { // the head of the queue stands next to the workers
      const x = w - right - (Math.floor(i / rows) + 1) * s, y = 26 + (i % rows) * s;
      c.globalAlpha = q.gone ? 1 : 1 - .6 * Math.min(1, (service.now - q.since) / service.timeout);
      c.fillStyle = q.gone ? RUST : BLUE; c.beginPath(); c.arc(x + 4, y + 5, 4, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    const size = Math.min(26, (h - 30) / Math.ceil(service.workers / 2) - 5);
    for (let i = 0; i < service.workers; i++) {
      const job = service.serving[i], x = w - right + 34 + (i % 2) * (size + 6), y = 26 + Math.floor(i / 2) * (size + 5);
      c.fillStyle = !job ? "#fff" : job.gone ? RUST : INK; c.strokeStyle = !job ? MID : c.fillStyle; c.lineWidth = 1.5; c.fillRect(x, y, size, size); c.strokeRect(x, y, size, size);
    }
  });
  const chart = canvas($(".replies"), (c, w, h) => {
    const top = 24, base = h - 22, max = service.workers * 13 + 10, n = 180, bar = w / n, Y = v => base - (base - top) * v / max;
    history.slice(-n).forEach((d, i, a) => {
      const x = w - (a.length - i) * bar, whole = Math.min(max, d.useful + d.wasted);
      if (d.surge) { c.fillStyle = PALE; c.fillRect(x, top, bar + 1, base - top); }
      c.fillStyle = BLUE; c.fillRect(x, Y(Math.min(max, d.useful)), bar + .5, base - Y(Math.min(max, d.useful)));
      c.fillStyle = RUST; c.fillRect(x, Y(whole), bar + .5, Math.max(0, Y(d.useful) - Y(whole)));
    });
    c.strokeStyle = SOFT; c.lineWidth = 1; c.beginPath(); c.moveTo(0, base + .5); c.lineTo(w, base + .5); c.stroke();
    const [a, b] = w > 420 ? ["Useful replies each second", "Replies nobody waited for"] : ["Useful replies", "Too late"];
    font(c, 14, 500); c.textBaseline = "top"; c.fillStyle = BLUE; c.fillText(a, 0, 0); c.fillStyle = RUST; c.fillText(b, c.measureText(a).width + 18, 0);
    font(c, 13); c.fillStyle = SOFT; c.fillText("90 seconds ago", 0, base + 5); c.textAlign = "right"; c.fillText("Now", w, base + 5); c.textAlign = "left";
  });
  function tell() {
    const v = read(), load = v.rate / (v.workers * 10), recent = history.slice(-10), good = recent.reduce((s, d) => s + d.useful, 0) / (recent.length || 1);
    const surging = service.now < surgeEnds;
    let say;
    if (load >= 1) say = `<b>Too much work.</b> Normal traffic alone is ${Math.round(load * 100)}% of what the workers can do.`;
    else if (surging) say = `<b>Surge.</b> ${Math.ceil(surgeEnds - service.now)} seconds left.`;
    else if (recent.length > 8 && good < v.rate * .5) say = `<b>Stuck.</b> Traffic went back to normal ${surgeEnds > 0 ? Math.round(service.now - surgeEnds) + " seconds ago" : "some time ago"}. The workers are busy and almost nobody is getting an answer.`;
    else if (service.queue.length > v.workers * 5) say = "<b>Recovering.</b> The queue is getting shorter.";
    else say = `<b>Healthy.</b> The workers are ${Math.round(load * 100)}% busy. ${v.retries && 1 / load - 1 < v.retries ? `They have room for ${fmt(1 / load - 1, 2)} retries per request, and your clients may send ${v.retries}.` : "Even if every request were retried to the limit, they would cope."}`;
    if (say !== state.dataset.last) state.innerHTML = state.dataset.last = say;
  }
  $(".main").onclick = () => { surgeEnds = service.now + read().length; service.surge = 2; if (paused) toggle(); };
  const toggle = () => { paused = !paused; $(".pause").textContent = paused ? "Run" : "Pause"; };
  $(".pause").onclick = toggle; $(".reset").onclick = reset;
  reset(); if (paused) $(".pause").textContent = "Run";
  loop(el, dt => {
    if (paused) return;
    acc += dt * 4; // four simulated seconds for each real one
    while (acc >= .1) {
      acc -= .1; service.surge = service.now < surgeEnds ? 2 : 1; service.run(service.now + .1);
      if (++calm % 5 === 0) { history.push({ useful: (service.useful - mark[0]) * 2, wasted: (service.wasted - mark[1]) * 2, surge: service.now < surgeEnds }); mark = [service.useful, service.wasted]; if (history.length > 400) history.splice(0, 200); }
      if (service.queue.length > 15000) { paused = true; $(".pause").textContent = "Run"; reset(); }
    }
    crowd(); chart(); tell();
  });
}
