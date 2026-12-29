// What only the snow lodge and the island house have: their roofs, the great
// centerpiece of each hall, extra furniture, and the land around them.
import { BOB, CLOTH, LEAF, SWING } from "./kit.mjs";
import { C, X, Z, basket, cloth, cup, cushion, fire, jar, lantern, noren, post, rail, shelf, tau, teapot, tree } from "./parts.mjs";
import { DEEP, REACH, ROCK, house } from "./style.mjs";
const GAP = 6.45, STRAW = 0xb39a72, SNOW = 0xf6faff, ICE = 0xcfe8f6;
const quiet = { lamps: [], steam: [], seats: [], stand: [] };

// --- Shared bits -------------------------------------------------------------
export function mound(k, x, y, z, r, h = 0.3) {
  k.ball(x, y, z, r, r * h, r * 0.85, SNOW, { id: 0.52 });
}
export function icicles(k, x0, x1, y, z, n, o = {}) {
  for (let i = 0; i < n; i++) { const l = 0.18 + ((i * 0.37) % 0.42); k.lathe(x0 + ((x1 - x0) * (i + 0.5)) / n, y - l, z, [[0.002, 0], [0.028, l * 0.6], [0.05, l]], ICE, { seg: 6, raw: 1, g: 0.25, ...o }); }
}
export function bamboo(k, x, z, y, h, lean = 0, snow = 1) {
  k.tube([[x, y, z], [x + lean * 0.3, y + h * 0.5, z], [x + lean, y + h, z]], 0.13, snow ? 0x7fa680 : 0x9cc06a, { out: 1, seg: 7, n: 8, move: LEAF, pivot: [x, y, z] });
  for (let i = 1; i < 7; i++) k.ring(x + lean * Math.pow(i / 7, 1.6), y + (h * i) / 7, z, 0.135, 0.022, 0x5a7f66, { out: 1 });
  for (let i = 0; i < 6; i++) {
    const q = 0.5 + i * 0.09, a = i * 2.3 + x, bx = x + lean * q * q + Math.cos(a) * 0.55, by = y + h * q, bz = z + Math.sin(a) * 0.45;
    for (let j = 0; j < 3; j++) k.ball(bx + 0.24 * (j - 1), by - 0.14 * j, bz, 0.5, 0.1, 0.2, 0x4c7a60, { out: 1, seg: 7, ry: a, rz: 0.35 - j * 0.2, move: LEAF, pivot: [x, by, z], id: 0.6 });
    if (snow) k.ball(bx, by + 0.08, bz, 0.52, 0.14, 0.3, SNOW, { out: 1, seg: 8, move: LEAF, pivot: [x, by, z], id: 0.52 });
  }
}
export function palm(k, x, y, z, h, lean) {
  const top = [x + lean, y + h, z];
  k.tube([[x, y - 0.4, z], [x + lean * 0.12, y + h * 0.35, z], [x + lean * 0.5, y + h * 0.72, z], top], 0.16 + h * 0.012, 0xa88462, { out: 1, t: "dark", uv: [1, 6] });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * tau + x, l = 1.9 + 0.5 * Math.sin(i * 3);
    k.surface((u, v) => { const s = u, d = Math.sin(s * Math.PI) * 0.34 * (v - 0.5) * 2; return [top[0] + Math.cos(a) * l * s - Math.sin(a) * d, top[1] + 0.55 * Math.sin(s * 2.2) - 1.15 * s * s - Math.abs(v - 0.5) * 0.3, top[2] + Math.sin(a) * l * s + Math.cos(a) * d]; }, 8, 4, i % 2 ? 0x3f9a5c : 0x5cb868, { two: 1, out: 1, t: "leaves", uv: [3, 1], move: LEAF, pivot: top });
  }
  for (let i = 0; i < 3; i++) k.ball(top[0] + 0.2 * Math.sin(i * 2.1), top[1] - 0.16, top[2] + 0.2 * Math.cos(i * 2.1), 0.15, 0.17, 0.15, 0x8a5c3c, { out: 1 });
}
// A snow hut with a lamp and a pot inside.
export function snowhut(k, o, x, y, z, r, ry = 0) {
  k.at(x, y, z, ry, 1, () => {
    k.dome(0, 0, 0, r, r * 0.96, SNOW, { out: 1, id: 0.52 });
    k.cut(0, 0.02, r * 0.82, [[-r * 0.4, 0], [-r * 0.4, r * 0.34], [-r * 0.24, r * 0.6], [0, r * 0.68], [r * 0.24, r * 0.6], [r * 0.4, r * 0.34], [r * 0.4, 0]], r * 0.17, 0xffb050, { g: 1, smooth: false, out: 1 });
    k.tube([[-r * 0.44, 0, r], [-r * 0.44, r * 0.36, r], [-r * 0.25, r * 0.68, r * 0.97], [0, r * 0.78, r * 0.94], [r * 0.25, r * 0.68, r * 0.97], [r * 0.44, r * 0.36, r], [r * 0.44, 0, r]], r * 0.09, SNOW, { n: 30, out: 1, id: 0.52 });
    k.lathe(0, 0, r * 1.02, [[r * 0.13, 0], [r * 0.16, r * 0.1], [r * 0.08, r * 0.2]], 0x8c4a3a, { out: 1 });
  });
  o.lamps.push([x + Math.sin(ry) * r * 1.4, y + r * 0.5, z + Math.cos(ry) * r * 1.4, 0.7]);
}
// A guardian for a roof or a gate: half lion, half dog.
function lion(k, x, y, z, s, ry) {
  const c = 0xc65a3c, m = 0xf2e6d2;
  k.at(x, y, z, ry, s, () => k.with({ out: 1 }, () => {
    k.box(0, 0, 0, 1.1, 0.22, 1.3, m, { t: "rock" });
    k.ball(0, 0.62, -0.2, 0.42, 0.46, 0.5, c); k.ball(0, 0.85, 0.14, 0.34, 0.44, 0.3, c);
    for (const a of [-1, 1]) { k.cyl(a * 0.24, 0.2, 0.34, 0.12, 0.62, c); k.ball(a * 0.24, 0.27, 0.44, 0.15, 0.1, 0.19, c); k.ball(a * 0.34, 0.36, -0.28, 0.2, 0.22, 0.34, c); }
    for (let i = 0; i < 11; i++) { const a = i * 0.571; k.ball(0.38 * Math.sin(a), 1.4 + 0.36 * Math.cos(a), 0.12, 0.15, 0.15, 0.16, i % 2 ? m : 0xe8c890, { seg: 8 }); }
    k.ball(0, 1.4, 0.3, 0.33, 0.3, 0.28, c); k.ball(0, 1.28, 0.54, 0.22, 0.14, 0.14, c); k.ball(0, 1.36, 0.66, 0.07, 0.05, 0.04, 0x5a2a2c);
    k.box(0, 1.17, 0.5, 0.3, 0.09, 0.16, 0x7a2430); for (const a of [-1, 1]) { k.ball(a * 0.14, 1.5, 0.54, 0.07, 0.08, 0.04, m); k.ball(a * 0.14, 1.5, 0.575, 0.032, 0.045, 0.02, 0x20181c); k.ball(a * 0.3, 1.7, 0.16, 0.1, 0.13, 0.06, c); }
    k.tube([[0, 0.5, -0.6], [0, 0.95, -0.84], [0, 1.3, -0.62]], 0.12, m);
  }));
}

