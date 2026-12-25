// Age and neglect. A floor opens in a sorry state and each milestone mends some
// of it. `w` is how worn a place is, from 3 (falling apart) down to 0 (mended).
import { SWING } from "./kit.mjs";
import { C, X, Z } from "./parts.mjs";
export const wear = (level) => Math.max(0, 3 - level);
const BOARD = 0xb08a5c, OLD = 0x7d6048, HOLE = 0x1d1218;
// Fades paint, dims lanterns and greys everything added since `from`.
export function age(k, o, from, lamps, w) {
  if (!w) return;
  const q = w / 3, dull = 0.55 * q, dark = 1 - 0.24 * q;
  for (let i = from; i < k.p.length / 3; i++) {
    const [r, g, b] = [k.c[i * 3], k.c[i * 3 + 1], k.c[i * 3 + 2]], grey = r * 0.4 + g * 0.42 + b * 0.18;
    k.c[i * 3] = (r + (grey * 0.98 - r) * dull) * dark;
    k.c[i * 3 + 1] = (g + (grey * 0.9 - g) * dull) * dark;
    k.c[i * 3 + 2] = (b + (grey * 0.86 - b) * dull) * dark;
    k.meta[i * 4 + 1] *= 1 - 0.45 * q;
  }
  for (const l of o.lamps.slice(lamps)) l[3] *= 1 - 0.3 * q;
}
const dice = (seed) => () => ((seed = (seed * 16807 + 11) % 2147483647), seed / 2147483647);
export function board(k, x, y, z, w, turn, c = BOARD) {
  k.box(x, y - 0.11, z, w, 0.22, 0.06, c, { t: "pale", rz: turn });
  for (const a of [-1, 1]) k.ball(x + a * (w / 2 - 0.12) * Math.cos(turn), y + a * (w / 2 - 0.12) * Math.sin(turn), z + 0.045, 0.035, 0.035, 0.02, C.dark, { seg: 6 });
}
function crack(k, x, y, z, long, rnd) {
  const p = [[x, y, z]];
  for (let i = 1; i < 6; i++) p.push([x + (rnd() - 0.5) * 0.5 + i * 0.06, y - (long * i) / 5, z]);
  k.tube(p, 0.028, HOLE, { seg: 4, n: 12 });
  k.tube([p[2], [p[2][0] + 0.35, p[2][1] - 0.18, z], [p[2][0] + 0.5, p[2][1] - 0.5, z]], 0.02, HOLE, { seg: 4, n: 6 });
}
// A ragged hole knocked through a wall, half boarded over.
function gash(k, x, y, z, r, rnd) {
  const p = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 6.283, d = r * (i % 2 ? 0.62 + rnd() * 0.2 : 0.95 + rnd() * 0.25); return [Math.cos(a) * d * 1.25, Math.sin(a) * d]; });
  k.cut(x, y, z, p.map(([a, b]) => [a * 1.16, b * 1.16]), 0.02, 0xcdb693, { smooth: false });
  k.cut(x, y, z + 0.03, p, 0.02, HOLE, { smooth: false });
  board(k, x, y + r * 0.35, z + 0.12, r * 3, 0.16 + rnd() * 0.15);
  board(k, x + 0.1, y - r * 0.4, z + 0.16, r * 2.8, -0.1 - rnd() * 0.25, OLD);
}
// Boards that have come loose from the ceiling and hang by one nail.
function dangle(k, x, y, z, long, turn) {
  k.with({ move: SWING, pivot: [x, y, z] }, () => k.box(x + Math.sin(turn) * long * 0.5, y - Math.cos(turn) * long, z, 0.2, long, 0.06, BOARD, { t: "pale", rz: turn }));
}
function web(k, x, y, z, s, r) {
  // Fills the corner at (x, y), opening down and toward the side `s`.
  const at = (a, d) => [x + s * Math.cos(a) * d, y - Math.sin(a) * d, z];
  for (let i = 0; i < 4; i++) k.tube([at(i * 0.52, 0), at(i * 0.52, r)], 0.011, 0xe6dfd2, { seg: 3, n: 2 });
  for (const d of [0.4, 0.68, 0.94]) k.tube([0, 1, 2, 3].flatMap((i) => (i < 3 ? [at(i * 0.52, r * d), at(i * 0.52 + 0.26, r * d * 0.88)] : [at(i * 0.52, r * d)])), 0.01, 0xe6dfd2, { seg: 3, n: 12 });
}
function hole(k, x, z, w) {
  // A gap in the floor with snapped ends, and the loose board beside it.
  k.box(x, 0.012, z, w, 0.016, 0.3, HOLE);
  k.cut(x - w / 2, 0.03, z + 0.15, [[0, 0], [0.22, 0.02], [0.1, 0.1], [0.26, 0.17], [0.08, 0.24], [0, 0.3]], 0.02, OLD, { rx: -Math.PI / 2, smooth: false });
  k.box(x + 0.15, 0.03, z + 0.42, w * 0.9, 0.05, 0.22, BOARD, { t: "pale", ry: 0.35, rz: 0.05 });
}
function bucket(k, o, x, y, z, top) {
  k.lathe(x, y, z, [[0.17, 0], [0.23, 0.32], [0.24, 0.34]], OLD, { t: "pale", two: 1, seg: 12 });
  k.ring(x, y + 0.22, z, 0.215, 0.018, C.dark);
  k.disc(x, y + 0.27, z, 0.2, 0x7fa3b0, { liquid: 1, uv: [0.4, 0.4] });
  for (let i = 0; i < 3; i++) k.ball(x, y + 0.8 + i * (top - y - 1) * 0.33, z, 0.02, 0.06, 0.02, 0xa8c8d4, { seg: 6, g: 0.2 });
}
function sheet(k, x, y, z, w, h) {
  // Something large under a dust sheet.
  k.surface((u, v) => { const a = u * Math.PI * 2, r = 0.62 + 0.38 * v + 0.07 * Math.sin(a * 6) * v * v; return [x + Math.cos(a) * r * w * 0.5, y + h * (1 - v * v), z + Math.sin(a) * r * w * 0.36]; }, 26, 6, 0xd9cfbd, { t: "plain", two: 1 });
  k.ball(x, y + h - 0.01, z, w * 0.315, h * 0.12, w * 0.23, 0xd9cfbd, { t: "plain" });
}
// Damage to the main room of a floor.
export function ruin(k, o, i, h, w) {
  if (!w) return;
  const rnd = dice(i * 977 + 31), top = h - 0.5, wall = Z + 0.17;
  for (let n = 0; n < w + 1; n++) crack(k, -3.6 + n * 2.2 + rnd() * 0.7, top - 0.2 - rnd() * 0.6, wall, 1.3 + rnd() * 1.1, rnd);
  for (const a of [-1, 1]) {
    if (w > 1 || a < 0) web(k, a * (X - 0.14), top, -0.25, -a, 0.75 + w * 0.17);
    if (w > 1) web(k, a * (X - 0.14), top, Z + 0.4, -a, 1.3);
  }
  // Loose floorboards, buckets under leaks and patched walls.
  const gaps = [[3.1, -0.62, 1.5], [-2.3, -1.05, 1.2], [1.3, -3.2, 1.4]];
  if (i) for (const g of gaps.slice(0, w)) hole(k, ...g);
  bucket(k, o, -3.75, 0, -0.75, h);
  if (w > 1) bucket(k, o, 3.95, 0, -2.5, h);
  if (w > 2) {
    sheet(k, 3.65, 0, -4.4, 1.5, 1.35);
    k.box(-X + 0.42, 0, -0.42, 0.16, h - 0.5, 0.16, OLD, { t: "pale", rz: -0.07 });
    k.box(X - 0.75, 0, -0.42, 0.16, h - 0.5, 0.16, OLD, { t: "pale", rz: 0.11 });
  }
  const y = Math.min(h - 1.5, 3.1);
  for (let n = 0; n < w; n++) {
    board(k, -2.9 + n * 2.7, y + rnd() * 0.5, wall + 0.05, 1.9, 0.3 - rnd() * 0.7);
    if (w > 1) board(k, -2.8 + n * 2.7, y - 0.1 + rnd() * 0.4, wall + 0.11, 1.7, -0.35 + rnd() * 0.5, OLD);
    k.panel(-1.7 + n * 1.9, y - 1.4 + rnd() * 0.5, wall + 0.02, 0.62, 0.56, 0xfff0cf, { t: "plain", rz: rnd() * 0.5 - 0.25 });
  }
  for (let n = 0; n < w; n++) gash(k, [-2.6, 2.4, 0][n] + rnd() * 0.4, top - 1.05 - rnd() * 0.3, wall + 0.02, 0.62 + rnd() * 0.16, rnd);
  for (let n = 0; n < w * 2 - 1; n++) dangle(k, -3.1 + n * 1.45 + rnd() * 0.5, top + 0.06, -0.55 - rnd() * 1.6, 0.8 + rnd() * 0.8, rnd() * 0.7 - 0.35);
  // A plank nailed over the broken front beam.
  for (let n = 0; n < w; n++) board(k, -3.2 + n * 3 + rnd(), -0.21, 0.23, 1.5, rnd() * 0.12 - 0.06, n % 2 ? OLD : BOARD);
}
// An abandoned side room: nothing in it but clutter.
export function shutRoom(k, o, x, y, w, h, n) {
  const rnd = dice(n * 613 + 7), z = -5.02;
  for (let i = 0; i < 3; i++) board(k, x, y + h * 0.34 + i * h * 0.17, z + 0.06 + i * 0.02, w * 0.82, rnd() * 0.36 - 0.18, i % 2 ? OLD : BOARD);
  crack(k, x - w * 0.3, y + h - 0.35, z, h * 0.5, rnd);
  web(k, x - w / 2 + 0.12, y + h - 0.24, -0.3, 1, Math.min(1, w * 0.3));
  if (n % 2) sheet(k, x + w * 0.1, y, -2.9, 1.3, 1.1);
  else for (const [a, s, u] of [[-0.18, 0.62, 0], [0.12, 0.5, 0], [-0.15, 0.42, 0.62]]) k.box(x + a * w, y + u, -2.8, s, s, s, OLD, { t: "pale", ry: rnd() - 0.5 });
  k.box(x + w * 0.27, y, -1.5, 0.14, h * 0.62, 0.06, BOARD, { t: "pale", rz: 0.42 });
  o.lamps.push([x, y + h * 0.6, -1.4, 0.3]);
}
// Lesser damage once somebody has moved back in.
export function tired(k, x, y, w, h, n, much) {
  const rnd = dice(n * 389 + 3);
  crack(k, x + w * 0.25, y + h - 0.3, -5.02, h * 0.4, rnd);
  if (much > 1) { board(k, x - w * 0.2, y + h * 0.72, -4.98, w * 0.5, rnd() * 0.4 - 0.2); web(k, x + w / 2 - 0.12, y + h - 0.24, -0.3, -1, 0.7); }
}
// The last two repairs bring lights, then flowers and gold.
export function finery(k, x0, x1, y, h, level) {
  const n = Math.max(4, Math.round((x1 - x0) / 0.62));
  if (level >= 4) for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n, yy = y + h - 0.62 - 0.16 * Math.sin(((i + 0.5) / n) * Math.PI);
    k.with({ move: SWING, pivot: [x, y + h, -0.4] }, () => k.ball(x, yy, -0.4, 0.1, 0.13, 0.1, i % 2 ? 0xff9a6a : 0xffd978, { g: 1 }));
  }
  if (level >= 5) for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    k.ball(x, y + 0.1, -0.24, 0.24, 0.15, 0.17, 0x6f9a55, { t: "leaves", uv: [1, 1] });
    k.ball(x + 0.08, y + 0.21, -0.12, 0.075, 0.075, 0.06, [0xe08a9a, 0xffd978, 0xfff1d2][i % 3]);
    if (i % 2) k.lathe(x, y + h - 0.6, -0.55, [[0.001, 0], [0.13, 0.12], [0.001, 0.26]], C.gold, { g: 0.5, seg: 5, raw: 1 });
  }
}
// Boards nailed over the closed front.
export function patch(k, w, h, at, seed) {
  const rnd = dice(seed * 71 + 5);
  for (let n = 0; n < w * 2; n++) board(k, at + (rnd() - 0.5) * 2.6, 1 + rnd() * (h - 2), 0.56 + n * 0.012, 1.5 + rnd() * 0.7, rnd() - 0.5, n % 2 ? OLD : BOARD);
}
