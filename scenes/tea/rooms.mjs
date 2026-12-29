// The ten floors. Each function furnishes one room for its stage (0 to 6), and
// reports where lamps, steam, seats and workers go.
import { SWING, SPIN, CLOTH, LEAF, BOB } from "./kit.mjs";
import { C, X, Z, basket, cloth, cup, cushion, eave, fire, jar, lantern, noren, post, rail, shelf, shell, table, tau, teapot, tree } from "./parts.mjs";
import { HEIGHTS, REACH, SPREAD, house, spans } from "./style.mjs";
import { loft, shoulders, wings } from "./wings.mjs";
import { age, ruin, wear } from "./worn.mjs";
import { orrery } from "./atelier.mjs";
import { bunch, crown, dress, gate, hearth, pool, sails } from "./houses.mjs";
import { DEEP, foot } from "./outside.mjs";
import { GAP } from "./front.mjs";
import { face, island } from "./island.mjs";
export { HEIGHTS };
const H = HEIGHTS;
// The last milestone in some rooms: a string of golden stars and lamps.
function golden(k, h, y) {
  for (let i = 0; i < 11; i++) {
    const x = -4 + i * 0.8, yy = y - 0.35 * Math.sin((i / 10) * Math.PI);
    k.with({ move: SWING, pivot: [x, h, -0.7] }, () => (i % 2 ? k.ball(x, yy, -0.7, 0.13, 0.16, 0.13, 0xffd978, { g: 1 }) : k.lathe(x, yy - 0.15, -0.7, [[0.001, 0], [0.16, 0.14], [0.001, 0.3]], C.gold, { g: 0.6, seg: 5, raw: 1 })));
  }
  k.tube(Array.from({ length: 11 }, (_, i) => [-4 + i * 0.8, y + 0.17 - 0.35 * Math.sin((i / 10) * Math.PI), -0.7]), 0.02, C.dark);
}
// The great teapot: a copper pot under its own little roof, always pouring.
function fountain(k, s, o) {
  const gx = 0, gz = -4.75;
  k.lathe(gx, 0, gz, [[1.75, 0], [1.78, 0.28], [1.6, 0.34], [1.6, 0.5]], C.stone, { t: "rock", uv: [6, 1], raw: 1, seg: 32 });
  k.disc(gx, 0.43, gz, 1.6, 0xc9b13c, { liquid: 1, uv: [2, 2], g: 0.28 });
  k.ring(gx, 0.5, gz, 1.62, 0.09, C.gold);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.52;
    k.lathe(gx + 1.62 * Math.sin(a), 0.48, gz + 1.62 * Math.cos(a), [[0.08, 0], [0.14, 0.12], [0.05, 0.3]], C.red);
  }
  k.lathe(gx, 0.3, gz, [[0.62, 0], [0.42, 0.35], [0.5, 0.95], [0.85, 1.15]], 0x4c6f64, { t: "rock" });
  const big = 0.9 + s * 0.03;
  k.with({ t: "copper", uv: [4, 2] }, () => k.lathe(gx, 1.42, gz, [[big * 0.55, 0], [big, big * 0.42], [big * 0.98, big * 0.85], [big * 0.55, big * 1.3], [big * 0.42, big * 1.36]], 0xffd9b0, { seg: 32 }));
  k.ring(gx, 1.42 + big * 0.62, gz, big * 1.03, 0.05, C.gold);
  k.lathe(gx, 1.42 + big * 1.33, gz, [[big * 0.5, 0], [big * 0.34, big * 0.17], [big * 0.06, big * 0.26]], 0xb8643a, { t: "copper" });
  k.ball(gx, 1.42 + big * 1.7, gz, 0.15, 0.17, 0.15, C.red);
  // One curved spout on the right pours into the pool, with a handle opposite.
  const tip = [gx + big * 1.18, 1.42 + big * 1.0, gz + 0.5];
  k.tube([[gx + big * 0.72, 1.42 + big * 0.42, gz + 0.3], [gx + big * 1.0, 1.42 + big * 0.62, gz + 0.42], [gx + big * 1.06, 1.42 + big * 0.98, gz + 0.45], tip], 0.13, 0xb8643a, { t: "copper" });
  k.ring(...tip, 0.13, 0.03, C.gold, { rz: -1.35 });
  k.tube([[gx - big * 0.8, 1.42 + big * 0.95, gz], [gx - big * 1.38, 1.42 + big * 1.02, gz], [gx - big * 1.42, 1.42 + big * 0.5, gz], [gx - big * 0.92, 1.42 + big * 0.36, gz]], 0.09, 0xb8643a, { t: "copper" });
  const land = [gx + big * 1.18 + 0.2, 0.44, gz + 0.56];
  k.surface((u, v) => {
    // Out of the mouth of the spout, over, and straight down.
    const a = u * tau, w = 0.085 - 0.025 * v, along = Math.min(1, v * 2.2);
    return [tip[0] - 0.05 + (land[0] - tip[0] + 0.05) * along * (2 - along) + Math.cos(a) * w, tip[1] + 0.05 * Math.sin(Math.min(1, v * 6) * Math.PI) - (tip[1] - land[1]) * v * v, tip[2] + (land[2] - tip[2]) * along + Math.sin(a) * w];
  }, 10, 18, 0xe2cc52, { liquid: 1, uv: [0.5, 1.4], g: 0.38, two: 1 });
  for (const [r, w] of [[0.16, 0.03], [0.27, 0.018]]) k.ring(land[0], 0.445, land[2], r, w, 0xf6ecb0, { g: 0.4 });
  o.steam.push({ x: land[0], y: 0.55, z: land[2], size: 0.36, rise: 1.5, n: 5, speed: 0.22, wide: 0.12 });
  o.steam.push({ x: gx, y: 1.6 + big * 1.6, z: gz, size: 0.55, rise: 3.2, n: 7, speed: 0.12, wide: 0.3 });
  // A carved roof over the pot, held on four posts.
  const ry = 4.75;
  for (const a of [-1, 1]) for (const z of [gz - 1.25, gz + 1.2]) post(k, gx + a * 1.95, z, ry, C.dark, 0.11, 0);
  k.surface((u, v) => {
    const x = (u * 2 - 1) * 2.75, e = Math.abs(u * 2 - 1);
    return [x, ry + 0.95 * Math.pow(Math.cos(Math.min(1, e * 1.02) * 1.5), 1.4) + 0.34 * Math.pow(e, 4) - 0.1 * v, gz - 1.6 + 3.3 * v];
  }, 26, 4, C.white, { t: "tiles", uv: [5, 3], two: 1, flip: 1 });
  const arc = Array.from({ length: 19 }, (_, i) => {
    const e = Math.abs(i / 9 - 1);
    return [(i / 9 - 1) * 2.75, ry + 0.95 * Math.pow(Math.cos(Math.min(1, e * 1.02) * 1.5), 1.4) + 0.34 * Math.pow(e, 4) - 0.14, gz + 1.72];
  });
  k.tube(arc, 0.1, C.gold);
  k.tube(arc.map(([x, y, z]) => [x * 0.95, y - 0.17, z - 0.02]), 0.08, C.deep);
  k.box(gx, ry - 0.1, gz + 1.45, 4.2, 0.3, 0.18, C.dark);
  k.panel(gx, ry + 0.16, gz + 1.56, 1.35, 0.62, C.white, { t: "lacquer", uv: [2, 1] });
  // Swagged curtains with tassels.
  for (let i = 0; i < 4; i++) {
    const x = -1.44 + i * 0.96;
    k.surface((u, v) => [x + (u - 0.5) * 0.96, ry - 0.1 - v * (0.24 + 0.42 * Math.sin(u * Math.PI)), gz + 1.5 + 0.05 * Math.sin(v * 9)], 8, 5, i % 2 ? 0x34657e : 0x2d566e, { two: 1, move: CLOTH, pivot: [x, ry, gz + 1.5] });
    k.cyl(x + 0.48, ry - 0.62, gz + 1.54, 0.05, 0.36, C.gold, { r2: 0.02, move: SWING, pivot: [x + 0.48, ry, gz + 1.5] });
  }
}
function hall(k, s, o) {
  const h = H[3];
  shell(k, h, { ceil: "coffer", ceilUv: [2.5, 2], back: null, side: null, floorUv: [2, 1.5] });
  // Painted screens below, lit galleries above.
  for (let i = 0; i < 3; i++) k.panel(-3.06 + i * 3.06, 0, Z, 3.02, 3.5, C.white, { t: ["ginkgo", "cranes", "ginkgo"][i] });
  for (const a of [-1, 1]) for (let i = 0; i < 2; i++) k.panel(a * X, 0, -1.75 - i * 3.5, 3.46, 3.5, C.white, { t: i ? "cranes" : "wisteria", ry: -a * Math.PI / 2 });
  for (const y of s >= 2 ? [3.62, 6.7, 9.8] : [3.62, 6.7]) {
    const d = y > 5 ? 0.95 : 1.15, up = y > 9 ? 4 : 3.05;
    // Gallery floors and their painted fascia.
    k.box(0, y - 0.16, Z + d / 2, 2 * X, 0.16, d, C.white, { t: "floor" });
    k.box(0, y - 0.44, Z + d, 2 * X, 0.44, 0.1, C.white, { t: "waves", u: 1.6 });
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.84, lit = (i + (y > 5 && y < 9)) % 2;
      k.panel(x, y, Z + 0.02, 1.8, up, C.white, lit ? { t: "shoji", uv: [1, 1], g: 0.3 } : { t: y > 5 ? "wisteria" : "hills" });
      if (i) k.box(x - 0.92, y, Z + 0.06, 0.1, up, 0.1, C.dark);
      if (lit) o.lamps.push([x, y + 1.6, Z + 0.8, 0.42]);
    }
    for (const a of [-1, 1]) {
      k.box(a * (X - d / 2), y - 0.16, Z / 2 + d / 2, d, 0.16, -Z - d, C.white, { t: "floor", turn: 1 });
      k.box(a * (X - d), y - 0.44, Z / 2 + d / 2, 0.1, 0.44, -Z - d, C.white, { t: "waves", u: 1.6 });
      k.panel(a * (X - 0.02), y, Z / 2, -Z, up, 0xf6dfc0, { t: "shoji", uv: [3, 1], g: 0.12, ry: -a * Math.PI / 2 });
      rail(k, a * (X - d), -0.25, a * (X - d), Z + d, y);
      post(k, a * (X - d), Z + d, y - 0.4, C.red, 0.12);
    }
    rail(k, -X + d, Z + d, X - d, Z + d, y);
    // Small tiled skirts along the gallery edge.
    k.surface((u, v) => [(u * 2 - 1) * (X - d + 0.1), y - 0.42 - 0.24 * v, Z + d + 0.05 + 0.42 * v], 12, 2, C.white, { t: "tiles", uv: [5, 0.6], two: 1, flip: 1 });
    for (let i = 0; i < 6; i++) lantern(k, i % 2 ? { lamps: [] } : o, -3 + i * 1.2, y - 1.05, Z + d + 0.42, 0.15, i % 2 ? 0xff9a6a : 0xffc877, 1.2, y - 0.6);
    for (let i = 0; i < 5; i++) o.stand.push({ x: -2.8 + i * 1.4 + (y > 5 ? 0.5 : 0), y, z: Z + 0.55, ry: 0 });
    for (const a of [-1, 1]) for (let i = 0; i < 2; i++) o.stand.push({ x: a * (X - 0.5), y, z: -1.6 - i * 2.2, ry: -a * 1.4 });
  }
  if (s < 2) for (const a of [-1, 0, 1]) k.panel(a * 3.06, 9.8, Z + 0.01, 3.02, 4.2, C.white, { t: "hills" });
  if (s < 2) for (const a of [-1, 1]) k.panel(a * X, 9.8, Z / 2, 7, 4.2, C.white, { t: "hills", uv: [2, 1], ry: -a * Math.PI / 2 });
  // Each house gathers around something different.
  [fountain, hearth, sails, orrery][house](k, s, o, h);
  // A paper moon under the ceiling.
  if (s >= 2) {
    const n = 40, m = [];
    for (let i = 0; i <= n; i++) m.push([1.25 * Math.sin((i / n) * tau * 0.62 + 2.3), 1.25 * Math.cos((i / n) * tau * 0.62 + 2.3)]);
    for (let i = n; i >= 0; i--) m.push([0.98 * Math.sin((i / n) * tau * 0.62 + 2.3) + 0.36, 0.98 * Math.cos((i / n) * tau * 0.62 + 2.3) + 0.13]);
    k.cut(-0.1, 10.4, -3, m, 0.24, 0xffdf96, { g: 1, move: SWING, pivot: [-0.1, h, -3], smooth: false });
    k.cyl(-0.1, 11.6, -2.9, 0.014, 2, C.dark, { move: SWING, pivot: [-0.1, h, -3] });
    o.lamps.push([0, 10.4, -2.6, 1.3]);
  }
  for (const [x, y, z, r, c] of [[-2.7, 9.3, -2.2, 0.36, 0xffb765], [2.7, 8.6, -2.4, 0.4, 0xffc877], [-1.7, 11.6, -4, 0.27, 0xff9a6a], [1.8, 6.9, -1.5, 0.24, 0xff9a6a]].slice(0, 2 + s)) lantern(k, o, x, y, z, r, c, 1.15, h - 0.45);
  // Carpet and tables.
  k.surface((u, v) => [(u - 0.5) * 1.9, 0.02, -0.12 - 2.7 * v], 1, 1, C.white, { t: "carpet" });
  const spots = [[-2.75, -1.5], [2.75, -1.5], [-3.05, -3.75], [3.05, -3.75]];
  spots.slice(0, Math.min(4, 2 + s)).forEach(([x, z], i) => table(k, o, x, z, 0.92, { cushion: [C.teal, 0xd98a3c, C.plum, C.deep][i], pot: [0x3f7f7a, 0xb4553a, 0x4a5f8a, 0x6d8a4a][i], seats: i < 2 ? [-1.25, 1.25, 2.9].slice(0, s >= 1 ? 3 : 2) : [-1.1, 1.1] }));
  // Towers of cups by the door.
  if (s >= 1) for (const a of [-1, 1]) {
    k.box(a * 4.05, 0, -5.75, 0.75, 0.72, 0.6, 0x8c3b2d);
    for (let i = 0; i < 4 + s; i++) cup(k, a * 4.05 - 0.16 + (i % 2) * 0.05, 0.72 + i * 0.1, -5.7, i % 2 ? C.cream : 0x7fb0a4, 0.1);
    jar(k, a * 4.05 + 0.18, 0.72, -5.75, 0.14, 0.42, C.indigo);
  }
  if (s >= 4) for (const a of [-1, 1]) tree(k, a * 2.2, 0, -5.9, 2.2, 0xe08a9a, { bend: a * 0.25, top: 0xffe3dc });
  if (s >= 5) for (let i = 0; i < 9; i++) k.cut(-3.6 + i * 0.9, 5.6 + 0.3 * Math.sin(i * 1.4), -1.1, [[-0.2, 0], [0, 0.09], [0.2, 0.02], [0.32, 0.12], [0.3, -0.12], [0.2, -0.02], [0, -0.1]], 0.05, i % 2 ? 0xe8663a : C.cream, { move: SWING, pivot: [-3.6 + i * 0.9, h - 0.5, -1.1] });
  if (s >= 6) for (const a of [-1, 1]) for (let i = 0; i < 3; i++) lantern(k, { lamps: [] }, a * (3.1 - i * 0.3), 12 - i * 1.1, -1.2 - i * 1.5, 0.2, 0xffe0a0, 1, h - 0.45);
  o.work.push({ kind: "moth", x: -0.7, z: -2.3, ry: 0.4, act: "serve" }, { kind: "moth", x: 0.9, z: -2.6, ry: -0.4, act: "serve" });
  o.lamps.push([0, 3.2, -2.2, 0.9], [0, 4, -4.6, 0.8]);
}

