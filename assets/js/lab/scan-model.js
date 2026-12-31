// A small parallel-beam scanner: rays through a square image, and two ways back.
export const N = 128, RAYS = 181;
const mid = (N - 1) / 2, reach = (RAYS - 1) / 2;
const inside = Uint8Array.from({ length: N * N }, (_, i) => +(Math.hypot(i % N - mid, Math.floor(i / N) - mid) < N / 2 - 2));

/** For every pixel, the ray it falls on in a view, spread over the two nearest detectors. */
function views(angles) {
  return angles.map(a => {
    const c = Math.cos(a), s = Math.sin(a), at = new Float32Array(N * N);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) at[i] = (x - mid) * c + (y - mid) * s + reach;
    return at;
  });
}
export class Scanner {
  constructor(angles) { this.angles = angles; this.at = views(angles); }
  /** Totals along each ray: the measurements. */
  measure(image) {
    return this.at.map(at => {
      const p = new Float32Array(RAYS);
      for (let i = 0; i < image.length; i++) if (image[i]) { const k = at[i] | 0, f = at[i] - k; p[k] += image[i] * (1 - f); p[k + 1] += image[i] * f; }
      return p;
    });
  }
  /** Spread values back along the rays they came from. */
  spread(rows, out = new Float32Array(N * N)) {
    this.at.forEach((at, v) => { const p = rows[v]; for (let i = 0; i < out.length; i++) { const k = at[i] | 0; out[i] += p[k] + (p[k + 1] - p[k]) * (at[i] - k); } });
    return out;
  }
  /** Filtered backprojection, the textbook inverse. Exact when every direction is present. */
  filtered(data) {
    const rows = data.map(p => {
      const q = new Float32Array(RAYS + 1);
      for (let i = 0; i < RAYS; i++) { let t = p[i] / 4; for (let j = 0; j < RAYS; j++) if ((i - j) & 1) t -= p[j] / (Math.PI * (i - j)) ** 2; q[i] = t; }
      return q;
    });
    const out = this.spread(rows), step = Math.PI / Math.max(1, this.full ?? this.angles.length);
    return out.map((v, i) => inside[i] ? v * step : 0);
  }
  /** Weights for the iteration below. */
  prepare() {
    const ones = inside.map(v => v);
    this.rows ??= this.measure(ones);
    this.cols ??= this.spread(this.at.map(() => new Float32Array(RAYS + 1).fill(1)));
  }
  /** One step towards an image that explains the data, stays between empty and solid, and has short edges. */
  improve(image, data, push = 0, smooth = .12) {
    this.prepare();
    const got = this.measure(image);
    const miss = got.map((g, v) => { const r = new Float32Array(RAYS + 1); for (let k = 0; k < RAYS; k++) if (this.rows[v][k] > .5) r[k] = (data[v][k] - g[k]) / this.rows[v][k]; return r; });
    const fix = this.spread(miss), next = new Float32Array(N * N);
    for (let i = 0; i < next.length; i++) next[i] = inside[i] ? Math.min(1, Math.max(0, image[i] + 1.7 * fix[i] / this.cols[i])) : 0;
    for (let pass = 0; pass < 2; pass++) { // total variation: pull each pixel towards the middle of its neighbours
      const old = next.slice();
      for (let y = 1, i; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
        i = y * N + x; if (!inside[i]) continue;
        let t = 0; for (const j of [i - 1, i + 1, i - N, i + N]) t += Math.sign(old[j] - old[i]);
        next[i] = Math.min(1, Math.max(0, old[i] + t * smooth * .12));
      }
    }
    if (push) for (let i = 0; i < next.length; i++) if (inside[i]) next[i] = Math.min(1, Math.max(0, next[i] + push * (next[i] - .5))); // the material is all or nothing
    return next;
  }
}
export const disc = () => Float32Array.from(inside);
/** Share of pixels in the disc on the wrong side of one half. */
export function wrong(a, b) { let n = 0, bad = 0; for (let i = 0; i < a.length; i++) if (inside[i]) { n++; bad += (a[i] > .5) !== (b[i] > .5); } return bad / n; }
/** Directions in degrees, two apart, from `from` across `arc`. */
export const directions = (from, arc) => Array.from({ length: Math.max(1, Math.round(arc / 2)) }, (_, i) => (from + 2 * i) * Math.PI / 180);
