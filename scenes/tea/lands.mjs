// What makes each teahouse's rock its own. `profile` is the outline of the main
// rock at a height, and `scenery` adds what stands around it:
// 0 a narrow sea cliff with stacks, 1 a jagged snowy ridge, 2 a low crescent
// around a lagoon, 3 a floating rock that tapers to a point.
// Boats come in high on the front left, so nothing tall goes there.
import { BOB, LEAF } from "./kit.mjs";
import { C, lantern, tau, tree } from "./parts.mjs";
import { ROCK, house } from "./style.mjs";
import { palm } from "./houses.mjs";
// How far the island house's lagoon reaches. The painted sky starts at its edge.
export const LAGOON = 400;
export const TOP = 6.6, FLOOR = -0.42, { w: W, b: B, end: END } = ROCK;
const ramp = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const upper = [TOP, 6, 5, 4, 3, 2, 1, 0.2, FLOOR, -1.4, -2.4, -3.4];
export const rows = [...upper, ...[
  [-4.5, -5.7, -7, -8.5, -10.2, -12.2, -14.5, -17.5, -21, -25, -29, END],
  [-4.5, -5.7, -7, -8.5, -10.2, -12.2, -14.5, -17.5, -21, END],
  [-4.4, -5.4, END],
  [-4.5, -5.7, -7, -8.5, -10.2, -12.2, -14.5, -17.5, -21, -24.5, -27.5, -30, END],
][house]];
// How rough the sides are.
export const ROUGH = [1.3, 1.75, 0.6, 1.45][house];
// Nothing narrows above here, so the cellar always fits inside.
const neck = (y) => (house === 3 ? Math.pow(Math.max(0.0004, 1 - ramp((-1.2 - y) / (-1.2 - END) * 0.93 + 0.0)), 0.8) : 1);
export function profile(y) {
  const d = TOP - y, low = Math.max(0, FLOOR - y), q = neck(y), mid = (0.3 - B) / 2;
  if (house === 0) { const waist = 4.2 * ramp((d - 2) / 13) - 6.5 * ramp((d - 20) / 22); return { wide: W - waist, front: 0.3 + Math.min(low, 3) * 0.2 - Math.max(0, waist) * 0.5, back: -B + waist }; }
  if (house === 1) return { wide: W + d * 0.3, front: 0.3 + low * 0.3 + 0.05 * Math.max(0, -y - 4) ** 1.3, back: -B - d * 0.3 };
  if (house === 2) { const sand = Math.max(0, 1.5 - y); return { wide: W + d * 0.1 + sand * 0.75, front: 0.3 + low * 1.05, back: -B - d * 0.1 - sand * 0.75 }; }
  return { wide: W * q, front: mid + (0.3 + low * 0.12 - mid) * q, back: mid - (B + mid) * q };
}
// A pine or bush clinging to a small rock, whatever suits the place.
const crag = (k, x, y, z, r, h, c, o = {}) => k.surface((u, v) => {
  const a = u * tau, n = 1 + 0.2 * Math.sin(a * 3 + x) + 0.13 * Math.sin(a * 7 + v * 6 + z) + 0.1 * Math.sin(v * 17 + a * 2), q = r * (o.shape ? o.shape(v) : Math.pow(1 - v, 0.85)) * n;
  return [x + Math.sin(a) * q + (o.lean || 0) * v * v, y + h * v + 0.35 * Math.sin(a * 5 + x) * Math.sin(v * Math.PI), z + Math.cos(a) * q];
}, 26, 13, c, { t: "rock", uv: [5, 3], out: 1, two: 1, id: 0.37, ...o });
const scenes = [
  (k, o) => {
    // Sea stacks the waves cut loose, with a pine on each and a lamp on one.
    for (const [x, z, r, h, lean] of [[-19.5, -9, 3.4, 25, -1.2], [20.5, -5, 3, 21, 1], [24.5, -13, 2.2, 14.5, 0.4], [-24, -15, 2.3, 15, -0.6]]) {
      const top = END + h;
      crag(k, x, END, z, r, h, 0xb0a6ac, { lean, shape: (v) => 1.15 - 0.62 * ramp(v * 1.5) + 0.12 * ramp((v - 0.75) * 4) - 0.65 * ramp((v - 0.94) * 16) });
      k.ball(x + lean, top - 0.1, z, r * 0.74, 0.5, r * 0.7, 0x7da058, { t: "leaves", uv: [2, 1], out: 1, grad: 0xb0ca6c });
      tree(k, x + lean, top + 0.2, z, 2.6 + (h % 3) * 0.5, h > 20 ? 0x3f7560 : 0x5d8a5b, { bend: lean * 0.7, out: 1, top: 0x9ec28a });
      for (let i = 0; i < 8; i++) k.ball(x + Math.sin(i * 0.8) * r * 1.35, END + 0.2, z + Math.cos(i * 0.8) * r * 1.35, 0.8, 0.4, 0.7, 0xe4f4f2, { g: 0.12, out: 1, seg: 8 });
    }
  },
  (k) => {
    // Teeth of the ridge: sharp edges running down from each tip, with snow lying
    // between them. The tall ones stand behind the house.
    const tooth = (x, z, r, h, lean, n) => {
      const at = (u, v, out = 0) => {
        const a = u * tau, edge = Math.abs(Math.sin(a * 2.5 + n)), rib = Math.abs(Math.sin(a * 5.5 + n * 2 + v * 2)), q = r * Math.pow(1 - v, 1.12) * (0.62 + 0.42 * edge + 0.16 * rib + 0.1 * Math.sin(v * 13 + a * 3 + n)) + out;
        return [x + Math.sin(a) * q + lean * v * v, 0.5 + h * v + out * 0.5, z + Math.cos(a) * q];
      };
      k.surface((u, v) => at(u, v), 40, 16, 0x8a90a8, { t: "rock", uv: [5, 4], out: 1, two: 1, id: 0.37 });
      k.surface((u, v) => at(u, 0.34 + 0.2 * Math.abs(Math.sin(u * 23 + n)) + 0.12 * Math.sin(u * 51) + (1 - 0.34 - 0.2 * Math.abs(Math.sin(u * 23 + n)) - 0.12 * Math.sin(u * 51)) * v, 0.16), 60, 10, 0xf6faff, { out: 1, two: 1, id: 0.52 });
    };
    for (const [i, [x, z, r, h, lean]] of [[-30, -21, 9, 27, -1.5], [-20, -31, 10, 37, 1.5], [30.5, -19, 8.5, 25, 1.6], [21, -31, 10.5, 34, -1], [1, -36, 11, 30, 0], [34, -8, 6, 15, 1.2], [-35.5, -11, 5.5, 13, -1.4], [36, 0, 4.5, 8.5, 0.8], [-11, -35, 7, 21, -1], [12, -36, 7, 24, 1]].entries()) tooth(x, z, r, h, lean, i * 1.7);
  },
  (k, o) => {
    // The lagoon, held between two sandy arms that curl around the front.
    const SEA = END + 0.9;
    k.disc(0, SEA, -9, LAGOON, 0x3fc4c6, { liquid: 1, uv: [76, 76], out: 1, g: 0.14 });
    k.disc(0, SEA + 0.05, 14, 25, 0x7ae6da, { liquid: 1, uv: [7, 7], out: 1, g: 0.2 });
    for (const s of [-1, 1]) {
      const at = (v) => { const a = 0.15 + v * 1.18; return [s * (W + 3.5) * Math.cos(a) * (1 - 0.06 * v), -5 + 39 * Math.sin(a)]; };
      k.surface((u, v) => {
        const [x, z] = at(v), [x2, z2] = at(v + 0.01), l = Math.hypot(x2 - x, z2 - z), q = (u - 0.5) * 2, r = 6.2 * Math.pow(1 - v, 0.55) + 0.4;
        const high = (2.6 * Math.pow(1 - v, 1.5) + 1.3 * Math.pow(1 - v, 0.4)) * Math.pow(Math.max(0, 1 - q * q), 0.85) * (1 + 0.22 * Math.sin(v * 17 + s) + 0.1 * Math.sin(v * 41 + q * 5));
        return [x + ((z2 - z) / l) * q * r, SEA - 0.5 + high, z - ((x2 - x) / l) * q * r];
      }, 14, 44, 0xf3e2bf, { t: "plain", uv: [6, 8], out: 1, two: 1, grad: 0x8cc06a, gradY: [SEA + 0.7, SEA + 1.7] });
      for (const [v, h] of [[0.12, 6], [0.3, 5], [0.46, 5.6], [0.63, 4.2]]) { const [x, z] = at(v); palm(k, x + s * 1.2, SEA + 1.4 * (1 - v), z, h, s * (1.2 + v)); }
      for (let i = 0; i < 15; i++) { const v = i / 16, [x, z] = at(v), q = 1.1 - 0.5 * v; k.ball(x + s * 1.8 * Math.sin(i * 2.3), SEA + 2.4 * (1 - v), z + 1.6 * Math.cos(i * 1.7), q * 1.3, q * 0.75, q, i % 3 ? 0x5cb04e : 0xe6dac6, { t: i % 3 ? "leaves" : "rock", uv: [2, 1], out: 1, seg: 9, ...(i % 3 && { grad: 0xc8ec7a }) }); }
      for (let i = 0; i < 26; i++) { const [x, z] = at(i / 25), r = 6.2 * Math.pow(1 - i / 25, 0.55) + 1; k.ball(x - s * r * 0.82, SEA + 0.04, z - r * 0.5, 1.3, 0.1, 0.9, 0xf2fffb, { out: 1, seg: 8, g: 0.16 }); }
    }
    // A stone arch where the right arm runs into the sea.
    const [ax, az] = [W - 5.5, 17];
    k.tube([[ax - 4.6, SEA - 1, az + 1], [ax - 4.2, SEA + 3.6, az + 0.6], [ax - 0.6, SEA + 6.4, az], [ax + 3.2, SEA + 4.6, az - 0.5], [ax + 4.4, SEA - 1, az - 1]], 1.25, 0xe6dac6, { t: "rock", uv: [2, 5], out: 1, seg: 11, n: 34 });
    for (const [q, h, r] of [[-3.9, 3.9, 1.6], [-0.6, 7.1, 2.1], [2.7, 5.4, 1.5]]) k.ball(ax + q, SEA + h, az, r, 0.7, 1.5, 0x6cb04e, { t: "leaves", uv: [2, 1], out: 1, grad: 0xc8ec7a });
    for (const q of [-4.6, 4.4]) for (let i = 0; i < 6; i++) k.ball(ax + q + Math.sin(i) * 1.7, SEA - 0.1, az + Math.cos(i) * 1.5, 0.9, 0.7, 0.8, 0xe6dac6, { t: "rock", out: 1, seg: 8 });
    // Huts on stilts, joined by a boardwalk from the shore.
    const huts = [[12.5, 9.5, 0.25], [18.8, 7.4, -0.25], [-22, 13.5, 0.35]], deck = SEA + 2.1;
    for (const [x, z, ry] of huts) k.at(x, deck, z, ry, 1, () => k.with({ out: 1 }, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) { k.cyl(a * 1.7, -3, b * 1.5, 0.12, 3.1, C.wood, { t: "dark" }); k.cyl(a * 1.3, 0.1, b * 1.1, 0.09, 1.75, C.wood); }
      k.box(0, -0.05, 0, 4.2, 0.18, 3.8, C.white, { t: "floor" });
      k.box(0, 0.12, -0.35, 2.7, 1.6, 2, C.white, { t: "pale" });
      k.panel(-0.35, 0.14, 0.67, 0.9, 1.35, C.white, { t: "shoji", uv: [1, 1], g: 0.6 });
      k.panel(0.75, 0.6, 0.67, 0.7, 0.7, 0xffc877, { t: "shoji", uv: [1, 1], g: 0.75 });
      k.lathe(0, 1.55, -0.2, [[2.75, 0], [2.6, 0.16], [1.35, 1.15], [0.2, 2.05], [0.03, 2.3]], 0xd9b878, { two: 1, raw: 1, seg: 20 });
      for (let i = 0; i < 14; i++) k.ball(2.7 * Math.sin(i * 0.449), 1.55, -0.2 + 2.7 * Math.cos(i * 0.449), 0.32, 0.16, 0.3, i % 2 ? 0xc49a58 : 0xe8cc92, { seg: 7 });
      for (const a of [-1, 1]) k.box(a * 1.95, 0.55, 0.2, 0.07, 0.07, 3.2, C.red);
      lantern(k, { lamps: [] }, 1.35, 1, 1.35, 0.2, 0xff9a6a, 1.2, 1.7);
    }));
    for (const [x, z] of huts) o.lamps.push([x, deck + 1.3, z + 2.2, 0.8]);
    const walk = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.55), ry = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; k.box(x0 + (x1 - x0) * q, deck - 0.1, z0 + (z1 - z0) * q, 1.2, 0.1, 0.46, i % 2 ? C.honey : 0xc98f5a, { ry, out: 1 }); if (i % 4 === 0) for (const s of [-1, 1]) k.cyl(x0 + (x1 - x0) * q + s * 0.6 * Math.cos(ry), deck - 2.6, z0 + (z1 - z0) * q - s * 0.6 * Math.sin(ry), 0.07, 3.1, C.wood, { out: 1, seg: 6 }); } };
    walk(14, 1.5, 12.5, 7.7); walk(14.6, 9, 16.8, 8);
  },
  (k, o) => {
    // The point the rock comes to, hung with crystals.
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4, y = -5 - ((i * 3.1) % 22), p = profile(y), z0 = (p.front + p.back) / 2, x = Math.sin(a) * p.wide * 0.8, z = z0 + Math.cos(a) * ((p.front - p.back) / 2) * 0.8, l = 1.6 + (i % 4) * 0.7;
      k.lathe(x, y - l, z, [[0.02, 0], [0.34, l * 0.55], [0.42, l * 0.8], [0.2, l * 1.1]], i % 3 ? 0x8ff0ff : 0xc9a8ff, { raw: 1, seg: 6, out: 1, g: 0.75, rz: 0.2 * Math.sin(i) });
    }
    // Pieces that broke off and never fell.
    for (const [i, [x, y, z, r]] of [[-33, -7, -4, 2.6], [31.5, -9, 1, 3], [-22, -19, 1, 2], [20, -21, -3, 2.3], [37, 1, -11, 1.8], [-38, 0.5, -14, 2], [10.5, -25.5, 1, 1.4], [-12, -27, -8, 1.5], [29, -17, -14, 1.7], [-29.5, -14, -14, 1.6]].entries()) k.with({ move: BOB, pivot: [x, y, z] }, () => {
      k.lathe(x, y - r * 1.9, z, [[0.05, 0], [r * 0.3, r * 0.5], [r * 0.72, r * 1.25], [r, r * 1.8], [r * 0.86, r * 2.02], [0.05, r * 2.08]], i % 2 ? 0x8f86b0 : 0xa098c4, { t: "rock", uv: [3, 2], out: 1, raw: 1, seg: 9, ry: i });
      k.ball(x, y + r * 0.12, z, r * 0.92, r * 0.16, r * 0.92, 0x7da058, { t: "leaves", uv: [2, 1], out: 1, grad: 0xb8f0f0 });
      for (let j = 0; j < 3; j++) k.lathe(x + Math.sin(j * 2.1) * r * 0.4, y - r * 2.1, z + Math.cos(j * 2.1) * r * 0.4, [[0.02, 0], [0.16, r * 0.5], [0.08, r * 0.9]], 0x8ff0ff, { raw: 1, seg: 5, out: 1, g: 0.8 });
      if (r > 1.9) for (let j = 0; j < 5; j++) k.ball(x + 0.7 * Math.sin(j * 1.3), y + r * 0.9 + 0.3 * Math.cos(j * 2), z + 0.6 * Math.cos(j * 1.3), 0.85, 0.55, 0.75, 0x9a7acb, { t: "leaves", uv: [2, 1], out: 1, grad: 0xe0c8ff, seg: 9 });
      if (r > 1.9) k.cyl(x, y + 0.1, z, 0.16, r * 0.8, C.dark, { out: 1 });
      else k.ball(x, y + r * 0.75, z, 0.34, 0.34, 0.34, 0xffd98a, { g: 1, out: 1 });
    });
  },
];
export const scenery = (k, o) => scenes[house](k, o);