// A copper pipe with brass joints.
function pipe(k, pts, r = 0.11, c = 0xc7743d) {
  k.tube(pts, r, c, { t: "copper" });
  for (const p of [pts[0], pts[pts.length - 1]]) k.ball(...p, r * 1.45, r * 1.45, r * 1.45, C.gold);
}
function cellar(k, s, o) {
  shell(k, H[0], { back: "rock", side: "rock", ceil: "dark", floor: "dark", floorColor: 0xd9b8a0, post: 0x7a4632 });
  // The boiler, a fat copper kettle with a fire in its belly.
  const x = -0.9, z = -5.2, r = 1.35 + s * 0.04;
  k.lathe(x, 0.15, z, [[r * 0.8, 0], [r, 0.4], [r, 1.7], [r * 0.7, 2.5], [r * 0.32, 2.85]], 0xffdcb8, { t: "copper", uv: [5, 2], seg: 32 });
  k.cyl(x, 0, z, r * 1.08, 0.2, C.stone, { t: "rock" });
  for (const y of [0.55, 1.8]) k.ring(x, y, z, r * 1.03, 0.055, C.gold);
  k.lathe(x, 0.42, z + r * 0.86, [[0.001, 0.3], [0.52, 0.3], [0.62, 0.16], [0.62, 0]], C.dark, { rx: Math.PI / 2, raw: 1, seg: 24 });
  k.cyl(x, 0.95, z + r * 0.9, 0.46, 0.24, 0xff9a3c, { rx: Math.PI / 2, g: 1, seg: 24 });
  k.ring(x, 0.95, z + r * 0.9 + 0.26, 0.52, 0.08, C.gold, { rx: Math.PI / 2 });
  fire(k, o, x, 0.62, z + r * 0.9 + 0.3, 0.95);
  k.box(x, 0, z + r + 0.42, 1.5, 0.12, 0.7, C.stone, { t: "rock" });
  // Gauges and pipes, more of them as the boiler grows.
  for (let i = 0; i < 2 + s; i++) {
    const a = -0.9 + i * 0.36, gx = x + Math.sin(a) * r, gz = z + Math.cos(a) * r;
    if (Math.abs(a) < 0.3) continue;
    k.cyl(gx, 2.0, gz, 0.16, 0.07, C.cream, { rx: Math.PI / 2, ry: a });
    k.ring(gx, 2.0, gz + 0.05, 0.16, 0.026, C.gold, { rx: Math.PI / 2, ry: a });
    k.box(gx, 2.0, gz + 0.09, 0.02, 0.12, 0.02, C.red, { rz: i * 0.8 });
  }
  pipe(k, [[x, 2.9, z], [x, 3.7, z], [x + 0.6, 4.1, z], [2.4, 4.1, z], [3.6, 4.1, z + 0.3], [3.7, 4.6, z + 0.4]], 0.2);
  pipe(k, [[x - 1.1, 2.1, z], [x - 1.9, 2.4, z], [x - 2.2, 3.4, z], [x - 2.2, 4.6, z]], 0.13);
  if (s >= 1) pipe(k, [[x + 1.1, 1.4, z], [1.5, 1.5, z], [1.9, 2.4, z - 0.3], [1.9, 4.5, z - 0.4]], 0.13);
  if (s >= 3) pipe(k, [[-4.4, 3.9, -1.2], [-3.8, 3.8, -1.6], [-3.4, 3.8, -4.4], [-2.6, 4.2, -5]], 0.12, 0x6d9a88);
  o.steam.push({ x: x - 0.9, y: 2.7, z, size: 0.4, rise: 1.6, n: 5, speed: 0.2 }, { x: 1.9, y: 2.6, z: z - 0.2, size: 0.24, rise: 1.3, n: 3, speed: 0.3 });
  // The flywheel.
  const wx = 2.6, wz = -5.9, wy = 1.75;
  k.with({ move: SPIN, pivot: [wx, wy, wz] }, () => {
    k.ring(wx, wy, wz, 1.05, 0.12, 0x7a4632, { rx: Math.PI / 2 });
    k.ring(wx, wy, wz + 0.06, 0.95, 0.03, C.gold, { rx: Math.PI / 2 });
    for (let i = 0; i < 6; i++) k.cyl(wx, wy, wz, 0.05, 1, C.gold, { rz: i * 1.047 });
    k.cyl(wx, wy, wz - 0.1, 0.2, 0.3, C.red, { rx: Math.PI / 2 });
  });
  for (const a of [-1, 1]) k.box(wx + a * 0.62, 0, wz - 0.2, 0.17, 1.95, 0.2, C.wood, { rz: a * 0.32 });
  // Firewood, water jars and the kettle line.
  for (let j = 0; j < 3 + Math.min(3, s); j++) for (let i = 0; i < 6 - j; i++) k.cyl(-4.35, 0.12 + j * 0.2, -4.2 + i * 0.23 + j * 0.11, 0.11, 0.95, i % 2 ? 0x8a5236 : 0xa56a42, { rz: -Math.PI / 2 });
  for (let i = 0; i < 2 + Math.min(2, s); i++) jar(k, 3.9 - (i % 2) * 0.8, 0, -1.3 - i * 0.85, 0.36, 0.95, [0x4a6f86, 0x7a4632, 0x6d8a5a, 0x4a6f86][i]);
  k.box(-2.7, 3.35, -1.7, 3.2, 0.07, 0.07, C.dark);
  for (let i = 0; i < 3 + Math.min(4, s); i++) k.with({ move: SWING, pivot: [-4 + i * 0.44, 3.4, -1.7] }, () => {
    k.cyl(-4 + i * 0.44, 2.86, -1.7, 0.01, 0.5, C.dark, { seg: 4 });
    teapot(k, -4 + i * 0.44, 2.6, -1.7, 0.14, [0x5a4a52, 0xb8643a, 0x3f7f7a][i % 3]);
  });
  lantern(k, o, 3.1, 3.1, -2.4, 0.26, 0xffb765, 1.2, H[0] - 0.4);
  if (s >= 2) lantern(k, o, 0.7, 3.4, -1.5, 0.22, 0xff9a6a, 1.2, H[0] - 0.4);
  if (s >= 4) { basket(k, 1.7, 0, -1.1, 0.42, 0.45, 0x5a4038); basket(k, 2.5, 0, -0.8, 0.32, 0.36, 0x5a4038); }
  if (s >= 5) for (let i = 0; i < 6; i++) k.lathe(-3.7 + i * 1.5, 4.05, -6.6, [[0.001, 0.3], [0.16, 0.1], [0.2, 0]], C.gold, { move: SWING, pivot: [-3.7 + i * 1.5, 4.5, -6.6] });
  o.work.push({ kind: "ember", x: x + 0.05, z: z + r + 1.75, ry: Math.PI - 0.5, act: "work" }, { kind: "potling", x: 2.2, z: -2.6, ry: -0.8, act: "carry", to: [-2.8, -1.4] });
  o.pile = { x: 0.9, z: -0.75, what: "kettle" };
  o.lamps.push([-1, 3, -2, 0.55]);
  loft(k, o, 4.7, H[0], { bare: 1, trim: "copper", stairs: 1, seed: 2 });
}
function dock(k, s, o) {
  const h = H[1];
  shell(k, h, { back: null, side: "lacquer", sideUv: [3, 2], sideColor: 0xf0d8c8, ceil: "coffer", ceilUv: [2, 1.5], floorUv: [2, 1.5] });
  // Doorway with a long curtain, screens on either side.
  k.panel(0, 0, Z, 2 * X, h, 0xb85a48, { t: "lacquer", uv: [4, 2] });
  k.panel(0, 0, Z + 0.03, 2.5, 3.2, 0xffe0a0, { t: "shoji", uv: [2, 1], g: 0.55 });
  for (const a of [-1, 1]) {
    k.box(a * 1.35, 0, Z + 0.12, 0.2, 3.5, 0.24, C.dark);
    k.panel(a * 2.95, 0.6, Z + 0.04, 2.7, 2.7, C.white, { t: a < 0 ? "hills" : "cranes" });
    k.box(a * 2.95, 0, Z + 0.1, 2.9, 0.6, 0.2, C.dark);
  }
  k.box(0, 3.4, Z + 0.14, 3.4, 0.26, 0.3, C.red);
  noren(k, 0, 3.35, Z + 0.36, 2.5, 1.5);
  k.panel(0, 3.66, Z + 0.3, 1.7, 0.66, C.white, { t: "lacquer", uv: [2, 1] });
  // The way in from the landing: a curtained doorway in the left wall.
  // It stays within the wall, so it is cut away along with it.
  for (const a of [-1, 1]) k.at(-X + a * 0.012, 0, -1.95, (a * Math.PI) / 2, 1, () => {
    k.panel(0, 0, 0, 2.6, 3.1, 0xffdc9a, { t: "paper", uv: [1, 1], g: 0.55 });
    for (const e of [-1, 1]) k.box(e * 1.38, 0, 0.02, 0.2, 3.3, 0.1, C.dark);
    k.box(0, 3.15, 0.02, 3.3, 0.24, 0.12, C.red);
    k.box(0, 3.39, 0.02, 3.5, 0.07, 0.14, C.gold);
    noren(k, 0, 3.12, 0.06, 2.5, 1.25);
  });
  // The front desk, where the heron keeps the guest book.
  k.box(2.55, 0, -4.3, 2.3, 1.0, 0.8, C.white, { t: "waves" });
  k.box(2.55, 1.0, -4.3, 2.5, 0.1, 1.0, C.red);
  k.box(2.55, 1.1, -3.86, 2.5, 0.05, 0.06, C.gold);
  k.box(2.2, 1.1, -4.2, 0.62, 0.07, 0.44, C.cream, { ry: 0.15, rx: 0.1 });
  k.box(3.1, 1.1, -4.15, 0.55, 0.05, 0.28, C.dark);
  for (let i = 0; i < 10; i++) k.ball(2.9 + (i % 5) * 0.1, 1.18, -4.21 + Math.floor(i / 5) * 0.12, 0.04, 0.035, 0.04, i % 3 ? C.gold : C.red);
  lantern(k, o, 3.6, 1.55, -4.2, 0.16, 0xffc877, 1.3, 1.95);
  // Slippers for guests to change into.
  shelf(k, -3.35, 0, -6.35, 1.9, 3, 0.56, (y) => { for (let i = 0; i < 5; i++) for (const d of [-0.05, 0.06]) k.ball(-4.0 + i * 0.33 + d, y + 0.05, -6.2, 0.045, 0.05, 0.13, [C.red, C.teal, C.gold, C.plum, C.cream][i]); });
  k.surface((u, v) => [(u - 0.5) * 2.3, 0.02, -0.15 - 5 * v], 1, 1, C.white, { t: "carpet", uv: [1, 2] });
  for (let i = 0; i < 5; i++) lantern(k, i % 2 ? { lamps: [] } : o, -3.4 + i * 1.7, h - 1.25, -0.9, 0.23, i % 2 ? 0xff9a6a : 0xffc877, 1.3, h - 0.42);
  // Benches to wait on.
  for (let i = 0; i < 1 + Math.min(1, s); i++) {
    k.box(-3.3, 0.36, -2.2 - i * 1.7, 1.9, 0.1, 0.6, C.red);
    for (const a of [-0.8, 0.8]) k.box(-3.3 + a, 0, -2.2 - i * 1.7, 0.1, 0.36, 0.5, C.dark);
  }
  if (s >= 1 && !house) tree(k, 4.05, 0, -1.4, 1.7, 0x5d8a5b, { bend: -0.2, top: 0xb5cf7c });
  if (s >= 2) for (const a of [-1, 1]) { k.lathe(a * 1.75, 0, -5.9, [[0.3, 0], [0.42, 0.3], [0.3, 0.8], [0.36, 0.95]], C.indigo, { t: "indigo", uv: [3, 1] }); for (let i = 0; i < 7; i++) k.tube([[a * 1.75, 0.9, -5.9], [a * 1.75 + 0.2 * Math.sin(i), 1.6, -5.9 + 0.1 * Math.cos(i)], [a * 1.75 + 0.5 * Math.sin(i * 0.9), 2.0 + 0.2 * Math.cos(i), -5.8]], 0.015, C.leaf, { seg: 5 }); }
  if (s >= 3) for (const a of [-1, 1]) cloth(k, a * 4.35, 3.9, -3.4, 0.9, 2.4, "waves", C.white, { uv: [1, 2], ry: -a * 0.9 });
  if (s >= 4) { k.lathe(-1.75, 0, -1.2, [[0.3, 0], [0.34, 0.12], [0.12, 0.25], [0.12, 0.9], [0.36, 1.0]], C.stone, { t: "rock" }); k.lathe(-1.75, 1.0, -1.2, [[0.3, 0], [0.3, 0.4]], 0xffd890, { g: 1, raw: 1, seg: 6 }); k.lathe(-1.75, 1.4, -1.2, [[0.56, 0], [0.3, 0.2], [0.02, 0.42]], C.stone, { t: "rock", seg: 6 }); }
  if (s >= 5) for (let i = 0; i < 7; i++) k.cut(-3.3 + i * 1.1, 3.3 + 0.15 * (i % 2), -2.6, [[-0.24, 0], [0, 0.12], [0.24, 0], [0, -0.05]], 0.03, i % 2 ? C.cream : 0xe8663a, { move: SWING, pivot: [-3.3 + i * 1.1, h - 0.4, -2.6] });
  o.work.push({ kind: "heron", x: 2.5, z: -5.2, ry: -0.2, act: "work" });
  for (let i = 0; i < 6; i++) o.queue.push({ x: -0.55 + (i % 2) * 0.95, z: -3.9 + i * 0.62, ry: Math.PI - 0.5 });
  o.lamps.push([0, 2.4, -5.8, 0.7]);
  loft(k, o, 4.3, h, { seed: 1, stairs: 0 });
  if (s >= 6) golden(k, h, 3.9);
}
function pantry(k, s, o) {
  const h = H[2];
  shell(k, h, { back: "plaster", backColor: 0xf0dcb8, side: "pale", sideColor: 0xd9b890, ceil: "dark" });
  // Tea jars, floor to ceiling.
  const tones = [C.indigo, 0x7a4632, 0x6d8a5a, 0xb4553a, C.teal, 0xd9a24a];
  for (let j = 0; j < 2 + Math.min(1, s); j++) shelf(k, -3.2 + j * 2.5, 0.1, -6.6, 2.35, 4, 0.86, (y, r) => { for (let i = 0; i < 5; i++) (i + r + j) % 4 === 3 ? basket(k, -4.1 + j * 2.5 + i * 0.45, y, -6.55, 0.2, 0.26, i % 2 ? C.leaf : 0xc99a3c) : jar(k, -4.1 + j * 2.5 + i * 0.45, y, -6.55, 0.19, 0.62, tones[(i * 2 + r + j) % 6]); });
  // A sliding ladder.
  for (const a of [-0.24, 0.24]) k.cyl(-1.9 + a, 0, -5.4, 0.045, 4, C.honey, { rx: -0.2 });
  for (let i = 0; i < 8; i++) k.box(-1.9, 0.4 + i * 0.44, -5.48 - i * 0.09, 0.5, 0.05, 0.07, C.honey);
  // The roasting pan over a clay hearth.
  k.lathe(1.1, 0, -3.3, [[1.05, 0], [1.05, 0.5], [0.9, 0.66]], 0xb87858, { raw: 1, t: "rock", uv: [5, 1], seg: 28 });
  fire(k, o, 1.1, 0.08, -2.28, 0.45);
  k.lathe(1.1, 0.6, -3.3, [[0.3, 0], [0.8, 0.12], [1.05, 0.4]], 0x4a3a40, { two: 1, seg: 28 });
  k.ring(1.1, 1.0, -3.3, 1.05, 0.05, C.copper);
  k.disc(1.1, 0.88, -3.3, 0.95, 0x6d9a48, { t: "leaves", uv: [3, 3] });
  for (let i = 0; i < 16; i++) k.ball(1.1 + 0.75 * Math.sin(i * 2.4) * Math.sqrt(i / 16), 0.93, -3.3 + 0.75 * Math.cos(i * 2.4) * Math.sqrt(i / 16), 0.17, 0.07, 0.11, i % 3 ? 0x7dac54 : 0xa9bd5a, { ry: i });
  o.steam.push({ x: 1.1, y: 1, z: -3.3, size: 0.34, rise: 1.9, n: 6, speed: 0.2, wide: 0.4 });
  // Bunches of leaves drying overhead.
  for (let i = 0; i < 6 + s; i++) {
    const x = -3.9 + ((i * 1.37) % 8), z = -1.4 - ((i * 1.9) % 3.6);
    k.with({ move: SWING, pivot: [x, h - 0.4, z] }, () => {
      k.cyl(x, h - 0.95, z, 0.012, 0.55, C.dark, { seg: 4 });
      if (house) return bunch(k, x, h - 0.4, z, i);
      for (let j = 0; j < 6; j++) k.ball(x + 0.1 * Math.sin(j * 1.05), h - 1.2 - (j % 2) * 0.1, z + 0.1 * Math.cos(j * 1.05), 0.07, 0.26, 0.05, [C.leaf, 0x9cc06a, 0xc99a3c][i % 3], { rz: 0.25 * Math.sin(j * 1.05) });
    });
  }
  // Sorting table and sacks.
  k.box(-3.1, 0.62, -2.3, 2.1, 0.09, 1.0, C.honey, { t: "pale" });
  for (const a of [-0.9, 0.9]) for (const b of [-0.35, 0.35]) k.box(-3.1 + a, 0, -2.3 + b, 0.1, 0.62, 0.1, C.wood);
  basket(k, -3.6, 0.7, -2.3, 0.33, 0.13); basket(k, -2.75, 0.7, -2.2, 0.36, 0.1, 0xc99a3c);
  for (let i = 0; i < 2 + Math.min(4, s); i++) { const x = 3.75 - (i % 3) * 0.7, z = -5.6 + Math.floor(i / 3) * 0.8; k.lathe(x, 0, z, [[0.3, 0], [0.42, 0.25], [0.36, 0.6], [0.18, 0.74], [0.26, 0.86]], 0xd9bd8a, { seg: 14 }); k.ring(x, 0.74, z, 0.19, 0.03, C.red); }
  if (s >= 1) { k.lathe(3.6, 0, -1.6, [[0.5, 0], [0.55, 0.2], [0.42, 0.3]], C.stone, { t: "rock" }); k.lathe(3.6, 0.3, -1.6, [[0.4, 0], [0.4, 0.28], [0.1, 0.32]], 0xb0a99c, { t: "rock" }); k.box(3.85, 0.5, -1.6, 0.6, 0.07, 0.07, C.wood); }
  if (s >= 3) for (let i = 0; i < 4; i++) k.cyl(3.6, 0.04 + i * 0.13, -3.7, 0.52 - i * 0.04, 0.11, C.honey, { t: "pale" });
  if (s >= 4) cloth(k, 3.0, h - 0.6, -6.7, 1.9, 2.6, "indigo", C.white, { uv: [1, 1.4] });
  if (s >= 5) for (let i = 0; i < 5; i++) k.cyl(-4.2, 3.0, -1.4 - i * 0.7, 0.2, 0.1, 0x5d8a4f, { rz: Math.PI / 2, move: BOB, pivot: [-4.2, 3, -1.4 - i] });
  lantern(k, o, -1.2, 3.1, -2, 0.27, 0xffc877, 1.2, h - 0.4);
  lantern(k, o, 2.6, 3.2, -4.6, 0.24, 0xffb765, 1.2, h - 0.4);
  o.work.push({ kind: "pangolin", x: 2.15, z: -2.15, ry: -2.3, act: "work" }, { kind: "potling", x: -1.2, z: -1.2, ry: 1, act: "carry", to: [2.6, -0.8] });
  o.pile = { x: -1.6, z: -3.2, what: "leaf" };
  loft(k, o, 4.0, h, { bare: 1, seed: 3 });
  for (let j = 0; j < 3; j++) shelf(k, -3 + j * 3, 4.0, -6.75, 2.6, 2, 0.8, (y, r) => { for (let i = 0; i < 6; i++) jar(k, -4.05 + j * 3 + i * 0.42, y, -6.7, 0.16, 0.5, tones[(i + r * 2 + j) % 6], null); });
}
function salon(k, s, o) {
  const h = H[4];
  shell(k, h, { back: null, side: "hills", sideUv: [2, 1], floor: "tatami", floorUv: [3, 2], ceil: "dark", post: 0x7a4632 });
  for (let i = 0; i < 4; i++) k.panel(-3.45 + i * 2.3, 0, Z, 2.26, h - 0.6, C.white, i === 1 ? { t: "ginkgo" } : i === 2 ? { t: "wisteria" } : { t: "shoji", uv: [1, 1], g: 0.3 });
  k.box(0, h - 0.95, Z + 0.12, 2 * X, 0.14, 0.16, C.dark);
  // Low screens divide the rooms.
  for (const x of [-1.52, 1.52]) {
    k.panel(x, 0, -5.1, 3.6, 2.15, 0xffefcf, { t: "shoji", uv: [2, 1], ry: Math.PI / 2, two: 1, g: 0.18 });
    k.box(x, 2.15, -5.1, 0.12, 0.12, 3.7, C.dark);
    k.box(x, 0, -3.27, 0.14, 2.35, 0.14, C.dark);
  }
  [[-3.05, -4.6], [0, -4.6], [3.05, -4.6], [-2.4, -1.5], [2.4, -1.5]].slice(0, 3 + Math.min(2, s)).forEach(([x, z], i) => table(k, o, x, z, i < 3 ? 0.78 : 0.88, { c: [0x7a4632, 0x8c3b2d, 0x3b4a5c, 0x7a4632, 0x8c3b2d][i], cushion: [C.plum, C.teal, 0xd98a3c, C.indigo, C.deep][i], pot: [0xb4553a, 0x4a5f8a, 0x6d8a4a][i % 3] }));
  // Scrolls and a flower bowl in each alcove.
  for (const [i, x] of [-3.05, 0, 3.05].entries()) {
    k.with({ move: SWING, pivot: [x, 3.6, Z + 0.2] }, () => { k.panel(x, 1.7, Z + 0.2, 0.75, 1.75, C.white, { t: ["cranes", "night", "hills"][i] }); for (const y of [1.66, 3.44]) k.cyl(x - 0.45, y, Z + 0.22, 0.045, 0.9, C.dark, { rz: -Math.PI / 2 }); });
    k.lathe(x + 0.85, 0, Z + 0.55, [[0.16, 0], [0.25, 0.18], [0.12, 0.46], [0.16, 0.56]], [C.teal, C.red, C.indigo][i]);
    for (let j = 0; j < 4; j++) { k.tube([[x + 0.85, 0.5, Z + 0.55], [x + 0.85 + 0.2 * Math.sin(j * 1.7), 1.0, Z + 0.6], [x + 0.85 + 0.4 * Math.sin(j * 1.7), 1.25 + j * 0.1, Z + 0.62]], 0.018, C.leaf, { seg: 5 }); k.ball(x + 0.85 + 0.4 * Math.sin(j * 1.7), 1.27 + j * 0.1, Z + 0.62, 0.12, 0.09, 0.12, [0xf2a7a0, C.cream, 0xe8663a][i], { t: "leaves" }); }
  }
  for (const [i, x] of [-3.05, 0, 3.05].entries()) lantern(k, o, x, 3.05, -4.1, 0.27, [0xffc877, 0xffb0a0, 0xffd890][i], 0.85, h - 0.4);
  if (s >= 2) for (const a of [-1, 1]) lantern(k, o, a * 2.4, 3.2, -1.3, 0.22, 0xff9a6a, 1.3, h - 0.4);
  if (s >= 3) for (const a of [-1, 1]) { k.lathe(a * 4.05, 0, -2.9, [[0.28, 0], [0.32, 0.4], [0.24, 0.5]], 0x8c3b2d, { raw: 1 }); tree(k, a * 4.05, 0.45, -2.9, 1.3, 0xe59a9f, { bend: -a * 0.2, top: 0xfff1e2 }); }
  if (s >= 4) noren(k, 0, h - 0.5, -0.4, 3.4, 0.62, "indigo");
  if (s >= 5) for (let i = 0; i < 4; i++) k.ball(-3.6 + i * 2.4, 0.09, -0.55, 0.14, 0.12, 0.14, 0xffc877, { g: 1 });
  o.work.push({ kind: "moth", x: 0, z: -2.1, ry: 0.5, act: "serve" });
  o.lamps.push([0, 2.4, -1.6, 0.6]);
  loft(k, o, 3.9, h, { seed: 4, stairs: 0 });
  if (s >= 6) golden(k, h, 3.5);
}
function kitchen(k, s, o) {
  const h = H[5], BAR = -2.35;
  shell(k, h, { back: "plaster", backColor: 0xf6dcb0, side: "plaster", sideColor: 0xe8c090, floor: "dark", floorColor: 0xf0d0b0 });
  // The long clay stove.
  k.box(0, 0, -5.6, 7.2, 1.0, 1.3, 0xc98a68, { t: "rock" });
  k.box(0, 1.0, -5.6, 7.4, 0.1, 1.45, 0xead9b3);
  const steamers = Math.min(5, 3 + s);
  for (let i = 0; i < 4; i++) {
    const x = -2.7 + i * 1.8;
    k.box(x, 0.12, -4.93, 0.8, 0.56, 0.06, C.dark);
    k.box(x, 0.16, -4.9, 0.62, 0.42, 0.04, 0xff8a3c, { g: 1 });
    o.lamps.push([x, 0.6, -4.3, 0.5]);
    if (i % 2) {
      for (let j = 0; j < steamers; j++) { k.cyl(x, 1.1 + j * 0.27, -5.6, 0.58, 0.24, C.honey, { t: "pale", uv: [6, 1] }); k.ring(x, 1.34 + j * 0.27, -5.6, 0.585, 0.022, C.wood); }
      k.lathe(x, 1.1 + steamers * 0.27, -5.6, [[0.58, 0], [0.4, 0.13], [0.03, 0.2]], C.honey, { t: "pale" });
      o.steam.push({ x, y: 1.3 + steamers * 0.27, z: -5.4, size: 0.5, rise: 1.5, n: 5, speed: 0.22, wide: 0.3 });
    } else {
      k.lathe(x, 1.1, -5.6, [[0.4, 0], [0.62, 0.2], [0.6, 0.62]], 0x5a4a52, { seg: 24 });
      k.disc(x, 1.62, -5.6, 0.58, i ? 0xe0933c : 0x9fae45, { liquid: 1, uv: [2, 2], g: 0.2 });
      k.cyl(x + 0.3, 1.5, -5.5, 0.03, 0.8, C.honey, { rz: -0.5 });
      o.steam.push({ x, y: 1.7, z: -5.4, size: 0.4, rise: 1.6, n: 5, speed: 0.25, wide: 0.2 });
    }
  }
  // Pans and ladles on a rail.
  k.box(0, 3.72, -6.3, 7.6, 0.06, 0.06, C.dark);
  for (let i = 0; i < 9 + s; i++) {
    const x = -3.6 + i * (7.2 / (8 + s));
    k.with({ move: SWING, pivot: [x, 3.75, -6.3] }, () => {
      k.cyl(x, 3.15, -6.3, 0.025, 0.55, C.wood);
      i % 3 ? k.cyl(x, 2.95, -6.33, 0.23, 0.07, [C.copper, 0x5a4a52][i % 2], { rx: Math.PI / 2 }) : k.ball(x, 3.1, -6.3, 0.12, 0.09, 0.12, C.gold);
    });
  }
  // Counter with the evening's dishes. There is room to walk behind the stools.
  k.box(0, 0, BAR, 5.6, 0.82, 0.8, 0x8c3b2d, { t: "waves" });
  k.box(0, 0.82, BAR, 5.9, 0.09, 1.0, C.honey, { t: "pale" });
  for (let i = 0; i < 7; i++) {
    const x = -2.5 + i * 0.83;
    k.lathe(x, 0.91, BAR + 0.1, [[0.12, 0], [0.27, 0.06], [0.29, 0.09]], [C.cream, 0x7fb0a4, C.indigo][i % 3]);
    for (let j = 0; j < 4; j++) i % 3 === 0 ? k.ball(x + 0.1 * Math.sin(j * 1.57), 1.05, BAR + 0.1 + 0.1 * Math.cos(j * 1.57), 0.095, 0.08, 0.095, [0xf2a7a0, 0xfff1d2, 0xa9c46c, 0xd9a24a][j]) : i % 3 === 1 ? k.cyl(x, 0.98 + j * 0.05, BAR + 0.1, 0.17 - j * 0.02, 0.05, j % 2 ? 0xc98545 : 0xf6dca0) : k.ball(x - 0.12 + j * 0.08, 1.02, BAR + 0.1, 0.1, 0.055, 0.05, 0xe8663a, { ry: 0.6 });
    if (i % 2) o.steam.push({ x, y: 1.1, z: BAR + 0.1, size: 0.1, rise: 0.6, n: 2, speed: 0.3 });
  }
  shelf(k, 3.75, 1.7, -6.65, 1.5, 2, 0.6, (y, r) => { for (let i = 0; i < 4; i++) r ? jar(k, 3.2 + i * 0.36, y, -6.6, 0.15, 0.42, [C.teal, C.red, 0xd9a24a, C.indigo][i]) : k.lathe(3.2 + i * 0.36, y, -6.6, [[0.06, 0], [0.15, 0.12], [0.16, 0.2]], C.cream); });
  if (s >= 1) { basket(k, -4.0, 0, -3.2, 0.42, 0.5, 0xe8883c); basket(k, -3.95, 0, -2.2, 0.36, 0.42, 0xc25a4a); }
  if (s >= 2) for (let i = 0; i < 5; i++) k.with({ move: SWING, pivot: [-4.0, h - 0.4, -4.6 + i * 0.32] }, () => { for (let j = 0; j < 6; j++) k.ball(-4.0, 3.7 - j * 0.2, -4.6 + i * 0.32, 0.09, 0.11, 0.09, [0xd8452f, C.cream, 0xe0a33c][i % 3]); });
  if (s >= 3) noren(k, 0, h - 0.5, -0.45, 5.4, 0.7, "waves");
  if (s >= 4) { k.lathe(3.9, 0, -3.4, [[0.6, 0], [0.7, 0.6], [0.5, 1.1], [0.2, 1.35]], 0xd98a68, { t: "rock" }); k.ball(3.6, 0.5, -2.85, 0.24, 0.24, 0.1, 0xffa04a, { g: 1 }); o.lamps.push([3.5, 0.8, -2.4, 0.7]); }
  if (s >= 5) for (let i = 0; i < 3; i++) k.cut(-1.5 + i * 1.5, 3.1, -3, [[-0.35, 0], [0, 0.15], [0.3, 0.03], [0.5, 0.2], [0.46, -0.18], [0.3, -0.03], [0, -0.15]], 0.08, 0xe8663a, { move: SWING, pivot: [-1.5 + i * 1.5, h - 0.4, -3] });
  lantern(k, o, -1.9, 3.35, -2.6, 0.25, 0xffc877, 1.2, h - 0.4);
  lantern(k, o, 1.9, 3.35, -2.6, 0.25, 0xffb765, 1.2, h - 0.4);
  o.work.push({ kind: "octopus", x: 0, z: -4.2, ry: 0.25, act: "work" }, { kind: "potling", x: -2.8, z: -3.4, ry: 1.2, act: "carry", to: [2.8, -3.35] });
  for (let i = 0; i < 4; i++) { const x = -2.1 + i * 1.4; k.cyl(x, 0, -1.4, 0.22, 0.3, C.wood); k.cyl(x, 0.3, -1.4, 0.27, 0.09, [C.teal, C.red][i % 2]); o.seats.push({ x, z: -1.4, y: 0.26, ry: Math.PI - 0.7 + (i % 2) * 1.2 }); }
  loft(k, o, 4.2, h, { seed: 5 });
}
function garden(k, s, o) {
  const h = H[6];
  shell(k, h, { back: null, side: null, ceil: null, floorColor: 0x9fc070, floor: "leaves", floorUv: [5, 4], post: 0x7a4632 });
  // A round gate that frames the real sky.
  const n = 36, cy = 2.05, r = 1.62;
  for (const a of [-1, 1]) k.surface((u, v) => { const t = u * Math.PI, y = cy - r * Math.cos(t), x = r * Math.sin(t); const top = 3.7; const yy = u < 0.02 ? 0 : u > 0.98 ? top : y; return [a * (x + (X - x) * v), Math.max(0, Math.min(top, yy + (u * top - yy) * v)), Z + 0.02]; }, n, 6, 0xf3e2bf, { t: "plaster", uv: [2, 1.4], two: 1 });
  k.ring(0, cy, Z + 0.06, r, 0.13, C.red, { rx: Math.PI / 2 });
  k.ring(0, cy, Z + 0.12, r + 0.12, 0.04, C.gold, { rx: Math.PI / 2 });
  k.surface((u, v) => [(u * 2 - 1) * (X + 0.1), 3.98 - 0.36 * Math.abs(v * 2 - 1), Z + (v - 0.5) * 0.9], 14, 4, C.white, { t: "tiles", uv: [6, 1], two: 1, flip: 1 });
  // Pond with drifting petals.
  const pond = (u, k2 = 1) => { const a = u * tau; return [1.15 + (1.75 + 0.25 * Math.sin(a * 2 + 1)) * k2 * Math.cos(a), -2.6 + (1.25 + 0.18 * Math.sin(a * 3)) * k2 * Math.sin(a)]; };
  k.surface((u, v) => { const [x, z] = pond(u, v); return [x, 0.05, z]; }, 30, 3, 0x4f9aa0, { liquid: 1, uv: [2, 1], g: 0.12, two: 1 });
  for (let i = 0; i < 20; i++) { const [x, z] = pond(i / 20, 1.04), q = 0.17 + 0.08 * Math.sin(i * 7); k.ball(x, 0.05, z, q * 1.2, q, q, i % 3 ? 0xa39a92 : 0x7d7a80, { t: "rock", ry: i }); }
  for (let i = 0; i < 5; i++) { const x = 0.5 + ((i * 0.71) % 1.6), z = -3.2 + ((i * 0.53) % 1.2); k.cyl(x, 0.07, z, 0.2, 0.015, 0x6fa05a, { move: BOB, pivot: [x, 0, z] }); if (i % 2) for (let j = 0; j < 6; j++) k.ball(x + 0.07 * Math.sin(j * 1.05), 0.14, z + 0.07 * Math.cos(j * 1.05), 0.05, 0.09, 0.05, 0xf6b8c0, { move: BOB, pivot: [x, 0, z] }); }
  // Arched bridge.
  k.surface((u, v) => [-0.3 + u * 2.9, 0.12 + 0.62 * Math.sin(u * Math.PI), -3.05 + 0.85 * v], 16, 1, C.white, { t: "floor", two: 1, flip: 1, uv: [2, 1] });
  for (const z of [-3.05, -2.2]) { const p = Array.from({ length: 9 }, (_, i) => [-0.3 + (i / 8) * 2.9, 0.55 + 0.62 * Math.sin((i / 8) * Math.PI), z]); k.tube(p, 0.05, C.red); p.forEach(([x, y], i) => i % 2 || k.box(x, y - 0.48, z, 0.09, 0.56, 0.09, C.red)); }
  // Trees, bamboo, stone lantern and stepping stones.
  tree(k, -3.5, 0, -5.3, 3.4, 0xd9583c, { bend: 0.35, top: 0xffb25a });
  if (s >= 1) tree(k, 3.75, 0, -5.4, 3.0, 0xe08a9a, { bend: -0.3, top: 0xffe6e0 });
  for (let i = 0; i < 4 + s; i++) { const x = 2.5 + ((i * 0.43) % 1.9), z = -6.5 + ((i * 0.31) % 0.6), hh = 3.1 + ((i * 0.7) % 1); k.cyl(x, 0, z, 0.055, hh, 0x9fae5a, { move: LEAF, pivot: [x, 0, z] }); for (let j = 0; j < 5; j++) k.ball(x + 0.22 * Math.sin(j * 2.2), hh - j * 0.38, z + 0.1, 0.24, 0.045, 0.08, 0x86aa52, { rz: 0.5 * Math.sin(j * 2.2), move: LEAF, pivot: [x, hh - 1, z] }); }
  const sl = (x, z) => { k.lathe(x, 0, z, [[0.32, 0], [0.34, 0.14], [0.13, 0.26], [0.13, 0.85], [0.34, 0.98]], 0xb0a99c, { t: "rock" }); k.cyl(x, 0.98, z, 0.24, 0.38, 0xffd890, { g: 1, seg: 6 }); k.lathe(x, 1.36, z, [[0.54, 0], [0.32, 0.18], [0.03, 0.42]], 0x9a948e, { t: "rock", seg: 6 }); k.ball(x, 1.7, z, 0.2, 0.06, 0.2, C.moss); o.lamps.push([x, 1.2, z + 0.3, 0.8]); };
  sl(-1.35, -4.9);
  if (s >= 2) sl(3.9, -1.2);
  for (let i = 0; i < 7; i++) k.cyl(-1.2 - 0.5 * Math.sin(i * 0.9), 0, -0.5 - i * 0.72, 0.3, 0.07, 0xb0a99c, { t: "rock" });
  // Hanging wisteria on a pergola.
  for (let j = 0; j < 4; j++) k.box(0, h - 0.62, -0.6 - j * 1.8, 2 * X + 0.3, 0.16, 0.16, 0x8c5a3c);
  for (let i = 0; i < 16 + s * 5; i++) { const x = -4.3 + ((i * 0.83) % 8.6), z = -0.6 - (i % 4) * 1.8, m = 4 + (i % 4); for (let j = 0; j < m; j++) k.ball(x, h - 0.7 - j * 0.15, z, 0.12 - j * 0.011, 0.1, 0.12 - j * 0.011, j % 2 ? 0x9a7acb : 0xc6aae8, { move: SWING, pivot: [x, h - 0.6, z], id: 0.3 + (i % 5) * 0.1 }); }
  table(k, o, -3.1, -2.4, 0.82, { c: 0x7a4632, cushion: 0xd98a3c });
  if (s >= 1) table(k, o, 3.55, -3.5, 0.62, { c: 0x7a4632, cushion: C.plum, seats: [-0.4] });
  o.seats.push({ x: 0.2, z: -0.9, ry: 0.3 }); cushion(k, 0.2, -0.9, C.red);
  if (s >= 3) for (const x of [-2.2, 2.2]) lantern(k, o, x, 3.6, -2.4, 0.24, 0xffc877, 1.2, h - 0.6);
  if (s >= 4) for (let i = 0; i < 8; i++) k.ball(-4.2 + i * 0.3, 0.12 + 0.05 * (i % 2), -0.5 - (i % 3) * 0.2, 0.15, 0.13, 0.15, [0xf2a7a0, C.cream, 0xe8883c][i % 3], { t: "leaves" });
  if (s >= 5) { k.cyl(0.4, 0.1, -4.6, 0.05, 1.2, 0x9fae5a, { rz: 0.4 }); k.lathe(-0.1, 0, -4.5, [[0.3, 0], [0.4, 0.4]], C.stone, { t: "rock", two: 1, raw: 1 }); }
  o.steam.push({ x: 0, y: 0.6, z: -3, size: 0.05, rise: 2.6, n: 16, speed: 0.12, ember: 1, wide: 3.6 });
  o.lamps.push([0, 3, -2.4, 0.9], [-3, 2.4, -4, 0.6]);
}
function baths(k, s, o) {
  const h = H[7];
  shell(k, h, { back: null, side: "pale", sideColor: 0xf0c890, floor: "pale", floorColor: 0xe8c8a0, ceil: "pale", post: 0x8a5236 });
  for (let i = 0; i < 3; i++) k.panel(-3.06 + i * 3.06, 0, Z, 3.04, h - 0.4, C.white, { t: i === 1 ? "hills" : "cranes" });
  // The bath is an enormous teacup, saucer and all.
  const bath = (x, z, r, c, t) => {
    if (house) return pool(k, o, x, z, r);
    k.lathe(x, 0, z, [[r * 0.7, 0], [r * 1.42, 0.12], [r * 1.5, 0.22]], C.cream, { seg: 32, two: 1 });
    k.ring(x, 0.21, z, r * 1.48, 0.03, C.gold);
    k.lathe(x, 0.1, z, [[r * 0.6, 0], [r * 0.85, 0.18], [r * 1.02, 0.6], [r * 1.08, 1.02]], c, { t, uv: [5, 1], seg: 32 });
    k.ring(x, 1.12, z, r * 1.05, 0.07, C.gold);
    k.disc(x, 0.94, z, r * 1.0, 0xa9bd5c, { liquid: 1, uv: [2, 2], g: 0.18 });
    k.tube([[x + r * 1.02, 0.9, z + 0.25], [x + r * 1.5, 0.95, z + 0.4], [x + r * 1.52, 0.45, z + 0.38], [x + r * 0.95, 0.36, z + 0.25]], 0.1, c);
    o.steam.push({ x, y: 1, z, size: 0.62, rise: 2, n: 8, speed: 0.15, wide: r * 0.6 });
  };
  bath(-1.5, -4.3, 1.7, 0xffffff, "indigo");
  for (const [i, a] of [-0.9, 0.35, 1.5].entries()) o.seats.push({ x: -1.5 + Math.sin(a) * 0.95, z: -4.3 + Math.cos(a) * 0.65, y: 0.5, ry: [0.5, 0, -0.6][i], soak: 1 });
  // Floating yuzu.
  for (let i = 0; i < 6; i++) k.ball(-1.5 + 1.25 * Math.sin(i * 1.05 + 0.4), 0.98, -4.3 + 1.2 * Math.cos(i * 1.05 + 0.4), 0.13, 0.12, 0.13, 0xffc64a, { move: BOB, pivot: [-1.5 + i, 0, -4] });
  if (s >= 1) { bath(2.75, -2.6, 0.95, 0xe08a68, "plain"); o.seats.push({ x: 2.75, z: -2.6, y: 0.5, ry: -0.3, soak: 1 }); }
  // Bamboo spout.
  k.cyl(-1.5, 2.5, -6.85, 0.13, 1.3, 0xbfb060, { rx: Math.PI / 2 - 0.2, t: "bamboo" });
  k.surface((u, v) => [-1.5 + (u - 0.5) * (0.22 + 0.14 * v), 2.25 - 1.3 * v, -5.6 + 0.22 * Math.sqrt(v)], 3, 8, 0xbccf6a, { liquid: 1, uv: [0.5, 1], two: 1, g: 0.25 });
  for (let i = 0; i < 3 + Math.min(4, s); i++) { const x = 3.9 - (i % 3) * 0.44, y = i > 2 ? 0.34 : 0; k.cyl(x + (i > 2 ? 0.2 : 0), y, -5.9, 0.19, 0.32, C.honey, { r2: 0.23, t: "pale" }); k.ring(x + (i > 2 ? 0.2 : 0), y + 0.16, -5.9, 0.215, 0.02, C.dark); }
  k.box(3.6, 0, -4.7, 1.3, 0.5, 0.6, C.wood);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) k.box(3.25 + j * 0.65, 0.5 + i * 0.12, -4.7, 0.55, 0.11, 0.46, [C.cream, 0x9cc4c0, 0xf2b8a0][(i + j) % 3]);
  for (let i = 0; i < 4; i++) k.surface((u, v) => [-4.3 + i * 0.75 + (u - 0.5) * 0.65, 0.03, -0.45 - 0.9 * v], 1, 1, [C.teal, C.cream, C.red, C.cream][i], { t: "leaves" });
  if (s >= 2) noren(k, 2.8, h - 0.9, -5.6, 2.6, 1.1, "indigo");
  if (s >= 3) for (const x of [-4.1, 1.05]) tree(k, x, 0, -6.1, 2.6, 0x5d8a5b, { bend: 0.2, top: 0xb5cf7c });
  if (s >= 4) for (let i = 0; i < 3; i++) { k.ball(-3.9 + i * 0.4, 0.14, -2.2 - i * 0.3, 0.3 - i * 0.05, 0.16, 0.26, 0xa39a92, { t: "rock" }); }
  if (s >= 5) for (let i = 0; i < 5; i++) k.cut(-3 + i * 1.5, 3.6, -2.2, [[-0.3, 0], [0, 0.13], [0.3, 0], [0, -0.06]], 0.03, i % 2 ? C.cream : 0x86c0c4, { move: SWING, pivot: [-3 + i * 1.5, h - 0.4, -2.2] });
  for (const [x, z] of [[-3.7, -2], [0.9, -1.8], [3.7, -3.8]]) lantern(k, o, x, 3.35, z, 0.24, 0xffc877, 1.2, h - 0.4);
  o.work.push({ kind: "potling", x: 0.6, z: -1.2, ry: 0, act: "carry", to: [3.6, -1.0] });
  o.lamps.push([-1.5, 2.6, -3, 0.9]);
  loft(k, o, 3.95, h, { seed: 6 });
  if (s >= 6) golden(k, h, 3.6);
}
function music(k, s, o, custom) {
  const h = H[8];
  shell(k, h, { back: null, side: "lacquer", sideUv: [3, 2], sideColor: 0xd8a0b0, ceil: "coffer", ceilUv: [2, 1.5] });
  k.panel(0, 0, Z, 2 * X, h, C.white, { t: "night", uv: [2, 1] });
  // Raised stage with a painted moon.
  k.box(0, 0, -5.4, 7.6, 0.55, 2.9, C.white, { t: "floor" });
  k.box(0, 0.05, -3.93, 7.6, 0.42, 0.08, C.white, { t: "waves", u: 1.4 });
  k.box(0, 0.52, -3.95, 7.8, 0.07, 0.16, C.gold);
  if (house !== 1) k.cyl(0, 2.55, Z + 0.1, 1.35, 0.1, 0xffe3a0, { rx: Math.PI / 2, g: 0.9, seg: 40 });
  if (house !== 1) k.ring(0, 2.55, Z + 0.22, 1.38, 0.07, C.gold, { rx: Math.PI / 2 });
  // Side curtains gathered with cords.
  for (const a of [-1, 1]) {
    k.surface((u, v) => { const w = 1.5 - 0.85 * Math.sin(Math.min(1, v * 1.35) * Math.PI * 0.62); return [a * (4.3 - u * w), h - 0.55 - v * (h - 1.05), -4.05 + 0.13 * Math.sin(u * 26)]; }, 34, 10, 0x9c3048, { two: 1, move: CLOTH, pivot: [a * 4.3, h, -4], grad: 0x6d2138 });
    k.ring(a * 3.95, 2.1, -4.05, 0.38, 0.06, C.gold);
    k.cyl(a * 3.65, 1.5, -3.85, 0.09, 0.42, C.gold, { r2: 0.03 });
  }
  for (let i = 0; i < 6; i++) k.surface((u, v) => [-3.9 + i * 1.56 + (u - 0.5) * 1.6, h - 0.5 - v * (0.35 + 0.5 * Math.sin(u * Math.PI)), -3.95 + 0.06 * Math.sin(v * 12)], 10, 6, i % 2 ? 0xa8384f : 0x9c3048, { two: 1 });
  // Drums, zither and stands.
  const drum = (x, z, r) => { k.cyl(x - r * 0.55, 0.62 + r, z, r, r * 1.1, C.red, { rz: -Math.PI / 2, ry: 0.35, t: "lacquer" }); k.ball(x, 0.62 + r, z + 0.02, r * 0.98, r * 0.98, r * 0.62, 0xd8553a, { t: "lacquer" }); k.cyl(x, 0.62 + r, z + r * 0.52, r * 0.88, 0.09, C.cream, { rx: Math.PI / 2, seg: 28 }); k.ring(x, 0.62 + r, z + r * 0.55, r * 0.9, 0.05, C.dark, { rx: Math.PI / 2 }); for (const a of [-1, 1]) k.box(x + a * r * 0.7, 0.55, z, 0.12, r * 0.9, 0.5, C.dark, { rz: a * 0.3 }); };
  drum(-2.7, -6.0, 0.72);
  if (s >= 2) drum(2.75, -6.0, 0.6);
  k.box(1.35, 0.85, -4.75, 1.7, 0.11, 0.42, C.honey, { ry: 0.12, t: "pale" });
  for (let i = 0; i < 5; i++) k.box(1.35, 0.97, -4.9 + i * 0.075, 1.6, 0.012, 0.012, C.cream, { ry: 0.12 });
  for (const a of [-0.65, 0.65]) k.box(1.35 + a, 0.55, -4.75, 0.09, 0.32, 0.36, C.dark);
  // Paper parasols opening overhead.
  const sol = (x, y, z, r, c, c2) => k.with({ move: SWING, pivot: [x, h, z] }, () => { for (let i = 0; i < 12; i++) k.surface((u, v) => { const a = ((i + u) / 12) * tau; return [x + Math.sin(a) * r * v, y - 0.34 * r * v, z + Math.cos(a) * r * v]; }, 2, 2, i % 2 ? c : c2, { two: 1, g: 0.22, id: 0.4 + (i % 2) * 0.1 }); k.cyl(x, y - 0.9 * r, z, 0.025, 0.9 * r, C.dark); });
  [[-2.6, 4.35, -2.1, 0.85, 0xe8663a, C.cream], [2.6, 4.5, -2.0, 0.95, 0x3a8a88, C.cream], [0, 4.75, -1.3, 0.75, 0xe3b04e, 0xc2412f], [-0.9, 4.4, -3.1, 0.6, 0x9a7acb, C.cream], [3.6, 3.9, -3.2, 0.55, 0xf2a7a0, C.cream], [-3.8, 3.8, -3.2, 0.55, 0x86aa52, C.cream]].slice(0, 3 + s).forEach((a) => sol(...a));
  for (let i = 0; i < 6 + Math.min(4, s * 2); i++) { if(custom && (i%5===0 || i%5===4))continue; const x = -3.1 + (i % 5) * 1.55, z = i < 5 ? -2.5 : -1.1; cushion(k, x, z, [C.teal, 0xd98a3c, C.plum, C.red, C.indigo][i % 5]); o.seats.push({ x, z, ry: Math.PI - 0.6 + (i % 3) * 0.6 }); }
  for (const a of [-1, 1]) { k.cyl(a * 3.3, 0.59, -4.3, 0.05, 1.0, C.dark); k.cyl(a * 3.3, 1.55, -4.3, 0.17, 0.42, 0xffd890, { g: 1, t: "paper" }); o.lamps.push([a * 3.2, 1.8, -4, 0.8]); }
  if (s >= 3) for (let i = 0; i < 6; i++) lantern(k, { lamps: [] }, -3.75 + i * 1.5, h - 1.05, -0.5, 0.15, i % 2 ? 0xff9a6a : 0xffd890, 1.2, h - 0.45);
  if (s >= 5) for (let i = 0; i < 8; i++) k.cut(-3.5 + i, 2.9 + 0.3 * Math.sin(i), -3.4, [[0, 0.16], [0.05, 0.05], [0.16, 0.04], [0.08, -0.04], [0.1, -0.15], [0, -0.09], [-0.1, -0.15], [-0.08, -0.04], [-0.16, 0.04], [-0.05, 0.05]], 0.03, C.gold, { g: 0.8, smooth: false, move: SWING, pivot: [-3.5 + i, h, -3.4] });
  o.work.push({ kind: "cricket", x: -0.85, z: -4.9, y: 0.57, ry: 0.25, act: "play" }, { kind: "cricket", x: 0.55, z: -5.5, y: 0.57, ry: -0.2, act: "play" });
  if (s >= 1) o.work.push({ kind: "cricket", x: 1.9, z: -5.4, y: 0.57, ry: -0.3, act: "play" });
  o.lamps.push([0, 2.8, -5.2, 1.1], [0, 3.4, -1.5, 0.7]);
  for (const a of [-1, 1]) { k.box(a * (X - 0.45), 3.3, -2, 0.9, 0.14, 3.8, C.white, { t: "floor" }); k.box(a * (X - 0.9), 2.95, -2, 0.09, 0.48, 3.8, C.white, { t: "waves", u: 1.4 }); rail(k, a * (X - 0.9), -0.15, a * (X - 0.9), -3.9, 3.44, 0.5); for (let i = 0; i < 3; i++) o.stand.push({ x: a * (X - 0.45), y: 3.44, z: -0.7 - i * 1.15, ry: a * (Math.PI + 0.6) }); }
  if (s >= 6) golden(k, h, 5.6);
  if (s >= 4) for (const a of [-1, 1]) { jar(k, a * 4.1, 0, -3.3, 0.34, 1.1, C.indigo, null); tree(k, a * 4.1, 0.9, -3.3, 1.2, 0xe59a9f, { bend: -a * 0.2, top: 0xfff1e2 }); }
}
function attic(k, s, o) {
  const h = H[9];
  shell(k, h, { back: "plaster", backColor: 0xb8607a, side: null, ceil: "dark", floorUv: [2, 1.5], post: 0x5a2f3c });
  for (const a of [-1, 1]) k.panel(a * X, 0, Z / 2, -Z, h, C.white, { t: "books", uv: [3, 2], ry: -a * Math.PI / 2 });
  // A great round window.
  k.cyl(0, 2.75, Z + 0.02, 1.5, 0.05, 0x6a86c8, { rx: Math.PI / 2, g: 0.55, t: "night", seg: 40, uv: [1, 1] });
  k.ring(0, 2.75, Z + 0.14, 1.52, 0.13, C.gold, { rx: Math.PI / 2 });
  for (let i = 0; i < 4; i++) k.box(0, 1.27, Z + 0.12, 0.06, 2.96, 0.06, C.dark, { rz: 0, ry: 0 }), i && k.box(0, 1.45 + i * 0.65, Z + 0.12, 2.8, 0.05, 0.06, C.dark);
  for (const a of [-1, 1]) {
    k.panel(a * 3.2, 0, Z + 0.05, 2.2, 3.5, C.white, { t: "books", uv: [1, 1.5] });
    k.box(a * 3.2, 3.5, Z + 0.14, 2.4, 0.14, 0.3, C.dark);
    k.surface((u, v) => [a * (1.75 + (1 - v * 0.55) * 0.55 * (u - 0.5) + v * 0.2), 4.3 - 3.9 * v, Z + 0.35 + 0.08 * Math.sin(u * 14)], 14, 8, 0xe0a33c, { two: 1, move: CLOTH, pivot: [a * 1.75, 4.3, Z + 0.3], grad: 0xb8702c });
  }
  // The owner's desk, buried in ledgers.
  k.box(0, 0, -3.7, 3.0, 0.92, 1.05, C.white, { t: "lacquer", u: 2 });
  k.box(0, 0.92, -3.7, 3.25, 0.11, 1.25, 0x5a2f3c);
  k.box(0, 1.02, -3.1, 3.25, 0.04, 0.05, C.gold);
  for (let p = 0; p < 2 + Math.min(3, s); p++) { const x = [-1.25, 1.2, -0.8, 0.85, 1.45][p]; for (let i = 0; i < 4 + (p * 3) % 5; i++) k.box(x + 0.04 * Math.sin(i * 2.7), 1.03 + i * 0.1, -3.7, 0.44, 0.09, 0.34, [C.red, C.teal, C.gold, C.plum, C.cream][(i + p) % 5], { ry: i * 0.5 }); }
  k.box(-0.1, 1.03, -3.4, 0.7, 0.06, 0.46, C.cream, { rx: 0.08 });
  k.lathe(0.45, 1.03, -3.35, [[0.07, 0], [0.09, 0.1], [0.04, 0.15]], C.indigo);
  k.cyl(0.45, 1.15, -3.35, 0.012, 0.4, C.cream, { rz: -0.4 });
  // Coins, more each time the attic grows.
  for (let i = 0; i < 10 + s * 7; i++) k.cyl(-3.3 + 0.75 * Math.sin(i * 2.4) * Math.sqrt((i % 20) / 20), 0.02 + Math.floor(i / 14) * 0.1, -1.9 + 0.55 * Math.cos(i * 2.4) * Math.sqrt((i % 20) / 20), 0.16, 0.07, C.gold, { rz: 0.25 * Math.sin(i * 3), g: 0.1 });
  // Telescope and star globe.
  k.with({}, () => { for (let i = 0; i < 3; i++) k.cyl(3.2, 0, -1.9, 0.035, 1.3, C.wood, { rx: 0.35 * Math.cos(i * 2.1), rz: 0.35 * Math.sin(i * 2.1) }); });
  k.cyl(3.45, 1.15, -1.7, 0.17, 1.35, C.copper, { rz: 0.75, rx: -0.5, r2: 0.12 });
  k.ring(3.45, 1.15, -1.7, 0.18, 0.03, C.gold, { rz: 0.75, rx: -0.5 });
  if (s >= 1) { k.ball(-3.3, 1.25, -4.6, 0.52, 0.52, 0.52, 0x4a6fb0, { t: "night", uv: [2, 1] }); k.ring(-3.3, 1.25, -4.6, 0.64, 0.035, C.gold, { rz: 0.5 }); k.lathe(-3.3, 0, -4.6, [[0.4, 0], [0.12, 0.14], [0.1, 0.72]], C.dark); }
  if (s >= 2) { k.lathe(3.4, 0, -4.8, [[0.5, 0], [0.55, 0.5], [0.45, 1.0], [0.18, 1.2]], 0x5a4a52, { seg: 20 }); k.ball(3.25, 0.55, -4.32, 0.2, 0.2, 0.1, 0xff9a3c, { g: 1 }); k.cyl(3.4, 1.2, -4.8, 0.12, 3.6, 0x5a4a52); teapot(k, 3.4, 1.18, -4.45, 0.17, 0xb4553a); o.steam.push({ x: 3.6, y: 1.6, z: -4.4, size: 0.2, rise: 1, n: 3 }); }
  if (s >= 3) for (let i = 0; i < 7; i++) { const a = i * 0.9; k.with({ move: SWING, pivot: [0, h, -2.4] }, () => k.ball(1.3 * Math.sin(a), 3.75 + 0.12 * Math.cos(i * 2), -2.4 + 0.8 * Math.cos(a), 0.12 + 0.04 * (i % 3), 0.12 + 0.04 * (i % 3), 0.12 + 0.04 * (i % 3), [0xffd890, 0xe8663a, 0x7fb3c4, 0xd7c2f0][i % 4], { g: 0.7 })); }
  k.surface((u, v) => [(u - 0.5) * 3.6, 0.02, -0.3 - 2.4 * v], 1, 1, C.white, { t: "carpet", uv: [1, 1] });
  lantern(k, o, -2.3, 3.5, -2.6, 0.3, 0xffc877, 1.1, h - 0.4);
  lantern(k, o, 2.3, 3.5, -2.6, 0.3, 0xffb765, 1.1, h - 0.4);
  o.lamps.push([0, 2.6, -5.6, 0.9], [0, 2, -2, 0.7]);
  o.work.push({ kind: "tortoise", x: 0, z: -4.95, ry: 0.05, act: "work" });
  o.seats.push({ x: -1.4, z: -1.5, ry: 2.6 }, { x: 1.4, z: -1.5, ry: -2.6 });
  cushion(k, -1.4, -1.5, C.teal); cushion(k, 1.4, -1.5, C.red);
  loft(k, o, 4.6, h, { bare: 1, seed: 2, stairs: 1 });
  k.panel(0, 4.6, Z + 0.03, 2 * X, h - 5, C.white, { t: "books", uv: [4, 1] });
}
export const rooms = [cellar, dock, pantry, hall, salon, kitchen, garden, baths, music, attic].map((fn, i) => (k, s, o, sides, alone, custom=false) => {
  // Rooms open run-down, and the first three milestones each repair a little.
  const from = k.p.length / 3, lamps = o.lamps.length, w = wear(s);
  fn(k, s, o, custom);
  dress(k, s, o, i, H[i]);
  ruin(k, o, i, H[i], w);
  age(k, o, from, lamps, w);
  if (!alone) wings(k, o, i, H[i], sides);
});
// One wing by itself. The bigger houses draw theirs apart, so each has its own
// lamps and only the one that changed is made again.
export const arm = (k, o, i, side, sides) => wings(k, o, i, H[i], sides, side);
export const BUILD = 3.1;
// The next floor before it opens: bamboo poles, tarps and crates.
export function scaffold(k, o, floor = 9) {
  const { l, r, d } = foot(floor), m = (l + r) / 2, w = r - l;
  k.box(m, -0.12, -d / 2, w, 0.1, d, 0xe0c090, { t: "pale" });
  k.box(m, -0.3, -d / 2, w + 0.3, 0.2, d + 0.2, 0x8c3b2d);
  for (const z of [-0.2, -d / 2, -d + 0.2]) for (let i = 0; i <= 6; i++) { const x = l + 0.2 + ((w - 0.4) * i) / 6; if (Math.abs(x) > X || z < -7) k.cyl(x, 0, z, 0.075, BUILD, 0xbfb060, { t: "bamboo" }); }
  for (const y of [1.35, 2.75]) {
    k.cyl(l, y, -d + 0.2, 0.06, w, 0xcdbf70, { rz: -Math.PI / 2 });
    for (const x of [l + 0.2, r - 0.2]) k.cyl(x, y, 0, 0.06, d, 0xcdbf70, { rx: -Math.PI / 2 });
  }
  // The side towers get their own braces, tarps, timber and lamps.
  for (const s of [-1, 1]) for (const { near, far } of spans(floor, s)) {
    const a = Math.min(near, far), b = Math.max(near, far), q = (a + b) / 2, t = b - a, slope = Math.atan2(t - 0.4, BUILD);
    k.box(q, -0.3, 0.12, t + 0.2, 0.26, 0.2, 0x8c3b2d);
    k.box(q, -0.05, 0.16, t + 0.3, 0.07, 0.24, C.gold);
    for (const x of [a + 0.15, q, b - 0.15]) k.cyl(x, 0, 0, 0.085, BUILD, 0xbfb060, { t: "bamboo" });
    for (const y of [0.75, 1.75, 2.85]) k.cyl(a, y, 0.08, 0.055, t, 0xcdbf70, { rz: -Math.PI / 2 });
    k.cyl(s > 0 ? a + 0.2 : b - 0.2, 0, 0.12, 0.05, Math.hypot(t - 0.4, BUILD), 0xcdbf70, { rz: -s * slope });
    cloth(k, q + s * t * 0.24, 2.8, 0.02, t * 0.42, 2, s > 0 ? "indigo" : "plain", s > 0 ? C.white : 0xe8c89a, { uv: [1, 1] });
    cloth(k, q, 2.8, -5.2, t * 0.94, 2.6, s > 0 ? "plain" : "indigo", s > 0 ? 0xe8c89a : C.white, { uv: [2, 1] });
    for (const [x, z, v] of [[-0.3, -2.6, 0.85], [-0.12, -2.9, 0.6]]) k.box(q + x * t, 0, z, v, v, v, C.honey, { t: "pale" });
    for (let i = 0; i < 5; i++) k.box(q + t * 0.1, i * 0.11, -3.6 + (i % 2) * 0.1, t * 0.5, 0.1, 0.3, i % 2 ? C.honey : C.wood);
    lantern(k, o, q - s * t * 0.18, 1.95, -0.7, 0.2, 0xffc877, 1.2, 2.85);
    o.stand.push({ x: q - s * t * 0.2, z: -1.7, ry: 0.3 });
  }
  for (let i = 0; i < 4; i++) cloth(k, l + w * (0.14 + i * 0.24), 2.72, -d + 0.1, w * 0.2, 2.1 + (i % 2) * 0.4, i % 2 ? "plain" : "indigo", i % 2 ? 0xe8c89a : C.white, { uv: [2, 1.5] });
  for (const x of [l + 0.1, r - 0.1]) k.at(x, 0, -d / 2, Math.PI / 2, 1, () => { for (const a of [-1, 1]) cloth(k, a * d * 0.23, 2.72, 0, d * 0.36, 2.3, a > 0 ? "indigo" : "plain", a > 0 ? C.white : 0xe8c89a, { uv: [2, 1.5] }); });
  k.surface((u, v) => [(u * 2 - 1) * X, 0, Z * v], 1, 1, 0xe0c090, { t: "pale", uv: [2, 1.5] });
  k.box(0, -0.42, 0.06, 2 * X + 0.5, 0.42, 0.24, 0x8c3b2d);
  for (const z of [-0.2, -3.4, -6.7]) for (let i = 0; i < 5; i++) k.cyl(-4.4 + i * 2.2, 0, z, 0.075, BUILD, 0xbfb060, { t: "bamboo" });
  for (const y of [1.35, 2.75]) for (const z of [-0.2, -6.7]) k.cyl(-4.7, y, z + 0.1, 0.06, 9.4, 0xcdbf70, { rz: -Math.PI / 2 });
  for (const a of [-1, 1]) k.cyl(a * 4.3, 0, -0.1, 0.05, 3.5, 0xcdbf70, { rz: a * 0.68 });
  cloth(k, -2.7, 2.72, -6.5, 3.2, 2.5, "indigo", C.white, { uv: [2, 1.5] });
  cloth(k, 2.5, 2.72, -6.5, 3.6, 2.2, "plain", 0xe8c89a);
  for (const [x, z, q] of [[-3.3, -4.6, 0.9], [-2.4, -4.9, 0.6], [3.4, -4.4, 0.8], [3.3, -4.4, 0.5]]) k.box(x, q === 0.5 ? 0.8 : 0, z, q, q, q, C.honey, { t: "pale" });
  for (let i = 0; i < 6; i++) k.box(1.4, i * 0.11, -5.2 + (i % 2) * 0.1, 2.0, 0.1, 0.3, i % 2 ? C.honey : C.wood);
  lantern(k, o, 0, 1.9, -1.6, 0.24, 0xffc877, 1.2, 2.75);
  o.work.push({ kind: "potling", x: -1.2, z: -3.2, ry: 1, act: "carry", to: [2.4, -3] });
}
// Ridge roof with upturned corners, a chimney and strings of lanterns.
export function roof(k, o, floor = 9) {
  if (house && floor) return crown(k, o, floor);
  if (REACH[floor]) shoulders(k, REACH[floor], DEEP[floor], floor === 1 ? [1] : [-1, 1]);
  const e = X + 1.35, top = 5, c = DEEP[floor] / 2;
  k.box(0, -0.42, 0.06, 2 * X + 0.5, 0.42, 0.24, 0x8c3b2d);
  k.box(0, -0.08, 0.14, 2 * X + 0.7, 0.12, 0.36, C.gold);
  const f = (u, v) => { const s = u * 2 - 1; return [s * (e - 1.5 * (1 - v)), top * Math.pow(1 - v, 1.35) + 0.5 * Math.pow(Math.abs(s), 4) * v + 0.24 * Math.pow(Math.abs(s), 3) * (1 - v) - 0.06, -c + (c + 1.05) * v]; };
  k.surface(f, 28, 12, C.white, { t: "tiles", uv: [8, 3.2], out: 1, two: 1, flip: 1 });
  for (const a of [-1, 1]) k.surface((u, v) => { const [x, y, z] = f(a > 0 ? 1 : 0, v); return [x + a * 0.02, y, z - u * 2 * (z + c)]; }, 2, 12, C.white, { t: "tiles", uv: [4, 3], out: 1, two: 1 });
  const line = (v, dy = 0) => Array.from({ length: 21 }, (_, i) => { const p = f(i / 20, v); return [p[0], p[1] + dy, p[2]]; });
  k.tube(line(0, 0.1), 0.2, 0x2c5c58, { out: 1 });
  k.tube(line(0, 0.31), 0.09, C.gold, { out: 1 });
  k.tube(line(1, -0.1), 0.11, C.deep, { out: 1 });
  for (let i = 0; i <= 22; i++) { const p = f(i / 22, 1); k.ball(p[0], p[1], p[2] + 0.03, 0.13, 0.13, 0.13, i % 2 ? 0x3f7468 : C.gold, { out: 1 }); }
  for (const a of [0, 1]) k.tube(Array.from({ length: 11 }, (_, i) => { const p = f(a, i / 10); return [p[0], p[1] + 0.1, p[2]]; }), 0.13, 0x2c5c58, { out: 1 });
  // The far slope, closed with the same trim.
  k.surface((u, v) => { const p = f(1 - u, v); return [p[0], p[1], -2 * c - p[2]]; }, 28, 12, C.white, { t: "tiles", uv: [8, 3.2], out: 1, two: 1, flip: 1 });
  const far = Array.from({ length: 21 }, (_, i) => { const p = f(i / 20, 1); return [p[0], p[1] - 0.1, -2 * c - p[2]]; });
  k.tube(far, 0.11, C.deep, { out: 1 });
  far.forEach(([x, y, z], i) => k.ball(x, y + 0.1, z - 0.03, 0.13, 0.13, 0.13, i % 2 ? 0x3f7468 : C.gold, { out: 1 }));
  // A dormer with the house crest, and curling fish on the ridge.
  k.surface((u, v) => { const x = (u * 2 - 1) * 1.75, q = Math.abs(u * 2 - 1); return [x, 1.62 + 0.95 * Math.pow(Math.cos(q * 1.5), 1.2) + 0.16 * q * q * q, 0.1 - 4 * v + 0.35]; }, 20, 3, C.white, { t: "tiles", uv: [4, 2], out: 1, two: 1 });
  k.tube(Array.from({ length: 17 }, (_, i) => { const q = Math.abs(i / 8 - 1); return [(i / 8 - 1) * 1.75, 1.58 + 0.95 * Math.pow(Math.cos(Math.min(1, q) * 1.5), 1.2) + 0.16 * q * q * q, 0.47]; }), 0.1, C.gold, { out: 1 });
  k.cyl(0, 1.75, 0.1, 0.52, 0.2, C.cream, { rx: Math.PI / 2, g: 0.75, t: "lacquer", seg: 24, uv: [1, 1], out: 1 });
  k.box(0, 0.95, 0.05, 2.7, 0.75, 0.2, 0x8c3b2d, { out: 1 });
  for (const a of [-1, 1]) k.with({ out: 1 }, () => { const x = a * (e - 1.85); k.tube([[x, 5.2, -c], [x + a * 0.28, 5.7, -c], [x - a * 0.1, 6.2, -c], [x - a * 0.42, 6.45, -c]], 0.17, C.gold); k.cut(x - a * 0.42, 6.4, -c - 0.06, [[0, 0], [-0.24, 0.34], [0, 0.24], [0.24, 0.34]], 0.12, C.gold); });
  k.cyl(2.2, 2.6, -4.2, 0.42, 3.6, 0xa8604a, { t: "rock", out: 1 });
  k.cyl(2.2, 6.2, -4.2, 0.56, 0.22, C.dark, { out: 1 });
  k.lathe(2.2, 6.55, -4.2, [[0.7, 0], [0.4, 0.2], [0.03, 0.55]], 0x3f7f73, { t: "tiles", uv: [4, 1], out: 1 });
  for (const a of [0, 1.57, 3.14, 4.71]) k.cyl(2.2 + 0.36 * Math.sin(a), 6.4, -4.2 + 0.36 * Math.cos(a), 0.04, 0.2, C.dark, { out: 1 });
  o.steam.push({ x: 2.2, y: 6.6, z: -4.2, size: 0.85, rise: 4.2, n: 9, speed: 0.09, wide: 0.2 });
  for (let i = 0; i < 8; i++) { const x = -5 + i * 1.43; lantern(k, i % 3 ? { lamps: [] } : o, x, -0.85 + 0.5 * Math.pow(Math.abs(x / 5.95), 4), 0.98, 0.2, i % 2 ? 0xff9a6a : 0xffc877, 1.2, 0 + 0.5 * Math.pow(Math.abs(x / 5.95), 4)); }
}
// The island the tower stands on, with a landing for the boats.
export function cliff(k, o) {
  island(k, o);
  for (let i = 0; i < 7; i++) { const x = (-9 + i * 3) * SPREAD, y = -2.2 - (i % 3) * 0.9; lantern(k, i % 2 ? { lamps: [] } : o, x, y, face(x, y) + 1, 0.22, i % 2 ? 0xff9a6a : 0xffc877, 1.2, y + 0.7); }
  // The landing, with steps up to the door and a tall red gate.
  const y = 6.72;
  k.with({ out: 1 }, () => {
    k.box(-7.95, y - 0.16, -2.45, 6.7, 0.22, 4.8, C.white, { t: "floor" });
    for (const x of [-10.8, -8.9, -7, -5.2]) for (const z of [-0.3, -4.6]) k.cyl(x, 1.5, z, 0.13, 5.2, C.dark);
    if (house) return gate(k, y);
    for (const x of [-10.2, -6.6]) { k.cyl(x, y, -4.6, 0.2, 4.4, C.red); k.cyl(x, y, -4.6, 0.28, 0.4, C.dark); }
    k.tube([[-11.3, y + 4.75, -4.6], [-10, y + 4.5, -4.6], [-6.8, y + 4.5, -4.6], [-5.5, y + 4.75, -4.6]], 0.22, C.red);
    k.box(-8.4, y + 3.55, -4.6, 4.4, 0.24, 0.24, C.red);
  });
  // A red runner leads from the boats to the door.
  k.box(-7.75, y + 0.05, -1.95, 6.2, 0.03, 1.9, C.red);
  for (const a of [-1, 1]) k.box(-7.75, y + 0.055, -1.95 + a * 0.86, 6.2, 0.035, 0.09, C.gold);
  if (!house) k.panel(-8.4, y + 3.62, -4.4, 0.9, 0.9, C.white, { t: "lacquer", out: 1 });
  for (const x of [-10.8, -9.1, -7.6]) { k.box(x, y, -0.2, 0.09, 1.9, 0.09, C.red); k.box(x, y + 1.9, -0.1, 0.55, 0.08, 0.08, C.red); lantern(k, o, x, y + 1.25, 0, 0.2, 0xffc877, 1.2, y + 1.9); }
  for (let i = 0; i < 3; i++) k.with({ out: 1 }, () => jar(k, -9.4 + i * 0.75, y, -4.55, 0.3, 0.8, [C.indigo, 0x7a4632, C.teal][i]));
  for (const [x, r] of [[-9.6, -0.4], [-6.2, 0.4]]) o.stand.push({ x, y, z: -3.7, ry: r });
}
// A paper-sailed boat that floats in on the mist.
export function boat(k) {
  k.surface((u, v) => { const s = u * 2 - 1, w = 0.72 * Math.pow(1 - Math.pow(Math.abs(s), 2.6), 0.6), a = v * Math.PI; return [s * 1.7, -0.45 * Math.sin(a) * (1 - 0.4 * s * s) + 0.62 * Math.pow(Math.abs(s), 3), Math.cos(a) * w]; }, 22, 10, 0xa8573a, { t: "dark", uv: [3, 2], out: 0.6, two: 1 });
  k.box(0, -0.12, 0, 2.3, 0.07, 0.95, C.honey, { t: "pale" });
  k.cyl(-0.25, -0.1, 0, 0.055, 3.1, C.wood);
  k.surface((u, v) => [-0.2 + 0.42 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI) + 0.06, 0.75 + 2.05 * v, (u - 0.5) * (1.9 - 0.5 * v)], 10, 10, C.white, { t: "waves", uv: [1, 1.2], two: 1, g: 0.18 });
  k.with({}, () => { k.tube([[1.55, 0.45, 0], [1.75, 1.1, 0], [1.5, 1.35, 0]], 0.03, C.dark); k.ball(1.5, 1.05, 0, 0.17, 0.21, 0.17, 0xffc877, { g: 1, t: "paper", uv: [1, 1] }); });
}
// A teacup gondola that lifts guests between floors.
export function gondola(k) {
  k.lathe(0, 0, 0, [[0.28, 0], [0.5, 0.12], [0.62, 0.42], [0.66, 0.66]], C.cream, { two: 1, t: "plain" });
  k.ring(0, 0.66, 0, 0.66, 0.035, C.gold);
  k.ring(0, 0.34, 0, 0.6, 0.03, 0x4a86a0);
  k.lathe(0, -0.08, 0, [[0.2, 0], [0.75, 0.06], [0.8, 0.12]], C.cream, { two: 1 });
  for (const a of [-1, 1]) k.tube([[a * 0.62, 0.62, 0], [a * 0.5, 1.9, 0], [0, 2.5, 0]], 0.022, C.gold);
  k.ball(0, 2.5, 0, 0.09, 0.09, 0.09, C.gold);
}
