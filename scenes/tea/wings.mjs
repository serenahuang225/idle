import {furnishRoom} from "./atelier.mjs";
// Galleries, side wings and the sky whale: everything that makes the tower big.
import { BOB, CLOTH, SWING } from "./kit.mjs";
import { C, X, Z, basket, cloth, cushion, jar, lantern, post, rail, shelf, table, tree } from "./parts.mjs";
import { moonbridge } from "./forms.mjs";
import { APART, REACH, house, spans } from "./style.mjs";
import { age, finery, shutRoom, tired, wear } from "./worn.mjs";
const pick = (list, n) => list[((n % list.length) + list.length) % list.length];
// An upper gallery along the back wall, with stairs up the left side.
export function loft(k, o, y, h, opt = {}) {
  const d = opt.d || 1.15, up = h - y - 0.42, n = 5;
  if (!opt.bare) for (let i = 0; i < n; i++) {
    const x = (i - 2) * 1.84, lit = (i + (opt.seed || 0)) % 2;
    k.panel(x, y, Z + 0.03, 1.8, up, C.white, lit ? { t: "shoji", uv: [1, 1], g: 0.3 } : { t: pick(opt.art || ["hills", "ginkgo", "wisteria", "cranes"], i + (opt.seed || 0)) });
    if (i) k.box(x - 0.92, y, Z + 0.07, 0.1, up, 0.1, C.dark);
  }
  k.box(0, y - 0.16, Z + d / 2, 2 * X, 0.16, d, C.white, { t: "floor" });
  k.box(0, y - 0.4, Z + d, 2 * X, 0.4, 0.1, C.white, { t: opt.trim || "waves", u: 1.6 });
  rail(k, -X + 0.05, Z + d, X - 0.05, Z + d, y);
  k.surface((u, v) => [(u * 2 - 1) * X, y - 0.38 - 0.2 * v, Z + d + 0.05 + 0.36 * v], 10, 2, C.white, { t: "tiles", uv: [6, 0.6], two: 1, flip: 1 });
  for (const x of [-2.3, 0, 2.3]) o.lamps.push([x, y + 1.5, Z + 1, 0.55]);
  for (let i = 0; i < 6; i++) lantern(k, { lamps: [] }, -3.75 + i * 1.5, y + up - 0.55, Z + d - 0.1, 0.14, i % 2 ? 0xff9a6a : 0xffc877, 1.2, y + up);
  for (let i = 0; i < 6; i++) if ((i * 5 + (opt.seed || 0)) % 7 !== 3) o.stand.push({ x: -3.7 + i * 1.45, y, z: Z + 0.6, ry: 0.3 * Math.sin(i * 3) });
  if (opt.stairs !== 0) {
    const m = Math.round(y / 0.3);
    for (let i = 0; i < m; i++) k.box(-X + 0.36, (i * y) / m, -2.2 - (i * (-Z - d - 2.2)) / m, 0.62, 0.08, 0.34, C.honey);
    for (const x of [-X + 0.06, -X + 0.68]) k.tube([[x, 0.62, -2.1], [x, y / 2 + 0.62, (Z + d - 2.1) / 2], [x, y + 0.62, Z + d]], 0.04, C.red);
  }
}
export { REACH };
const GAP = 6.45;
const arts = ["hills", "cranes", "wisteria", "ginkgo", "night", "plaster", "shoji", "lacquer"];
function chamber(k, o, kind, x, y, w, h, n) {
  // Something small to find in every room when you zoom in.
  const a = n % 2 ? 1 : -1;
  if (kind === 0) {
    table(k, { lamps: o.lamps, steam: o.steam, seats: [] }, x, -2.4, 0.62, { seats: [-1.2, 1.2], cushion: pick([C.teal, C.plum, C.deep], n) });
    o.stand.push({ x: x - 0.75, y, z: -2.1, ry: 1.1 }, { x: x + 0.75, y, z: -2.1, ry: -1.1 });
  } else if (kind === 1) {
    for (let i = 0; i < 2; i++) {
      const q = x - w * 0.2 + i * 1.3;
      k.ball(q, y + 0.12, -2.6, 0.5, 0.13, 1.0, C.cream);
      k.ball(q, y + 0.22, -2.3, 0.54, 0.19, 0.8, pick([0xc2412f, 0x34507c, 0x6c4470], n + i), { t: i ? "indigo" : "waves", uv: [2, 2] });
      k.ball(q, y + 0.27, -3.35, 0.28, 0.12, 0.17, C.white);
    }
    o.stand.push({ x: x + w * 0.32, y, z: -1.4, ry: -0.5 });
  } else if (kind === 2) {
    shelf(k, x, y, -4.4, w * 0.75, 2, 0.75, (yy, r) => { for (let i = 0; i < 5; i++) (i + r + n) % 3 ? jar(k, x - w * 0.3 + i * w * 0.15, yy, -4.35, 0.17, 0.52, pick([C.indigo, 0x7a4632, 0x6d8a5a, 0xb4553a], i + n), null) : basket(k, x - w * 0.3 + i * w * 0.15, yy, -4.35, 0.19, 0.22); });
    basket(k, x + a * w * 0.25, y, -1.6, 0.36, 0.4, 0xe8883c);
    o.stand.push({ x: x - a * 0.4, y, z: -2.4, ry: Math.PI - 0.7 });
  } else if (kind === 3) {
    k.tube([[x - w * 0.42, y + h * 0.7, -2], [x, y + h * 0.64, -2], [x + w * 0.42, y + h * 0.7, -2]], 0.018, C.dark);
    for (let i = 0; i < 4; i++) cloth(k, x - w * 0.3 + i * w * 0.2, y + h * 0.66, -2, w * 0.16, h * 0.36, "plain", pick([C.cream, 0x86b0c8, 0xe8a07a, 0x9cc4a0], i + n));
    o.stand.push({ x: x + a * w * 0.2, y, z: -1.1, ry: -0.4 * a });
  } else if (kind === 4) {
    k.panel(x, y, -4.9, w * 0.9, h * 0.78, C.white, { t: "books", uv: [1.4, 1] });
    k.box(x, y, -2.3, 1.2, 0.42, 0.6, 0x7a4632);
    for (let i = 0; i < 4; i++) k.box(x + 0.32, y + 0.42 + i * 0.07, -2.3, 0.34, 0.06, 0.26, pick([C.red, C.teal, C.gold], i), { ry: i });
    o.stand.push({ x: x - 0.15, y, z: -3.0, ry: 0 });
  } else if (kind === 5) {
    tree(k, x + a * w * 0.22, y, -2.9, h * 0.68, pick([0xe08a9a, 0xd9583c, 0x5d8a5b], n), { bend: -a * 0.2, top: pick([0xffe3dc, 0xffb25a, 0xb5cf7c], n) });
    cushion(k, x - a * w * 0.2, -1.7, C.red, y);
    o.stand.push({ x: x - a * w * 0.2, y: y + 0.1, z: -1.7, ry: 0.4 * a });
  } else {
    // A closed screen with a lamp behind it.
    for (let i = 0; i < 2; i++) k.panel(x + (i - 0.5) * w * 0.46, y, -1.7, w * 0.45, h - 0.42, C.white, { t: "shoji", uv: [1, 1], g: 0.42 });
    k.box(x, y, -1.66, 0.09, h - 0.42, 0.07, C.dark);
    o.stand.push({ x: x + a * w * 0.25, y, z: -0.85, ry: 0.2 });
  }
}
function skirt(k, side, x0, x1, y, seed) {
  // Tiled eave around the front and outer edge, corner turned up.
  const out = (u, v) => {
    const s = u, lift = Math.pow(s, 4) * 0.42 * v;
    return [x0 + (x1 - x0) * u + side * 0.75 * v * u, y - 0.42 * (1 - Math.pow(1 - v, 1.7)) + lift, 0.1 + 0.95 * v];
  };
  k.surface(out, house ? 18 : 9, 3, C.white, { t: "tiles", uv: [house ? Math.round(Math.abs(x1 - x0) / 2.2) : 3, 0.7], out: 0.5, two: 1 });
  const tip = Array.from({ length: 8 }, (_, i) => out(i / 7, 1));
  k.tube(tip.map(([a, b, c]) => [a, b - 0.05, c]), 0.065, C.deep, { seg: 5 });
  for (const [a, b, c] of tip) k.ball(a, b + 0.02, c, 0.085, 0.085, 0.085, 0x3f7468, { seg: 6 });
  k.surface((u, v) => [x1 + side * 0.75 * v, y - 0.42 * (1 - Math.pow(1 - v, 1.7)) + 0.42 * v * Math.pow(1 - u, 4), 0.1 + 0.95 * v - u * (5.4 + v)], 6, 3, C.white, { t: "tiles", uv: [2, 0.7], out: 0.5, two: 1 });
  const [a, b, c] = out(1, 1);
  lantern(k, { lamps: [] }, a - side * 0.1, b - 0.62, c - 0.08, 0.17, seed % 2 ? 0xff9a6a : 0xffc877, 1.25, b - 0.05);
}
// `sides` lists the side rooms open on this floor: where each one is, its level
// (0 to 5) and its kind. `only` draws a single wing.
export function wings(k, o, i, H, sides = [], only = 0) {
  if (!REACH[i]) return;
  const storeys = Math.max(1, Math.round(H / 3.3)), h = H / storeys;
  for (const side of only ? [only] : [-1, 1]) {
    const row = spans(i, side);
    for (const { place, near, far, last } of row) {
      const { level = 3, kind = -1 } = sides.find((s) => s?.place === place) || {}, w0 = wear(level), from = k.p.length / 3, lit = o.lamps.length;
      const decor=sides.find(s=>s.place===place)?.decor;

      const w = Math.abs(far - near), mid = (near + far) / 2, step = Math.abs(place) - 1;
      for (let s = 0; s < storeys; s++) {
        const y = s * h, n = i * 7 + s * 3 + (side > 0 ? 2 : 0) + step * 11, rooms = w > 4.4 ? 2 : 1, cw = w / rooms;
        k.box(mid, y - 0.2, -2.55, w, 0.2, 5.3, C.white, { t: "floor", turn: 1 });
        k.box(mid, y - 0.24, 0.12, w + 0.1, 0.26, 0.12, 0x8c3b2d);
        k.box(mid, y - 0.03, 0.15, w + 0.2, 0.06, 0.16, C.gold);
        k.surface((u, v) => [near + (far - near) * (side > 0 ? u : 1 - u), y + h - 0.2, -5.2 * v], 1, 1, C.white, { t: "dark", uv: [2, 1.5], flip: 1 });
        if (last) k.panel(far, y, -2.6, 5.2, h, 0xe8c090, { t: pick(["plaster", "lacquer", "pale"], n), uv: [2, 1], ry: (-side * Math.PI) / 2 });
        else {
          // Neighbors share a wall, open toward the front.
          k.panel(far, y, -3.3, 3.8, h, 0xe8c9a0, { t: pick(["plaster", "pale"], n), uv: [1.4, 1], ry: Math.PI / 2, two: 1 });
          k.box(far, y + h - 0.7, -0.75, 0.12, 0.5, 1.4, C.dark);
        }
        // The inn's second tower needs a wall of its own on the near side.
        if (APART && side > 0 && !step) k.panel(near, y, -2.6, 5.2, h, 0xe8c090, { t: pick(["plaster", "pale"], n), uv: [2, 1], ry: Math.PI / 2 });
        for (let r = 0; r < rooms; r++) {
          const x = Math.min(near, far) + cw * (r + 0.5), q = n + r * 5;
          k.panel(x, y, -5.2, cw, h, C.white, { t: pick(arts, q), uv: [cw > 2.8 ? 1 : 0.8, 1] });
          if (r) {
            k.panel(x - cw / 2, y, -3.5, 3.4, h, 0xe8c9a0, { t: "pale", uv: [1, 1], ry: Math.PI / 2, two: 1 });
            post(k, x - cw / 2, -1.8, h - 0.2, C.red, 0.09, y);
          }
          const old = { lamps: o.lamps, steam: [], stand: [] };
          if (!level) {
            shutRoom(k, o, x, y, cw, h, q);
            continue;
          }
          // Every other chamber shows what this side room is for.
          chamberAt(k, old, kind >= 0 && (s + r) % 2 === 0 ? kind : (q * 3 + i) % 7, x, y, cw, h, q);
          if (w0) tired(k, x, y, cw, h, q, w0);
          o.steam.push(...old.steam);
          // Bigger houses have many more rooms, so not all of them have company.
          if (!house || (s + r + step) % 2 === 0) o.stand.push(...old.stand);
          lantern(k, o, x + 0.15 * Math.sin(q), y + h - 0.95, -1.2, 0.17, q % 2 ? 0xffb765 : 0xffc877, 1.2, y + h - 0.2);
        }
        if (level > 3) finery(k, Math.min(near, far) + 0.2, Math.max(near, far) - 0.2, y, h, level);
        rail(k, near + side * (side > 0 || step ? 0 : 0.2), 0.02, far, 0.02, y, 0.48);
        for (const x of [near + side * 0.08, far]) k.cyl(x, y, -0.02, 0.1, h - 0.2, C.red);
        // One eave runs the length of the wing.
        if (last && (s === storeys - 1 || s % 2 === 0)) skirt(k, side, row[0].near, far, y + h - 0.08, n);
      }
      // Banners hung from the outer eaves.
      if (last && level && i % 2 === 0) cloth(k, far + side * 0.45, H - 0.75, 0.55, 0.62, Math.min(3.4, H * 0.5), pick(["noren", "waves", "indigo"], i), C.white, { uv: [1, 2] });
      age(k, o, from, lit, w0);
      if(decor){
        const scale=w/9.25;
        k.at(mid,0,0,0,scale,()=>furnishRoom(k,i,decor,false,0,true,false,o,{mid,scale,from,place}));
      }
    }
    // Bridges cross to the right wing behind the teacup lift.
    if (side > 0) {
      const { level = 3 } = sides.find((s) => s?.place === 1) || {}, from = k.p.length / 3;
      k.box((X + GAP) / 2, -0.16, -4.6, GAP - X, 0.16, 1.1, C.white, { t: "floor", turn: 1 });
      rail(k, X, -4.05, GAP, -4.05, 0, 0.5);
      if (APART) moonbridge(k, o, i);
      age(k, o, from, o.lamps.length, wear(level));
    }
  }
}
// Tables measure from the floor, so lift the small ones to their storey.
function chamberAt(k, o, kind, x, y, w, h, n) {
  if (kind !== 0) return chamber(k, o, kind, x, y, w, h, n);
  const inner = { lamps: [], steam: [], stand: [] };
  k.at(0, y, 0, 0, 1, () => chamber(k, inner, kind, x, 0, w, h, n));
  o.steam.push(...inner.steam.map((s) => ({ ...s, y: s.y + y })));
  o.stand.push(...inner.stand.map((s) => ({ ...s, y: s.y + y })));
}
// Little pagoda roofs over the shoulders of the top floor.
export function shoulders(k, w, d = 7, sides = [-1, 1]) {
  for (const side of sides) {
    const near = side < 0 ? -X : GAP, mid = near + (side * w) / 2, r = w / 2 + 0.7, zc = -d / 2, long = (d / 2 + 0.8) / r;
    for (const [y, q] of [[0, 1], [1.75, 0.62]]) {
      k.surface((u, v) => {
        const a = u * Math.PI * 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.max(Math.abs(c), Math.abs(s));
        const rr = (0.25 + 0.75 * v) * r * q * Math.min(1.3, sq), corner = Math.pow(Math.max(0, sq - 1) / 0.414, 2);
        return [mid + c * rr, y + 1.35 * q * Math.pow(1 - v, 1.5) + corner * 0.4 * v, zc + s * rr * long];
      }, 32, 6, C.white, { t: "tiles", uv: [10, 1], out: 1, two: 1 });
      if (y) k.box(mid, y - 0.75, zc, w * 0.55, 0.85, d * 0.55, C.white, { t: "shoji", fit: [1, 0.5], g: 0.5, out: 1 });
    }
    for (const z of [-0.18, 0.18]) k.lathe(mid, 2.45, zc + z * d, [[0.2, 0], [0.26, 0.12], [0.1, 0.25], [0.2, 0.42], [0.08, 0.6], [0.13, 0.75], [0.02, 1.5]], C.gold, { out: 1 });
  }
}
// It drifts behind the tower, trailing lanterns.
export function whale(k) {
  const body = (u, v) => {
    const s = v * 2 - 1, a = u * Math.PI * 2, r = 2.6 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.2)), 0.55) * (s > 0 ? 1 : 1 - 0.55 * Math.pow(-s, 1.3)) + 0.02;
    return [s * 8, Math.sin(a) * r * 0.86 + (s < 0 ? s * s * 1.6 : 0), Math.cos(a) * r];
  };
  k.with({ out: 0.7, id: 0.42 }, () => {
    k.surface(body, 30, 30, 0xe8dcc0, { t: "plain", uv: [3, 3], grad: 0x4a6f9c, gradY: [-1.4, 0.5], two: 1 });
    for (const a of [-1, 1]) {
      k.surface((u, v) => [2.6 - v * 2.6 + (u - 0.5) * 1.9 * (1 - v * 0.7), -1.1 - v * 1.2, a * (2.0 + v * 2.9)], 6, 8, 0x4a6f9c, { two: 1, grad: 0x5f88b0 });
      k.surface((u, v) => [-7.4 - v * 2.1 + (u - 0.5) * 1.6 * (1 - v * 0.5), 1.5 + 0.4 * v, a * v * 2.7], 5, 8, 0x4a6f9c, { two: 1, move: BOB, pivot: [-7.4, 1.5, 0] });
    }
  });
  for (const a of [-1, 1]) {
    k.ball(5.6, 0.0, a * 1.72, 0.17, 0.2, 0.1, 0x2b1820);
    k.tube([[7.5, -0.5, a * 0.7], [6.2, -0.75, a * 1.6], [4.6, -0.35, a * 2.15]], 0.045, 0x2b3a55);
  }
  for (let i = 0; i < 7; i++) k.tube([[6.2 - i * 0.12, -1.35 - 0.05 * i, -1.1 + i * 0.36], [3, -2.15, -1.2 + i * 0.4], [0, -2.1, -1.1 + i * 0.36]], 0.03, 0xb8a98a);
  // A garden and a tiny shrine ride on its back.
  k.ball(0.4, 2.05, 0, 2.7, 0.4, 1.35, 0x6f9a55, { t: "leaves", uv: [4, 2], out: 1, grad: 0xb0ca6c });
  tree(k, -1.0, 2.25, 0.2, 1.8, 0xe08a9a, { out: 1, top: 0xffe3dc });
  tree(k, 1.9, 2.2, -0.3, 1.4, 0x3f7560, { out: 1, top: 0x9ec28a });
  k.box(0.5, 2.35, 0.1, 0.9, 0.65, 0.8, 0xffe0a0, { t: "shoji", fit: [1, 0.6], g: 0.8 });
  k.lathe(0.5, 3.0, 0.1, [[0.85, 0], [0.4, 0.25], [0.05, 0.6]], 0x3f7f73, { t: "tiles", uv: [5, 1], seg: 8 });
  for (let i = 0; i < 9; i++) {
    const x = 4.2 - i * 1.15, y = -2.2 + (i > 5 ? (i - 5) * 0.55 : 0);
    k.with({ move: SWING, pivot: [x, y, 1.2] }, () => {
      k.cyl(x, y - 0.75, 1.2, 0.02, 0.8, C.dark, { seg: 4 });
      k.ball(x, y - 1.05, 1.2, 0.27, 0.34, 0.27, i % 2 ? 0xff9a6a : 0xffc877, { g: 1, t: "paper", uv: [1, 1] });
    });
  }
}
