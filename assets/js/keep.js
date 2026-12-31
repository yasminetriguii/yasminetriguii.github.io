// Pages kept for later, and how far each essay has been read. Everything stays in this browser.
const read = key => { try { return JSON.parse(localStorage.getItem(key)) ?? {}; } catch { return {}; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const here = location.pathname;

export default function (root) {
  const keep = root.querySelector("[data-keep]"), copy = root.querySelector("[data-copy]");
  if (keep) {
    const show = () => { const on = !!read("kept")[here]; keep.setAttribute("aria-pressed", on); keep.textContent = on ? "Kept" : "Keep for later"; };
    keep.addEventListener("click", () => {
      const kept = read("kept");
      if (kept[here]) delete kept[here]; else kept[here] = { title: keep.dataset.title, at: Date.now() };
      if (write("kept", kept)) show(); else keep.textContent = "Your browser won’t store this";
    });
    show();
  }
  copy?.addEventListener("click", async () => {
    const url = document.querySelector("link[rel=canonical]").href;
    try { await navigator.clipboard.writeText(url); copy.textContent = "Link copied"; } catch { copy.textContent = url; }
    setTimeout(() => { copy.textContent = "Copy link"; }, 2500);
  });

  const bar = root.querySelector(".progress span"), text = root.querySelector(".prose");
  if (bar) {
    let last = 0, timer;
    const move = () => {
      const b = text.getBoundingClientRect();
      last = Math.min(1, Math.max(0, (innerHeight * .75 - b.top) / b.height));
      bar.style.transform = `scaleX(${last})`;
      clearTimeout(timer);
      timer = setTimeout(() => { if (last > .08) { const p = read("reading"); p[here] = { title: document.querySelector("h1").textContent, far: Math.max(p[here]?.far ?? 0, +last.toFixed(2)) }; write("reading", p); } }, 400);
    };
    addEventListener("scroll", move, { passive: true });
    move();
  }

  const page = root.querySelector("#kept");
  if (page) {
    const draw = () => {
      const kept = Object.entries(read("kept")).sort((a, b) => b[1].at - a[1].at), begun = Object.entries(read("reading")).filter(([u, p]) => p.far < .95 && !read("kept")[u]);
      if (!kept.length && !begun.length) return;
      const list = (rows, line) => `<ul class="noted">${rows.map(([u, p]) => `<li><a href="${u}"><b></b> <span>${line(p, u)}</span></a> <button type="button" data-drop="${u}">Remove</button></li>`).join("")}</ul>`;
      const far = u => { const f = read("reading")[u]?.far; return f >= .95 ? "Finished." : f ? `${Math.round(f * 100)}% read.` : ""; };
      page.innerHTML = (kept.length ? `<h2>Kept</h2>${list(kept, (p, u) => far(u))}` : "") + (begun.length ? `<h2>Started</h2>${list(begun, p => `${Math.round(p.far * 100)}% read.`)}` : "");
      page.querySelectorAll("b").forEach((b, i) => { b.textContent = [...kept, ...begun][i][1].title; });
    };
    page.addEventListener("click", e => {
      const u = e.target.dataset.drop;
      if (!u) return;
      for (const key of ["kept", "reading"]) { const v = read(key); delete v[u]; write(key, v); }
      page.innerHTML = "<p>Nothing here now.</p>"; draw();
    });
    draw();
  }
}
