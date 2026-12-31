// The hall from the project: 142 rack positions, eight network racks, 127 servers.
// Distances follow the cable trays. The rules are those of placement.lsp in the repository.
export const HALL = [24000, 18000], COLUMNS = [6000, 12000, 18000].flatMap(x => [6000, 12000].map(y => [x, y]));
const NEED = [32, 32, 32, 31], LIMIT = 23.9, OVER = 10;

export function distances(slots, cross) {
  return slots.map(a => slots.map(b => (a.row === b.row ? Math.abs(a.cx - b.cx) : Math.abs(a.tray - b.tray) + Math.min(...cross.map(x => Math.abs(a.cx - x) + Math.abs(b.cx - x)))) / 1000));
}
/** The best possible home for every server once the four leaf racks are fixed. Exact, by augmenting paths over four groups. */
export function assign(D, net, need = NEED) {
  const cost = i => net.slice(0, need.length).map(a => D[a][i] > LIMIT ? D[a][i] + OVER : D[a][i]);
  const free = D.map((_, i) => i).filter(i => !net.includes(i)), C = new Map(free.map(i => [i, cost(i)])), K = need.length;
  const home = new Map(), size = need.map(() => 0), all = need.reduce((a, b) => a + b);
  for (let n = 0; n < all; n++) {
    // groups are nodes; an edge g to h moves the cheapest server in g over to h
    const open = Array.from({ length: K }, () => [Infinity, -1]), move = Array.from({ length: K }, () => Array.from({ length: K }, () => [Infinity, -1]));
    for (const i of free) { const c = C.get(i), g = home.get(i); for (let h = 0; h < K; h++) { if (g === undefined) { if (c[h] < open[h][0]) open[h] = [c[h], i]; } else if (h !== g && c[h] - c[g] < move[g][h][0]) move[g][h] = [c[h] - c[g], i]; } }
    // a new position enters some group h; the chain of moves must end in a group with room
    const d = open.map(o => o[0]), from = new Array(K).fill(-1);
    for (let k = 0; k < K; k++) for (let g = 0; g < K; g++) for (let h = 0; h < K; h++) if (g !== h && d[g] + move[g][h][0] < d[h] - 1e-9) { d[h] = d[g] + move[g][h][0]; from[h] = g; }
    let end = -1; for (let h = 0; h < K; h++) if (size[h] < need[h] && (end < 0 || d[h] < d[end])) end = h;
    size[end]++;
    let h = end; while (from[h] >= 0) { home.set(move[from[h]][h][1], h); h = from[h]; }
    home.set(open[h][1], h);
  }
  return home;
}
/** Metres of cable: servers to their leaf rack, leaf racks to spines, and the fixed part of every link. */
export function cable(D, net, home) {
  let server = 0, spine = 0, over = 0, longest = 0;
  for (const [i, g] of home) { const d = D[net[g]][i]; server += 8 * d; longest = Math.max(longest, d); if (d > LIMIT) over += 8; }
  for (let a = 0; a < 4; a++) for (let b = 4; b < 8; b++) spine += 64 * D[net[a]][net[b]];
  return { tray: server + spine, installed: server + spine + 10829.6, over, longest };
}
