// Addition in a format with few significant bits, in whatever order you like.
export function round(x, bits) { // nearest, ties to even
  if (!x || bits > 52) return x;
  const unit = 2 ** (Math.floor(Math.log2(Math.abs(x))) - bits + 1), n = x / unit, low = Math.floor(n), part = n - low;
  return (part < .5 || part === .5 && low % 2 === 0 ? low : low + 1) * unit;
}
export const running = (a, bits) => { let t = 0; return a.map(x => t = round(t + round(x, bits), bits)); };
export const total = (a, bits) => running(a, bits).at(-1);
export function pairwise(a, bits) { a = a.map(x => round(x, bits)); while (a.length > 1) a = Array.from({ length: Math.ceil(a.length / 2) }, (_, i) => round(a[2 * i] + (a[2 * i + 1] ?? 0), bits)); return a[0]; }
export function kahan(a, bits) { // carries the part that was rounded away
  const r = x => round(x, bits); let t = 0, lost = 0;
  for (const x of a) { const y = r(r(x) - lost), s = r(t + y); lost = r(r(s - t) - y); t = s; }
  return t;
}
