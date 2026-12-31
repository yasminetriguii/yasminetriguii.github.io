import { slider, choice, controls, fmt } from "./kit.js";
import { makeLog, columns, tokens, deflate, XorFilter } from "./archive-model.js";

const LINES = 16384;
export default function (el) {
  el.innerHTML = `<div class="view"><form class="find"><label>Find <input name="q" type="text" autocomplete="off" spellcheck="false"></label><button class="main">Search</button> <button type="button" class="some">One that exists</button> <button type="button" class="none">One that does not</button></form>
    <p class="headline" role="status"></p><div class="blocks" role="img" aria-label="The archive, one square for each block"></div><pre class="found"></pre>
    <div class="balance"><div><span>Kept on disk</span><b class="disk"></b><i class="d1"></i></div><div><span>Unpacked to answer</span><b class="toil"></b><i class="d2"></i></div></div></div>
  <div class="dials">${choice("layout", "Store the lines", [["text", "As text"], ["columns", "Taken apart, in columns"]], 1)}
    ${slider("size", "Lines in a block", 6, 13, 9)}${slider("bits", "Note kept about each word", 0, 12, 8, 1)}</div>`;
  const $ = s => el.querySelector(s), log = makeLog(LINES), box = $("[name=q]"); let blocks, plain, disk, busy = 0, asked = "";
  plain = log.reduce((s, l) => s + l.length + 1, 0);
  const read = controls($(".dials"), { size: x => fmt(2 ** x), bits: x => x ? `${x} bits` : "nothing" }, build);
  async function build() {
    const v = read(), n = 2 ** v.size, turn = ++busy; $(".headline").textContent = "Packing…";
    const made = [];
    for (let i = 0; i < LINES; i += n) {
      const lines = log.slice(i, i + n), text = lines.join("\n");
      made.push({ lines, size: await deflate(v.layout === "text" ? text : columns(lines).text), raw: text.length, filter: v.bits ? new XorFilter(lines.flatMap(tokens), v.bits) : null });
      if (turn !== busy) return; // the settings changed while this was running
    }
    blocks = made; disk = blocks.reduce((s, b) => s + b.size + (b.filter?.bytes ?? 0), 0);
    $(".blocks").innerHTML = blocks.map(() => "<i></i>").join(""); $(".blocks").style.setProperty("--n", blocks.length > 100 ? 32 : blocks.length > 20 ? 16 : 8); search();
  }
  function search() {
    const q = box.value.trim(); let read = 0, opened = 0, wrongly = 0; const hits = [];
    [...$(".blocks").children].forEach((s, k) => {
      const b = blocks[k]; let is = "";
      if (q) { if (b.filter && !b.filter.has(q)) is = "no"; else { const f = b.lines.filter(l => tokens(l).includes(q)); opened++; read += b.raw; hits.push(...f); is = f.length ? "yes" : "false"; wrongly += !f.length; } }
      s.className = is;
    });
    $(".headline").innerHTML = q ? `<b>${hits.length ? `${fmt(hits.length)} line${hits.length === 1 ? "" : "s"} found` : "Not here"}.</b> ${fmt(blocks.length - opened)} of ${fmt(blocks.length)} blocks were ruled out without being opened${wrongly ? `, and ${wrongly} ${wrongly === 1 ? "was" : "were"} opened for nothing` : ""}.` : "Choose a word to look for.";
    $(".found").textContent = hits.slice(0, 4).join("\n") + (hits.length > 4 ? `\n… and ${fmt(hits.length - 4)} more` : "");
    const pct = (a, e, b) => { $(e).textContent = `${fmt(a / 1024)} KB of ${fmt(plain / 1024)}`; $(b).style.width = `max(2px, ${100 * a / plain}%)`; };
    pct(disk, ".disk", ".d1"); pct(read, ".toil", ".d2");
  }
  const some = () => { const l = log[Math.floor(Math.random() * LINES)]; box.value = tokens(l).find(t => t.startsWith("blk_")); if (blocks) search(); };
  $("form").onsubmit = e => { e.preventDefault(); if (blocks) search(); };
  $(".some").onclick = some; $(".none").onclick = () => { box.value = "blk_" + String(Math.floor(Math.random() * 1e15)).padStart(15, "0"); search(); };
  box.value = tokens(log[9000]).find(t => t.startsWith("blk_")); build();
}