// --- Roofs -------------------------------------------------------------------
// One steep thatched roof, like hands in prayer. Its ends are full of lit windows.
function steep(k, o, cx, w, h, d, tall = 0) {
  const half = w / 2, over = 1.35, thick = 0.62;
  const edge = (v, q) => [v * (half + 1 - q * 0.5), h * (1 - v) + 0.5 * v * v - q * thick * (1.2 - v * 0.5)];
  for (const s of [-1, 1]) {
    for (const q of [0, 1]) k.surface((u, v) => { const [x, y] = edge(v, q); return [cx + s * x, y, over - u * (d + over * 2)]; }, 10, 10, q ? 0x9a8260 : C.white, { t: "tiles", uv: [d / 5, h / 5], out: 1, two: 1, id: 0.21 + q * 0.03 });
    // The cut ends of the straw, front, back and along the eaves.
    for (const z of [over, -d - over]) k.surface((u, v) => { const [x, y] = edge(v, u); return [cx + s * x, y, z]; }, 1, 14, 0xd9bf8c, { t: "tiles", uv: [0.3, 2], out: 1, two: 1 });
    k.surface((u, v) => { const [x, y] = edge(1, v); return [cx + s * x, y, over - u * (d + over * 2)]; }, 6, 1, 0xd9bf8c, { t: "tiles", uv: [d / 4, 0.3], out: 1, two: 1 });
  }
  // A bundled ridge, pinned with crossed poles.
  k.cyl(cx, h + 0.06, -d - over - 0.1, 0.46, d + over * 2 + 0.2, STRAW, { rx: Math.PI / 2, out: 1, t: "tiles", uv: [2, 4] });
  for (let i = 0; i <= Math.round(d / 2.1); i++) { const z = over - 0.5 - i * 2.1; for (const s of [-1, 1]) k.cyl(cx + s * 0.85, h - 0.75, z, 0.07, 1.95, C.wood, { rz: s * 0.86, out: 1 }); }
  k.surface((u, v) => { const a = (v - 0.5) * 2.2; return [cx + Math.sin(a) * 0.6, h + 0.12 + Math.cos(a) * 0.46 + 0.05 * Math.sin(u * 23), over + 0.1 - u * (d + over * 2 + 0.2)]; }, 20, 6, SNOW, { out: 1, two: 1, id: 0.52 });
  for (const [z, ry] of [[0.08, 0], [-d - 0.08, Math.PI]]) k.at(cx, 0, z, ry, 1, () => k.with({ out: 1 }, () => {
    const H = h - 0.75, span = (y) => (half - 0.1) * (1 - y / H);
    k.surface((u, v) => [(u * 2 - 1) * span(v * H), v * H, 0], 6, 8, 0xf6eee2, { t: "plaster", uv: [3, 3] });
    const step = 2.25, n = Math.floor((H - 0.9) / step);
    for (let r = 0; r < n; r++) {
      const y = 0.3 + r * step, wide = span(y + 1.7) - 0.28, m = Math.max(1, Math.floor((wide * 2) / (w > 26 ? 2 : 1.45))), ww = Math.min(1.9, (wide * 2) / m);
      k.box(0, y - 0.24, 0.1, span(y - 0.2) * 2, 0.2, 0.26, C.dark);
      k.box(0, y + 1.72, 0.08, span(y + 1.75) * 2, 0.12, 0.2, C.dark);
      for (let i = 0; i < m; i++) {
        const x = (i - (m - 1) / 2) * ww;
        k.panel(x, y + 0.1, 0.1, ww - 0.2, 1.55, C.white, { t: "shoji", uv: [1, 1], g: (i * 3 + r) % 5 === 3 ? 0.12 : 0.62 });
        for (const a of [-1, 1]) k.box(x + (a * (ww - 0.1)) / 2, y + 0.02, 0.12, 0.1, 1.72, 0.14, C.wood);
      }
      if (r === 0 && tall) { rail(k, -span(1) + 0.3, 0.95, span(1) - 0.3, 0.95, 0.02, 0.6); k.box(0, -0.12, 0.5, span(0) * 2, 0.14, 1.1, C.white, { t: "floor" }); }
      if (ry === 0) for (const a of [-1, 1]) lantern(k, r ? quiet : o, a * (span(y) - 0.35), y + 1.0, 0.75, 0.2, 0xffc877, 1.2, y + 1.7);
    }
    k.cyl(0, 0.3 + n * step + 0.35, 0.06, 0.42, 0.14, 0xffe0a0, { rx: Math.PI / 2, g: 0.9, t: "paper", uv: [1, 1] });
    for (const s of [-1, 1]) k.tube([[s * half * 0.98, 0.05, 0.16], [s * half * 0.5, H * 0.5, 0.16], [0, H, 0.16]], 0.13, C.dark, { seg: 6 });
  }));
  icicles(k, cx - half - 0.4, cx - half + 1.2, 0.62, over, 6, { out: 1 });
  icicles(k, cx + half - 1.2, cx + half + 0.4, 0.62, over, 6, { out: 1 });
}
// Four tiled slopes over a rectangle, turned up at the corners.
function hip(k, x0, x1, z0, z1, y, rise, over, inner, id) {
  const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, W = (x1 - x0) / 2 + over, D = (z1 - z0) / 2 + over, [iw, id2] = inner;
  const at = (side, u, v) => {
    // v runs from the eave up to the top edge.
    const w = W + (iw - W) * v, d = D + (id2 - D) * v, s = u * 2 - 1, yy = y + rise * Math.pow(v, 1.35) + 0.75 * Math.pow(Math.abs(s), 7) * Math.pow(1 - v, 3) - 0.1;
    return side === 0 ? [mx + s * w, yy, mz + d] : side === 1 ? [mx + w, yy, mz - s * d] : side === 2 ? [mx - s * w, yy, mz - d] : [mx - w, yy, mz + s * d];
  };
  for (let side = 0; side < 4; side++) {
    const long = side % 2 ? D : W;
    k.surface((u, v) => at(side, u, v), 22, 7, C.white, { t: "tiles", uv: [Math.round(long * 0.42), Math.max(1, Math.round((Math.min(D, W) - Math.min(iw, id2)) * 0.32))], out: 1, two: 1, id: id + side * 0.02 });
    const lip = Array.from({ length: 23 }, (_, i) => at(side, i / 22, 0));
    k.tube(lip.map(([a, b, c]) => [a, b - 0.1, c]), 0.11, 0x1f7a84, { out: 1, seg: 6 });
    for (let i = 0; i <= Math.round(long * 1.1); i++) { const [a, b, c] = at(side, i / Math.round(long * 1.1), 0); k.ball(a, b, c, 0.14, 0.14, 0.14, i % 3 ? 0xf2e6d2 : C.gold, { out: 1, seg: 7 }); }
    // White plaster runs up every corner.
    k.tube(Array.from({ length: 9 }, (_, i) => { const [a, b, c] = at(side, 1, i / 8); return [a, b + 0.12, c]; }), 0.17, 0xf6ecdc, { out: 1, seg: 7 });
  }
  return at;
}
function palace(k, o, floor) {
  const l = floor > 1 ? -X - REACH[floor] : -X, r = GAP + REACH[floor], d = DEEP[floor], m = (l + r) / 2, half = (r - l) / 2;
  const iw = half * 0.56, inn = Math.max(3.2, d * 0.27), y1 = 3.6;
  hip(k, l, r, -d, 0, 0, y1, 1.7, [iw, inn], 0.2);
  // A band of lit windows between the two roofs.
  k.box(m, y1 - 0.4, -d / 2, iw * 2, 3, inn * 2, 0xfff6e6, { t: "plaster", out: 1 });
  for (const [z, ry] of [[-d / 2 + inn, 0], [-d / 2 - inn, Math.PI]]) k.at(m, y1, z, ry, 1, () => k.with({ out: 1 }, () => {
    const n = Math.round(iw * 0.95);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * ((iw * 2 - 0.6) / n); k.panel(x, 0.35, 0.06, (iw * 2 - 0.6) / n - 0.42, 1.65, C.white, { t: "shoji", uv: [2, 1], g: i % 4 === 2 ? 0.2 : 0.65 }); k.box(x - (iw * 2 - 0.6) / n / 2, 0, 0.1, 0.24, 2.5, 0.24, C.red); }
    k.box(0, 2.1, 0.12, iw * 2 + 0.2, 0.24, 0.28, 0x8c3b2d); k.box(0, 0.12, 0.12, iw * 2 + 0.2, 0.18, 0.24, 0x8c3b2d);
  }));
  hip(k, m - iw, m + iw, -d / 2 - inn, -d / 2 + inn, y1 + 2.5, 5, 1.8, [iw * 0.72, 0.05], 0.4);
  const top = y1 + 7.4;
  k.box(m, top - 0.1, -d / 2, iw * 1.46, 0.42, 0.62, 0xf6ecdc, { out: 1 });
  k.box(m, top + 0.32, -d / 2, iw * 1.46, 0.2, 0.42, 0xc65a3c, { out: 1 });
  // A breaking wave in gold at each end of the ridge.
  for (const a of [-1, 1]) k.with({ out: 1 }, () => { const x = m + a * iw * 0.72; for (const [s, q] of [[1, 0], [0.66, 0.35]]) k.tube([[x, top + 0.1, -d / 2], [x + a * 0.5 * s, top + 1.1 * s, -d / 2 + q], [x + a * 0.1, top + 1.95 * s, -d / 2 + q], [x - a * 0.7 * s, top + 1.8 * s, -d / 2 + q], [x - a * 0.72 * s, top + 1.25 * s, -d / 2 + q], [x - a * 0.35 * s, top + 1.2 * s, -d / 2 + q]], 0.2 * s, C.gold, { n: 26 }); });
  // A swelling gable over the middle of the front.
  const cy = 1.15, line = (x) => cy + 1.9 * Math.pow(Math.cos((Math.min(1, Math.abs(x) * 1.08) * Math.PI) / 2), 1.7) + 0.55 * Math.pow(Math.abs(x), 5);
  k.with({ out: 1 }, () => {
    k.surface((u, v) => { const x = u * 2 - 1; return [x * 4.7, line(x), 2.35 - v * 5]; }, 30, 5, C.white, { t: "tiles", uv: [5, 2], two: 1, flip: 1 });
    k.surface((u, v) => { const x = u * 2 - 1; return [x * 4.3, cy - 0.4 + (line(x) - cy + 0.3) * v, 1.95]; }, 26, 2, 0xffffff, { t: "lacquer", uv: [2, 0.6], two: 1 });
    k.tube(Array.from({ length: 31 }, (_, i) => { const x = i / 15 - 1; return [x * 4.7, line(x) - 0.06, 2.42]; }), 0.16, C.gold, { n: 60 });
    k.cyl(0, cy + 0.95, 1.95, 0.62, 0.16, 0xffe0a0, { rx: Math.PI / 2, g: 0.9, t: "paper", uv: [1, 1] });
    k.ring(0, cy + 0.95, 2.08, 0.66, 0.08, C.gold, { rx: Math.PI / 2 });
  });
  for (const a of [-1, 1]) { lion(k, a * 4.9, 0.72, 1.0, 0.72, a * 0.35); }
  if (floor > 1) lion(k, l + 0.7, 1.2, -0.7, 0.72, -0.5);
  lion(k, r - 0.7, 1.2, -0.7, 0.72, 0.5);
  for (let i = 0; i < 12; i++) { const x = l - 0.8 + ((r - l + 1.6) * (i + 0.5)) / 12; if (Math.abs(x) > 5) lantern(k, i % 3 ? quiet : o, x, -1.0, 1.45, 0.24, i % 2 ? 0xff9a6a : 0xffc877, 1.2, -0.1); }
}
import { clouds } from "./atelier.mjs";
import { blocks, twins } from "./forms.mjs";
export function crown(k, o, floor) {
  k.box(0, -0.42, 0.06, 2 * X + 0.5, 0.42, 0.24, 0x8c3b2d);
  k.box(0, -0.08, 0.14, 2 * X + 0.7, 0.12, 0.36, C.gold);
  if (house === 3) return twins(k, o, floor);
  if (house === 2) return palace(k, o, floor);
  // One great roof covers the whole lodge, however wide it is so far.
  const d = DEEP[floor], [{ l, r }] = blocks(floor), m = (l + r) / 2, w = r - l + 1.4, h = Math.min(23, w * 0.82);
  steep(k, o, m, w, h, d, 1);
  // Smoke from the hearths finds its way out through the straw.
  for (const q of [0.25, 0.6]) o.steam.push({ x: m, y: h + 0.2, z: -d * q, size: 1, rise: 4.5, n: 7, speed: 0.08, wide: 0.6, a: 0.8 });
}
export const ROOF = [13, 26, 16, 22][house];

