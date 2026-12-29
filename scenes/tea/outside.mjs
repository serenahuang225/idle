// The sides and back of the tower, so it is solid from every angle.
import { FACE, GAP, balcony, brow, moon, planter, posts, wall } from "./front.mjs";
import { walls } from "./style.mjs";
import { C, X, Z, cloth, lantern, tree } from "./parts.mjs";
import { blocks, outline } from "./forms.mjs";
import { APART, DEEP, REACH, house, start } from "./style.mjs";
export { DEEP };
export const foot = (i) => ({ l: i > 1 ? -X - REACH[i] : -X, r: i ? start(1) + REACH[i] : X, d: DEEP[i] });
const REACHES = 1.3;
// The walls around the teacup lift.
const SHAFT = house === 3 ? [0x857cb4, "pale"] : [0xe0b890, "pale"];
// Draws `fn` on a wall turned to face another way, and moves its lamps too.
function turned(k, o, x, z, ry, fn) {
  const inner = { lamps: [], steam: [] }, c = Math.cos(ry), s = Math.sin(ry);
  k.at(x, 0, z, ry, 1, () => fn(inner));
  for (const [a, b, d, w] of inner.lamps) o.lamps.push([x + a * c + d * s, b, z - a * s + d * c, w]);
}
// A zigzag stair up the outside.
function stair(k, x, y, h, way) {
  const n = 11, z = FACE + 1.6, w = 3.6;
  for (let i = 0; i < n; i++) k.box(x + way * w * ((i + 0.5) / n - 0.5), y + (h * i) / n, z, w / n + 0.08, 0.1, 0.75, C.honey);
  for (const q of [-0.36, 0.36]) {
    k.tube([[x - (way * w) / 2, y + 0.62, z + q], [x + (way * w) / 2, y + h + 0.62, z + q]], 0.045, C.red, { seg: 5, n: 2 });
    k.tube([[x - (way * w) / 2, y, z + q], [x + (way * w) / 2, y + h, z + q]], 0.07, C.deep, { seg: 5, n: 2 });
  }
  for (const q of [-1, 1]) k.box(x + q * (w / 2 + 0.35), y + (q === way ? h : 0) - 0.08, FACE + 1.1, 0.8, 0.12, 1.8, C.wood, { t: "dark" });
}
// The outer wall stands this far in front of the windows.
const THICK = 0.42;
const warm = (y, h) => ({ grad: 0xfff6dc, gradY: [y, y + h * 0.8] });
// A paper window, warmer toward the floor, with the wall's shadow across the top.
function paper(k, x, y, z, w, h, lit, o = {}) {
  k.panel(x, y, z, w, h, lit ? 0xffc98a : 0x6f6a92, { t: "shoji", uv: [w > 1.5 ? 2 : 1, h > 2.2 ? 2 : 1], g: lit ? 0.55 : 0, ...(lit ? warm(y, h) : { grad: 0x9a92b4, gradY: [y, y + h] }), ...o });
}
// Set back in the wall, with a deep sill, a small tiled hood and open shutters.
function recess(k, x, y, w, h, n) {
  const lit = n % 5 !== 3, z = FACE + 0.06, out = FACE + THICK;
  paper(k, x, y, z, w, h, lit);
  // Shade from the wall above and to one side.
  k.box(x, y + h - 0.2, z + 0.01, w, 0.2, 0.02, lit ? 0xb5623a : 0x3a3350);
  k.box(x - w / 2 + 0.05, y, z + 0.01, 0.1, h, 0.02, lit ? 0xc47a48 : 0x433b5a);
  for (const f of [-1, 1]) k.box(x + (f * w) / 2, y, FACE + THICK / 2, 0.1, h, THICK + 0.1, C.red);
  k.box(x, y - 0.12, FACE + THICK / 2 + 0.1, w + 0.34, 0.13, THICK + 0.3, C.wood, { t: "dark" });
  k.box(x, y + h, FACE + THICK / 2 + 0.03, w + 0.2, 0.13, THICK + 0.12, C.dark);
  k.box(x, y + h * 0.48, z + 0.07, w, 0.07, 0.09, C.dark);
  k.box(x, y, z + 0.07, 0.07, h, 0.09, C.dark);
  if (n % 2) for (const f of [-1, 1]) k.at(x + f * (w / 2 + 0.03), y, out + 0.05, f * 1.05, 1, () => {
    // Shutters hinge at the frame and stand open.
    k.box(f * 0.24, 0.04, 0, 0.46, h - 0.08, 0.06, 0x2f7d80);
    for (const q of [0.2, 0.75]) k.box(f * 0.24, h * q, 0.02, 0.46, 0.08, 0.07, C.dark);
  });
  else {
    k.surface((u, v) => [x + (u - 0.5) * (w + 0.35 + v * 0.2), y + h + 0.36 - 0.26 * v, out - 0.02 + 0.46 * v], 4, 2, C.white, { t: "tiles", uv: [2, 0.4], two: 1, flip: 1, out: 0.5 });
    k.box(x, y + h + 0.05, out + 0.42, w + 0.55, 0.07, 0.07, C.deep);
  }
}
// A window that stands out from the wall on brackets, lit on three sides.
function bay(k, x, y, w, h, n) {
  const d = 0.72, z = FACE + THICK, lit = n % 7 !== 3;
  k.box(x, y - 0.16, z + d / 2, w + 0.22, 0.16, d + 0.14, C.dark);
  for (const f of [-0.36, 0.36]) k.tube([[x + f * w, y - 0.75, z], [x + f * w, y - 0.5, z + d * 0.35], [x + f * w, y - 0.12, z + d * 0.85]], 0.07, C.red, { seg: 6 });
  paper(k, x, y, z + d, w, h, lit);
  for (const f of [-1, 1]) {
    paper(k, x + (f * w) / 2, y, z + d / 2, d, h, lit, { ry: (f * Math.PI) / 2, uv: [1, 1] });
    k.box(x + (f * w) / 2, y, z + d, 0.12, h, 0.12, C.red);
  }
  for (const q of [0, 0.48, 0.97]) {
    k.box(x, y + h * q - 0.02, z + d + 0.01, w + 0.1, 0.08, 0.08, C.red);
    for (const f of [-1, 1]) k.box(x + (f * w) / 2, y + h * q - 0.02, z + d / 2, 0.08, 0.08, d, C.red);
  }
  k.box(x, y, z + d + 0.01, 0.06, h, 0.06, C.dark);
  // Its own little roof, sloping three ways.
  const eave = (u, v) => {
    const a = u * 3, e = v * 0.22, W = w / 2 + 0.06 + e, D = d + 0.06 + e, top = y + h + 0.42 - 0.38 * v;
    if (a <= 1) return [x - W, top, z + D * a];
    if (a <= 2) return [x - W + 2 * W * (a - 1), top, z + D];
    return [x + W, top, z + D * (3 - a)];
  };
  k.surface((u, v) => { const [a, b, c] = eave(u, v); return [x + (a - x) * (0.45 + 0.55 * v), b, z + (c - z) * (0.3 + 0.7 * v)]; }, 12, 3, C.white, { t: "tiles", uv: [4, 0.5], two: 1, out: 0.5 });
  k.box(x, y + h, z + d / 2, w + 0.1, 0.1, d + 0.08, C.dark);
}
function side(k, o, x0, x1, i, H, opt) {
  const n = Math.max(1, Math.round(H / 3.3)), h = H / n, w = x1 - x0, mid = (x0 + x1) / 2, zc = FACE + THICK / 2, [t0, c0] = walls[i];
  // Walls run past the back corners so the thick layers meet.
  const e0 = x0 - (opt.up !== 1 ? THICK - 0.01 : 0), e1 = x1 + (opt.up !== -1 ? THICK - 0.01 : 0);
  const strip = (a, b, y, hh) => b - a > 0.02 && k.box((a + b) / 2, y, zc, b - a, hh, THICK, c0, { t: t0 });
  for (let t = 0; t < n; t++) {
    const y = t * h, tiled = t === n - 1 || t % 2 === 0, top = h - (tiled ? 0.3 : 0.04), seed = i * 3 + t * 2 + opt.seed;
    const m = Math.max(2, Math.round(w / (house ? 3 : 2.3))), low = 0.82, tall = top - 1.42, ww = w / m - 1, walk = seed % 3 === 1 && !(opt.moon && t < 3), round = opt.moon && (t === 1 || t === 2);
    wall(k, x0, x1, y, h, "dark");
    strip(e0, e1, y, low);
    strip(e0, e1, y + low + tall, h - low - tall);
    let from = e0;
    for (let q = 0; q < m; q++) {
      const x = x0 + (w / m) * (q + 0.5), id = seed + q * 3;
      strip(from, x - ww / 2, y + low, tall);
      from = x + ww / 2;
      if (round && Math.abs(x) < 3.4) { strip(x - ww / 2, from, y + low, tall); continue; }
      if (id % 4 === 1 && !walk && (opt.stair == null || Math.abs(x - opt.stair) > 3.2)) bay(k, x, y + low, ww + 0.2, tall, id);
      else {
        recess(k, x, y + low, ww, tall, id);
        if (id % 4 === 0) k.at(0, 0, THICK - 0.02, 0, 1, () => planter(k, x, y + low - 0.36, ww, q));
      }
    }
    strip(from, e1, y + low, tall);
    k.at(0, 0, THICK, 0, 1, () => {
      k.box(mid, y, FACE + 0.02, e1 - e0, 0.42, 0.1, C.white, { t: "dark" });
      k.box(mid, y + top - 0.14, FACE + 0.04, e1 - e0, 0.14, 0.14, C.dark);
      posts(k, [e0 + 0.1, e1 - 0.1, ...Array.from({ length: m - 1 }, (_, q) => x0 + (w / m) * (q + 1)).filter((x) => !(round && Math.abs(x) < 3))], y, top);
      if (walk) balcony(k, x0 + 0.2, x1 - 0.2, y + 0.36, 0.85);
    });
    if (tiled) brow(k, opt.tiles[0], opt.tiles[1], y + h - 0.02, REACHES, { up: 2, over: REACHES });
    if (opt.stair != null) stair(k, opt.stair, y, h, (t + opt.flights) % 2 ? 1 : -1);
  }
  if (opt.moon) k.at(0, 0, THICK + 0.04, 0, 1, () => { moon(k, 1, H / 2, 2.55); moon(k, -1, H / 2, 2.55); });
  for (const f of opt.lamps) lantern(k, o, x0 + w * f, h - 1.35, FACE + 1.15, 0.26, f > 0.5 ? 0xff9a6a : 0xffc877, 1.3, h - 0.4);
  if (i % 3 === 0) cloth(k, mid + (opt.moon ? 4.2 : 0), H - 0.7, FACE + THICK + 0.3, 0.75, H * 0.55, i % 2 ? "waves" : "noren", C.white, { uv: [1, 3] });
}
// Each part is its own mesh, so walls facing away can be skipped.
export const parts = [
  (k, o, i, H) => {
    const { l, d } = foot(i);
    for (const b of blocks(i)) k.box((b.l + b.r) / 2, -0.24, (Z - d) / 2, b.r - b.l, 0.22, d + Z, C.white, { t: "dark" });
    outline(k, o, i);
    // The walls either side of the teacup lift, and the one behind it.
    for (const [x, a] of [[X + 0.05, 1], [GAP - 0.05, -1]]) k.panel(x, 0, (Z - 1.1) / 2, -Z - 1.1, H, SHAFT[0], { t: SHAFT[1], uv: [2, 2], ry: (a * Math.PI) / 2, out: 1 });
    k.panel((X + GAP) / 2, 0, Z + 0.02, GAP - X, H, SHAFT[0], { t: SHAFT[1], uv: [1, 2], out: 1 });
    if (i > 1) k.panel(-X - 0.03, 0, -2.6, 5.2, H, C.white, { t: walls[i][0], uv: [2, 1], ry: -Math.PI / 2 });
    if (i === 1) for (const b of blocks(i)) k.box((b.l + b.r) / 2, -0.42, -d / 2 - 0.05, b.r - b.l + 0.5, 0.36, d + 0.3, C.stone, { t: "rock" });
    // Posts hold up the wing that hangs over the landing.
    if (i === 2) for (const x of house ? [l + 0.6, (l - 7.4) / 2, -7.4] : [l + 0.6, -7.4]) for (const z of [-7.4, -d + 0.6]) { k.cyl(x, -7.4, z, 0.17, 7.2, C.red, { out: 1 }); k.cyl(x, -7.4, z, 0.26, 0.4, C.stone, { out: 1 }); }
  },
  (k, o, i, H) => {
    const { r, d } = foot(i), q = d / 2 + 0.1;
    turned(k, o, r + 0.12 - FACE, 0.1 - d / 2, Math.PI / 2, (p) => side(k, p, -q, q, i, H, { seed: 1, up: 1, tiles: [-q, q], lamps: [0.25, 0.75] }));
  },
  (k, o, i, H) => {
    const { l, d } = foot(i), q = d / 2 + 0.1;
    turned(k, o, l - 0.12 + FACE, 0.1 - d / 2, -Math.PI / 2, (p) => side(k, p, -q, q, i, H, { seed: 2, up: -1, tiles: [-q, q], lamps: [0.25, 0.75] }));
  },
  (k, o, i, H) => {
    const { d } = foot(i);
    for (const [n, { l, r }] of blocks(i).entries()) {
      const m = (l + r) / 2, half = (r - l) / 2 + 0.12;
      turned(k, o, m, -d + FACE, Math.PI, (p) => side(k, p, -half, half, i, H, { seed: 4 + n, up: 2, tiles: [-half, half], moon: i === 3 && !n, stair: n ? null : APART ? 2 - half : m - 8.2, flights: 0, lamps: n ? [0.3, 0.7] : [0.12, 0.4, 0.65, 0.88] }));
    }
    if (i === 6) for (const x of [-6, 0, 3]) k.at(x, 0.36, -d - 0.85, 0, 1, () => tree(k, 0, 0, 0, 2.2, x ? 0xe08a9a : 0x5d8a5b, { out: 1, top: 0xffe3dc }));
  },
  // The walls that face each other across the gap between the inn's towers.
  ...(APART ? [
    (k, o, i, H) => { const { d } = foot(i), q = d / 2 + 0.1; turned(k, o, GAP + 0.12 - FACE, 0.1 - d / 2, Math.PI / 2, (p) => side(k, p, -q, q, i, H, { seed: 3, up: 1, tiles: [-q, q], lamps: [0.3] })); },
    (k, o, i, H) => { const { d } = foot(i), q = d / 2 + 0.1; turned(k, o, start(1) - 0.12 + FACE, 0.1 - d / 2, -Math.PI / 2, (p) => side(k, p, -q, q, i, H, { seed: 5, up: -1, tiles: [-q, q], lamps: [0.7] })); },
  ] : []),
];
// Which parts can be seen from where the camera stands.
export function seen(i, at) {
  const { l, r, d } = foot(i), rooms = at.z > -3;
  return { parts: [true, at.x > r - 3, at.x < l + 3, at.z < 3 - d, at.x > GAP - 1, at.x < start(1) + 1].slice(0, parts.length), rooms };
}
