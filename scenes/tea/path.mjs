// Where people can walk. Each floor's furniture is read straight from its
// shapes, so anything new on the floor is walked around without being listed.
import { CLOTH, SWING, LEAF, FIRE } from "./kit.mjs";
const CELL = 0.1, X0 = -11, Z0 = -7, W = 160, D = 71, SOFT = new Set([CLOTH, SWING, LEAF, FIRE]);
const at = (x, z) => [Math.floor((x - X0) / CELL), Math.floor((z - Z0) / CELL)];
const spot = (c, r) => [X0 + (c + 0.5) * CELL, Z0 + (r + 0.5) * CELL];
export const cellCenter=i=>spot(i%W,Math.floor(i/W));
export const ROOM = 0.3;
// Marks the cells under every triangle between the knee and the shoulder.
// Rugs, cushions, curtains and hanging lamps don't count.
function mark(solid, kit, y, right, fixtures) {
  const low=fixtures?.14:.3, high=fixtures?1.62:1.1;
  const { p, ix, move } = kit;
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
    if (SOFT.has(move[ix[i] * 4])) continue;
    const ya = p[a + 1] - y, yb = p[b + 1] - y, yc = p[c + 1] - y;
    if (Math.max(ya, yb, yc) < low || Math.min(ya, yb, yc) > high) continue;
    const lo = Math.min(p[a], p[b], p[c]), hi = Math.max(p[a], p[b], p[c]);
    if (hi < X0 || lo > right || Math.max(p[a + 2], p[b + 2], p[c + 2]) < Z0 || Math.min(p[a + 2], p[b + 2], p[c + 2]) > 0) continue;
    const size = Math.max(Math.hypot(p[a] - p[b], ya - yb, p[a + 2] - p[b + 2]), Math.hypot(p[a] - p[c], ya - yc, p[a + 2] - p[c + 2])), n = Math.min(200, Math.ceil(size / 0.07));
    for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) {
      const f = u / n, g = v / n, e = 1 - f - g, yy = ya * e + yb * f + yc * g;
      if (yy < low || yy > high) continue;
      const x = p[a] * e + p[b] * f + p[c] * g, [q, r] = at(x, p[a + 2] * e + p[b + 2] * f + p[c + 2] * g);
      if (x < right && q >= 0 && q < W && r >= 0 && r < D) solid[r * W + q] = 1;
    }
  }
}
// `kits` is a list of [shapes, height of the floor in those shapes].
export function ground(kits, left, door, objects=[],fixtures=false) {
  const solid = new Uint8Array(W * D), far = new Float32Array(W * D);
  for (const [kit, y] of kits) mark(solid, kit, y, 4.4,fixtures);
  for(const {box} of objects){
    const [l,b]=at(box.l,box.b),[h,f]=at(box.r,box.f);
    for(let r=b;r<=f;r++)for(let c=l;c<=h;c++)solid[r*W+c]=1;
  }
  for (let r = 0; r < D; r++) for (let c = 0; c < W; c++) {
    const [x] = spot(c, r);
    if (x < left || x > 4.95 || (x < -4.7 && r < 22)) solid[r * W + c] = 1;
    // The curtained doorway from the landing is drawn on a solid wall.
    if (door && Math.abs(x + 4.6) < 0.4) solid[r * W + c] = r > 38 && r < 63 ? 0 : 1;
  }
  // Distance to the nearest solid cell, in two sweeps.
  for (let i = 0; i < far.length; i++) far[i] = solid[i] ? 0 : 99;
  const pull = (i, c, r, list) => { for (const [x, z, d] of list) if (c + x >= 0 && c + x < W && r + z >= 0 && r + z < D) far[i] = Math.min(far[i], far[(r + z) * W + c + x] + d); };
  const s = CELL * 1.414, back = [[-1, 0, CELL], [0, -1, CELL], [-1, -1, s], [1, -1, s]], ahead = back.map(([x, z, d]) => [-x, -z, d]);
  for (let r = 0; r < D; r++) for (let c = 0; c < W; c++) pull(r * W + c, c, r, back);
  for (let r = D - 1; r >= 0; r--) for (let c = W - 1; c >= 0; c--) pull(r * W + c, c, r, ahead);
  return { solid, far };
}
export function room(map, x, z) {
  const [c, r] = at(x, z);
  return c < 0 || c >= W || r < 0 || r >= D ? 0 : map.far[r * W + c];
}
// The closest place with space for a body.
export function nearby(map, x, z, need = ROOM) {
  if (room(map, x, z) >= need) return [x, z];
  for (let n = 1; n < 260; n++) {
    const d = 0.075 * Math.sqrt(n), t = n * 2.4, a = x + d * Math.cos(t) * 1.6, b = z + d * Math.sin(t) * 1.6;
    if (b < -0.3 && room(map, a, b) >= need) return [a, b];
  }
  return [x, z];
}
// True when a straight walk stays clear of furniture and of people standing.
function open(map, x0, z0, x1, z1, need, people, front) {
  const dx = x1 - x0, dz = z1 - z0, size = dx * dx + dz * dz || 1;
  for (const p of people) {
    const k = Math.max(0, Math.min(1, ((p.x - x0) * dx + (p.z - z0) * dz) / size));
    if (Math.hypot(x0 + dx * k - p.x, z0 + dz * k - p.z) < p.r) return false;
  }
  const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.08);
  if (Math.max(z0, z1) > front && Math.abs(x1 - x0) > 0.5) return false;
  for (let i = 0; i <= n; i++) if (room(map, x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n) < need) return false;
  return true;
}
const cost = new Float32Array(W * D), from = new Int32Array(W * D), STEP = 2, sides = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const crush = new Uint8Array(W * D);
// The corners to walk through to get there. Tight gaps are a last resort, and
// so is pushing past `people`, who are standing at x and z and fill a circle of r.
// Nobody walks closer to the open side of the floor than `front`.
export function route(map, x0, z0, x1, z1, people = [], front = 0) {
  front = Math.max(front, z0, z1);
  people = people.filter((p) => Math.hypot(p.x - x0, p.z - z0) > p.r && Math.hypot(p.x - x1, p.z - z1) > p.r);
  if (open(map, x0, z0, x1, z1, ROOM * 0.85, people, front)) return [[x1, z1]];
  crush.fill(0);
  for (const p of people) {
    const [c0, r0] = at(p.x - p.r, p.z - p.r), [c1, r1] = at(p.x + p.r, p.z + p.r);
    for (let r = Math.max(0, r0); r <= Math.min(D - 1, r1); r++) for (let c = Math.max(0, c0); c <= Math.min(W - 1, c1); c++) { const [x, z] = spot(c, r); if (Math.hypot(x - p.x, z - p.z) < p.r) crush[r * W + c] = 1; }
  }
  const snap = (v, max) => Math.max(0, Math.min(max - 1, v - (v % STEP))), [a, b] = at(x0, z0), [c, d] = at(x1, z1);
  const start = snap(b, D) * W + snap(a, W), end = snap(d, D) * W + snap(c, W), ex = end % W, ez = (end - ex) / W;
  cost.fill(Infinity);
  cost[start] = 0;
  from[start] = -1;
  // Buckets by cost keep this quick without a heap.
  const lanes = [[start]], guess = (i) => Math.hypot((i % W) - ex, Math.floor(i / W) - ez);
  let found = false;
  for (let n = 0; n < lanes.length && !found; n++) for (const i of lanes[n] || []) {
    if (i === end) { found = true; break; }
    const cx = i % W, cz = (i - cx) / W;
    if (cost[i] + guess(i) < n - 1) continue;
    for (const [x, z] of sides) {
      const q = cx + x * STEP, r = cz + z * STEP, j = r * W + q;
      if (q < 0 || q >= W || r < 0 || r >= D) continue;
      if (Z0 + (r + 0.5) * CELL > front) continue;
      const clearance = map.far[j];
      if (!clearance && j !== end && cost[i] > 6) continue;
      const next = cost[i] + STEP * (x && z ? 1.414 : 1) * ((clearance >= ROOM ? 1 : 1 + 14 * (1 - clearance / ROOM)) + crush[j] * 9);
      if (next >= cost[j] - 1e-3) continue;
      cost[j] = next;
      from[j] = i;
      (lanes[Math.max(n, Math.floor(next + guess(j)))] ||= []).push(j);
    }
  }
  if (!found) return [[x1, z1]];
  const list = [];
  for (let i = end; i >= 0; i = from[i]) list.push(spot(i % W, Math.floor(i / W)));
  list.reverse();
  list[list.length - 1] = [x1, z1];
  // Pull the path straight wherever nothing is in the way.
  const out = [];
  let [px, pz] = [x0, z0];
  for (let i = 0; i < list.length; ) {
    let j = i;
    for (let q = Math.min(list.length - 1, i + 40); q > i; q--) if (open(map, px, pz, ...list[q], ROOM * 0.85, people, front)) { j = q; break; }
    out.push(list[j]);
    [px, pz] = list[j];
    i = j + 1;
  }
  return out;
}
// Slides a step along furniture instead of through it.
export function bump(map, a, x, z) {
  if (room(map, x, z) > 0.12 || room(map, x, z) >= room(map, a.x, a.z)) return [x, z];
  if (room(map, x, a.z) > 0.12) return [x, a.z];
  if (room(map, a.x, z) > 0.12) return [a.x, z];
  return [a.x, a.z];
}
// Letters for looking at a map while testing.
export const picture = (map, people = []) => Array.from({ length: 24 }, (_, r) => Array.from({ length: 80 }, (_, c) => {
  const [x, z] = spot(c * 2, Math.min(D - 1, r * 3));
  return people.some((a) => Math.abs(a.x - x) < 0.11 && Math.abs(a.z - z) < 0.16) ? "o" : room(map, x, z) === 0 ? "#" : room(map, x, z) < ROOM ? "." : " ";
}).join("")).join("\n");