// --- Centerpieces ------------------------------------------------------------
// The lodge gathers around a sunken fire with an iron kettle hung over it.
export function hearth(k, s, o, h) {
  const z = -4.7, r = 0.82 + s * 0.035, IRON = 0x4a4650;
  for (const a of [-1, 1]) { k.box(a * 1.62, 0, z, 0.34, 0.4, 3.56, C.honey, { t: "pale" }); k.box(0, 0, z + a * 1.62, 2.9, 0.4, 0.34, C.honey, { t: "pale" }); }
  k.box(0, 0, z, 2.95, 0.26, 2.95, 0xcfc6bc, { t: "rock" });
  for (let i = 0; i < 9; i++) k.ring(0, 0.27, z, 0.6 + i * 0.09, 0.012, 0xe8e2d8, { id: 0.3 });
  fire(k, o, 0, 0.36, z + 0.1, 1.7);
  k.ball(0, 0.36, z, 0.62, 0.14, 0.62, 0xff7a30, { g: 0.9 });
  // The hook: a bamboo pole, a carved fish to set the height, then the kettle.
  k.cyl(0, 3.1, z, 0.09, h - 3.5, 0xbfb060, { t: "bamboo" });
  k.cut(-0.1, 3.75, z + 0.1, [[-0.95, 0], [-0.4, 0.26], [0.3, 0.22], [0.68, 0.02], [1.05, 0.28], [1.0, -0.26], [0.66, -0.06], [0.28, -0.24], [-0.42, -0.22]], 0.16, C.wood);
  k.ball(-0.72, 3.8, z + 0.27, 0.05, 0.05, 0.03, C.gold);
  k.tube([[0, 3.2, z], [0, 2.85, z], [0.14, 2.75, z]], 0.05, IRON);
  const y = 1.25;
  k.with({ move: SWING, pivot: [0, h, z] }, () => {
    k.lathe(0, y, z, [[r * 0.5, 0], [r * 0.98, r * 0.4], [r, r * 0.8], [r * 0.6, r * 1.18], [r * 0.4, r * 1.22]], IRON, { seg: 30 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) { const a = (i / 26) * tau + j * 0.12, q = [0.97, 1.0, 0.94][j]; k.ball(Math.sin(a) * r * q, y + r * (0.5 + j * 0.19), z + Math.cos(a) * r * q, 0.035, 0.035, 0.035, 0x6a6672, { seg: 5, id: 0.3 }); }
    k.lathe(0, y + r * 1.2, z, [[r * 0.44, 0], [r * 0.3, r * 0.14], [0.05, r * 0.2]], 0x5a5560); k.ball(0, y + r * 1.46, z, 0.09, 0.1, 0.09, C.gold);
    k.tube([[-r * 0.7, y + r * 1.05, z], [-r * 0.62, y + r * 1.75, z], [0, y + r * 2.05, z], [r * 0.62, y + r * 1.75, z], [r * 0.7, y + r * 1.05, z]], 0.06, IRON, { n: 26 });
    k.tube([[r * 0.75, y + r * 0.62, z + 0.2], [r * 1.12, y + r * 0.8, z + 0.3], [r * 1.24, y + r * 1.12, z + 0.32]], 0.1, IRON);
  });
  o.steam.push({ x: r * 1.25, y: y + r * 1.25, z: z + 0.3, size: 0.4, rise: 1.9, n: 6, speed: 0.2 }, { x: 0, y: y + r * 1.6, z, size: 0.6, rise: 3.6, n: 8, speed: 0.11, wide: 0.4 });
  // The rack above keeps sparks off the thatch and dries whatever hangs from it.
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(a * 1.7, 4.55, z + b * 1.5, 0.04, h - 5, C.dark, { seg: 5 });
  k.box(0, 4.42, z, 4.1, 0.16, 3.7, C.dark, { t: "dark" });
  for (let i = -4; i <= 4; i++) k.box(i * 0.46, 4.34, z, 0.09, 0.1, 3.8, C.wood);
  for (let i = 0; i < 7 + s; i++) { const x = -1.8 + (i * 3.6) / (6 + s); k.with({ move: SWING, pivot: [x, 4.4, z + 1.75] }, () => { for (let j = 0; j < 4; j++) k.ball(x, 4.15 - j * 0.2, z + 1.78, 0.095, 0.085, 0.095, i % 2 ? 0xf08a34 : 0xf6f0e2); }); }
  // Fish and dumplings toasting around the edge.
  for (let i = 0; i < 8 + s; i++) { const a = -1.5 + (i * 3) / (7 + s), x = Math.sin(a) * 0.98, q = z + Math.cos(a) * 0.98; k.tube([[x * 1.14, 0.26, z + (q - z) * 1.14], [x * 0.86, 1.0, z + (q - z) * 0.86]], 0.018, C.honey, { seg: 5, n: 2 }); for (let j = 0; j < 3; j++) k.ball(x * (0.98 - j * 0.05), 0.68 + j * 0.13, z + (q - z) * (0.98 - j * 0.05), 0.075, 0.07, 0.075, i % 2 ? 0xe8c890 : [0xf6f0e2, 0xe0a86a, 0xa9c46c][j], { seg: 8 }); }
  for (const a of [-1, 1]) for (const b of [-1.9, 1.7]) post(k, a * 2.35, z + b, h - 0.6, C.dark, 0.15);
  for (const a of [-1, 1]) k.box(a * 2.35, h - 1.6, z - 0.1, 0.22, 0.3, 3.9, C.dark);
  k.box(0, h - 1.75, z + 1.7, 5, 0.32, 0.26, C.dark);
  o.lamps.push([0, 2.2, z + 1.9, 1.4]);
}
// The island hall grew around an old ship: her mast, her sails, and a shell the
// size of a boat that pours the tea.
export function sails(k, s, o, h) {
  const z = -4.8;
  k.lathe(0, 0, z, [[1.9, 0], [1.96, 0.3], [1.78, 0.38], [1.76, 0.5]], 0xf0e6d4, { t: "rock", uv: [6, 1], raw: 1, seg: 34 });
  k.disc(0, 0.43, z, 1.77, 0x4fd0cc, { liquid: 1, uv: [2, 2], g: 0.25 });
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; k.ball(1.86 * Math.sin(a), 0.5, z + 1.86 * Math.cos(a), 0.17, 0.12, 0.17, [0xf0708a, 0xf4a25a, 0xfbe3c0, 0xf2e6d2][i % 4], { seg: 9 }); }
  // The shell, open like a fan.
  const n = 9, R = 1.5 + s * 0.04;
  for (const [tilt, y0, back] of [[0.35, 0.9, -0.55], [1.35, 0.85, 0.1]]) k.surface((u, v) => {
    const a = (u - 0.5) * 2.7, rib = 1 + 0.07 * Math.cos(u * n * tau), q = v * R * rib * (1 - 0.1 * Math.cos(a * 2)), bow = 0.42 * Math.sin(v * 2.4);
    const X0 = Math.sin(a) * q, Y0 = Math.cos(a) * q;
    return [X0, y0 + Y0 * Math.cos(tilt) + bow * Math.sin(tilt) * 0.4, z + back + Y0 * Math.sin(tilt) * 0.75 - bow * Math.cos(tilt)];
  }, 54, 9, 0xfff0e2, { two: 1, grad: 0xf6a8a0, gradY: [0.9, 2.6], g: 0.08 });
  k.ball(0, 1.12, z + 0.1, 0.3, 0.3, 0.3, 0xfff8ee, { g: 0.75 });
  o.lamps.push([0, 1.6, z + 1.2, 1.1]);
  for (let j = -1; j <= 1; j++) k.surface((u, v) => [j * 0.5 + (u - 0.5) * (0.26 + 0.1 * v), 1.02 - 0.58 * v * v, z + 1.05 + 0.36 * Math.sqrt(v)], 3, 8, 0xe2cc52, { liquid: 1, uv: [0.5, 1], two: 1, g: 0.35 });
  o.steam.push({ x: 0, y: 0.6, z: z + 1.4, size: 0.4, rise: 1.6, n: 6, speed: 0.2, wide: 0.6 });
  // Mast, yards and battened sails.
  k.cyl(0, 0.4, z - 0.75, 0.2, h - 0.8, C.wood, { t: "dark", r2: 0.12 });
  for (let i = 0; i < 6; i++) k.ring(0, 2.8 + i * 1.9, z - 0.75, 0.21, 0.05, C.gold);
  const canvas = [0xfbf2dc, 0xf4dfae, 0xfbf2dc];
  for (const [i, [y, w, hh]] of [[h - 6.9, 3.5, 3.1], [h - 3.7, 2.7, 2.6]].entries()) {
    k.cyl(-w * 0.62, y + hh, z - 0.42, 0.075, w * 1.24, C.wood, { rz: -Math.PI / 2 }); k.cyl(-w * 0.55, y, z - 0.4, 0.06, w * 1.1, C.wood, { rz: -Math.PI / 2 });
    k.surface((u, v) => [(u - 0.5) * w * (1.1 + 0.12 * v), y + hh * v, z - 0.36 + 0.85 * Math.sin(v * Math.PI) * (0.35 + 0.65 * Math.sin(u * Math.PI))], 12, 12, canvas[i], { two: 1, uv: [2, 2], t: i ? "plain" : "coffer", g: 0.1 });
    for (let j = 1; j < 5; j++) { const v = j / 5; k.tube(Array.from({ length: 9 }, (_, q) => { const u = q / 8; return [(u - 0.5) * w * (1.1 + 0.12 * v), y + hh * v, z - 0.33 + 0.85 * Math.sin(v * Math.PI) * (0.35 + 0.65 * Math.sin(u * Math.PI))]; }), 0.032, C.wood, { seg: 5 }); }
  }
  for (const a of [-1, 1]) for (const [y, e] of [[h - 0.9, 3.6], [h - 3.2, 6.7]]) k.tube([[0, y, z - 0.75], [a * 1.9, (y + e) / 2 - 0.25, -5.2], [a * 3.5, e, -5.6]], 0.022, 0xd9bf8c, { seg: 4 });
  // Signal flags from side to side.
  for (let i = 0; i < 11; i++) { const x = -3.9 + i * 0.78, y = 5.9 - 0.5 * Math.sin((i / 10) * Math.PI); k.surface((u, v) => [x + (u - 0.5) * 0.44 * (1 - v), y - 0.52 * v, -1.05], 2, 3, [0xe8385a, 0xfbf2dc, 0x1f8a96, 0xf2c33e][i % 4], { two: 1, move: CLOTH, pivot: [x, y, -1.05] }); }
}

