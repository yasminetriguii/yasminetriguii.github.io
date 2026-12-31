// A toy version of the search engine: templates, columns, and one xor filter for every block.
import { random } from "./kit.js";

/** Lines in the style of a file system's log. The wording is invented. */
export function makeLog(lines, seed = 3) {
  const r = random(seed), int = n => Math.floor(r() * n), ids = [];
  const node = () => `10.4.${int(16)}.${int(250)}`, pad = (n, k) => String(n).padStart(k, "0");
  let t = 7 * 3600;
  return Array.from({ length: lines }, () => {
    t += r() * 1.2;
    if (!ids.length || r() < .24) ids.push("blk_" + pad(int(1e9), 9) + pad(int(1e6), 6));
    const id = ids[Math.max(0, ids.length - 1 - int(260))], time = [t / 3600, t / 60 % 60, t % 60].map(x => pad(Math.floor(x), 2)).join(":"), k = r();
    const say = k < .34 ? `INFO receiver: Receiving block ${id} src /${node()} dest /${node()}` : k < .6 ? `INFO receiver: Received block ${id} of size ${int(4) ? 67108864 : int(6e7)}`
      : k < .84 ? `INFO responder: PacketResponder ${int(3)} for block ${id} terminating` : k < .97 ? `INFO namesystem: addStoredBlock ${node()} is added to ${id}` : `WARN checksum: Slow read of ${id} took ${200 + int(9000)} ms`;
    return `${time} ${say}`;
  });
}
export const tokens = line => line.match(/[A-Za-z0-9_.]+/g) ?? [];
/** Split a line into its fixed wording and the parts that vary. */
export function take(line) { const vars = []; return { shape: line.replace(/\/?[A-Za-z_]*\d[\w.:]*/g, v => (vars.push(v), "\0")), vars }; }
/** The same lines rearranged: wording once, times as gaps, repeated names as "the one from k lines ago". */
export function columns(lines) {
  const shapes = new Map(), order = [], names = new Map(); let before = 0;
  for (const l of lines) {
    const { shape, vars } = take(l);
    if (!shapes.has(shape)) shapes.set(shape, { n: shapes.size, cols: vars.map(() => []) });
    const s = shapes.get(shape); order.push(s.n);
    vars.forEach((v, i) => {
      if (/^\d\d:\d\d:\d\d$/.test(v)) { const [h, m, sec] = v.split(":"), t = h * 3600 + m * 60 + +sec; v = String(t - before); before = t; }
      else if (v.length > 12 && v.includes("_")) { if (!names.has(v)) { names.set(v, names.size); v = "+"; } else v = String(names.size - names.get(v)); }
      s.cols[i].push(v);
    });
  }
  return { shapes: [...shapes.keys()], order, text: [[...shapes.keys()].join("\n"), order.join(""), [...names.keys()].map(k => k.slice(4)).join(""), ...[...shapes.values()].flatMap(s => s.cols.map(c => c.join("\n")))].join("\n\n") };
}
/** Bytes after deflate, measured by the browser's own compressor. */
export async function deflate(text) { return (await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()).byteLength; }

const mix = (h, s) => { h = Math.imul(h ^ s, 0x9E3779B1); h ^= h >>> 15; h = Math.imul(h, 0x85EBCA77); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE3D); return (h ^ h >>> 16) >>> 0; };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
/** Graf and Lemire's xor filter: three lookups that reproduce a fingerprint for everything it has seen. */
export class XorFilter {
  constructor(words, bits = 8) {
    const keys = [...new Set(words)].map(hash).filter((k, i, a) => a.indexOf(k) === i);
    this.mask = 2 ** bits - 1; this.part = Math.floor((1.23 * keys.length + 32) / 3) + 1; this.bits = bits;
    for (this.seed = 1; ; this.seed++) {
      const n = 3 * this.part, count = new Uint32Array(n), sum = new Uint32Array(n), stack = [], ready = [];
      for (const k of keys) for (const p of this.places(k)) { count[p]++; sum[p] ^= k; }
      count.forEach((c, i) => c === 1 && ready.push(i));
      while (ready.length) { const p = ready.pop(); if (count[p] !== 1) continue; const k = sum[p] >>> 0; stack.push([k, p]); for (const q of this.places(k)) { count[q]--; sum[q] ^= k; if (count[q] === 1) ready.push(q); } }
      if (stack.length < keys.length) continue;
      this.table = new Uint16Array(n);
      while (stack.length) { const [k, p] = stack.pop(), [a, b, c] = this.places(k); this.table[p] = this.print(k) ^ (p === a ? 0 : this.table[a]) ^ (p === b ? 0 : this.table[b]) ^ (p === c ? 0 : this.table[c]); }
      return;
    }
  }
  places(k) { return [0, 1, 2].map(i => i * this.part + mix(k, this.seed * 7 + i) % this.part); }
  print(k) { return mix(k, this.seed * 7 + 5) & this.mask; }
  has(word) { const k = hash(word), [a, b, c] = this.places(k); return (this.table[a] ^ this.table[b] ^ this.table[c]) === this.print(k); }
  get bytes() { return this.table.length * this.bits / 8; }
}
