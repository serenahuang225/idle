// The parts that give each building its own outline: the lodge's thatched slopes,
// the island house's terraces, and the inn's second tower and moon bridges.
import { SPIN } from "./kit.mjs";
import { C, X, lantern, rail, tau } from "./parts.mjs";
import { APART, DEEP, REACH, house, start } from "./style.mjs";
const GAP = 6.45, quiet = { lamps: [] };
// The blocks a floor is built of, from left to right. The inn has two.
export const blocks = (i) => {
  const l = i > 1 ? -X - REACH[i] : -X, r = i ? start(1) + REACH[i] : X;
  return APART && i ? [{ l, r: GAP }, { l: start(1), r }] : [{ l, r }];
};
// Thatch leans against the lodge wherever a floor is narrower than the one below,
// so the whole house rises like one roof.
function slopes(k, i) {
  const d = DEEP[i - 1], here = blocks(i)[0], below = blocks(i - 1)[0];
  for (const [s, x0, x1] of [[1, below.r, here.r], [-1, below.l, here.l]]) {
    // The dock has no left wing, so the floor above it hangs over instead.
    if ((x0 - x1) * s < 0.5) continue;
    const out = x0 + s * 1.5, up = x1 - s * 0.1, top = 1.1 + Math.abs(out - up) * 1.05, z0 = 1.25, z1 = -d - 1.2;
    const at = (v, q) => [out + (up - out) * v, -0.45 + (top + 0.45) * v + 0.35 * v * (1 - v) * -2 - q * 0.6];
    for (const q of [0, 1]) k.surface((u, v) => { const [x, y] = at(v, q); return [x, y, z0 + (z1 - z0) * u]; }, 12, 5, q ? 0x9a8260 : C.white, { t: "tiles", uv: [d / 5, 1.1], out: 1, two: 1 });
    for (const z of [z0, z1]) k.surface((u, v) => { const [x, y] = at(v, u); return [x, y, z]; }, 1, 5, 0xd9bf8c, { t: "tiles", uv: [0.3, 1], out: 1, two: 1 });
    k.surface((u, v) => { const [x, y] = at(0, v); return [x, y, z0 + (z1 - z0) * u]; }, 8, 1, 0xd9bf8c, { t: "tiles", uv: [d / 4, 0.3], out: 1, two: 1 });
    for (let j = 0; j < 7; j++) k.tube([0.03, 0.5, 0.97].map((v) => { const [x, y] = at(v, 0); return [x, y + 0.07, z0 - 0.5 + ((z1 - z0 + 1) * j) / 6]; }), 0.07, C.wood, { out: 1, seg: 5, n: 4 });
  }
}
// Where the island house steps back, the roof below becomes a terrace.
function terrace(k, o, i) {
  const a = blocks(i - 1)[0], b = blocks(i)[0], d0 = DEEP[i - 1], d1 = DEEP[i], T = -0.06;
  if (a.r - b.r < 1) return;
  const deck = (x0, x1, z0, z1) => k.box((x0 + x1) / 2, T - 0.2, (z0 + z1) / 2, x1 - x0, 0.2, z1 - z0, C.white, { t: "floor", out: 1 });
  deck(a.l, b.l, -d0, 0.5); deck(b.r, a.r, -d0, 0.5); deck(b.l, b.r, -d0, -d1);
  k.with({ out: 1 }, () => {
    for (const [s, x0, x1] of [[-1, b.l, a.l], [1, b.r, a.r]]) {
      const w = Math.abs(x1 - x0), m = (x0 + x1) / 2, e = x1 - s * 0.15;
      rail(k, Math.min(x0, x1) + 0.1, 0.42, Math.max(x0, x1) - 0.1, 0.42, T, 0.62);
      rail(k, e, -d0 + 0.2, e, 0.42, T, 0.62);
      // Parasols, loungers and pots of flowers.
      for (const [z, c] of [[-3.4, 0xf0527a], [-11.5, 0x2fa0a8], [-d0 + 4, 0xf4a25a]]) {
        k.cyl(m, T, z, 0.06, 2.5, C.wood);
        k.lathe(m, T + 2.05, z, [[1.65, 0], [0.9, 0.42], [0.04, 0.7]], c, { raw: 1, two: 1, seg: 12 });
        for (let j = 0; j < 6; j++) k.surface((u, v) => { const g = (j + u * 0.5) * (tau / 6), q = 1.65 * v + 0.05; return [m + Math.sin(g) * q, T + 2.77 - 0.7 * v ** 1.25, z + Math.cos(g) * q]; }, 3, 3, 0xfff4e0, { two: 1 });
        k.cyl(m, T, z + 0.9, 0.42, 0.42, C.honey); k.ball(m + 0.1, T + 0.52, z + 0.9, 0.14, 0.12, 0.14, 0x2f7d80);
        for (const q of [-1, 1]) k.ball(m + q * Math.min(1.1, w * 0.26), T + 0.12, z + 0.9, 0.36, 0.13, 0.36, 0xe8385a, { seg: 10 });
      }
      for (let j = 0; j < 9; j++) {
        const z = -0.4 - (j * (d0 - 1)) / 8, x = e - s * 0.45;
        k.lathe(x, T, z, [[0.2, 0], [0.3, 0.16], [0.26, 0.42]], j % 2 ? 0x1f8a96 : 0xe6dac6, { seg: 10 });
        for (let q = 0; q < 4; q++) k.ball(x + 0.22 * Math.sin(q * 1.6), T + 0.62 + 0.12 * Math.cos(q * 2), z + 0.22 * Math.cos(q * 1.6), 0.24, 0.2, 0.24, q % 2 ? 0x3f9a62 : [0xf0527a, 0xffe07a, 0xfbf2dc][j % 3], { seg: 7 });
      }
      for (const z of [-7.4, -d0 + 1.2]) palmette(k, m, T, z);
      lantern(k, o, m, T + 1.35, 0.4, 0.2, 0xffc877, 1.2, T + 2.1);
      k.cyl(m, T, 0.42, 0.05, 2.2, C.wood);
    }
    rail(k, a.l + 0.2, -d0 + 0.2, a.r - 0.2, -d0 + 0.2, T, 0.62);
  });
}
function palmette(k, x, y, z) {
  k.lathe(x, y, z, [[0.4, 0], [0.6, 0.3], [0.52, 0.75]], 0xf2e6d2, { seg: 12 });
  k.tube([[x, y + 0.6, z], [x + 0.2, y + 1.6, z], [x + 0.1, y + 2.7, z]], 0.13, 0x8a5c3c, { seg: 7 });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; k.surface((u, v) => { const q = Math.sin(u * Math.PI) * 0.22 * (v * 2 - 1); return [x + 0.1 + Math.cos(a) * 1.5 * u - Math.sin(a) * q, y + 2.7 + 0.5 * Math.sin(u * 2.2) - 1.05 * u * u, z + Math.sin(a) * 1.5 * u + Math.cos(a) * q]; }, 6, 2, i % 2 ? 0x3f9a5c : 0x5cb868, { two: 1, t: "leaves", uv: [2, 1] }); }
}
export function outline(k, o, i) {
  if (house === 1 && i > 1) slopes(k, i);
  if (house === 2 && i > 1) terrace(k, o, i);
}
// A bridge from one tower of the inn to the other. Every third one passes
// through a great ring, like the moon coming up.
export function moonbridge(k, o, i) {
  const x0 = GAP, x1 = start(1), w = x1 - x0, m = (x0 + x1) / 2, z = -4.6, grand = i % 3 === 0, rise = grand ? 1.15 : 0.7, half = grand ? 1.15 : 0.8;
  const y = (u) => rise * Math.sin(u * Math.PI);
  k.with({ out: 1 }, () => {
    k.surface((u, v) => [x0 + w * u, y(u), z + (0.5 - v) * half * 2], 18, 2, C.white, { t: "floor", uv: [2, 1], two: 1 });
    k.surface((u, v) => [x0 + w * u, y(u) - 0.05 - 0.3 * v, z + half], 18, 1, 0x67528f, { two: 1 });
    k.surface((u) => [x0 + w * u, y(u) - 0.36, z], 18, 1, 0x392c61, { two: 1 });
    for (const s of [-1, 1]) {
      const line = (h) => Array.from({ length: 11 }, (_, j) => [x0 + (w * j) / 10, y(j / 10) + h, z + s * half]);
      k.tube(line(0.78), 0.06, C.red, { seg: 6 }); k.tube(line(0.4), 0.035, C.red, { seg: 5 }); k.tube(line(-0.02), 0.07, C.gold, { seg: 6 });
      for (let j = 0; j <= 6; j++) { const u = j / 6, x = x0 + w * u; k.cyl(x, y(u), z + s * half, 0.05, 0.86, C.red); k.ball(x, y(u) + 0.92, z + s * half, 0.09, 0.11, 0.09, C.gold, { seg: 7, g: 0.3 }); }
    }
    for (const u of [0.25, 0.75]) lantern(k, grand ? o : quiet, x0 + w * u, y(u) + 1.7, z + half, 0.18, 0x9bffff, 1.2, y(u) + 2.35);
    if (!grand) return;
    k.ring(m, 1.7, z, 2.7, 0.17, 0xffda81, { rx: Math.PI / 2, g: 0.75 });
    k.ring(m, 1.7, z, 2.38, 0.05, 0x9bffff, { rx: Math.PI / 2, g: 0.9 });
    k.with({ move: SPIN, pivot: [m, 1.7, z] }, () => { for (const a of [0.5, 2.6, 4.7]) k.ball(m + 2.7 * Math.sin(a), 1.7 + 2.7 * Math.cos(a), z, 0.24, 0.24, 0.24, 0xfff3c4, { g: 1, seg: 12 }); });
  });
  // A lit doorway at each end.
  for (const [x, s] of [[x0 + 0.56, 1], [x1 - 0.56, -1]]) k.panel(x, 0, z, half * 2, 2.5, 0xffc98a, { t: "shoji", uv: [2, 1], g: 0.6, ry: (s * Math.PI) / 2, out: 1 });
}
// The inn's roofs: an observatory over the hall, and a tall spire on the other
// tower with a small moon caught in its rings.
export function twins(k, o, floor) {
  const [a, b] = blocks(floor), d = DEEP[floor], z = -d / 2, INK = 0x302d5c, glow = { g: 0.6 }, spin = (x, y) => ({ move: SPIN, pivot: [x, y, z] });
  const eaves = (l, r) => {
    const m = (l + r) / 2, hw = (r - l) / 2 + 1.3, hd = d / 2 + 1.3;
    const at = (q, y) => (u) => { const p = ((u * 4) % 4 + 4) % 4, t = p % 1, [x, y0] = p < 1 ? [1 - 2 * t, 1] : p < 2 ? [-1, 1 - 2 * t] : p < 3 ? [-1 + 2 * t, -1] : [1, -1 + 2 * t], c = Math.pow(Math.min(Math.abs(x), Math.abs(y0)), 5); return [m + x * hw * q, y + 0.8 * c * q, z + y0 * hd * q]; };
    const low = at(1, 0), high = at(0.6, 2.4);
    k.surface((u, v) => { const p = low(u), q = high(u), t = Math.pow(v, 0.8); return [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * t - 0.35 * Math.sin(v * Math.PI), p[2] + (q[2] - p[2]) * v]; }, 48, 5, C.white, { t: "tiles", uv: [22, 1.4], out: 1, two: 1 });
    k.tube(Array.from({ length: 49 }, (_, j) => low(j / 48)), 0.13, C.gold, { out: 1, seg: 6, n: 96 });
    k.box(m, 2.2, z, hw * 1.22, 0.3, hd * 1.22, INK, { out: 1 });
    return [m, hw * 0.6, hd * 0.6];
  };
  k.with({ out: 1 }, () => {
    const [m, hw] = eaves(a.l, a.r), r = Math.min(8.2, hw + 1.6);
    k.cyl(m, 2.4, z, r + 0.5, 1.2, INK, { r2: r + 0.2, g: 0.05 });
    k.dome(m, 3.5, z, r, r * 0.8, 0x6651a8, { g: 0.28 });
    for (let j = 0; j < 3; j++) k.ring(m, 3.6 + j * r * 0.26, z, r * Math.sqrt(1 - (j * 0.325) ** 2) + 0.04, 0.17, C.gold, glow);
    for (let j = 0; j < 12; j++) { const q = (j * tau) / 12, x = m + Math.cos(q) * (r + 0.4), zz = z + Math.sin(q) * (r + 0.4); k.cyl(x, 2.4, zz, 0.16, 2.6, INK); k.ball(x, 5.3, zz, 0.42, 0.42, 0.42, 0x8ff0ff, { ...glow, seg: 10 }); }
    const top = 3.5 + r * 0.8 + 3.1;
    k.ball(m, top, z, 2.7, 2.7, 2.7, 0xfff3c4, glow);
    for (let j = 0; j < 3; j++) k.ring(m, top, z, 3.8 + j * 0.8, 0.15, j === 1 ? 0x8ff0ff : C.gold, { rx: 0.45 + j * 0.55, rz: 0.4, g: 0.72, ...spin(m, top) });
  });
  k.with({ out: 1 }, () => {
    const [m, hw, hd] = eaves(b.l, b.r);
    // Three tiers, each smaller, then the spire.
    for (let j = 0; j < 3; j++) {
      const s = 1 - j * 0.27, y = 2.5 + j * 2.9;
      k.box(m, y, z, hw * 1.5 * s, 2, hd * 1.2 * s, 0xffd8a0, { t: "shoji", fit: [3, 1], g: 0.55 });
      k.surface((u, v) => { const q = u * tau + Math.PI / 4, cx = Math.cos(q), cz = Math.sin(q), sq = 1 / Math.max(Math.abs(cx), Math.abs(cz)), e = (0.45 + 0.55 * v) * s, c = Math.pow(Math.max(0, sq - 1) / 0.414, 2); return [m + cx * sq * (hw + 0.5) * e, y + 3.1 - 1.2 * Math.pow(v, 0.7) + 0.5 * c * v, z + cz * sq * (hd * 0.85) * e]; }, 40, 5, C.white, { t: "tiles", uv: [12, 1], two: 1 });
    }
    k.lathe(m, 11, z, [[1.3, 0], [0.7, 0.9], [0.34, 2.4], [0.16, 5.4], [0.02, 7.6]], C.gold, { g: 0.3 });
    for (let j = 0; j < 5; j++) k.ring(m, 12.6 + j * 0.62, z, 1.15 - j * 0.16, 0.08, 0xffda81, glow);
    k.ball(m, 17, z, 1.15, 1.15, 1.15, 0x8ff0ff, glow);
    for (const [q, c] of [[0.5, C.gold], [-0.7, 0xc9a8ff]]) k.ring(m, 17, z, 1.9, 0.1, c, { rx: q, rz: 0.3, g: 0.7, ...spin(m, 17) });
  });
  for (const p of [a, b]) for (const x of [p.l + 0.4, p.r - 0.4]) lantern(k, o, x, -1, 1.2, 0.24, 0x9bffff, 1.2, -0.1);
}
