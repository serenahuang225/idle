// The closed-up view: two hinged leaves per floor that swing over the rooms.
import { CLOTH, SWING } from "./kit.mjs";
import { C, X, basket, cloth, jar, lantern, rail, tree } from "./parts.mjs";
import { REACH } from "./wings.mjs";
export const GAP = 6.45, FACE = 0.34;
const quiet = { lamps: [] };
// Half a disc in the middle of the tower, so round windows part with the leaves.
function half(k, s, x, y, r0, r1, z, c, o = {}) {
  k.surface((u, v) => {
    const a = Math.PI * u, r = r0 + (r1 - r0) * v;
    return [x + s * Math.sin(a) * r, y + Math.cos(a) * r, z];
  }, 22, 2, c, { two: 1, ...o });
}
export function moon(k, s, y, r, opt = {}) {
  half(k, s, 0, y, 0, r, FACE + 0.1, opt.c || 0xffe0a0, { t: "paper", uv: [1, 1], g: opt.g || 0.75 });
  half(k, s, 0, y, r, r + 0.26, FACE + 0.2, C.deep);
  half(k, s, 0, y, r + 0.2, r + 0.32, FACE + 0.23, C.gold);
  for (let i = 0; i < 3; i++) {
    const x = r * (0.06 + i * 0.32), h = Math.sqrt(r * r - x * x);
    k.box(s * x, y - h, FACE + 0.14, 0.06, h * 2, 0.06, C.dark);
  }
  for (const f of [-0.5, 0, 0.5]) k.box((s * r * Math.sqrt(1 - f * f)) / 2, y + r * f, FACE + 0.14, r * Math.sqrt(1 - f * f), 0.05, 0.06, C.dark);
}
// Someone's shadow on the paper.
function shadow(k, x, y, s, n) {
  const c = 0xb06a34, z = FACE + 0.105, o = { g: 0.3, id: 0.5 };
  k.ball(x, y + 0.3 * s, z, 0.3 * s, 0.42 * s, 0.012, c, o);
  k.ball(x + 0.04 * s, y + 0.82 * s, z, 0.2 * s, 0.21 * s, 0.012, c, o);
  if (n % 3 === 0) for (const a of [-1, 1]) k.ball(x + 0.04 * s + a * 0.13 * s, y + 1.05 * s, z, 0.05 * s, 0.17 * s, 0.01, c, { ...o, rz: -a * 0.3 });
  else if (n % 3 === 1) k.ball(x + 0.04 * s, y + 0.98 * s, z, 0.36 * s, 0.09 * s, 0.01, c, o);
  else k.ball(x + 0.36 * s, y + 0.5 * s, z, 0.1 * s, 0.08 * s, 0.01, c, o);
}
export function pane(k, x, y, w, h, n, opt = {}) {
  const lit = opt.lit ?? n % 5 !== 3, z = FACE;
  k.box(x, y - 0.09, z + 0.07, w + 0.24, 0.1, 0.26, C.dark);
  k.box(x, y + h, z + 0.05, w + 0.24, 0.11, 0.2, C.dark);
  k.panel(x, y, z + 0.09, w, h, lit ? C.white : 0x8d86a8, { t: opt.t || "shoji", uv: [w > 1.5 ? 2 : 1, h > 2.2 ? 2 : 1], g: lit ? opt.g ?? 0.6 : 0 });
  for (const a of [-1, 1]) k.box(x + (a * (w + 0.12)) / 2, y, z + 0.06, 0.12, h, 0.18, opt.frame || C.red);
  if (lit && n % 2 === 0 && !opt.t) shadow(k, x + 0.12 * Math.sin(n), y, Math.min(1.1, h * 0.62), n);
}
export function planter(k, x, y, w, n) {
  k.box(x, y, FACE + 0.3, w, 0.22, 0.26, C.wood, { t: "dark" });
  for (let i = 0; i < w * 4; i++) k.ball(x - w / 2 + (i + 0.5) / 4, y + 0.27, FACE + 0.3 + 0.05 * Math.sin(i * 3), 0.15, 0.12, 0.14, [0x7da058, 0xe08a9a, 0x9cc06a, 0xffd27a][(i + n) % 4], { seg: 7 });
}
// Tiled eave between two points. Outer corners turn up.
export function brow(k, x0, x1, y, reach, o = {}) {
  const f = (u, v) => {
    // `up` is the raised corner: 1 right, -1 left, 2 both.
    const s = o.up === 2 ? Math.abs(u * 2 - 1) : o.up ? (o.up > 0 ? u : 1 - u) : 0, way = o.up === 2 ? Math.sign(u - 0.5) : o.up || 0;
    return [x0 + (x1 - x0) * u + way * (o.over || 0.35) * v * s, y - 0.5 * (1 - Math.pow(1 - v, 1.8)) + 0.4 * Math.pow(s, 4) * v, FACE + v * reach];
  };
  k.surface(f, 12, 4, C.white, { t: "tiles", uv: [Math.max(1, Math.round((x1 - x0) * 0.6)), 0.8], out: 0.6, two: 1, flip: 1 });
  const lip = Array.from({ length: 13 }, (_, i) => f(i / 12, 1));
  k.tube(lip.map(([a, b, c]) => [a, b - 0.07, c]), 0.06, C.deep, { seg: 5, out: 0.6 });
  lip.forEach(([a, b, c], i) => k.ball(a, b, c, 0.09, 0.09, 0.09, i % 3 ? 0x3f7468 : C.gold, { seg: 6 }));
}
export function wall(k, x0, x1, y, h, t, c = C.white) {
  k.box((x0 + x1) / 2, y, FACE - 0.05, x1 - x0, h, 0.1, c, { t });
}
export function posts(k, xs, y, h) {
  for (const x of xs) {
    k.box(x, y, FACE + 0.08, 0.2, h, 0.2, C.red);
    k.box(x, y + 0.02, FACE + 0.08, 0.26, 0.16, 0.26, C.gold);
    k.box(x, y + h - 0.24, FACE + 0.08, 0.26, 0.14, 0.26, C.gold);
  }
}
export function balcony(k, x0, x1, y, d = 0.72) {
  k.box((x0 + x1) / 2, y - 0.14, FACE + d / 2, x1 - x0, 0.14, d, C.white, { t: "floor", turn: 1 });
  k.box((x0 + x1) / 2, y - 0.2, FACE + d, x1 - x0, 0.24, 0.08, 0x8c3b2d);
  rail(k, x0 + 0.06, FACE + d - 0.06, x1 - 0.06, FACE + d - 0.06, y, 0.5);
}
// One leaf of the front door with its half of the porch, steps and guardians.
function portal(k, o, s) {
  const out = FACE + 1.12;
  // Wide stone steps.
  for (const [y, w, d] of [[-0.2, 2.75, 1.35], [-0.42, 3.1, 1.7]]) k.box((s * w) / 2, y, FACE + d / 2, w, 0.21, d, 0xd8cec4, { t: "rock" });
  k.box(s * 0.62, 0.005, FACE + 0.66, 1.24, 0.03, 1.24, C.red);
  k.box(s * 1.2, 0.01, FACE + 0.66, 0.08, 0.035, 1.24, C.gold);
  // The door: a glowing lattice above, a carved panel below, gold on the edges.
  k.box(s * 0.78, 0, FACE + 0.08, 1.5, 3.05, 0.14, 0xa8322c, { t: "dark" });
  k.panel(s * 0.78, 1.3, FACE + 0.17, 1.2, 1.45, 0xffe0a0, { t: "paper", uv: [1, 1], g: 0.85 });
  for (let i = 0; i < 4; i++) k.box(s * (0.33 + i * 0.3), 1.3, FACE + 0.19, 0.05, 1.45, 0.05, C.dark);
  for (let i = 0; i < 4; i++) k.box(s * 0.78, 1.28 + i * 0.47, FACE + 0.19, 1.24, 0.05, 0.05, C.dark);
  k.box(s * 0.78, 0.2, FACE + 0.17, 1.2, 0.92, 0.05, 0x6d1f22);
  k.ring(s * 0.78, 0.66, FACE + 0.22, 0.3, 0.035, C.gold, { rx: Math.PI / 2 });
  for (const a of [-1, 0, 1]) k.ball(s * 0.78 + a * 0.1, 0.65 + (a ? 0 : 0.05), FACE + 0.22, 0.05, 0.19, 0.03, C.gold, { rz: -a * 0.6, seg: 8 });
  for (const y of [0.04, 1.16, 2.86]) k.box(s * 0.78, y, FACE + 0.2, 1.5, 0.09, 0.07, C.gold);
  k.box(s * 0.09, 0, FACE + 0.2, 0.1, 3.05, 0.1, C.gold);
  k.ring(s * 0.24, 1.5, FACE + 0.3, 0.15, 0.04, C.gold, { rx: Math.PI / 2 });
  k.ball(s * 0.24, 1.67, FACE + 0.26, 0.07, 0.07, 0.07, C.gold, { seg: 8 });
  for (let i = 0; i < 2; i++) cloth(k, s * (0.42 + i * 0.76), 3.42, FACE + 0.5, 0.73, 0.72, "noren", C.white, { uv: [1, 0.8] });
  // Porch posts and beams.
  for (const [x, z] of [[1.7, FACE + 0.14], [1.86, FACE + 0.98]]) {
    k.cyl(s * x, 0, z, 0.16, 3.6, C.red);
    for (const y of [0, 0.5, 3.1]) k.cyl(s * x, y, z, 0.2, y ? 0.1 : 0.26, y ? C.gold : C.stone);
  }
  k.box(s * 1.12, 3.42, FACE + 0.14, 2.24, 0.24, 0.26, C.dark);
  k.box(s * 1.14, 3.42, FACE + 0.98, 2.28, 0.22, 0.2, C.red);
  k.box(s * 1.14, 3.38, FACE + 1.09, 2.28, 0.06, 0.04, C.gold);
  // The roof swells in the middle and turns up at the end.
  const line = (u) => 3.72 + 0.74 * Math.pow(Math.cos((Math.min(1, u * 1.12) * Math.PI) / 2), 2) + 0.26 * Math.pow(u, 5);
  k.surface((u, v) => { const x = s > 0 ? u : 1 - u; return [s * x * 2.42, 3.64 + (line(x) - 3.64) * v, out - 0.16]; }, 16, 1, C.white, { t: "lacquer", uv: [1, 0.4], two: 1 });
  k.surface((u, v) => { const x = s > 0 ? u : 1 - u; return [s * x * 2.6, line(x) + 0.12 * (1 - v), FACE + v * 1.2]; }, 18, 4, C.white, { t: "tiles", uv: [2, 0.8], two: 1, flip: 1, out: 0.6 });
  k.tube(Array.from({ length: 13 }, (_, i) => [s * (i / 12) * 2.6, line(i / 12) - 0.05, out + 0.08]), 0.08, C.gold, { seg: 6 });
  half(k, s, 0, 3.98, 0, 0.27, out - 0.08, 0xffe0a0, { t: "paper", uv: [1, 1], g: 0.8 });
  half(k, s, 0, 3.98, 0.25, 0.35, out - 0.06, C.gold);
  lantern(k, o, s * 1.3, 2.5, FACE + 1, 0.19, 0xffc877, 1.35, 3.42);
  // A stone kettle keeps watch on each side.
  const x = s * 2.28, z = FACE + 0.72;
  k.box(x, 0, z, 0.66, 0.42, 0.6, 0xc4bab4, { t: "rock" });
  k.lathe(x, 0.42, z, [[0.18, 0], [0.31, 0.16], [0.29, 0.38], [0.12, 0.52]], 0xb4aaa8, { t: "rock", seg: 14 });
  k.ball(x, 0.99, z, 0.07, 0.07, 0.07, C.gold, { seg: 8 });
  k.tube([[x - s * 0.24, 0.62, z], [x - s * 0.42, 0.7, z], [x - s * 0.46, 0.9, z]], 0.055, 0xb4aaa8, { t: "rock" });
  k.tube([[x + s * 0.22, 0.84, z], [x + s * 0.44, 0.76, z], [x + s * 0.26, 0.55, z]], 0.035, 0xb4aaa8);
  for (const a of [-1, 1]) k.ball(x + a * 0.1, 0.72, z + 0.27, 0.035, 0.045, 0.03, C.dark, { seg: 7 });
}
function rock(k, o, s) {
  // The same lamps the cliff has, so the rock matches.
  o.lamps.push([s * 2.6, 3, FACE + 2.6, 0.5], [s * 0.4, 3, FACE + 1.9, 0.7]);
  const w = X + 3.4, bump = (a, b) => Math.sin(a * 2.1 + b * 1.3) * 0.5 + Math.sin(a * 4.7 - b * 3.1) * 0.24 + Math.sin(a * 9 + b * 7) * 0.1;
  k.surface((u, v) => {
    const x = s * w * (s > 0 ? u : 1 - u), y = -3.4 + 10.1 * v;
    // The edges sink into the cliff behind, so no outline shows.
    const side = Math.min(1, (w - Math.abs(x)) / 3.2), low = Math.min(1, v / 0.32), q = side * low, rim = q * q * (3 - 2 * q);
    return [x + s * 0.25 * bump(y, 3) * (1 - side), y, FACE - 0.75 + rim * (1.2 + 0.32 * bump(x * 0.7, y * 0.7)) + 1.1 * Math.pow(1 - v, 2)];
  }, 34, 30, 0xbeb2b0, { t: "rock", uv: [2, 3], id: 0.37, two: 1, out: 1, grad: 0x8fa870, gradY: [4.4, 7] });
  for (let i = 0; i < 17; i++) {
    const x = s * (0.4 + ((i * 1.93) % 4.3)), y = 0.1 + ((i * 2.71) % 6), q = 0.36 + ((i * 0.77) % 0.5);
    // Leave the stove window clear.
    if (Math.hypot(x, y - 3) < 1.9 + q) continue;
    k.ball(x, y, FACE + 0.65, q * 1.35, q * 0.8, q * 0.5, [0xb0a6ac, 0x9a929c, 0xc0b4aa][i % 3], { t: "rock", out: 1, ry: i * 0.3, rz: 0.3 * Math.sin(i), seg: 9 });
    if (i % 2) k.ball(x, y + q * 0.55, FACE + 0.72, q * 1.2, q * 0.3, q * 0.5, 0x7da058, { t: "leaves", uv: [2, 1], out: 1, grad: 0xb0ca6c, seg: 9 });
  }
  // One warm window shows that somebody keeps the fire.
  const z = FACE + 1.02;
  half(k, s, 0, 3, 0, 1.02, z, 0xffa04a, { t: "paper", uv: [1, 1], g: 1 });
  half(k, s, 0, 3, 1.0, 1.45, z + 0.06, C.stone, { t: "rock", out: 1 });
  k.surface((u, v) => { const a = Math.PI * u; return [s * Math.sin(a) * 1.45, 3 + Math.cos(a) * 1.45, z + 0.06 - 0.9 * v]; }, 18, 2, C.stone, { t: "rock", two: 1, out: 1 });
  for (const x of [0.03, 0.5]) k.box(s * x, 3 - Math.sqrt(1.04 - x * x), z + 0.05, 0.08, 2 * Math.sqrt(1.04 - x * x), 0.07, C.dark);
  k.box(s * 0.5, 2.96, z + 0.05, 1, 0.08, 0.07, C.dark);
  tree(k, s * 3.5, 4.5, FACE + 0.7, 1.7, s > 0 ? 0x3f7560 : 0xd9583c, { bend: s * 0.3, out: 1, top: s > 0 ? 0x9ec28a : 0xffb25a });
}
export const walls = [null, ["lacquer", 0xf0d0b8], ["plaster", 0xe8c9a0], ["lacquer", C.white], ["plaster", 0xf6dcc0], ["pale", 0xd9a878], ["plaster", 0xc8dcc0], ["plaster", 0xb8d4dc], ["lacquer", 0xf2b8a8], ["pale", 0xe8c090]];
const inside = [
  null,
  // Dock: the front door, under a curved porch.
  (k, o, s) => {
    portal(k, o, s);
    pane(k, s * 3.3, 0.95, 1.5, 2.6, s > 0 ? 6 : 4);
    half(k, s, 0, 5.32, 0, 0.56, FACE + 0.12, C.cream, { t: "lacquer", uv: [1, 1], g: 0.6 });
    half(k, s, 0, 5.32, 0.54, 0.7, FACE + 0.16, C.gold);
    lantern(k, quiet, s * 4.25, 4.5, FACE + 0.62, 0.32, 0xff9a6a, 1.3, 5.7);
    pane(k, s * 3.05, 4.25, 1.9, 1.1, 1);
  },
  // Pantry: shutters, drying leaves and jars.
  (k, o, s) => {
    for (let i = 0; i < 2; i++) pane(k, s * (1.15 + i * 2.2), 2.6, 1.35, 2.3, i + (s > 0 ? 2 : 5));
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 1.25);
    for (let i = 0; i < 4; i++) i % 2 ? jar(k, s * (0.55 + i * 1.05), 1.25, FACE + 0.36, 0.24, 0.72, [C.indigo, C.teal][i >> 1]) : basket(k, s * (0.55 + i * 1.05), 1.25, FACE + 0.36, 0.28, 0.3);
    for (let i = 0; i < 5; i++) k.with({ move: SWING, pivot: [s * (0.4 + i * 0.9), 5.5, FACE + 0.35] }, () => k.lathe(s * (0.4 + i * 0.9), 4.75, FACE + 0.35, [[0.02, 0], [0.16, 0.2], [0.06, 0.7]], i % 2 ? C.leaf : 0xb8a04a, { seg: 7 }));
    lantern(k, o, s * 2.25, 4.4, FACE + 0.5, 0.2, 0xffc877, 1.2, 5.6);
  },
  // Great hall: the moon window, two storeys tall.
  (k, o, s) => {
    for (let i = 0; i < 3; i++) pane(k, s * (0.78 + i * 1.5), 0.55, 1.2, 3.1, i + (s > 0 ? 4 : 1));
    brow(k, s > 0 ? 0 : -X - 0.15, s > 0 ? X + 0.15 : 0, 5, 0.95, { up: s });
    moon(k, s, 9, 2.55);
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 5.55);
    pane(k, s * 3.75, 6.2, 1, 2.3, 2, { g: 0.7 });
    pane(k, s * 3.75, 9.4, 1, 2.3, 3, { t: s > 0 ? "cranes" : "ginkgo", lit: true, g: 0.15 });
    // Clouds in gold leaf around the moon.
    for (let i = 0; i < 5; i++) k.ball(s * (1.2 + i * 0.42), 6.55 + 0.16 * Math.sin(i * 2), FACE + 0.3, 0.42, 0.2, 0.07, i % 2 ? C.gold : C.cream);
    for (const x of [0.9, 2.6]) lantern(k, o, s * x, 3.7, FACE + 0.72, 0.27, x < 1 ? 0xffc877 : 0xff9a6a, 1.3, 4.6);
    lantern(k, o, s * 3.05, 11.4, FACE + 0.7, 0.3, 0xff9a6a, 1.3, 12.7);
    cloth(k, s * 4.42, 13, FACE + 0.3, 0.5, 5.4, "waves", C.white, { uv: [1, 3] });
  },
  // Paper rooms: screens side by side, some painted.
  (k, o, s) => {
    for (let i = 0; i < 3; i++) pane(k, s * (0.78 + i * 1.5), 0.6, 1.2, 3.6, i + (s > 0 ? 2 : 7), i === 1 ? { t: s > 0 ? "wisteria" : "hills", lit: true, g: 0.2 } : {});
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 0.42);
    for (const x of [0.75, 2.25, 3.75]) lantern(k, x === 2.25 ? o : quiet, s * x, 4.65, FACE + 0.6, 0.18, 0xffc877, 1.5, 5.4);
  },
  // Kitchen: a wide steamy window, curtains and copper vents.
  (k, o, s) => {
    pane(k, s * 1.75, 1.5, 3.1, 2.4, s > 0 ? 0 : 4, { g: 0.85 });
    pane(k, s * 4, 1.5, 0.75, 2.4, 1);
    for (let i = 0; i < 3; i++) cloth(k, s * (0.75 + i), 3.95, FACE + 0.26, 0.92, 0.85, "indigo", C.white, { uv: [1, 0.5] });
    k.box(s * 2.3, 1.1, FACE + 0.35, 4.3, 0.12, 0.6, C.honey, { t: "pale" });
    for (let i = 0; i < 5; i++) k.lathe(s * (0.6 + i * 0.85), 1.22, FACE + 0.42, [[0.1, 0], [0.2, 0.12], [0.2, 0.26], [0.05, 0.34]], [C.copper, C.cream, C.teal][i % 3], { seg: 10 });
    k.tube([[s * 3.2, 4.4, FACE + 0.2], [s * 3.2, 5, FACE + 0.35], [s * 4, 5.2, FACE + 0.35], [s * 4, 6.1, FACE + 0.35]], 0.17, C.copper);
    o.steam.push({ x: s * 4, y: 6.2, z: FACE + 0.6, size: 0.4, rise: 2, n: 5, speed: 0.13 });
    lantern(k, o, s * 1.8, 4.75, FACE + 0.55, 0.22, 0xff9a6a, 1.2, 5.8);
  },
  // Garden: a round gate with trees growing out over the rail.
  (k, o, s) => {
    moon(k, s, 3.15, 1.85, { c: 0xd8f0c0, g: 0.6 });
    pane(k, s * 3.5, 1.6, 1.3, 2.7, s > 0 ? 2 : 0);
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 0.5, 0.95);
    tree(k, s * 2.55, 0.5, FACE + 0.5, 2.7, s > 0 ? 0xe08a9a : 0x5d8a5b, { bend: s * 0.25, top: s > 0 ? 0xffe3dc : 0xb5cf7c });
    planter(k, s * 3.9, 0.5, 1, 1);
    for (let i = 0; i < 6; i++) k.ball(s * (0.35 + i * 0.8), 5.45 - (i % 2) * 0.25, FACE + 0.25, 0.42, 0.24, 0.18, i % 2 ? 0x9cc06a : 0x6f9a4c, { t: "leaves", uv: [2, 1] });
    lantern(k, o, s * 2.4, 4.6, FACE + 0.7, 0.2, 0xffc877, 1.2, 5.4);
  },
  // Baths: portholes and hanging towels.
  (k, o, s) => {
    k.box((s * X) / 2, 0.1, FACE + 0.05, X, 1.7, 0.08, C.white, { t: "waves" });
    for (const [x, y, r] of [[1.15, 3.6, 0.88], [3.35, 3.6, 0.88]]) {
      k.cyl(s * x, y, FACE + 0.02, r, 0.12, 0xcdeaf0, { rx: Math.PI / 2, t: "paper", g: 0.7, uv: [1, 1], seg: 24 });
      k.ring(s * x, y, FACE + 0.14, r, 0.11, C.gold, { rx: Math.PI / 2 });
      k.box(s * x, y - r, FACE + 0.14, 0.06, r * 2, 0.05, C.dark);
      k.box(s * x, y, FACE + 0.14, r * 2, 0.06, 0.05, C.dark);
      o.steam.push({ x: s * x, y: y + r, z: FACE + 0.5, size: 0.36, rise: 1.5, n: 4, speed: 0.13 });
    }
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 1.85);
    for (let i = 0; i < 4; i++) cloth(k, s * (0.6 + i * 1.1), 2.38, FACE + 0.84, 0.6, 0.85, "plain", [C.cream, 0x86b0c8, 0xe8a07a, 0x9cc4a0][i]);
    lantern(k, o, s * 2.25, 4.8, FACE + 0.6, 0.22, 0xffc877, 1.2, 5.7);
  },
  // Music hall: tall lit windows between red drapes.
  (k, o, s) => {
    for (let i = 0; i < 2; i++) {
      pane(k, s * (1.2 + i * 2.2), 1.2, 1.5, 4.3, i * 2 + (s > 0 ? 6 : 2), { g: 0.8 });
      for (const a of [-1, 1]) cloth(k, s * (1.2 + i * 2.2) + a * 0.98, 5.7, FACE + 0.2, 0.42, 4.4, "plain", C.deep, { move: CLOTH });
    }
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 0.95);
    half(k, s, 0, 6.25, 0, 0.62, FACE + 0.3, C.cream, { t: "lacquer", uv: [1, 1], g: 0.4 });
    half(k, s, 0, 6.25, 0.6, 0.74, FACE + 0.34, C.gold);
    for (const x of [2.3, 4.3]) lantern(k, x < 3 ? o : quiet, s * x, 5.3, FACE + 0.65, 0.27, 0xff9a6a, 1.4, 6.5);
  },
  // Attic: one great window and a crooked balcony.
  (k, o, s) => {
    moon(k, s, 3.7, 2.1, { c: 0xffc877, g: 0.9 });
    pane(k, s * 3.65, 2.1, 1.2, 2.9, s > 0 ? 1 : 4);
    balcony(k, s > 0 ? 0 : -X, s > 0 ? X : 0, 0.8, 0.9);
    planter(k, s * 3.5, 0.8, 1.6, 2);
    lantern(k, o, s * 2.65, 5, FACE + 0.7, 0.24, 0xffc877, 1.3, 6.2);
  },
];
function wing(k, o, s, i, H) {
  const w = REACH[i], near = s < 0 ? X : GAP, n = Math.max(1, Math.round(H / 3.3)), h = H / n;
  for (let t = 0; t < n; t++) {
    const y = t * h, tiled = t === n - 1 || t % 2 === 0, top = h - (tiled ? 0.62 : 0.24), seed = i * 3 + t * 2 + (s > 0 ? 1 : 0), x0 = s > 0 ? near : -near - w, x1 = x0 + w;
    wall(k, x0, x1, y, top, ...walls[i]);
    k.box((x0 + x1) / 2, y, FACE + 0.02, w, 0.5, 0.1, C.white, { t: "dark" });
    k.box((x0 + x1) / 2, y + top - 0.1, FACE + 0.04, w, 0.1, 0.14, C.dark);
    posts(k, [x0 + 0.1, x1 - 0.1], y, top);
    const m = Math.max(2, Math.round(w / 1.75));
    for (let q = 0; q < m; q++) {
      const x = x0 + (w / m) * (q + 0.5), ww = w / m - 0.62;
      pane(k, x, y + 0.72, ww, top - 1.05, seed + q);
      if ((seed + q) % 3 === 0) planter(k, x, y + 0.36, ww, q);
    }
    if (seed % 3 === 1) balcony(k, x0, x1, y + 0.34, 0.6);
  }
}
// Leaf `s` of floor `i`, drawn around its hinge.
export const hinge = (s, i) => s * (REACH[i] && !(i === 1 && s < 0) ? (s < 0 ? X : GAP) + REACH[i] : X + (i ? 0.15 : 3.4));
export function leaf(k, o, s, i, H) {
  k.at(-hinge(s, i), 0, 0, 0, 1, () => {
    if (!i) return rock(k, o, s);
    const x0 = s > 0 ? 0 : -X - 0.12, x1 = s > 0 ? X + 0.12 : 0, h = H - 0.44;
    wall(k, x0, x1, 0, h, ...walls[i]);
    k.box((x0 + x1) / 2, 0, FACE + 0.03, x1 - x0, 0.34, 0.12, C.white, { t: "dark" });
    k.box((x0 + x1) / 2, h - 0.62, FACE + 0.06, x1 - x0, 0.14, 0.2, C.dark);
    posts(k, [s * (X - 0.02)], 0, h);
    inside[i](k, o, s);
    brow(k, x0, x1, H - 0.1, 1.05, { up: s });
    if (REACH[i] && !(i === 1 && s < 0)) wing(k, o, s, i, H);
  });
}
