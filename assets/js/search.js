// Search over everything on the site. The index is one small file, and matching happens in the browser.
let index, box;
const all = async () => index ??= await (await fetch("/search.json")).json();
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const safe = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

/** Every word must appear. Titles count most, then descriptions, then the text. */
export function find(list, query) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return list.map(e => {
    const [t, d, x] = [e.t, e.d, e.x].map(plain);
    let score = 0;
    for (const w of words) {
      const s = (t.includes(w) ? 10 : 0) + (d.includes(w) ? 4 : 0) + (x.includes(w) ? 1 + Math.min(2, x.split(w).length / 6) : 0);
      if (!s) return null;
      score += s;
    }
    return { e, score, at: x.indexOf(words[0]) };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
}
const mark = (text, words) => safe(text).replace(new RegExp(`(${words.map(w => w.replace(/[^\p{L}\p{N}]/gu, "\\$&")).join("|")})`, "gi"), "<mark>$1</mark>");

export async function open() {
  if (!box) {
    document.body.insertAdjacentHTML("beforeend", `<dialog class="search" aria-label="Search"><form method="dialog"><input type="search" placeholder="Rounding, queues, doctors…" aria-label="Search the site" autocomplete="off"><button value="close">Close</button></form><p class="tally" role="status"></p><ul></ul></dialog>`);
    box = document.querySelector("dialog.search");
    const input = box.querySelector("input"), out = box.querySelector("ul"), tally = box.querySelector(".tally");
    input.addEventListener("input", async () => {
      const list = await all(), q = input.value.trim(), hits = find(list, q), words = q.split(/\s+/).filter(Boolean);
      tally.textContent = !q ? "" : hits.length ? `${hits.length === 12 ? "The best 12" : hits.length} result${hits.length === 1 ? "" : "s"}` : "Nothing matches. Try one word, such as “edge” or “fifty”.";
      out.innerHTML = hits.map(({ e, at }) => `<li><a href="${e.u}"><span>${e.k}</span> <b>${mark(e.t, words)}</b> <small>${mark(at > 0 && !words.some(w => plain(e.d).includes(plain(w))) ? "…" + e.x.slice(Math.max(0, at - 50), at + 90) + "…" : e.d, words)}</small></a></li>`).join("");
    });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); out.querySelector("a")?.click(); } });
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("li a")) box.close(); });
  }
  box.showModal(); box.querySelector("input").select(); all();
}

/** Something at random that has not been opened yet in this browser, if there is any. */
export async function surprise() {
  const list = (await all()).filter(e => ["Essay", "Experiment", "Note", "Problem"].includes(e.k) && e.u !== location.pathname);
  let seen = [];
  try { seen = JSON.parse(localStorage.getItem("surprised") ?? "[]"); } catch { /* storage is switched off */ }
  const fresh = list.filter(e => !seen.includes(e.u)), pool = fresh.length ? fresh : list, pick = pool[Math.floor(Math.random() * pool.length)];
  try { localStorage.setItem("surprised", JSON.stringify(fresh.length ? [...seen, pick.u] : [pick.u])); } catch { /* the choice is then simply random */ }
  location.href = pick.u;
}