// --- Furniture ---------------------------------------------------------------
// A low table wearing a quilt, with warm coals underneath.
export function quilted(k, x, z, s, opt) {
  const y = 0.44, c = [0xb0503a, 0x33507a, 0x5f7f6a, 0xa8743a][Math.abs(Math.round(x * 3 + z * 5)) % 4];
  k.surface((u, v) => { const a = u * tau + Math.PI / 4, q = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), r = (0.5 + 0.27 * v) * s * Math.min(1.24, q) * (1 + 0.035 * Math.sin(a * 12) * v); return [x + Math.cos(a) * r, y * (1 - v) + 0.02, z + Math.sin(a) * r]; }, 48, 5, c, { t: "waves", uv: [4, 1], two: 1, flip: 1 });
  k.box(x, y, z, 1.06 * s, 0.075, 1.06 * s, opt.c || C.honey, { t: "pale" });
}
// Tangerines are the law in winter.
export const fruit = (k, x, y, z) => { k.lathe(x, y, z, [[0.05, 0], [0.15, 0.04], [0.17, 0.09]], C.honey, { two: 1 }); for (const [a, b, c] of [[-0.06, 0.09, 0], [0.06, 0.09, 0.02], [0, 0.09, -0.07], [0, 0.17, 0]]) k.ball(x + a, y + b, z + c, 0.062, 0.056, 0.062, 0xf08a34, { seg: 8 }); };
// Baths: a rock pool in the snow, or a giant clam.
export function pool(k, o, x, z, r) {
  if (house === 1) {
    for (let i = 0; i < 17; i++) { const a = (i / 17) * tau, q = r * (1.16 + 0.08 * Math.sin(i * 5)); k.ball(x + Math.sin(a) * q, 0.42 + 0.14 * Math.sin(i * 3), z + Math.cos(a) * q, 0.42, 0.56 + 0.12 * Math.sin(i * 7), 0.4, i % 2 ? 0xa39a92 : 0x8d8a92, { t: "rock", ry: a, seg: 10 }); if (i % 3) mound(k, x + Math.sin(a) * q, 0.92 + 0.2 * Math.sin(i * 3), z + Math.cos(a) * q, 0.34, 0.42); }
    k.cyl(x, 0, z, r * 1.08, 0.86, 0x8d8a92, { t: "rock", seg: 30 });
  } else {
    k.surface((u, v) => { const a = u * tau, rib = 1 + 0.07 * Math.cos(u * 18 * Math.PI), q = r * (0.5 + 0.66 * v) * (0.94 + 0.06 * rib) * rib; return [x + Math.sin(a) * q, 0.04 + 1.1 * Math.pow(v, 1.6) + 0.09 * v * Math.cos(u * 18 * Math.PI), z + Math.cos(a) * q]; }, 72, 7, 0xfff0e2, { two: 1, flip: 1, grad: 0xf6a8a0, gradY: [0, 1.2] });
  }
  k.disc(x, 0.94, z, r * 1.04, house === 1 ? 0xa8d8d4 : 0x4fd0cc, { liquid: 1, uv: [2, 2], g: 0.2 });
  o.steam.push({ x, y: 1, z, size: 0.7, rise: 2.2, n: 9, speed: 0.14, wide: r * 0.6 });
}
// What dries under the pantry ceiling.
export function bunch(k, x, y, z, i) {
  if (house === 1) for (let j = 0; j < 5; j++) i % 2 ? k.ball(x, y - 0.42 - j * 0.24, z, 0.115, 0.1, 0.115, 0xf08a34) : j < 3 && k.lathe(x + (j - 1) * 0.14, y - 1.35, z, [[0.012, 0], [0.075, 0.3], [0.085, 0.8], [0.04, 0.92]], 0xfbf8ee, { seg: 9, rz: (j - 1) * 0.1 });
  else for (let j = 0; j < 7; j++) i % 2 ? k.cyl(x + 0.08 * Math.sin(j * 0.9), y - 1.5, z + 0.08 * Math.cos(j * 0.9), 0.04, 1.15, j % 2 ? 0x9a6a8a : 0xb88a5a, { seg: 6 }) : k.tube([[x, y - 0.5, z], [x + 0.17 * Math.sin(j * 0.9), y - 0.72, z + 0.17 * Math.cos(j * 0.9)], [x + 0.1 * Math.sin(j * 0.9), y - 0.98, z + 0.1 * Math.cos(j * 0.9)]], 0.055, 0xf2cf4a, { seg: 6 });
}
// Extra pieces for each floor, in floor order.
const lodge = [
  (k, s) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) k.cyl(1.9 + i * 0.25, 4.98 + j * 0.22, -6.75, 0.11, 0.7, i % 2 ? 0x8a5236 : 0xa56a42, { rx: Math.PI / 2 }); },
  // The hut stays by the benches. Beside the lift it blocked the way off it.
  (k, s, o) => { snowhut(k, o, -2.05, 0, -4.85, 0.7, 0.3); for (let i = 0; i < 3; i++) k.with({}, () => { k.cyl(-4.3, 0, -5.2 + i * 0.32, 0.03, 1.7, C.honey); k.box(-4.3, 0.02, -5.2 + i * 0.32, 0.09, 0.42, 0.3, 0x9a6644); }); icicles(k, -4.3, 4.3, 6.98, 0.16, 26); },
  (k, s) => { for (let i = 0; i < 3; i++) { k.lathe(3.75 - i * 0.7, 0, -4.6, [[0.34, 0], [0.4, 0.4], [0.34, 0.62]], C.wood, { t: "dark" }); k.disc(3.75 - i * 0.7, 0.6, -4.6, 0.32, 0xf6f0e2); k.ball(3.75 - i * 0.7, 0.68, -4.6, 0.17, 0.13, 0.17, 0x8d8a92, { t: "rock" }); } },
  (k, s, o, h) => { for (const a of [-1, 1]) for (let i = 0; i < 6; i++) k.with({ move: SWING, pivot: [a * 3.5, 6.4, -1.2 - i * 0.7] }, () => { for (let j = 0; j < 4; j++) k.ball(a * 3.52, 6.1 - j * 0.2, -1.2 - i * 0.7, 0.09, 0.08, 0.09, i % 2 ? 0xf08a34 : 0xc4465a); }); },
  (k, s, o, h) => { k.cyl(0, 2.35, Z + 0.06, 1.05, 0.08, 0xdfe9f6, { rx: Math.PI / 2, t: "hills", g: 0.35, seg: 36, uv: [1, 1] }); k.ring(0, 2.35, Z + 0.18, 1.07, 0.1, C.dark, { rx: Math.PI / 2 }); },
  (k, s, o, h) => { for (let r = 0; r < 2; r++) { const z = -2.75 - r * 0.35; k.cyl(-3.9, 3.0, z, 0.035, 2.3, C.honey, { rz: -Math.PI / 2 }); for (let i = 0; i < 18; i++) k.cyl(-3.8 + i * 0.125, 1.55, z, 0.022, 1.46, 0xf8efda, { seg: 5, move: CLOTH, pivot: [-3.8 + i * 0.125, 3, z] }); } },
  (k, s, o, h) => {
    k.surface((u, v) => [-4.5 + 9 * u, 0.025 + 0.03 * Math.sin(u * 19) * Math.sin(v * 13), -6.95 * v], 14, 10, SNOW, { flip: 1, two: 1, t: "plaster", uv: [3, 2] });
    for (let i = 0; i < 9; i++) mound(k, -4.1 + ((i * 1.93) % 8.4), 0.02, -0.7 - ((i * 1.31) % 5.6), 0.42 + 0.12 * Math.sin(i * 3), 0.42);
    for (let i = 0; i < 9 + s; i++) { const x = -4.3 + ((i * 0.61) % 2.2) + (i % 3 === 2 ? 6.2 : 0), z = -6.4 + ((i * 0.37) % 0.9); k.cyl(x, 0, z, 0.075, h - 1.2, 0x7fa680, { move: LEAF, pivot: [x, 0, z] }); for (let j = 0; j < 4; j++) { const a = j * 2.2 + i * 1.7, y = h - 1.3 - j * 0.6 - ((i * 0.43) % 0.6), t = 0.5 * Math.sin(a); k.ball(x + 0.22 * Math.sin(a), y, z + 0.14 * Math.cos(a), 0.26, 0.05, 0.1, 0x4c7a60, { rz: t }); k.ball(x + 0.2 * Math.sin(a), y + 0.06, z + 0.14 * Math.cos(a), 0.2, 0.06, 0.12, SNOW, { rz: t }); } }
    icicles(k, -4.4, 4.4, h - 0.62, -0.5, 30);
  },
  (k, s) => { for (let i = 0; i < 6; i++) mound(k, [-4.1, -3.7, 0.95, 4.1, 3.4, -4.2][i], 0.02, [-5.6, -6.3, -6.3, -5.9, -6.4, -2.6][i], 0.55, 0.6); for (let i = 0; i < 3; i++) k.ball(-1.5 + Math.sin(i * 2.4) * 0.8, 1.0, -4.3 + Math.cos(i * 2.4) * 0.8, 0.1, 0.09, 0.1, 0xf08a34, { move: BOB, pivot: [i, 0, 0] }); },
  (k, s, o, h) => {
    // One enormous drum, and masks that watch from the walls.
    const y = 2.35, z = -6.35, r = 1.18 + s * 0.02;
    k.cyl(0, y, z - 0.3, r, 0.95, 0x8a4a34, { rx: Math.PI / 2, seg: 34, t: "dark" }); k.cyl(0, y, z + 0.62, r * 0.95, 0.06, 0xf6ead0, { rx: Math.PI / 2, seg: 34 });
    for (let i = 0; i < 26; i++) { const a = (i / 26) * tau; k.ball(Math.sin(a) * r, y + Math.cos(a) * r, z + 0.55, 0.055, 0.055, 0.05, C.gold, { seg: 6 }); }
    for (const a of [-1, 1]) { k.box(a * 0.95, 0.55, z + 0.1, 0.24, 1.1, 0.9, C.dark, { rz: a * 0.28 }); }
    k.ring(0, y, z + 0.69, r * 0.42, 0.05, 0xb0503a, { rx: Math.PI / 2 });
    for (const a of [-1, 1]) for (let i = 0; i < 2; i++) k.at(a * (X - 0.12), 2.0 + i * 0.2, -4.6 - i * 1.15, -a * 1.57, 1, () => { const c = [0xb0503a, 0x33507a][(i + (a > 0 ? 1 : 0)) % 2]; k.ball(0, 0, 0, 0.36, 0.44, 0.16, c); for (const e of [-1, 1]) { k.ball(e * 0.13, 0.08, 0.13, 0.07, 0.05, 0.04, C.gold, { g: 0.5 }); k.lathe(e * 0.18, 0.36, 0.02, [[0.07, 0], [0.01, 0.28]], C.cream, { rz: -e * 0.3, raw: 1 }); k.ball(e * 0.14, 0.2, 0.13, 0.12, 0.035, 0.05, 0xf6f0e2, { rz: e * 0.4 }); } k.ball(0, -0.02, 0.17, 0.07, 0.1, 0.08, c); k.box(0, -0.26, 0.1, 0.3, 0.1, 0.06, C.cream); for (let q = -3; q < 4; q++) k.cyl(q * 0.08, -0.85, 0.02, 0.03, 0.5, STRAW, { seg: 5 }); });
  },
  (k, s, o, h) => { k.cyl(0, 2.75, Z + 0.075, 1.48, 0.05, C.white, { rx: Math.PI / 2, g: 0.4, t: "hills", seg: 40, uv: [1, 1] }); fire(k, o, -3.3, 0.3, -2.9, 0.6); k.box(-3.3, 0, -2.9, 1.3, 0.26, 1.0, C.stone, { t: "rock" }); icicles(k, -4.3, 4.3, h - 0.46, 0.16, 26); },
];
const isle = [
  (k, s) => { k.surface((u, v) => [2.0 + 2.5 * u, 0.05, -6.8 + 2.6 * v], 6, 4, 0x4fd0cc, { liquid: 1, uv: [2, 2], two: 1, flip: 1, g: 0.2 }); for (let i = 0; i < 8; i++) k.box(2.6 + 1.02 * Math.sin(i * 0.785), 1.55 + 1.02 * Math.cos(i * 0.785), -5.8, 0.5, 0.36, 0.3, C.honey, { rz: -i * 0.785 }); },
  (k, s, o, h) => {
    // By the benches, to keep the way off the lift clear.
    for (let i = 0; i < 4; i++) k.ring(-2.05, 0.07 + i * 0.12, -4.85, 0.46 - i * 0.03, 0.075, 0xd9bf8c);
    for (const [x, y, z, r, c] of [[-2.85, 0.24, -5.2, 0.26, 0x7fe0d0], [-3.35, 0.2, -5.1, 0.2, 0xf4a25a], [-3.0, 0.56, -5.15, 0.19, 0x9ad8ff]]) { k.ball(x, y, z, r, r, r, c, { g: 0.35 }); k.ring(x, y, z, r * 1.02, 0.018, 0xb88a5a); k.ring(x, y, z, r * 1.02, 0.018, 0xb88a5a, { rx: Math.PI / 2 }); }
    // A fishing net, looped under the ceiling.
    k.with({ move: SWING, pivot: [0, h, -3.4] }, () => { for (let i = 0; i < 12; i++) k.tube(Array.from({ length: 9 }, (_, j) => [-3.8 + i * 0.69, h - 0.7 - 0.55 * Math.sin((j / 8) * Math.PI) - 0.2 * Math.sin(i * 0.9), -2.2 - j * 0.33]), 0.014, 0xd9bf8c, { seg: 4, n: 10 }); for (let j = 1; j < 8; j++) k.tube(Array.from({ length: 12 }, (_, i) => [-3.8 + i * 0.69, h - 0.7 - 0.55 * Math.sin((j / 8) * Math.PI) - 0.2 * Math.sin(i * 0.9), -2.2 - j * 0.33]), 0.014, 0xd9bf8c, { seg: 4, n: 16 }); });
  },
  (k, s) => { for (let j = 0; j < 3 + Math.min(3, s); j++) for (let i = 0; i < 4 - (j >> 1); i++) k.box(3.9 - i * 0.44 - (j % 2) * 0.1, 0.02 + j * 0.24, -4.35, 0.4, 0.22, 0.46, j % 2 ? 0x5a3428 : 0x6e4232, { ry: 0.05 * Math.sin(i + j) }); for (const [x, z] of [[-4.1, -1.15], [-3.5, -1.0]]) { k.ball(x, 0.27, z, 0.2, 0.28, 0.2, 0xe8a83c, { t: "leaves", uv: [2, 2] }); for (let i = 0; i < 7; i++) k.lathe(x + 0.05 * Math.sin(i), 0.5, z + 0.05 * Math.cos(i), [[0.035, 0], [0.002, 0.34]], 0x5cb868, { rz: 0.5 * Math.sin(i * 0.9), rx: 0.5 * Math.cos(i * 0.9), raw: 1, seg: 5 }); } },
  null,
  (k, s, o, h) => {
    // A hammock, and blinds that let the wind in.
    k.surface((u, v) => [-1.3 + 2.6 * u, 1.35 - 0.55 * Math.sin(u * Math.PI) + 0.3 * Math.pow(v * 2 - 1, 2), -3.0 + (v - 0.5) * 0.85], 14, 6, 0x1f8a96, { t: "carpet", uv: [3, 1], two: 1, move: SWING, pivot: [0, h, -3] });
    for (const a of [-1, 1]) k.tube([[a * 1.3, 1.4, -3], [a * 1.46, 2.2, -3.1], [a * 1.52, 2.35, -3.27]], 0.03, 0xd9bf8c);
    for (let i = 0; i < 4; i++) { const x = -3.45 + i * 2.3; for (let j = 0; j < 7; j++) k.cyl(x - 0.95, h - 1.0 - j * 0.11, Z + 0.32, 0.035, 1.9, j % 2 ? 0xd9bf8c : 0xc9a868, { rz: -Math.PI / 2, seg: 5 }); }
  },
  (k, s, o, h) => { k.tube([[-4.4, 3.4, -2.9], [0, 3.05, -3.0], [4.4, 3.4, -2.9]], 0.02, 0xd9bf8c, { seg: 5 }); for (let i = 0; i < 7 + s; i++) { const x = -3.9 + (i * 7.8) / (6 + s), c = [0x4a90c8, 0xf0708a, 0xf4a25a, 0x5cb8a8][i % 4]; k.with({ move: SWING, pivot: [x, 3.3, -3] }, () => { k.ball(x, 2.62, -2.95, 0.13, 0.32, 0.06, c, { grad: 0xf6f0e2 }); k.lathe(x, 2.08, -2.95, [[0.17, 0], [0.02, 0.26]], c, { raw: 1, seg: 4, sz: 0.3 }); k.ball(x + 0.05, 2.8, -2.89, 0.022, 0.022, 0.015, 0x20181c, { seg: 6 }); }); } },
  (k, s, o, h) => {
    // The banyan: one trunk, and roots let down like rain.
    k.tube([[-3.3, 0, -5.6], [-3.45, 1.6, -5.5], [-3.1, 3.2, -5.6], [-2.4, h - 1, -5.4]], 0.52, 0xa08468, { t: "rock", uv: [2, 3], seg: 12 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7; k.tube([[-3.35 + 0.35 * Math.sin(a), 1.0, -5.55 + 0.35 * Math.cos(a)], [-3.35 + 0.7 * Math.sin(a), 0.32, -5.5 + 0.6 * Math.cos(a)], [-3.35 + 1.15 * Math.sin(a), 0.02, -5.45 + 0.95 * Math.cos(a)]], 0.12, i % 2 ? 0xa08468 : 0x8a6e56, { seg: 7 }); }
    for (let i = 0; i < 20 + s * 2; i++) { const x = -4.2 + ((i * 0.87) % 8.4), z = -3.6 - ((i * 0.53) % 2.9), l = 1.2 + ((i * 0.71) % 1.9); k.tube([[x, h - 0.6, z], [x + 0.06, h - 0.6 - l * 0.5, z], [x - 0.04, h - 0.6 - l, z]], 0.028, i % 2 ? 0x8a6e56 : 0xbfa384, { seg: 5, move: SWING, pivot: [x, h, z] }); }
    for (let i = 0; i < 12; i++) k.ball(-4 + ((i * 1.61) % 8), h - 0.55, -3.4 - ((i * 0.9) % 3), 0.9, 0.42, 0.7, 0x3f9a5c, { t: "leaves", uv: [3, 2], grad: 0xa8dc78, id: 0.4 });
  },
  (k, s) => { for (const [x, z, c] of [[-4.1, -5.9, 0xf0708a], [0.9, -6.2, 0xf4a25a], [4.2, -5.6, 0xfbe3c0], [-3.6, -6.4, 0xfbe3c0]]) for (let i = 0; i < 6; i++) k.tube([[x, 0, z], [x + 0.2 * Math.sin(i), 0.5, z + 0.12 * Math.cos(i)], [x + 0.46 * Math.sin(i), 0.8 + 0.2 * Math.cos(i * 2), z + 0.2 * Math.cos(i)]], 0.07, c, { seg: 7 }); },
  (k, s, o, h) => {
    // Three-stringed lutes on the walls, and hand drums with red tassels.
    for (const a of [-1, 1]) for (let i = 0; i < 2; i++) k.at(a * (X - 0.14), 1.75, -4.7 - i * 1.0, -a * 1.57, 1, () => { k.box(0, -0.3, 0, 0.44, 0.46, 0.14, 0x6a4434); k.box(0, -0.27, 0.08, 0.38, 0.4, 0.03, 0xe8d8a8, { t: "tiles", uv: [1, 1] }); k.box(0, 0.12, 0.02, 0.07, 1.0, 0.06, 0x3a2620); k.box(0, 1.1, 0.0, 0.12, 0.2, 0.08, 0x3a2620, { rx: -0.3 }); for (const q of [-0.025, 0, 0.025]) k.box(q, -0.1, 0.11, 0.008, 1.2, 0.008, 0xfbf2dc); });
    for (let i = 0; i < 5; i++) { const x = -3.2 + i * 0.52; k.cyl(x, 0.6, -4.25, 0.2, 0.16, 0xd8383f, { rx: 0.35 }); k.cyl(x, 0.74, -4.2, 0.19, 0.03, 0xfbf2dc, { rx: 0.35 }); }
  },
  (k, s, o, h) => { k.cyl(0, 2.75, Z + 0.075, 1.48, 0.05, C.white, { rx: Math.PI / 2, g: 0.5, t: "hills", seg: 40, uv: [1, 1] }); k.ball(0, 2.9, Z + 0.2, 0.42, 0.42, 0.05, 0xffb05a, { g: 1 }); for (let i = 0; i < 9; i++) k.lathe(-3.6 + i * 0.9, h - 1.25 - 0.2 * (i % 2), -0.9, [[0.02, 0], [0.13, 0.08], [0.16, 0.2], [0.04, 0.34]], [0xffd0c0, 0xfbf2dc, 0x9ad8ff][i % 3], { move: SWING, pivot: [-3.6 + i * 0.9, h, -0.9], seg: 9 }); },
];
export const dress = (k, s, o, i, h) => [null, lodge, isle][house]?.[i]?.(k, s, o, h);

// --- The land around the house -------------------------------------------------
// `face` gives the front of the rock, `skin` a point anywhere around it.
export function grounds(k, o, { face, TOP, END }) {
  if(house===3)return clouds(k);
  const { w, b } = ROCK;
  if (house === 1) {
    // Snowy bamboo closes in on three sides.
    for (let i = 0; i < 34; i++) {
      const q = i / 34, a = 0.62 + q * 5.05, r = 0.9 + 0.055 * Math.sin(i * 7), x = Math.sin(a) * (w - 1.1) * r, z = -b / 2 + Math.cos(a) * (b / 2 - 1) * r;
      if (x < 0 && z > -5.2) continue;
      bamboo(k, x, z, TOP - 0.2, 9 + ((i * 2.7) % 5), 0.9 * Math.sin(i * 2.1));
    }
    // Hot pools step down the front of the rock.
    for (const [x, y, r, n] of [[w * 0.76, 2.4, 2.1, 0], [w * 0.9, -1.4, 1.7, 1], [-w * 0.72, 0.4, 2.3, 2], [w * 0.55, -4.6, 1.9, 3], [-w * 0.42, -4.4, 1.7, 4]]) {
      const z = face(x, y) + r * 0.75;
      k.ball(x, y - 0.95, z, r * 1.4, 1.35, r * 1.25, 0xa6abbc, { t: "rock", out: 1 });
      k.disc(x, y + 0.13, z, r, 0x8fd0d4, { liquid: 1, uv: [2, 2], out: 1, g: 0.22 });
      for (let i = 0; i < 13; i++) { const a = (i / 13) * tau; k.ball(x + Math.sin(a) * r * 1.06, y + 0.12, z + Math.cos(a) * r * 1.06, 0.42, 0.34, 0.38, 0x8d93a8, { t: "rock", out: 1, seg: 8, ry: a }); if (i % 2) k.ball(x + Math.sin(a) * r * 1.08, y + 0.4, z + Math.cos(a) * r * 1.08, 0.36, 0.17, 0.32, SNOW, { out: 1, seg: 8, id: 0.52 }); }
      o.steam.push({ x, y: y + 0.3, z, size: 0.95, rise: 2.8, n: 9, speed: 0.12, wide: r * 0.7, a: 0.9 });
      lantern(k, n % 2 ? quiet : o, x + r * 1.05, y + 1.35, z + 0.1, 0.22, 0xffc877, 1.2, y + 2.1);
      k.cyl(x + r * 1.05, y - 0.2, z - 0.12, 0.05, 2.4, C.dark, { out: 1 });
    }
    // Snow huts with lamps inside, along the ledges.
    for (const [x, y, r] of [[-w * 0.9, 3.6, 1.25], [w * 0.3, -1.6, 1.05], [-w * 0.2, -2.6, 0.95], [w * 0.98, 5.4, 1.2]]) { const z = face(Math.min(w * 0.95, x), y) + r * 0.7; k.ball(x, y - 0.6, z, r * 1.8, 0.75, r * 1.5, 0xa6abbc, { t: "rock", out: 1 }); snowhut(k, o, x, y, z, r, x < 0 ? 0.25 : -0.2); }
  } else {
    for (const [x, z, h, l] of [[-w + 1.6, -4.4, 9, -2.2], [-w + 2.6, -9, 10.5, -1.4], [w - 1.8, -2.2, 9.5, 2.4], [w - 2.8, -7.5, 11, 1.6], [w - 2, -16, 10, 2], [-w + 2.4, -18, 10, -2], [-9, -b + 2, 9, -1.4], [6, -b + 1.8, 10, 1.2], [15, -b + 3.4, 9, 1.8]]) palm(k, x, TOP - 0.1, z, h, l);
    for (let i = 0; i < 16; i++) { const a = 0.7 + i * 0.32, x = Math.sin(a) * (w - 1.6), z = -b / 2 + Math.cos(a) * (b / 2 - 1.4); if (x < 0 && z > -5.2) continue; k.ball(x, TOP + 0.4, z, 1.2, 0.85, 1, 0x3f9a62, { t: "leaves", uv: [3, 2], out: 1, grad: 0xa8dc78 }); for (let j = 0; j < 5; j++) k.ball(x + Math.sin(j * 1.3) * 0.95, TOP + 0.75 + 0.2 * Math.cos(j * 2), z + Math.cos(j * 1.3) * 0.85, 0.17, 0.15, 0.17, [0xf0527a, 0xffe07a, 0xfbf2dc][j % 3], { out: 1, seg: 7 }); }
    // Tide pools and coral gardens on stone terraces.
    for (const [x, y, r] of [[w * 0.78, 2.6, 2.6], [w * 0.93, -1.2, 2], [-w * 0.74, 1, 2.7], [-w * 0.44, -2.6, 2.1]]) {
      const z = face(x, y) + r * 0.72;
      k.lathe(x, y - 1.5, z, [[r * 0.5, 0], [r * 1.05, 0.7], [r * 1.16, 1.5], [r * 1.12, 1.72], [r * 1.0, 1.72]], 0xf0e6d4, { t: "rock", uv: [5, 1], out: 1, seg: 26 });
      k.disc(x, y + 0.12, z, r * 1.03, 0x4fd0cc, { liquid: 1, uv: [2, 2], out: 1, g: 0.25 });
      for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.5, px = x + Math.sin(a) * r * 1.05, pz = z + Math.cos(a) * r * 0.9; for (let j = -1; j < 2; j++) k.tube([[px, y, pz], [px + j * 0.14, y + 0.5, pz], [px + j * 0.36, y + 0.85, pz + 0.05]], 0.09, [0xf0708a, 0xf4a25a, 0xd85a9c][i % 3], { out: 1, seg: 6 }); }
      k.surface((u, v) => [x + (u - 0.5) * 0.9, y + 0.1 - 2.4 * v * v, z + r * 1.1 + 0.42 * Math.sqrt(v)], 3, 9, 0x8ee6dc, { liquid: 1, uv: [0.6, 1], two: 1, out: 1, g: 0.2 });
    }
    // Fishing boats dry on the lower rocks.
    for (const [x, y, ry] of [[-w * 0.24, -3.2, 0.3], [w * 0.24, -3.4, -0.4]]) { const z = face(x, y) + 1.3; k.ball(x, y - 0.8, z, 2.6, 0.7, 1.5, 0xe6dac6, { t: "rock", out: 1 }); k.at(x, y + 0.45, z, ry, 1.15, () => { k.surface((u, v) => { const s = u * 2 - 1, q = 0.6 * Math.pow(1 - Math.pow(Math.abs(s), 2.4), 0.6), a = v * Math.PI; return [s * 1.9, -0.45 * Math.sin(a) + 0.5 * Math.pow(Math.abs(s), 3), Math.cos(a) * q]; }, 18, 8, [0xf0527a, 0x2fa0a8][x < 0 ? 1 : 0], { out: 1, two: 1, t: "dark" }); k.box(0, -0.05, 0, 0.3, 0.07, 1, C.honey, { out: 1 }); }); }
  }
}
// The gate over the landing.
export function gate(k, y) {
  if(house===3){k.ring(-8.4,y+2,-4,2.6,.22,0xffd479,{rx:Math.PI/2,g:.9});return}
  if (house === 1) {
    // Rough timber, a heavy thatched cap and a bell.
    for (const x of [-10.2, -6.6]) { k.cyl(x, y, -4.6, 0.26, 4.2, C.wood, { t: "dark" }); k.ball(x, y + 0.05, -4.5, 0.6, 0.22, 0.5, SNOW, { id: 0.52 }); }
    k.box(-8.4, y + 3.5, -4.6, 4.9, 0.3, 0.34, C.dark);
    for (const s of [-1, 1]) k.surface((u, v) => [-11.2 + 5.6 * u, y + 5.1 - 0.95 * v + 0.12 * Math.pow(u * 2 - 1, 4), -4.6 + s * 1.05 * v], 12, 4, C.white, { t: "tiles", uv: [3, 0.7], two: 1 });
    k.cyl(-11.2, y + 5.08, -4.6, 0.2, 5.6, STRAW, { rz: -Math.PI / 2 });
    k.with({ move: SWING, pivot: [-8.4, y + 3.5, -4.3] }, () => { k.lathe(-8.4, y + 2.75, -4.3, [[0.3, 0], [0.26, 0.2], [0.2, 0.44], [0.05, 0.54]], C.gold, { two: 1, g: 0.15 }); k.cyl(-8.4, y + 3.25, -4.3, 0.02, 0.3, C.dark); k.ball(-8.4, y + 2.76, -4.3, 0.07, 0.08, 0.07, C.dark); });
  } else {
    // Curved coral walls, a red tiled cap and two guardians.
    for (const s of [-1, 1]) k.surface((u, v) => { const a = u * tau, x = -8.4 + s * 1.95; return [x + Math.cos(a) * (0.62 + 0.3 * Math.pow(1 - v, 2)), y + 3.5 * v, -4.6 + Math.sin(a) * (0.5 + 0.26 * Math.pow(1 - v, 2))]; }, 20, 6, 0xf0e6d4, { t: "rock", uv: [2, 2] });
    k.box(-8.4, y + 3.45, -4.6, 5.2, 0.5, 1.0, 0xf0e6d4, { t: "rock" });
    for (const s of [-1, 1]) k.surface((u, v) => [-11.4 + 6 * u, y + 4.95 - 0.95 * Math.pow(v, 0.8) + 0.35 * Math.pow(Math.abs(u * 2 - 1), 5) * v, -4.6 + s * 1.15 * v], 16, 4, C.white, { t: "tiles", uv: [4, 1], two: 1 });
    k.cyl(-11.4, y + 4.95, -4.6, 0.15, 6, 0xf6ecdc, { rz: -Math.PI / 2 });
    for (const s of [-1, 1]) lion(k, -8.4 + s * 1.95, y + 4.55, -3.8, 0.55, 0);
  }
}
