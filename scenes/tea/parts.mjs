// Building pieces shared by every floor. Floors are 9.2 wide and 7 deep, with
// the open side at z = 0 facing the player.
import { SWING, CLOTH, LEAF, FIRE } from "./kit.mjs";
import { teapot } from "./cast.mjs";
import { house } from "./style.mjs";
import { fruit, quilted } from "./houses.mjs";
export const X = 4.6, Z = -7;
export const C = {
  red: 0xc2412f, deep: 0x8f2a2a, gold: 0xe3b04e, dark: 0x4b2a26, wood: 0x9a5a38, honey: 0xc98545, cream: 0xfff1d2,
  teal: 0x2f7d80, pine: 0x2e5a50, indigo: 0x34507c, plum: 0x6c4470, leaf: 0x6f9a4c, moss: 0x7da058, stone: 0x9a948e, white: 0xffffff, copper: 0xd98a55, tea: 0xb8b04a,
};
export const tau = Math.PI * 2;
export function lantern(k, o, x, y, z, r = 0.24, c = 0xffc877, h = 1.25, top = y + r * h + 0.55) {
  const pivot = [x, top, z];
  k.with({ move: SWING, pivot }, () => {
    k.cyl(x, y + r * h * 0.9, z, 0.012, top - y - r * h * 0.9, C.dark, { seg: 5 });
    if (house === 1) {
      // Six-sided, in a dark frame, with a small cap to keep the snow off.
      k.lathe(x, y - r * h, z, [[r * 0.72, 0], [r * 0.98, r * h * 1.75]], c, { t: "paper", uv: [1, 1], g: 1, seg: 6, raw: 1 });
      for (let i = 0; i < 6; i++) { const a = i * 1.0472; k.tube([[x + Math.sin(a) * r * 0.74, y - r * h, z + Math.cos(a) * r * 0.74], [x + Math.sin(a) * r, y + r * h * 0.75, z + Math.cos(a) * r]], r * 0.07, C.dark, { seg: 4, n: 1 }); }
      k.lathe(x, y + r * h * 0.72, z, [[r * 1.35, 0], [r * 0.7, r * 0.3], [r * 0.1, r * 0.62]], C.dark, { seg: 6, raw: 1 });
      k.cyl(x, y - r * h * 1.1, z, r * 0.8, r * 0.12, C.dark, { seg: 6 });
      return;
    }
    if (house === 2) {
      // A glass fishing float in its net of rope.
      const glass = { 0xffc877: 0xffd070, 0xff9a6a: 0x6fe6d4, 0xffb765: 0x8fd8ff, 0xffd890: 0x9ff0c0 }[c] || c;
      k.ball(x, y, z, r * 1.08, r * 1.08, r * 1.08, glass, { g: 0.95 });
      for (const a of [0, 1.05, 2.1]) k.ring(x, y, z, r * 1.1, r * 0.07, 0xc9a06a, { rx: Math.PI / 2, ry: a });
      k.ring(x, y, z, r * 1.1, r * 0.07, 0xc9a06a);
      k.cyl(x, y - r * 1.9, z, r * 0.1, r * 0.8, 0xc9a06a, { seg: 5 });
      return;
    }
    k.ball(x, y, z, r, r * h, r, c, { t: "paper", uv: [1, 1], g: 1 });
    k.cyl(x, y + r * h * 0.88, z, r * 0.52, r * 0.24, C.dark);
    k.cyl(x, y - r * h * 1.1, z, r * 0.52, r * 0.24, C.dark);
    k.cyl(x, y - r * h * 1.1 - r * 0.9, z, r * 0.09, r * 0.9, C.gold);
  });
  o.lamps.push([x, y, z, 0.55 + r]);
}
export function cloth(k, x, y, z, w, h, t, c = C.white, o = {}) {
  k.panel(x, y - h, z, w, h, c, { t, cut: 7, two: 1, move: CLOTH, pivot: [x, y, z], ...o });
}
// Split door curtain on a rail.
export function noren(k, x, y, z, w, h, t = "noren", c = C.white, o = {}) {
  k.box(x, y - 0.02, z, w + 0.24, 0.07, 0.07, C.dark, o);
  const n = 3;
  for (let i = 0; i < n; i++) cloth(k, x - w / 2 + (w / n) * (i + 0.5), y, z, w / n - 0.05, h, t, c, { uv: [1, 1], ...o });
}
export function rail(k, x0, z0, x1, z1, y, h = 0.62) {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), n = Math.max(1, Math.round(len / 1.15));
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.box(cx, y + h - 0.08, cz, len, 0.09, 0.12, C.red, { ry: a });
  k.box(cx, y + h * 0.5, cz, len, 0.05, 0.07, C.red, { ry: a });
  k.box(cx, y + 0.03, cz, len, 0.07, 0.09, C.red, { ry: a });
  for (let i = 0; i <= n; i++) {
    const x = x0 + (dx * i) / n, z = z0 + (dz * i) / n;
    k.box(x, y, z, 0.11, h + 0.1, 0.11, C.red);
    k.lathe(x, y + h + 0.1, z, [[0.05, 0], [0.095, 0.06], [0.02, 0.17]], C.gold);
    k.box(x, y + 0.02, z, 0.125, 0.07, 0.125, C.gold);
  }
  for (let i = 0; i < n * 3; i++) {
    const f = (i + 0.5) / (n * 3);
    k.box(x0 + dx * f, y + 0.05, z0 + dz * f, 0.035, h * 0.5, 0.035, C.deep);
  }
}
export function post(k, x, z, h, c = C.red, r = 0.15, y = 0) {
  k.cyl(x, y, z, r, h, c);
  k.cyl(x, y, z, r * 1.35, 0.17, C.stone);
  for (const b of [0.2, h - 0.5]) {
    k.cyl(x, y + b, z, r * 1.12, 0.09, C.gold);
    k.cyl(x, y + b + 0.16, z, r * 1.08, 0.04, C.gold);
  }
  k.box(x, y + h - 0.24, z, r * 4.4, 0.13, r * 2.2, C.dark);
  k.box(x, y + h - 0.11, z, r * 6.4, 0.12, r * 2.2, c);
}
// Curved, tiled eave. `side` is front, left or right.
export function eave(k, side, y, reach, drop, o = {}) {
  const w = o.w || 2 * X + 1.1, n = side === "front" ? 18 : 14;
  const fn = (u, v) => {
    const s = u * 2 - 1, lift = Math.pow(Math.abs(s), 3.2) * 0.32 * v, out = v * reach, fall = drop * (1 - Math.pow(1 - v, 1.8));
    if (side === "front") return [s * (w / 2 + 0.25 * v), y - fall + lift, out + (o.z || 0)];
    const zz = Z / 2 + s * (-Z / 2 + 0.3);
    return [(side === "left" ? -1 : 1) * (X + 0.12 + out), y - fall + lift, side === "left" ? zz : -zz + Z];
  };
  k.surface((u, v) => fn(u, v), n, 5, o.c || C.white, { t: "tiles", uv: [side === "front" ? 5 : 4, 1], out: 1, two: 1, flip: 1 });
  for (let i = 0; i <= n; i++) {
    const [x, yy, z] = fn(i / n, 1);
    k.ball(x, yy - 0.015, z, 0.1, 0.1, 0.1, i % 3 ? 0x3f7468 : C.gold, { out: 1, seg: 8 });
  }
  const lip = [];
  for (let i = 0; i <= n; i++) lip.push(fn(i / n, 1).map((q, j) => q - (j === 1 ? 0.12 : 0)));
  k.tube(lip, 0.06, C.deep, { out: 1, seg: 6 });
}
// Floor, ceiling, walls and front beam. Walls face inward, so the near one
// never hides the room.
export function shell(k, H, o = {}) {
  const f = o.floor || "floor", w = 2 * X;
  k.panel(0, Z / 2 - Z / 2, 0, 0.001, 0.001, C.white);
  k.surface((u, v) => [(u * 2 - 1) * X, 0, Z * v], 1, 1, o.floorColor || C.white, { t: f, uv: o.floorUv || [2, 1.5] });
  if (o.ceil !== null) k.surface((u, v) => [(u * 2 - 1) * X, H - 0.42, Z * v], 1, 1, C.white, { t: o.ceil || "dark", uv: o.ceilUv || [2, 1.5], flip: 1 });
  if (o.back !== null) k.panel(0, 0, Z, w, H, o.backColor || C.white, { t: o.back || "plaster", uv: o.backUv || [2, 1] });
  if (o.side !== null)
    for (const s of o.sides || [-1, 1]) k.panel(s * X, 0, Z / 2, -Z, H, o.sideColor || C.white, { t: o.side || o.back || "plaster", uv: o.sideUv || [2, 1], ry: -s * Math.PI / 2 });
  // Front beam, the painted edge of the floor below.
  k.box(0, -0.42, 0.06, w + 0.5, 0.42, 0.24, 0x8c3b2d, { out: 0.0 });
  k.box(0, -0.08, 0.12, w + 0.6, 0.1, 0.32, C.gold);
  k.box(0, -0.42, 0.12, w + 0.6, 0.07, 0.3, C.dark);
  for (let i = -7; i <= 7; i++) k.lathe(i * 0.64, -0.24, 0.18, [[0.001, 0.045], [0.085, 0.02], [0.1, 0]], C.gold, { rx: Math.PI / 2, seg: 8 });
  if (!o.bare) for (const s of [-1, 1]) {
    post(k, s * (X - 0.02), -0.06, H - 0.42, o.post || C.red, 0.13);
    post(k, s * (X - 0.12), Z + 0.12, H - 0.42, o.post || C.red, 0.13);
  }
  if (!o.bare) {
    k.box(0, H - 0.72, Z + 0.12, w, 0.24, 0.2, C.dark);
    for (const s of [-1, 1]) k.box(s * (X - 0.08), H - 0.72, Z / 2, 0.16, 0.24, -Z, C.dark);
  }
}
export function cushion(k, x, z, c, y = 0) {
  k.ball(x, y + 0.07, z, 0.36, 0.09, 0.34, c, { grad: C.cream });
  k.ball(x, y + 0.15, z, 0.035, 0.025, 0.035, C.gold);
}
export function cup(k, x, y, z, c = 0x7fb0a4, r = 0.075) {
  k.lathe(x, y, z, [[r * 0.4, 0], [r * 0.7, r * 0.3], [r, r * 1.1], [r * 1.05, r * 1.5]], c, { seg: 10 });
  k.disc(x, y + r * 1.25, z, r * 0.92, C.tea, { g: 0.12 });
}
export function table(k, o, x, z, s = 1, opt = {}) {
  const c = opt.c || 0x8c3b2d, y = 0.44;
  if (house === 1) quilted(k, x, z, s, opt);
  else {
    k.cyl(x, y, z, 0.62 * s, 0.075, c, { seg: 26 });
    k.ring(x, y + 0.04, z, 0.62 * s, 0.028, C.gold);
  }
  if (house !== 1) for (let i = 0; i < 4; i++) k.tube([[x + 0.42 * s * Math.sin(i * 1.57 + 0.78), y, z + 0.42 * s * Math.cos(i * 1.57 + 0.78)], [x + 0.52 * s * Math.sin(i * 1.57 + 0.78), 0.2, z + 0.52 * s * Math.cos(i * 1.57 + 0.78)], [x + 0.4 * s * Math.sin(i * 1.57 + 0.78), 0, z + 0.4 * s * Math.cos(i * 1.57 + 0.78)]], 0.04, C.dark);
  teapot(k, x, y + 0.075, z - 0.12, 0.14, opt.pot || 0x3f7f7a);
  cup(k, x + 0.32, y + 0.075, z + 0.1);
  cup(k, x - 0.3, y + 0.075, z + 0.16, 0xe8a07a);
  if (house === 1) fruit(k, x + 0.04, y + 0.075, z + 0.3);
  else k.cyl(x + 0.04, y + 0.075, z + 0.3, 0.13, 0.03, C.cream);
  if (house !== 1) for (let i = 0; i < 3; i++) k.ball(x + 0.04 + 0.055 * Math.sin(i * 2.1), y + 0.13, z + 0.3 + 0.055 * Math.cos(i * 2.1), 0.05, 0.045, 0.05, [0xf2a7a0, 0xa9c46c, C.cream][i]);
  o.steam.push({ x: x + 0.18, y: y + 0.42, z: z - 0.1, size: 0.13, rise: 0.8, n: 3, speed: 0.24 });
  const d = 0.98 * s;
  for (const a of opt.seats || [-1.2, 1.2]) {
    const sx = x + d * Math.sin(a), sz = z + d * Math.cos(a);
    cushion(k, sx, sz, opt.cushion || C.teal);
    o.seats.push({ x: sx, z: sz, ry: Math.atan2(x - sx, z - sz) * 0.72 });
  }
}
export function jar(k, x, y, z, r, h, c, label = C.cream) {
  k.lathe(x, y, z, [[r * 0.7, 0], [r, h * 0.25], [r, h * 0.65], [r * 0.6, h * 0.86], [r * 0.62, h * 0.92]], c, { seg: 14 });
  k.lathe(x, y + h * 0.9, z, [[r * 0.72, 0], [r * 0.6, h * 0.08], [r * 0.1, h * 0.14]], C.dark, { seg: 12 });
  if (label) k.box(x, y + h * 0.3, z + r * 0.93, r * 0.85, h * 0.34, 0.03, label);
}
export function basket(k, x, y, z, r, h, fill = C.leaf) {
  k.cyl(x, y, z, r * 0.82, h, C.honey, { r2: r, t: "pale", seg: 16 });
  k.ring(x, y + h, z, r, 0.03, C.wood);
  k.ring(x, y + h * 0.4, z, r * 0.9, 0.02, C.wood);
  if (fill) for (let i = 0; i < 9; i++) k.ball(x + r * 0.6 * Math.sin(i * 2.4) * Math.sqrt(i / 9), y + h + 0.03, z + r * 0.6 * Math.cos(i * 2.4) * Math.sqrt(i / 9), r * 0.34, r * 0.16, r * 0.24, i % 2 ? fill : 0x9cc06a, { ry: i, rz: 0.3 });
}
export function fire(k, o, x, y, z, s = 1) {
  k.with({ move: FIRE, pivot: [x, y, z] }, () => {
    for (const [dx, h, r, c] of [[0, 0.62, 0.21, 0xff8a2c], [0.14, 0.42, 0.14, 0xff6f28], [-0.15, 0.38, 0.13, 0xff7a28], [0.01, 0.36, 0.12, 0xffe07a]])
      k.lathe(x + dx * s, y, z + (c === 0xffe07a ? 0.09 * s : 0), [[r * 0.5, 0], [r, h * 0.28], [r * 0.55, h * 0.65], [0.001, h]], c, { s, g: 1.2, seg: 8 });
  });
  for (let i = 0; i < 4; i++) k.cyl(x - 0.28 * s, y - 0.03, z - 0.1 * s + i * 0.07 * s, 0.05 * s, 0.56 * s, i % 2 ? C.dark : 0x6a3c2c, { rz: -Math.PI / 2 + (i - 1.5) * 0.16 });
  o.lamps.push([x, y + 0.5, z + 0.4, 1.2 * s]);
  o.steam.push({ x, y: y + 0.4, z, size: 0.045, rise: 1.6 * s, n: 7, speed: 0.5, ember: 1, wide: 0.25 * s });
}
export function tree(k, x, y, z, h, c, o = {}) {
  const bend = o.bend || 0.3;
  k.tube([[x, y, z], [x + bend * 0.6, y + h * 0.3, z], [x - bend * 0.2, y + h * 0.6, z + 0.05], [x + bend, y + h * 0.92, z]], 0.07 * h * 0.42, 0x7a4c38, { out: o.out, t: "dark" });
  const pads = o.pads || [[bend, 1, 0.5], [-0.42, 0.72, 0.4], [bend + 0.5, 0.7, 0.42], [0.05, 0.52, 0.32], [-0.2, 0.95, 0.36]];
  k.with({ t: "leaves", uv: [4, 2], move: LEAF, pivot: [x, y + h * 0.7, z], out: o.out }, () => {
    for (const [dx, dy, r] of pads)
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + dx * 5, q = r * h * 0.42;
        k.ball(x + dx * h * 0.42 + Math.sin(a) * q * 0.6, y + dy * h + (i % 2) * q * 0.2, z + Math.cos(a) * q * 0.55, q, q * 0.5, q * 0.85, c, { grad: o.top || C.cream, gradY: [y + dy * h - q, y + dy * h + q * 2.2], id: 0.3 + (((dx * 7.7) % 1) + 1) % 1 * 0.5 });
      }
  });
}
export function shelf(k, x, y, z, w, n, gap, fill, o = {}) {
  const h = n * gap;
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y, z, 0.08, h + 0.06, 0.42, C.dark);
  for (let i = 0; i <= n; i++) k.box(x, y + i * gap, z, w, 0.055, 0.42, C.wood);
  if (o.backing !== null) k.box(x, y, z - 0.2, w, h, 0.03, o.backing || 0x5a2f28);
  if (fill) for (let i = 0; i < n; i++) fill(y + i * gap + 0.055, i);
}
export { teapot };
