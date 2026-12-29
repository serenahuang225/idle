// What each guest leaves behind, by keepsake index (the order of `keepsakes` in
// tea/tales.js, so append only). Every one stands on the same low plinth, so they
// all take up the same room on the floor. `y` is the top of the plinth.
import { BOB, SWING } from "./kit.mjs";
const gold = 0xe3b04e, brass = 0xd9a04a, cream = 0xfff1d2, wood = 0x9a6a42, dark = 0x4a3028, red = 0xb23a30, blue = 0x4a78a8, stone = 0xa8a2a0, green = 0x6f9a55;
const up = { rx: Math.PI / 2 }, y = 0.34;
const orb = (k, x, h, z, r, c, o) => k.ball(x, h, z, r, r, r, c, o);
// A small easel that holds up something flat.
const easel = (k) => { for (const s of [-1, 1]) k.box(s * 0.3, y, -0.12, 0.07, 1.1, 0.07, dark, { rz: -s * 0.12 }); k.box(0, y + 0.12, 0.06, 0.95, 0.07, 0.22, dark); };
// A flat sheet leaning on the easel. `lines` are strokes of ink.
const sheet = (k, w, h, c, lines, o = {}) => k.at(0, y + 0.19, 0.02, 0, 1, () => {
  k.box(0, 0, 0, w, h, 0.045, c, { rx: -0.14 });
  lines.forEach(([x, up_, l, ink = 0x5a4038, t = 0.045]) => k.box(x, up_, 0.035 + (h / 2 - up_) * 0.14, l, t, 0.02, ink, { rx: -0.14 }));
  o.more?.();
});
// A clear jar with something in it.
const jar = (k, c, inside) => { k.lathe(0, y, 0, [[0.3, 0], [0.4, 0.12], [0.4, 0.62], [0.24, 0.84], [0.24, 0.94]], c, { g: 0.42 }); k.cyl(0, y + 0.94, 0, 0.28, 0.14, wood); k.ring(0, y + 0.86, 0, 0.27, 0.035, gold); inside?.(); };
const bell = (k, c, h = 0) => k.lathe(0, y + h, 0, [[0.44, 0], [0.38, 0.1], [0.32, 0.42], [0.2, 0.62], [0.02, 0.68]], c, { two: 1, g: 0.12 });
const cone = (k, c, tip, n = 6) => { for (let j = 0; j < n; j++) { const r = 0.42 * Math.sin(((j + 1.2) / (n + 1.4)) * Math.PI) + 0.06; for (let i = 0; i < 9; i++) { const a = i * 0.698 + j * 0.35; k.ball(Math.sin(a) * r, y + 0.12 + j * 0.17, Math.cos(a) * r, 0.13, 0.07, 0.13, j % 2 ? c : tip); } } k.lathe(0, y, 0, [[0.2, 0], [0.38, 0.4], [0.3, 0.8], [0.03, n * 0.18 + 0.08]], c); };
const models = [
  // Half a bench: two legs, a back, and one end sawn off.
  (k) => { k.box(-0.08, y + 0.42, 0, 0.98, 0.1, 0.5, wood, { t: "dark" }); k.box(-0.08, y + 0.72, -0.24, 0.98, 0.34, 0.08, wood, { t: "dark" }); for (const z of [-0.2, 0.2]) k.box(-0.48, y, z, 0.1, 0.42, 0.1, dark); k.box(-0.48, y + 0.42, -0.24, 0.1, 0.72, 0.1, dark); for (let i = 0; i < 4; i++) k.box(0.42 + 0.05 * (i % 2), y + 0.43, -0.18 + i * 0.12, 0.12, 0.08, 0.1, 0xf0cf8c); k.box(0.3, y, 0, 0.07, 0.42, 0.07, 0x7a6a5a, { rz: 0.1 }); },
  // A ferry ticket, clipped at the corner.
  (k) => { easel(k); sheet(k, 1.05, 0.62, cream, [[0, 0.5, 0.9, red, 0.06], [-0.12, 0.36, 0.6], [-0.18, 0.25, 0.48], [-0.14, 0.14, 0.56], [0, 0.04, 0.9, red, 0.05]], { more: () => k.cyl(0.34, 0.24, 0.04, 0.11, 0.03, red, up) }); },
  // A dry handkerchief over a little rail.
  (k) => { for (const s of [-1, 1]) k.cyl(s * 0.5, y, 0, 0.05, 1.05, dark); k.cyl(-0.58, y + 1.02, 0, 0.045, 1.16, dark, { rz: -Math.PI / 2 }); k.surface((u, v) => [(u - 0.5) * 0.82, y + 1.08 - Math.abs(v - 0.42) * 1.25, (v - 0.42) * 0.36 + 0.03 * Math.sin(u * 11)], 14, 10, 0x8fb8d8, { two: 1 }); for (let i = 0; i < 6; i++) orb(k, -0.3 + (i % 3) * 0.3, y + 0.48 + (i > 2) * 0.28, 0.2 - (i > 2) * 0.07, 0.05, cream); },
  // A jar of soft rain, with its own small cloud.
  (k) => { jar(k, 0xbfe0ee, () => { for (let i = 0; i < 7; i++) k.ball(0.41 * Math.sin(i * 0.9), y + 0.18 + (i % 3) * 0.13, 0.41 * Math.cos(i * 0.9), 0.035, 0.08, 0.035, 0x5a9ad0, { g: 0.4 }); }); k.with({ move: BOB, pivot: [0, y + 1.4, 0] }, () => { for (const [x, r] of [[-0.22, 0.16], [0, 0.24], [0.24, 0.17]]) orb(k, x, y + 1.36, 0, r, 0xf4f6fb, { id: 0.4 }); }); },
  // A bell with no clapper, hung from a frame.
  (k) => { for (const s of [-1, 1]) k.box(s * 0.56, y, 0, 0.09, 1.3, 0.12, red); k.box(0, y + 1.28, 0, 1.36, 0.1, 0.16, dark); k.with({ move: SWING, pivot: [0, y + 1.28, 0] }, () => { bell(k, brass, 0.46); k.ring(0, y + 1.18, 0, 0.07, 0.025, brass, up); k.ring(0, y + 0.56, 0, 0.43, 0.035, gold); }); },
  // The smallest stone, very proud of its cushion.
  (k) => { k.ball(0, y + 0.13, 0, 0.56, 0.16, 0.42, 0x8f5a86, { t: "carpet" }); for (const a of [-1, 1]) for (const b of [-1, 1]) orb(k, a * 0.5, y + 0.12, b * 0.32, 0.07, gold); k.ball(0, y + 0.42, 0, 0.21, 0.17, 0.18, stone, { t: "rock" }); k.ball(0.02, y + 0.58, 0, 0.12, 0.04, 0.1, green); },
  // A paper fish scoop, with the fish that got away.
  (k) => { k.at(0, y + 0.72, 0, 0, 1, () => { k.ring(0.1, 0.12, 0, 0.42, 0.045, red, up); k.cyl(0.1, 0.12, -0.012, 0.4, 0.024, 0xfffaf0, up); k.box(-0.36, -0.7, 0, 0.09, 0.62, 0.06, red, { rz: -0.62 }); }); k.ball(0.2, y + 0.8, 0.12, 0.17, 0.09, 0.05, 0xe8683a, { rz: 0.3 }); k.ball(0.02, y + 0.74, 0.12, 0.08, 0.1, 0.03, 0xe8683a); orb(k, 0.29, y + 0.85, 0.17, 0.022, dark); },
  // A coat button as big as a plate.
  (k) => { k.at(0, y + 0.56, 0, 0, 1, () => { k.cyl(0, 0, -0.06, 0.52, 0.12, blue, up); k.ring(0, 0, 0.06, 0.45, 0.05, 0x7ea6cc, up); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(a * 0.13, b * 0.13, 0.055, 0.06, 0.02, dark, up); for (const a of [-1, 1]) k.box(0, -0.02 + a * 0.13, 0.085, 0.26, 0.045, 0.03, cream); }); k.box(0, y, 0, 0.7, 0.1, 0.3, dark); },
  // A chestnut shell, open like a small green sun.
  (k) => { k.lathe(0, y, 0, [[0.12, 0], [0.36, 0.1], [0.45, 0.32], [0.42, 0.42]], 0x9aa84e, { two: 1 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, h = (i % 5) * 0.075, r = 0.45 - (4 - (i % 5)) * 0.03; k.lathe(Math.sin(a) * r * 0.95, y + 0.06 + h, Math.cos(a) * r * 0.95, [[0.04, 0], [0.004, 0.2]], 0x8a9a40, { raw: 1, seg: 5, ry: a, rx: 1.2 }); } for (const [x, z, r] of [[-0.14, 0.04, 0.2], [0.15, 0, 0.21], [0, -0.14, 0.18]]) { orb(k, x, y + 0.46, z, r, 0x7a3a22); k.ball(x, y + 0.62, z, 0.06, 0.03, 0.06, 0xd9b48a); } },
  // A deck of cards, fanned out.
  (k) => { k.box(0, y, 0.24, 0.42, 0.14, 0.3, red); k.box(0, y + 0.14, 0.24, 0.42, 0.02, 0.3, cream); for (let i = -2; i <= 2; i++) k.at(i * 0.18, y + 0.16 - Math.abs(i) * 0.05, -0.1 + i * 0.03, 0, 1, () => { k.box(0, 0, 0, 0.36, 0.72, 0.022, cream, { rz: -i * 0.2 }); k.box(i * 0.06, 0.28, 0.016, 0.15, 0.15, 0.012, i % 2 ? red : dark, { rz: Math.PI / 4 - i * 0.2 }); }); },
  // A road lamp on a post, still lit.
  (k) => { k.cyl(0, y, 0, 0.2, 0.1, stone); k.cyl(0, y + 0.1, 0, 0.06, 0.72, dark); k.box(0, y + 0.8, 0, 0.46, 0.05, 0.46, dark); k.box(0, y + 0.85, 0, 0.34, 0.4, 0.34, 0xffd48c, { g: 0.9 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * 0.19, y + 0.85, b * 0.19, 0.05, 0.4, 0.05, dark); k.lathe(0, y + 1.25, 0, [[0.38, 0], [0.16, 0.16], [0.03, 0.26]], 0x3f6f68, { raw: 1, seg: 4, ry: Math.PI / 4 }); },
  // A rice mallet across its mortar.
  (k) => { k.lathe(0, y, 0, [[0.3, 0], [0.26, 0.16], [0.44, 0.38], [0.46, 0.5], [0.36, 0.5]], wood, { two: 1, raw: 1 }); k.ball(0, y + 0.46, 0, 0.35, 0.12, 0.35, 0xfffaf0); k.cyl(-0.42, y + 0.72, 0.02, 0.17, 0.52, 0xc49a62, { rz: -Math.PI / 2 - 0.25 }); k.cyl(-0.18, y + 0.66, 0.02, 0.045, 0.9, dark, { rz: -0.3 }); },
  // A bottled current, forever turning.
  (k) => { k.lathe(0, y, 0, [[0.36, 0], [0.42, 0.2], [0.36, 0.56], [0.13, 0.78], [0.12, 1.02], [0.16, 1.06]], 0x5fb4c8, { g: 0.4 }); k.cyl(0, y + 1.04, 0, 0.1, 0.16, wood); for (let j = 0; j < 3; j++) k.tube(Array.from({ length: 9 }, (_, i) => { const a = i * 0.6 + j * 2.1, r = 0.42 - Math.abs(i - 3) * 0.012 - (i > 6) * 0.08; return [Math.sin(a) * r, y + 0.1 + i * 0.065, Math.cos(a) * r]; }), 0.03, 0xe8fbff, { g: 0.6, seg: 6, n: 26 }); },
  // A brass room key with its tag.
  (k) => { k.at(0, y + 0.02, 0, 0, 1, () => { k.ring(0, 0.98, 0, 0.21, 0.06, brass, up); k.cyl(0, 0.08, 0, 0.055, 0.7, brass); for (const h of [0.1, 0.26]) k.box(0.14, h, 0, 0.24, 0.09, 0.07, brass); k.ring(0, 0.74, 0, 0.085, 0.035, gold); k.tube([[-0.16, 0.9, 0.04], [-0.32, 0.8, 0.06], [-0.4, 0.62, 0.06]], 0.018, cream); k.box(-0.42, 0.26, 0.06, 0.24, 0.38, 0.05, red, { rz: 0.1 }); k.box(-0.42, 0.4, 0.09, 0.1, 0.1, 0.02, cream, { rz: 0.1 }); }); },
  // A corrected page: one word crossed out, one written above.
  (k) => { easel(k); sheet(k, 0.78, 0.98, cream, [[0, 0.84, 0.5], [0, 0.72, 0.56], [-0.1, 0.56, 0.34], [-0.1, 0.565, 0.42, red, 0.03], [0.06, 0.64, 0.26, red, 0.035], [0, 0.42, 0.56], [0, 0.3, 0.52], [-0.12, 0.18, 0.3]]); k.box(0.5, y, 0.2, 0.05, 0.62, 0.05, red, { rz: -0.35 }); },
  // A pilgrim's flask: a gourd with a cord.
  (k) => { k.ball(0, y + 0.34, 0, 0.38, 0.35, 0.36, 0xd98a3a); k.ball(0, y + 0.82, 0, 0.23, 0.22, 0.22, 0xe8a04e); k.cyl(0, y + 1, 0, 0.07, 0.16, wood); k.ring(0, y + 0.64, 0, 0.2, 0.05, red); k.tube([[0.18, y + 0.62, 0.1], [0.42, y + 0.44, 0.2], [0.44, y + 0.12, 0.22]], 0.028, red); orb(k, 0.44, y + 0.1, 0.22, 0.07, gold); },
  // An unposted letter with a wax seal.
  (k) => { easel(k); sheet(k, 1.0, 0.66, 0xf3dfb3, []); k.at(0, y + 0.19, 0.06, 0, 1, () => { for (const s of [-1, 1]) { k.box(s * 0.25, 0.44, 0, 0.6, 0.03, 0.02, wood, { rz: s * 0.52 }); k.box(s * 0.3, 0.1, 0.03, 0.44, 0.022, 0.02, 0xc9a870, { rz: -s * 0.4 }); } k.cyl(0, 0.3, 0.01, 0.12, 0.05, red, up); k.ring(0, 0.3, 0.07, 0.07, 0.02, 0xd9584c, up); }); },
  // A snowflake that stays.
  (k) => k.with({ g: 0.5, move: BOB, pivot: [0, y + 0.78, 0] }, () => { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a); k.tube([[0, y + 0.78, 0], [c * 0.5, y + 0.78 + s * 0.5, 0]], 0.04, 0xdff4ff, { seg: 6 }); for (const q of [-1, 1]) k.tube([[c * 0.28, y + 0.78 + s * 0.28, 0], [c * 0.28 + 0.17 * Math.cos(a + q * 0.9), y + 0.78 + s * 0.28 + 0.17 * Math.sin(a + q * 0.9), 0]], 0.03, 0xa8d8f4, { seg: 6 }); orb(k, c * 0.52, y + 0.78 + s * 0.52, 0, 0.055, 0xffffff); } orb(k, 0, y + 0.78, 0, 0.1, 0xffffff); }),
  // A fir cone.
  (k) => cone(k, 0x8a5a38, 0xb98250),
  // A folded bath towel, with a little bucket.
  (k) => { for (let i = 0; i < 3; i++) k.box(-0.18, y + i * 0.17, 0, 0.72 - i * 0.03, 0.16, 0.56, [0xfffaf0, 0x7fb0c4, 0xfffaf0][i]); k.box(-0.18, y + 0.02, 0.285, 0.16, 0.49, 0.02, blue); k.lathe(0.42, y, 0, [[0.18, 0], [0.22, 0.34]], 0xd9a566, { two: 1, raw: 1 }); k.ring(0.42, y + 0.1, 0, 0.2, 0.022, dark); k.ring(0.42, y + 0.27, 0, 0.215, 0.022, dark); },
  // A postman's bell with a handle and a ribbon.
  (k) => { bell(k, gold); k.ring(0, y + 0.06, 0, 0.44, 0.04, brass); k.cyl(0, y + 0.66, 0, 0.065, 0.42, dark); orb(k, 0, y + 1.1, 0, 0.1, dark); for (const s of [-1, 1]) { k.ball(s * 0.15, y + 0.72, 0.09, 0.14, 0.08, 0.05, red, { rz: s * 0.4 }); k.box(s * 0.09, y + 0.42, 0.24, 0.07, 0.26, 0.03, red, { rz: s * 0.25 }); } },
  // A sweet rice cup, steaming.
  (k) => { k.cyl(0, y, 0, 0.5, 0.05, red); k.lathe(0, y + 0.05, 0, [[0.2, 0], [0.32, 0.1], [0.4, 0.46], [0.42, 0.52]], 0xf4ede0, { two: 1, t: "waves", uv: [3, 1] }); k.disc(0, y + 0.5, 0, 0.39, 0xfffdf4, { g: 0.2 }); for (let i = 0; i < 5; i++) k.ball(0.2 * Math.sin(i * 2.4), y + 0.52, 0.2 * Math.cos(i * 2.4), 0.07, 0.03, 0.05, 0xf3dfb3); for (const x of [-0.14, 0.12]) k.tube([[x, y + 0.64, 0], [x + 0.08, y + 0.8, 0], [x - 0.04, y + 0.95, 0], [x + 0.06, y + 1.1, 0]], 0.028, 0xffffff, { g: 0.5, seg: 6 }); },
  // A sailor's whistle on a rope.
  (k) => { k.cyl(-0.3, y + 0.52, 0, 0.12, 0.62, brass, { rz: -Math.PI / 2 }); k.ball(0.32, y + 0.42, 0, 0.23, 0.23, 0.19, brass); k.box(0.04, y + 0.6, 0, 0.14, 0.05, 0.14, dark); k.ring(0.56, y + 0.52, 0, 0.09, 0.028, gold, up); k.tube([[0.6, y + 0.45, 0], [0.62, y + 0.14, 0.2], [0.2, y + 0.05, 0.36], [-0.3, y + 0.05, 0.3], [-0.52, y + 0.05, 0]], 0.04, 0xf0e6d4, { seg: 6 }); for (const x of [-0.18, 0.3]) k.cyl(x, y, 0, 0.05, x > 0 ? 0.22 : 0.42, dark); },
  // A red roof tile with a round, stamped end.
  (k) => { for (const x of [-0.32, 0.32]) k.surface((u, v) => [x + (u - 0.5) * 0.62, y + 0.12 + 0.2 * (1 - Math.sin(u * Math.PI)) + 0.42 * v, 0.32 - 0.64 * v], 10, 2, 0xc4502f, { two: 1 }); k.at(0, 0, 0, 0, 1, () => { k.cyl(0, y + 0.3, 0.34, 0.17, 0.8, 0xd9684a, { rx: -Math.PI / 2 + 0.58 }); k.cyl(0, y + 0.3, 0.34, 0.2, 0.06, 0xb23a28, up); k.ring(0, y + 0.3, 0.41, 0.13, 0.025, 0xf0a07a, up); orb(k, 0, y + 0.3, 0.41, 0.05, 0xf0a07a); }); },
  // A swing rope and its seat, on a branch.
  (k) => { for (const s of [-1, 1]) k.cyl(s * 0.6, y, 0, 0.06, 1.36, wood, { rz: s * 0.05 }); k.cyl(-0.66, y + 1.34, 0, 0.07, 1.32, wood, { rz: -Math.PI / 2 }); for (const [x, c] of [[-0.3, 0x3f9a62], [0.42, 0x6cb04e]]) k.ball(x, y + 1.44, 0, 0.2, 0.09, 0.15, c); k.with({ move: SWING, pivot: [0, y + 1.34, 0] }, () => { for (const s of [-1, 1]) k.cyl(s * 0.27, y + 0.4, 0, 0.028, 0.95, 0xe8cf94); k.box(0, y + 0.34, 0, 0.72, 0.07, 0.28, 0xc4502f); }); },
  // A blue scale, shining like the horizon.
  (k) => { k.at(0, y + 0.1, 0, 0, 1, () => { for (const [s, c, z] of [[1, 0x2f6fb4, 0], [0.76, 0x4a9ad4, 0.05], [0.5, 0x8fdcf0, 0.1], [0.24, 0xe8fbff, 0.14]]) k.ball(0, 0.52 - (1 - s) * 0.12, z, 0.44 * s, 0.52 * s, 0.07, c, { g: 0.2 + (1 - s) * 0.5 }); }); k.box(0, y, 0, 0.5, 0.14, 0.32, dark); },
];
export const keepsake = (k, n, plinth) => {
  k.box(0, 0, 0, 1.4, 0.26, 1, plinth);
  k.box(0, 0.26, 0, 1.24, 0.08, 0.86, gold);
  (models[n] || models[0])(k);
};
export const made = models.length;
