// Everyone who lives in or visits the tower. Each character is one sculpted mesh
// on a small skeleton, posed every frame in pose().
import * as T from "three";
import { Kit } from "./kit.mjs";
import { JOINTS, ACTORS, shared, spirits, toon } from "./ink.mjs";
import { house } from "./style.mjs";
import { travelers } from "./travelers.mjs";
import { rarities } from "./rares.mjs";
export const ROOT = 0, BODY = 1, HEAD = 2, EYES = 3, ARML = 4, ARMR = 5, LEGL = 6, LEGR = 7, TAIL = 8, EAR = 9, CUP = 10, TRAY = 11, EARR = 12, EXTRA = 13;
const parent = [-1, 0, 1, 2, 1, 1, 0, 0, 1, 2, 1, 1, 2, 1];
const gold = 0xe3b04e, dark = 0x3a2228, cream = 0xfff1d2, red = 0xc2412f, teal = 0x2f7d80, indigo = 0x34507c, leaf = 0x6f9a4c, wood = 0x8a5236;
function face(k, y, z, o = {}) {
  const s = o.s || 1, gap = (o.gap || 0.13) * s, c = o.c || 0x2b1820;
  for (const a of [-1, 1]) {
    k.ball(a * gap, y, z, 0.045 * s, 0.066 * s, 0.024 * s, c, { j: EYES, seg: 12 });
    k.ball(a * gap + 0.013 * s, y + 0.026 * s, z + 0.02 * s, 0.015 * s, 0.019 * s, 0.01 * s, 0xffffff, { j: EYES, g: 0.4 });
    if (o.blush !== 0) k.ball(a * gap * 1.62, y - 0.075 * s, z - 0.022 * s, 0.05 * s, 0.026 * s, 0.014 * s, o.blush || 0xf08d74, { j: HEAD, seg: 10, id: 0.5 });
  }
  if (o.mouth !== 0) k.ball(0, y - (o.my || 0.085) * s, z + 0.008 * s, 0.026 * s, 0.011 * s, 0.012 * s, 0x8c3034, { j: HEAD });
}
function feet(k, x, c, sole = dark, h = 0.2) {
  for (const [a, j] of [[1, LEGL], [-1, LEGR]]) {
    k.cyl(a * x, 0.04, 0, 0.055, h, c, { j });
    k.ball(a * x, 0.05, 0.05, 0.085, 0.055, 0.13, sole, { j });
  }
}
function robe(k, o) {
  const { r = 0.36, h = 0.95, top = 0.17, c, t, sash = gold, trim = cream } = o, y = 0.14;
  k.lathe(0, y, 0, [[r * 0.98, 0], [r * 1.02, 0.05], [r * 0.86, h * 0.35], [r * 0.74, h * 0.6], [r * 0.76, h * 0.8], [top, h]], c, { j: BODY, sz: 0.86, t, uv: [3, 1.2], grad: o.grad });
  k.ring(0, y + 0.02, 0, r * 0.98, 0.028, trim, { j: BODY });
  k.lathe(0, y + h * 0.5, 0, [[r * 0.8, 0], [r * 0.82, h * 0.08], [r * 0.79, h * 0.17]], sash, { j: BODY, sz: 0.88, raw: 1 });
  k.ball(0, y + h * 0.6, -r * 0.8, 0.17, 0.12, 0.09, sash, { j: BODY });
  for (const a of [-1, 1])
    k.tube([[a * top * 0.95, y + h * 0.98, 0.02], [a * r * 0.42, y + h * 0.86, r * 0.52], [-a * r * 0.12, y + h * 0.66, r * 0.7]], 0.032, trim, { j: BODY, seg: 6 });
}
function sleeves(k, o) {
  const { x = 0.27, y = 0.98, c, len = 0.42, w = 0.17, hand = cream, t, trim = cream } = o;
  for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
    k.ball(a * x * 0.92, y, 0, 0.11, 0.1, 0.11, c, { j, t });
    k.cyl(a * (x + 0.15), y - len, 0.07, w, len, c, { r2: 0.085, rz: a * 0.34, rx: 0.12, j, t });
    k.ring(a * (x + 0.15), y - len, 0.07, w * 0.97, 0.022, trim, { rz: a * 0.34, rx: 0.12, j });
    k.ball(a * (x + 0.155), y - len - 0.04, 0.09, 0.062, 0.07, 0.062, hand, { j });
  }
}
function carry(k, x = -0.36, y = 0.52, z = 0.17) {
  k.lathe(x, y - 0.02, z, [[0.03, 0], [0.06, 0.02], [0.085, 0.08], [0.09, 0.12]], 0x7fb0a4, { j: CUP });
  k.disc(x, y + 0.085, z, 0.08, 0x9fae45, { j: CUP, g: 0.15 });
  k.cyl(0, 0.78, 0.44, 0.27, 0.035, 0x9c3a2c, { j: TRAY, seg: 20 });
  k.ring(0, 0.82, 0.44, 0.265, 0.016, gold, { j: TRAY });
  teapot(k, 0, 0.815, 0.42, 0.115, 0x3f7f7a, { j: TRAY });
  for (const a of [-1, 1]) k.lathe(a * 0.18, 0.815, 0.5, [[0.03, 0], [0.05, 0.04], [0.055, 0.075]], cream, { j: TRAY });
}
export function teapot(k, x, y, z, r, c, o = {}) {
  k.with(o, () => {
    k.lathe(x, y, z, [[r * 0.55, 0], [r * 0.95, r * 0.35], [r, r * 0.8], [r * 0.72, r * 1.3], [r * 0.4, r * 1.45]], c, { t: o.t });
    k.lathe(x, y + r * 1.38, z, [[r * 0.48, 0], [r * 0.34, r * 0.18], [r * 0.05, r * 0.27]], c);
    k.ball(x, y + r * 1.75, z, r * 0.13, r * 0.13, r * 0.13, o.knob || gold);
    k.tube([[x + r * 0.8, y + r * 0.55, z], [x + r * 1.3, y + r * 0.8, z], [x + r * 1.65, y + r * 1.45, z]], r * 0.17, c);
    k.tube([[x - r * 0.7, y + r * 1.15, z], [x - r * 1.45, y + r * 1.25, z], [x - r * 1.35, y + r * 0.55, z], [x - r * 0.85, y + r * 0.4, z]], r * 0.1, o.knob || gold);
  });
}
const human = {
  body: [0, 0.3, 0], head: [0, 1.08, 0], eyes: [0, 1.34, 0.28], armL: [0.26, 0.98, 0], armR: [-0.26, 0.98, 0],
  legL: [0.14, 0.32, 0], legR: [-0.14, 0.32, 0], tail: [0, 0.5, -0.25], ear: [0.1, 1.6, 0], earR: [-0.1, 1.6, 0], cup: [-0.42, 0.54, 0.09], tray: [0, 0.8, 0.44], extra: [0, 0.8, 0],
};
const oval = (a, b, n = 14) => Array.from({ length: n }, (_, i) => [a * Math.cos((i / n) * 6.283), b * Math.sin((i / n) * 6.283)]);
export const cast = {
  // --- the house ---
  ember: {
    p: { ...human, head: [0, 0.98, 0.05], eyes: [0, 1.3, 0.38], tail: [0, 0.4, -0.35] }, wide: 1.25,
    make(k) {
      const skin = 0xd9623a;
      feet(k, 0.2, skin, 0xb84a30);
      k.lathe(0, 0.1, 0, [[0.38, 0], [0.55, 0.22], [0.52, 0.55], [0.3, 0.95]], skin, { j: BODY, sz: 0.92, grad: 0xf08a4a });
      k.ball(0, 0.5, 0.2, 0.36, 0.36, 0.36, 0xffc673, { j: BODY, g: 0.55 });
      k.lathe(0, 0.36, -0.03, [[0.56, 0], [0.55, 0.26], [0.34, 0.63]], indigo, { j: BODY, sz: 0.86, t: "indigo", uv: [3, 1] });
      for (const a of [-1, 1]) k.tube([[a * 0.2, 0.98, 0.18], [a * 0.33, 0.7, 0.44], [a * 0.36, 0.38, 0.45]], 0.055, 0x7a2b28, { j: BODY });
      sleeves(k, { x: 0.38, y: 0.86, c: indigo, hand: skin, trim: 0x7a2b28, w: 0.2 });
      k.ball(0, 1.24, 0.08, 0.44, 0.31, 0.37, skin, { j: HEAD, grad: 0xee8147 });
      k.ball(0, 1.13, 0.22, 0.36, 0.17, 0.28, 0xffcf8a, { j: HEAD });
      face(k, 1.32, 0.42, { gap: 0.24, mouth: 0 });
      k.tube([[-0.24, 1.17, 0.4], [0, 1.1, 0.51], [0.24, 1.17, 0.4]], 0.014, 0x7a2b28, { j: HEAD });
      for (let i = 0; i < 9; i++) k.ball(0.33 * Math.sin(i * 2.4), 1.42 + 0.06 * Math.cos(i * 3), 0.12 + 0.2 * Math.cos(i * 1.7), 0.035, 0.03, 0.035, 0xffd36b, { j: HEAD, g: 0.9 });
      k.cyl(0, 1.42, 0.03, 0.4, 0.08, cream, { j: HEAD, r2: 0.37 });
      k.ball(0.38, 1.47, -0.05, 0.1, 0.07, 0.07, cream, { j: HEAD });
      k.tube([[0, 0.35, -0.35], [0.15, 0.2, -0.75], [0.42, 0.4, -0.95], [0.4, 0.75, -0.9]], 0.13, skin, { j: TAIL });
      k.ball(0.4, 0.92, -0.9, 0.14, 0.24, 0.14, 0xffb13d, { j: TAIL, g: 1 });
    },
  },
  moth: {
    p: { ...human, tail: [0, 0.95, -0.18], ear: [0.09, 1.66, 0.1], earR: [-0.09, 1.66, 0.1] },
    make(k) {
      feet(k, 0.12, cream, red);
      robe(k, { c: 0x3a8a88, sash: 0xe58a3c, r: 0.33 });
      k.lathe(0, 0.22, 0.05, [[0.3, 0], [0.27, 0.24], [0.25, 0.4]], cream, { j: BODY, sz: 0.86 });
      sleeves(k, { c: 0x3a8a88, hand: 0xf3dcc0, x: 0.24 });
      for (let i = 0; i < 11; i++) k.ball(0.21 * Math.sin(i * 0.571), 1.06, 0.17 * Math.cos(i * 0.571), 0.105, 0.085, 0.1, cream, { j: BODY, id: 0.33 });
      k.ball(0, 1.37, 0.02, 0.29, 0.3, 0.28, 0xf3dcc0, { j: HEAD });
      k.ball(0, 1.45, -0.05, 0.325, 0.29, 0.3, 0x9a6a4a, { j: HEAD, grad: 0xc8925e });
      for (const a of [-1, 1]) {
        k.ball(a * 0.2, 1.52, 0.17, 0.15, 0.13, 0.13, 0xb27c50, { j: HEAD, id: 0.41 });
        k.tube([[a * 0.08, 1.66, 0.1], [a * 0.2, 1.88, 0.16], [a * 0.38, 1.98, 0.1]], 0.016, dark, { j: a > 0 ? EAR : EARR });
        for (let i = 1; i < 7; i++) k.ball(a * (0.08 + i * 0.05), 1.7 + i * 0.047, 0.13, 0.05, 0.022, 0.06, 0xd9a566, { j: a > 0 ? EAR : EARR, rz: a * 0.5, id: 0.44 });
        const wing = [[0, 0], [0.3, 0.12], [0.62, -0.02], [0.66, -0.36], [0.46, -0.78], [0.2, -0.84], [0.05, -0.4]].map(([x, y]) => [x * a, y]);
        k.cut(a * 0.04, 1.02, -0.22, a > 0 ? wing : wing.slice().reverse(), 0.025, 0xe7c58c, { j: TAIL });
        k.ball(a * 0.42, 0.72, -0.235, 0.12, 0.13, 0.02, 0x8a4a3a, { j: TAIL });
        k.ball(a * 0.42, 0.72, -0.25, 0.06, 0.07, 0.02, gold, { j: TAIL });
        k.ball(a * 0.34, 0.4, -0.235, 0.08, 0.09, 0.02, 0x3a8a88, { j: TAIL });
      }
      face(k, 1.34, 0.285, { gap: 0.12, s: 1.12 });
      carry(k);
    },
  },
  heron: {
    p: { ...human, head: [0, 1.15, 0], eyes: [0, 1.98, 0.16], ear: [0, 2.08, -0.1] },
    make(k) {
      feet(k, 0.11, 0xd89a4a, 0xd89a4a, 0.3);
      robe(k, { c: 0x4a5f8a, sash: 0xd9d2c0, r: 0.35, h: 1 });
      k.lathe(0, 0.1, 0, [[0.38, 0], [0.3, 0.38], [0.26, 0.5]], 0x33385a, { j: BODY, sz: 0.86 });
      sleeves(k, { c: 0x4a5f8a, y: 1.02, hand: 0xdfe3e6, w: 0.21, len: 0.48 });
      k.tube([[0, 1.05, 0], [0, 1.32, -0.09], [0, 1.6, 0.02], [0, 1.9, 0]], 0.095, 0xe8ebe8, { j: HEAD });
      k.ball(0, 1.95, 0.03, 0.17, 0.16, 0.2, 0xf2f2ea, { j: HEAD });
      k.add(new T.ConeGeometry(1, 1, 8), 0, 1.92, 0.42, 0.055, 0.5, 0.055, 0xe0a23f, { j: HEAD, rx: Math.PI / 2 });
      for (const a of [-1, 0, 1]) k.tube([[a * 0.05, 2.06, 0], [a * 0.09, 2.13, -0.18], [a * 0.14, 2.03, -0.42]], 0.028, 0x2e3350, { j: EAR });
      face(k, 1.98, 0.17, { gap: 0.1, s: 0.8, mouth: 0, blush: 0 });
      for (const a of [-1, 1]) k.ring(a * 0.085, 1.98, 0.2, 0.062, 0.009, gold, { j: HEAD, rx: Math.PI / 2 });
      k.cyl(0, 2.07, 0, 0.1, 0.17, 0x2e3350, { j: HEAD, r2: 0.075 });
    },
  },
  pangolin: {
    p: { ...human, head: [0, 0.95, 0.05], eyes: [0, 1.22, 0.33], tail: [0, 0.35, -0.3] }, wide: 1.1,
    make(k) {
      feet(k, 0.17, 0xc99a68, 0x8b5c3c);
      k.lathe(0, 0.1, 0, [[0.34, 0], [0.45, 0.25], [0.4, 0.6], [0.2, 0.95]], 0xd9b07a, { j: BODY });
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * 0.5 + ((i + (j % 2) * 0.5 - 4) / 8) * Math.PI * 1.15 + Math.PI, r = [0.47, 0.49, 0.47, 0.42, 0.34, 0.24][j];
          k.ball(Math.cos(a) * r, 0.24 + j * 0.15, Math.sin(a) * r, 0.12, 0.14, 0.06, j % 2 ? 0xa06a3c : 0xb98046, { j: BODY, ry: Math.PI / 2 - a, seg: 7 });
        }
      k.lathe(0, 0.16, 0.05, [[0.42, 0], [0.42, 0.3], [0.33, 0.55]], 0x5d8a4f, { j: BODY, sz: 0.93, grad: 0x7fae62 });
      sleeves(k, { x: 0.28, y: 0.85, c: 0xb98046, hand: 0xd9b07a, trim: 0xa06a3c, w: 0.12, len: 0.38 });
      k.ball(0, 1.17, 0.1, 0.27, 0.25, 0.28, 0xe0bb88, { j: HEAD });
      k.tube([[0, 1.12, 0.28], [0, 1.07, 0.5], [0, 1.06, 0.6]], 0.075, 0xe0bb88, { j: HEAD });
      k.ball(0, 1.075, 0.66, 0.04, 0.035, 0.03, dark, { j: HEAD });
      for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) k.ball(i * 0.1, 1.38 - j * 0.09, 0.08 - j * 0.14, 0.09, 0.07, 0.11, j % 2 ? 0xa06a3c : 0xb98046, { j: HEAD, seg: 7 });
      face(k, 1.2, 0.33, { gap: 0.14, mouth: 0 });
      k.tube([[0, 0.4, -0.35], [0, 0.2, -0.8], [0.1, 0.12, -1.2]], 0.16, 0xa06a3c, { j: TAIL });
      for (let i = 0; i < 6; i++) k.ball(0.012 * i * i * 0.2, 0.42 - i * 0.045, -0.45 - i * 0.13, 0.19 - i * 0.02, 0.09, 0.12, i % 2 ? 0xa06a3c : 0xc08a50, { j: TAIL, seg: 7 });
    },
  },
  octopus: {
    p: { ...human, body: [0, 0.4, 0], head: [0, 0.8, 0], eyes: [0, 1.22, 0.4], armL: [0.3, 0.7, 0.1], armR: [-0.3, 0.7, 0.1], legL: [0, 0.5, 0], legR: [0, 0.5, 0] }, skirt: 1,
    make(k) {
      const c = 0xd4543f, lite = 0xf0896a;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + 0.52, x = Math.sin(a), z = Math.cos(a), j = i % 2 ? LEGL : LEGR;
        k.tube([[x * 0.18, 0.55, z * 0.18], [x * 0.38, 0.22, z * 0.36], [x * 0.52, 0.06, z * 0.5], [x * 0.68, 0.16, z * 0.62]], 0.085, c, { j });
      }
      k.lathe(0, 0.2, 0, [[0.3, 0], [0.34, 0.2], [0.3, 0.45], [0.2, 0.65]], cream, { j: BODY });
      k.lathe(0, 0.24, 0.02, [[0.32, 0], [0.35, 0.18], [0.31, 0.36]], indigo, { j: BODY, t: "indigo", uv: [4, 1] });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.tube([[a * 0.24, 0.72, 0.08], [a * 0.5, 0.62, 0.2], [a * 0.56, 0.5, 0.4], [a * 0.42, 0.52, 0.56]], 0.075, c, { j });
        for (let i = 0; i < 3; i++) k.ball(a * (0.56 - i * 0.03), 0.52, 0.36 + i * 0.07, 0.03, 0.03, 0.03, lite, { j });
      }
      k.ball(0, 1.24, -0.02, 0.46, 0.45, 0.43, c, { j: HEAD, grad: lite });
      k.tube([[-0.46, 1.36, 0.05], [0, 1.4, 0.43], [0.46, 1.36, 0.05], [0, 1.4, -0.46], [-0.46, 1.36, 0.05]], 0.05, cream, { j: HEAD, n: 30 });
      k.ball(0.46, 1.42, -0.1, 0.12, 0.08, 0.06, cream, { j: HEAD });
      k.tube([[0, 1.05, 0.38], [0, 1.05, 0.54]], 0.07, lite, { j: HEAD });
      face(k, 1.22, 0.42, { gap: 0.19, s: 1.1, mouth: 0 });
    },
  },
  tortoise: {
    p: { ...human, head: [0, 0.85, 0.3], eyes: [0, 1.52, 0.68], tail: [0, 0.6, -0.2] }, wide: 1.3,
    make(k) {
      feet(k, 0.24, 0x86a06a, 0x6d8858);
      k.lathe(0, 0.1, 0, [[0.42, 0], [0.5, 0.25], [0.42, 0.6], [0.2, 0.85]], 0x7a4a72, { j: BODY, grad: 0x9a6488 });
      k.dome(0, 0.42, -0.2, 0.66, 0.68, 0x5b7f55, { j: TAIL, rx: -0.35, grad: 0x8aa860 });
      for (let i = 0; i < 12; i++) k.ball(0.45 * Math.sin(i * 0.52), 0.82 + 0.05 * Math.cos(i * 2), -0.36 + 0.4 * Math.cos(i * 0.52), 0.13, 0.07, 0.13, i % 2 ? 0x96b06a : 0x4e7050, { j: TAIL, seg: 7 });
      for (let i = 0; i < 7; i++) k.box(0.05 * Math.sin(i * 2.3), 1.05 + i * 0.075, -0.38, 0.46 - (i % 3) * 0.05, 0.07, 0.34, [red, teal, gold, 0x6c4f8a, cream, 0x4f7d57, red][i], { j: TAIL, ry: i * 0.8 });
      k.cyl(0, 1.58, -0.38, 0.12, 0.24, 0xffe0a0, { j: TAIL, g: 1, t: "paper" });
      k.cyl(0, 1.82, -0.38, 0.17, 0.09, dark, { j: TAIL, r2: 0.03 });
      sleeves(k, { x: 0.33, y: 0.78, c: 0x7a4a72, hand: 0x9ab678, trim: gold });
      k.tube([[0, 0.8, 0.22], [0, 1.1, 0.42], [0, 1.4, 0.46]], 0.12, 0x9ab678, { j: HEAD });
      k.ball(0, 1.5, 0.52, 0.22, 0.19, 0.24, 0xa8c284, { j: HEAD });
      for (let i = 0; i < 7; i++) k.ball(0.2 * Math.sin(i * 0.9 - 2.7), 0.98, 0.32 + 0.16 * Math.cos(i * 0.9 - 2.7), 0.11, 0.07, 0.1, cream, { j: BODY });
      k.ball(0, 1.68, 0.44, 0.17, 0.09, 0.17, 0xece4d6, { j: HEAD });
      k.ball(0, 1.77, 0.4, 0.09, 0.08, 0.09, 0xece4d6, { j: HEAD });
      k.tube([[-0.2, 1.78, 0.4], [0.2, 1.74, 0.4]], 0.013, red, { j: HEAD });
      face(k, 1.52, 0.725, { gap: 0.115, s: 0.8, my: 0.11 });
      for (const a of [-1, 1]) k.ring(a * 0.095, 1.52, 0.75, 0.065, 0.009, gold, { j: HEAD, rx: Math.PI / 2 });
    },
  },
  cricket: {
    p: { ...human, ear: [0.08, 1.6, 0.05], earR: [-0.08, 1.6, 0.05] },
    make(k) {
      feet(k, 0.12, 0x7ba34e, dark);
      robe(k, { c: 0x5a3f7a, sash: gold, r: 0.31 });
      sleeves(k, { c: 0x5a3f7a, hand: 0x9cc462, x: 0.23, w: 0.14 });
      k.ball(0, 1.36, 0.02, 0.26, 0.29, 0.25, 0x9cc462, { j: HEAD, grad: 0x78a548 });
      for (const a of [-1, 1]) {
        k.tube([[a * 0.08, 1.6, 0.06], [a * 0.22, 1.98, 0.06], [a * 0.55, 2.08, -0.1], [a * 0.75, 1.9, -0.25]], 0.013, 0x4a6a30, { j: a > 0 ? EAR : EARR });
        k.cut(a * 0.05, 1.0, -0.26, oval(0.13, 0.42).map(([x, y]) => [x + a * 0.1, y - 0.36]), 0.02, 0xc9d99a, { j: TAIL });
      }
      k.cyl(0, 1.58, -0.02, 0.11, 0.16, dark, { j: HEAD });
      face(k, 1.36, 0.265, { gap: 0.13, s: 1.15 });
      // A round moon lute.
      k.cyl(0.02, 0.76, 0.36, 0.23, 0.07, 0xd99a54, { j: EXTRA, rx: Math.PI / 2 - 0.1, seg: 20 });
      k.box(0.36, 0.78, 0.38, 0.5, 0.055, 0.05, wood, { j: EXTRA, rz: 0.35 });
      k.cyl(0.02, 0.76, 0.435, 0.07, 0.006, dark, { j: EXTRA, rx: Math.PI / 2 - 0.1 });
    },
  },
  potling: {
    p: { ...human, body: [0, 0.18, 0], head: [0, 0.62, 0], eyes: [0, 0.44, 0.28], legL: [0.12, 0.2, 0], legR: [-0.12, 0.2, 0], armL: [0.28, 0.4, 0], armR: [-0.28, 0.4, 0], cup: [0, 0.8, 0], tray: [0, 0.5, 0.4] }, small: 1,
    make(k) {
      feet(k, 0.12, dark, dark, 0.16);
      k.lathe(0, 0.16, 0, [[0.18, 0], [0.31, 0.14], [0.31, 0.32], [0.17, 0.46]], 0xf4ead2, { j: BODY });
      k.ring(0, 0.3, 0, 0.315, 0.02, 0x4a86a0, { j: BODY });
      k.lathe(0, 0.61, 0, [[0.18, 0], [0.12, 0.07], [0.02, 0.1]], 0x4a86a0, { j: HEAD });
      k.ball(0, 0.75, 0, 0.05, 0.05, 0.05, red, { j: HEAD });
      k.tube([[0.27, 0.32, 0], [0.4, 0.4, 0], [0.47, 0.56, 0]], 0.05, 0xf4ead2, { j: ARML });
      k.tube([[-0.27, 0.5, 0], [-0.46, 0.5, 0], [-0.44, 0.3, 0], [-0.29, 0.27, 0]], 0.028, 0x4a86a0, { j: ARMR });
      for (const a of [-1, 1]) {
        k.ball(a * 0.1, 0.44, 0.3, 0.036, 0.05, 0.02, dark, { j: EYES });
        k.ball(a * 0.17, 0.38, 0.285, 0.04, 0.022, 0.012, 0xf08d74, { j: BODY });
      }
      // A basket of leaves balanced on the lid.
      k.cyl(0, 0.79, 0, 0.2, 0.13, 0xc99a54, { j: CUP, r2: 0.26 });
      for (let i = 0; i < 7; i++) k.ball(0.13 * Math.sin(i * 0.9), 0.94, 0.13 * Math.cos(i * 0.9), 0.1, 0.06, 0.07, i % 2 ? leaf : 0x8fb45e, { j: CUP, ry: i });
    },
  },
  cat: {
    p: { ...human, ear: [0.15, 1.6, 0], earR: [-0.15, 1.6, 0], tail: [0, 0.5, -0.3], cup: [-0.42, 0.54, 0.09] },
    make(k) {
      const fur = 0xf2e6d0, patch = 0xd98a45;
      feet(k, 0.12, fur, fur);
      robe(k, { c: 0xb4553a, sash: 0x2f5a72, r: 0.33 });
      sleeves(k, { c: 0xb4553a, hand: fur, x: 0.24, w: 0.14 });
      k.ball(0, 1.35, 0.02, 0.3, 0.26, 0.27, fur, { j: HEAD });
      k.ball(0.14, 1.47, 0.03, 0.17, 0.15, 0.2, patch, { j: HEAD });
      for (const [a, j] of [[1, EAR], [-1, EARR]]) k.add(new T.ConeGeometry(1, 1, 5), a * 0.18, 1.62, 0, 0.11, 0.22, 0.07, a > 0 ? patch : 0x4b3a40, { j, rz: -a * 0.25 });
      k.ball(0, 1.29, 0.28, 0.03, 0.022, 0.02, 0xd8737a, { j: HEAD });
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube([[a * 0.13, 1.28 + b * 0.015, 0.25], [a * 0.36, 1.29 + b * 0.05, 0.24]], 0.006, dark, { j: HEAD, seg: 4 });
      face(k, 1.37, 0.285, { gap: 0.13, mouth: 0 });
      k.tube([[0, 0.4, -0.25], [0.05, 0.35, -0.6], [0.2, 0.7, -0.75], [0.12, 1.05, -0.7]], 0.065, patch, { j: TAIL });
      k.tube([[0, 0.4, -0.25], [-0.1, 0.3, -0.6], [-0.3, 0.55, -0.75], [-0.28, 0.85, -0.72]], 0.06, fur, { j: TAIL });
      k.cyl(0.34, 0.12, 0.42, 0.025, 1.35, wood, { j: EXTRA, rz: 0.12 });
      k.cyl(0.34, 0, 0.42, 0.17, 0.32, 0xd9b45a, { j: EXTRA, r2: 0.05, rz: 0.12 });
    },
  },
  badger: {
    p: { ...human, head: [0, 1.15, 0.05], eyes: [0, 1.42, 0.36], tail: [0, 0.35, -0.4], tray: [0, 0.8, 0.5] }, wide: 1.3,
    make(k) {
      feet(k, 0.2, 0x4b4550, 0x35303a);
      robe(k, { c: 0x3c5a4c, sash: red, r: 0.48, h: 1.08, top: 0.24, trim: gold });
      sleeves(k, { c: 0x3c5a4c, y: 1.05, x: 0.36, w: 0.2, hand: 0x4b4550, trim: gold });
      k.ball(0, 1.4, 0.05, 0.35, 0.3, 0.33, 0xf4ecdf, { j: HEAD });
      for (const a of [-1, 1]) { k.ball(a * 0.17, 1.45, 0.07, 0.13, 0.27, 0.29, 0x4b4550, { j: HEAD, rz: a * 0.12 }); k.ball(a * 0.27, 1.66, 0, 0.09, 0.09, 0.05, 0x4b4550, { j: HEAD }); }
      k.ball(0, 1.33, 0.32, 0.15, 0.12, 0.17, 0xf4ecdf, { j: HEAD });
      k.ball(0, 1.38, 0.48, 0.055, 0.042, 0.035, dark, { j: HEAD });
      face(k, 1.45, 0.355, { gap: 0.16, c: 0xfff1d2, mouth: 0, s: 0.8 });
      k.cyl(0, 1.66, 0, 0.3, 0.05, red, { j: HEAD }); k.cyl(0, 1.7, 0, 0.21, 0.17, red, { j: HEAD, r2: 0.19 });
      // A stack of luggage on its back.
      k.box(0, 0.75, -0.62, 0.72, 0.5, 0.36, 0x9a5a38, { j: EXTRA, t: "pale" }); k.box(0.05, 1.25, -0.6, 0.56, 0.34, 0.32, 0x2f7d80, { j: EXTRA }); k.box(-0.04, 1.6, -0.6, 0.4, 0.24, 0.28, gold, { j: EXTRA });
      for (const a of [-1, 1]) k.tube([[a * 0.25, 1.15, 0.2], [a * 0.27, 1.25, -0.2], [a * 0.27, 0.85, -0.5]], 0.03, wood, { j: BODY });
    },
  },
  // --- the guests ---
  moss: {
    p: { ...human, body: [0, 0.1, 0], head: [0, 1.5, 0.1], eyes: [0, 1.62, 0.66], armL: [0.72, 1.3, 0.1], armR: [-0.72, 1.3, 0.1], legL: [0.3, 0.2, 0.1], legR: [-0.3, 0.2, 0.1], ear: [0.1, 2.3, 0], cup: [-0.92, 0.5, 0.45] }, big: 1, wide: 1.9,
    make(k) {
      k.with({ t: "leaves", uv: [5, 3] }, () => {
        k.lathe(0, 0.05, 0, [[0.72, 0], [0.94, 0.4], [0.9, 1.05], [0.72, 1.6], [0.42, 2.1], [0.05, 2.32]], 0x6d9450, { j: BODY, bend: (x, y) => [BODY, HEAD, Math.min(1, Math.max(0, (y - 1.1) / 0.6))], grad: 0xb0ca6c, gradY: [0, 2.3] });
        for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.lathe(a * 0.86, 0.42, 0.18, [[0.12, 0], [0.21, 0.14], [0.19, 0.6], [0.1, 0.95]], 0x7da058, { j, rz: a * 0.14, uv: [2, 2] });
        for (const [a, j] of [[1, LEGL], [-1, LEGR]]) k.ball(a * 0.34, 0.12, 0.3, 0.3, 0.15, 0.36, 0x567a44, { j });
      });
      k.ball(0, 1.58, 0.42, 0.42, 0.35, 0.28, 0xb9b2a2, { j: HEAD });
      face(k, 1.63, 0.69, { gap: 0.17, s: 1.25, my: 0.11 });
      for (let i = 0; i < 9; i++) k.ball(0.8 * Math.sin(i * 2.4) * 0.95, 0.5 + ((i * 0.37) % 1.3), 0.86 * Math.cos(i * 0.6 - 2.2) * (i % 2 ? 0.8 : 0.9), 0.07, 0.05, 0.07, i % 2 ? 0xfff1d2 : 0xf2a7a0, { j: BODY });
      k.tube([[0.1, 2.25, 0], [0.13, 2.5, 0], [0.08, 2.75, 0.03]], 0.035, wood, { j: EAR });
      for (const [x, y, z, r] of [[0.08, 2.88, 0.03, 0.2], [0.26, 2.72, 0, 0.14], [-0.1, 2.75, 0.02, 0.13]]) k.ball(x, y, z, r, r * 0.75, r, 0xe59a9f, { j: EAR, t: "leaves", uv: [2, 1] });
      k.lathe(-0.92, 0.42, 0.45, [[0.05, 0], [0.11, 0.05], [0.15, 0.2]], teal, { j: CUP });
    },
  },
  lantern: {
    p: { ...human, body: [0, 0.4, 0], head: [0, 1.0, 0], eyes: [0, 1.02, 0.4], armL: [0.36, 0.9, 0], armR: [-0.36, 0.9, 0], cup: [-0.5, 0.62, 0.12], ear: [0, 1.4, 0], legL: [0, 0.46, 0], legR: [0, 0.46, 0] }, float: 0.35, skirt: 1,
    make(k) {
      k.lathe(0, 0.5, 0, [[0.2, 0], [0.4, 0.22], [0.43, 0.45], [0.38, 0.7], [0.2, 0.9]], 0xffd48c, { j: BODY, t: "paper", uv: [1, 1], g: 0.85 });
      k.cyl(0, 1.38, 0, 0.23, 0.09, dark, { j: BODY });
      k.cyl(0, 0.44, 0, 0.23, 0.09, dark, { j: BODY });
      k.ring(0, 1.56, 0, 0.1, 0.018, dark, { j: EAR, rx: Math.PI / 2 });
      for (let i = 0; i < 9; i++) k.box(0.17 * Math.sin(i * 0.7), 0.04 + (i % 2) * 0.07, 0.17 * Math.cos(i * 0.7), 0.06, 0.42, 0.012, i % 2 ? red : 0xe58a3c, { j: i % 2 ? LEGL : LEGR });
      face(k, 1.02, 0.43, { gap: 0.15, s: 1.25, c: 0x5a1f1c });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.tube([[a * 0.36, 0.92, 0], [a * 0.5, 0.8, 0.05], [a * 0.5, 0.64, 0.12]], 0.028, dark, { j });
        k.ball(a * 0.5, 0.6, 0.13, 0.055, 0.055, 0.055, red, { j });
      }
      carry(k, -0.5, 0.6, 0.14);
    },
  },
  kasa: {
    p: human,
    make(k) {
      feet(k, 0.12, cream, wood);
      robe(k, { c: 0x5f8fb5, sash: 0xf2ddb0, r: 0.35, grad: 0xc3dce0 });
      sleeves(k, { c: 0x86b0c8, hand: 0xf0dfcc, w: 0.2 });
      k.ball(0, 1.34, 0.02, 0.26, 0.27, 0.25, 0xf0dfcc, { j: HEAD });
      k.ball(0, 1.36, -0.07, 0.28, 0.29, 0.25, 0x3a4a6a, { j: HEAD });
      k.tube([[0.14, 1.2, -0.25], [0.18, 0.9, -0.33], [0.1, 0.6, -0.36]], 0.1, 0x3a4a6a, { j: EXTRA });
      k.cyl(0, 1.5, 0.02, 0.78, 0.34, 0x2f6f96, { j: HEAD, r2: 0.04, seg: 16 });
      k.cyl(0, 1.475, 0.02, 0.79, 0.03, cream, { j: HEAD, seg: 16 });
      k.cyl(0, 1.68, 0.02, 0.36, 0.17, 0xf2ddb0, { j: HEAD, r2: 0.05, seg: 16 });
      k.cyl(0, 1.84, 0.02, 0.03, 0.12, wood, { j: HEAD });
      for (let i = 0; i < 8; i++) k.ball(0.75 * Math.sin(i * 0.785), 1.38, 0.02 + 0.75 * Math.cos(i * 0.785), 0.028, 0.06, 0.028, 0xbfe6ee, { j: HEAD, g: 0.3 });
      face(k, 1.31, 0.262, { gap: 0.11 });
      carry(k);
    },
  },
  cloud: {
    p: { ...human, body: [0, 0.4, 0], head: [0, 0.98, 0.1], eyes: [0, 1.06, 0.5], armL: [0.45, 0.7, 0.1], armR: [-0.45, 0.7, 0.1] }, float: 0.2, wide: 1.2,
    make(k) {
      const c = 0xf4f0ee, id = 0.62;
      for (const [x, y, z, r] of [[0, 0.62, 0, 0.47], [0.36, 0.55, 0.05, 0.31], [-0.36, 0.55, 0.05, 0.31], [0.2, 0.5, 0.3, 0.28], [-0.2, 0.5, 0.3, 0.28], [0, 0.66, -0.35, 0.33], [0.3, 0.85, -0.1, 0.28], [-0.3, 0.85, -0.1, 0.28]])
        k.ball(x, y, z, r, r * 0.86, r, c, { j: BODY, id, grad: 0xffffff });
      k.ball(0, 1.05, 0.2, 0.3, 0.26, 0.28, 0xd8c6d8, { j: HEAD });
      for (const [x, y, z, r] of [[0, 1.28, 0.1, 0.23], [0.2, 1.2, 0.08, 0.17], [-0.2, 1.2, 0.08, 0.17]]) k.ball(x, y, z, r, r * 0.8, r, c, { j: HEAD, id });
      for (const [a, j] of [[1, EAR], [-1, EARR]]) {
        k.ball(a * 0.34, 1.08, 0.14, 0.14, 0.055, 0.075, 0xb9a3c0, { j: HEAD, rz: -a * 0.4 });
        k.ring(a * 0.27, 1.24, 0.16, 0.09, 0.034, gold, { j: HEAD, rz: Math.PI / 2 });
      }
      for (const [a, j] of [[1, LEGL], [-1, LEGR]]) for (const z of [-0.15, 0.2]) k.cyl(a * 0.2, 0.08, z, 0.06, 0.28, 0xb9a3c0, { j });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.ball(a * 0.5, 0.6, 0.18, 0.13, 0.13, 0.13, c, { j });
      k.ball(0, 0.79, 0.4, 0.06, 0.07, 0.05, gold, { j: HEAD, g: 0.4 });
      face(k, 1.06, 0.475, { gap: 0.13, s: 0.95, blush: 0xf2a0a8 });
      carry(k, -0.5, 0.6, 0.32);
    },
  },
  shroom: {
    p: { ...human, body: [0, 0.2, 0], head: [0, 0.72, 0], eyes: [0, 0.68, 0.26], armL: [0.22, 0.52, 0], armR: [-0.22, 0.52, 0], legL: [0.1, 0.2, 0], legR: [-0.1, 0.2, 0], cup: [-0.3, 0.32, 0.12] }, small: 1,
    make(k) {
      feet(k, 0.1, cream, wood, 0.14);
      k.lathe(0, 0.12, 0, [[0.25, 0], [0.27, 0.12], [0.2, 0.42], [0.16, 0.5]], 0xe0a33c, { j: BODY, grad: 0xf3c866 });
      k.tube([[0.2, 0.55, 0.05], [0, 0.4, 0.25], [-0.2, 0.22, 0.2]], 0.035, 0x7a3028, { j: BODY });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.cyl(a * 0.29, 0.34, 0.06, 0.1, 0.22, 0xe0a33c, { j, r2: 0.05, rz: a * 0.4 });
        k.ball(a * 0.3, 0.32, 0.08, 0.05, 0.05, 0.05, cream, { j });
      }
      k.ball(0, 0.7, 0.02, 0.24, 0.2, 0.23, 0xfbecd0, { j: HEAD });
      k.lathe(0, 0.74, 0, [[0.2, 0], [0.52, 0.02], [0.5, 0.14], [0.3, 0.34], [0.02, 0.42]], 0xc4482f, { j: HEAD, grad: 0xe57245 });
      for (let i = 0; i < 7; i++) k.ball(0.35 * Math.sin(i * 0.9), 0.98 + 0.03 * (i % 2), 0.35 * Math.cos(i * 0.9), 0.07, 0.035, 0.07, cream, { j: HEAD });
      face(k, 0.68, 0.24, { gap: 0.1, s: 0.9 });
      carry(k, -0.3, 0.3, 0.1);
    },
  },
  cairn: {
    p: { ...human, body: [0, 0.1, 0], head: [0, 0.98, 0], eyes: [0, 1.15, 0.36], armL: [0.45, 0.75, 0], armR: [-0.45, 0.75, 0], ear: [0, 1.45, 0], cup: [-0.6, 0.42, 0.18] }, wide: 1.2,
    make(k) {
      const s = [0x9a948e, 0xb0a99c, 0x877f86, 0xbcb4a4];
      for (const [a, j] of [[1, LEGL], [-1, LEGR]]) k.ball(a * 0.2, 0.09, 0.08, 0.17, 0.1, 0.2, s[2], { j });
      k.ball(0, 0.36, 0, 0.52, 0.26, 0.46, s[0], { j: BODY, t: "rock" });
      k.ball(0.03, 0.75, 0, 0.42, 0.22, 0.38, s[1], { j: BODY, t: "rock", rz: 0.08 });
      k.ball(0, 1.14, 0.02, 0.36, 0.25, 0.34, s[3], { j: HEAD, t: "rock", rz: -0.05 });
      k.ball(-0.02, 1.47, 0, 0.23, 0.13, 0.22, s[2], { j: EAR, t: "rock" });
      k.ball(-0.02, 1.58, 0, 0.19, 0.08, 0.18, 0x7da058, { j: EAR, t: "leaves" });
      k.tube([[0, 1.6, 0], [0.03, 1.75, 0]], 0.013, leaf, { j: EAR });
      for (const a of [-1, 1]) k.ball(0.03 + a * 0.07, 1.79, 0, 0.075, 0.03, 0.05, 0x9cc462, { j: EAR, rz: a * 0.4 });
      k.tube([[-0.34, 0.92, 0.2], [0, 0.92, 0.42], [0.34, 0.92, 0.2], [0, 0.92, -0.36], [-0.34, 0.92, 0.2]], 0.045, red, { j: BODY, n: 28 });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.ball(a * 0.52, 0.68, 0.06, 0.12, 0.14, 0.12, s[2], { j });
        k.ball(a * 0.58, 0.45, 0.14, 0.11, 0.11, 0.11, s[1], { j });
      }
      face(k, 1.15, 0.36, { gap: 0.14, s: 1.05 });
      carry(k, -0.62, 0.5, 0.2);
    },
  },
  koi: {
    p: { ...human, head: [0, 1.05, 0], eyes: [0, 1.4, 0.2], ear: [0.3, 1.3, 0], earR: [-0.3, 1.3, 0] }, wide: 1.1,
    make(k) {
      feet(k, 0.13, cream, dark);
      robe(k, { c: 0xb8453c, sash: 0x2f5a72, r: 0.4, t: "waves", trim: gold });
      sleeves(k, { c: 0xb8453c, w: 0.24, len: 0.5, t: "waves", trim: gold, hand: 0xfbf2e4 });
      k.ball(0, 1.36, 0.05, 0.31, 0.32, 0.36, 0xfdf4e6, { j: HEAD });
      k.ball(0.1, 1.56, 0.03, 0.2, 0.14, 0.24, 0xe8663a, { j: HEAD });
      k.ball(-0.18, 1.33, -0.12, 0.17, 0.22, 0.2, 0xe8663a, { j: HEAD });
      k.ball(0, 1.27, 0.38, 0.12, 0.06, 0.07, 0xf5b9a0, { j: HEAD });
      for (const [a, j] of [[1, EAR], [-1, EARR]]) {
        k.tube([[a * 0.1, 1.24, 0.4], [a * 0.22, 1.14, 0.48], [a * 0.3, 1.0, 0.44]], 0.013, 0xd99a4a, { j: HEAD });
        k.cut(a * 0.28, 1.34, -0.02, [[0, 0.06], [a * 0.3, 0.2], [a * 0.36, 0], [a * 0.24, -0.2], [0, -0.08]].slice()[a > 0 ? "slice" : "reverse"](), 0.02, 0xf59a6a, { j });
      }
      for (const [a, j] of [[1, EYES], [-1, EYES]]) {
        k.ball(a * 0.22, 1.42, 0.27, 0.08, 0.08, 0.05, 0xffffff, { j: HEAD });
        k.ball(a * 0.235, 1.42, 0.31, 0.045, 0.058, 0.03, dark, { j });
        k.ball(a * 0.3, 1.31, 0.24, 0.045, 0.025, 0.02, 0xf08d74, { j: HEAD });
      }
      k.cyl(0, 1.63, -0.03, 0.16, 0.36, 0x2c2b40, { j: HEAD, r2: 0.12 });
      k.ring(0, 1.67, -0.03, 0.165, 0.018, gold, { j: HEAD });
      carry(k);
    },
  },
  pinecone: {
    p: { ...human, body: [0, 0.15, 0], head: [0, 0.8, 0], eyes: [0, 0.8, 0.32], armL: [0.34, 0.6, 0], armR: [-0.34, 0.6, 0], ear: [0, 1.3, 0], cup: [-0.48, 0.36, 0.15] },
    make(k) {
      feet(k, 0.13, wood, dark, 0.18);
      k.lathe(0, 0.16, 0, [[0.2, 0], [0.33, 0.25], [0.3, 0.7], [0.06, 1.15]], 0x7a4a30, { j: BODY });
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 10; i++) {
          const a = (i + (j % 2) * 0.5) * 0.628, r = [0.27, 0.35, 0.39, 0.39, 0.36, 0.3, 0.21, 0.1][j];
          if (j > 2 && j < 6 && Math.cos(a) > 0.55) continue;
          k.ball(Math.sin(a) * r, 0.24 + j * 0.14, Math.cos(a) * r, 0.115, 0.05, 0.1, j % 2 ? 0xa56a3e : 0xc08650, { j: BODY, ry: a, rx: -0.6, seg: 7 });
        }
      k.ball(0, 0.79, 0.13, 0.27, 0.24, 0.2, 0xf0d2a4, { j: BODY });
      face(k, 0.81, 0.33, { gap: 0.12 });
      for (const a of [-1, 0, 1]) k.tube([[0, 1.28, 0], [a * 0.12, 1.42, 0], [a * 0.3, 1.46, 0.05]], 0.022, leaf, { j: EAR });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.tube([[a * 0.33, 0.62, 0.05], [a * 0.47, 0.52, 0.08], [a * 0.48, 0.38, 0.15]], 0.035, 0x7a4a30, { j });
        k.ball(a * 0.48, 0.35, 0.16, 0.06, 0.06, 0.06, 0xf0d2a4, { j });
      }
      carry(k, -0.48, 0.34, 0.17);
    },
  },
  chestnut: {
    p: { ...human, body: [0, 0.18, 0], head: [0, 0.75, 0.05], eyes: [0, 0.92, 0.36], armL: [0.32, 0.55, 0.05], armR: [-0.32, 0.55, 0.05], legL: [0.13, 0.2, 0], legR: [-0.13, 0.2, 0], cup: [-0.42, 0.34, 0.2] }, small: 1,
    make(k) {
      feet(k, 0.13, 0xd9b07a, 0x8b5c3c, 0.14);
      k.lathe(0, 0.12, 0, [[0.28, 0], [0.36, 0.2], [0.3, 0.5], [0.2, 0.62]], 0x567f86, { j: BODY });
      const cone = new T.ConeGeometry(1, 1, 5);
      for (let i = 0; i < 90; i++) {
        const y = 1 - (i / 89) * 1.5, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), x = r * Math.sin(a), z = r * Math.cos(a);
        if (z > 0.35 && y < 0.55) continue;
        k.add(cone, x * 0.42, 0.8 + y * 0.42, z * 0.4 - 0.04, 0.05, 0.24, 0.05, i % 3 ? 0x7a4632 : 0xa5673e, { j: HEAD, rx: Math.acos(y), ry: Math.atan2(x, z), seg: 5, id: 0.71 });
      }
      k.ball(0, 0.83, 0.02, 0.38, 0.36, 0.34, 0x6a3c2c, { j: HEAD });
      k.ball(0, 0.86, 0.16, 0.29, 0.25, 0.24, 0xf0d2a4, { j: HEAD });
      k.ball(0, 0.85, 0.42, 0.045, 0.035, 0.04, dark, { j: HEAD });
      face(k, 0.93, 0.385, { gap: 0.13, my: 0.14 });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) {
        k.cyl(a * 0.4, 0.36, 0.14, 0.09, 0.24, 0x567f86, { j, r2: 0.06, rz: a * 0.35 });
        k.ball(a * 0.41, 0.33, 0.16, 0.055, 0.055, 0.055, 0xf0d2a4, { j });
      }
      k.tube([[-0.24, 0.66, 0.18], [0, 0.62, 0.33], [0.24, 0.66, 0.18]], 0.06, red, { j: BODY });
      carry(k, -0.42, 0.32, 0.18);
    },
  },
  raindoll: {
    p: { ...human, body: [0, 0.4, 0], head: [0, 0.92, 0], eyes: [0, 1.18, 0.28] }, float: 0.3,
    make(k) {
      k.surface((u, v) => {
        const a = u * 6.283, w = 0.1 + 0.42 * Math.pow(v, 0.7), f = 1 + 0.14 * v * Math.sin(a * 6);
        return [Math.sin(a) * w * f, 0.95 - v * 0.8 + 0.05 * v * Math.sin(a * 6 + 1), Math.cos(a) * w * f];
      }, 40, 8, 0xf6f1e4, { j: BODY, two: 1, grad: 0xffffff });
      k.ball(0, 1.18, 0, 0.31, 0.3, 0.29, 0xfffaf0, { j: HEAD });
      k.ring(0, 0.93, 0, 0.13, 0.035, 0x5a86b8, { j: BODY });
      for (const a of [-1, 1]) {
        k.ball(a * 0.1, 0.93, 0.13, 0.09, 0.055, 0.03, 0x5a86b8, { j: BODY, rz: a * 0.3 });
        k.tube([[a * 0.04, 0.92, 0.14], [a * 0.09, 0.78, 0.2]], 0.02, 0x5a86b8, { j: BODY });
      }
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.ball(a * 0.36, 0.72, 0.1, 0.12, 0.08, 0.09, 0xf6f1e4, { j, rz: -a * 0.5 });
      k.tube([[0, 1.46, 0], [0.02, 1.6, 0], [0, 1.72, 0]], 0.014, 0x5a86b8, { j: HEAD });
      face(k, 1.18, 0.285, { gap: 0.12, s: 1.05 });
      carry(k, -0.4, 0.64, 0.14);
    },
  },
  stag: {
    p: { ...human, head: [0, 1.2, 0], eyes: [0, 1.56, 0.28], ear: [0.12, 1.8, 0], earR: [-0.12, 1.8, 0] }, wide: 1.2,
    make(k) {
      feet(k, 0.13, 0x8a6a50, dark, 0.3);
      robe(k, { c: 0x2f5a52, sash: gold, r: 0.4, h: 1.1, grad: 0x5b8f72 });
      sleeves(k, { c: 0x2f5a52, y: 1.1, w: 0.22, len: 0.52, hand: 0xc99a70, trim: gold });
      for (let i = 0; i < 10; i++) k.ball(0.22 * Math.sin(i * 0.63), 1.2, 0.18 * Math.cos(i * 0.63), 0.11, 0.09, 0.1, cream, { j: BODY, id: 0.21 });
      k.ball(0, 1.55, 0.03, 0.24, 0.26, 0.26, 0xc99a70, { j: HEAD });
      k.ball(0, 1.45, 0.25, 0.14, 0.12, 0.17, 0xecd3ae, { j: HEAD });
      k.ball(0, 1.49, 0.41, 0.05, 0.035, 0.03, dark, { j: HEAD });
      face(k, 1.58, 0.26, { gap: 0.15, mouth: 0 });
      for (const [a, j] of [[1, EAR], [-1, EARR]]) {
        k.ball(a * 0.3, 1.66, -0.02, 0.15, 0.06, 0.08, 0xc99a70, { j: HEAD, rz: a * 0.3 });
        k.with({ j }, () => {
          k.tube([[a * 0.12, 1.76, 0], [a * 0.3, 2.05, -0.03], [a * 0.32, 2.4, 0], [a * 0.2, 2.65, 0.05]], 0.034, 0xd9b98a);
          k.tube([[a * 0.29, 2.05, -0.02], [a * 0.5, 2.18, 0.02], [a * 0.58, 2.4, 0.03]], 0.026, 0xd9b98a);
          k.tube([[a * 0.32, 2.35, 0], [a * 0.47, 2.5, 0], [a * 0.5, 2.68, 0]], 0.022, 0xd9b98a);
          for (const [x, y] of [[0.58, 2.22], [0.5, 2.5], [0.2, 2.48]]) {
            k.lathe(a * x, y, 0.03, [[0.03, 0], [0.09, 0.05], [0.09, 0.13], [0.03, 0.18]], 0xffcf7a, { g: 1 });
            k.cyl(a * x, y + 0.175, 0.03, 0.035, 0.02, dark);
          }
        });
      }
      carry(k);
    },
  },
  hare: {
    p: { ...human, ear: [0.1, 1.58, 0], earR: [-0.1, 1.58, 0], tail: [0, 0.45, -0.3] },
    make(k) {
      feet(k, 0.13, 0xf6f1ea, 0xf6f1ea);
      robe(k, { c: 0x3b3f78, sash: 0xffdf8a, r: 0.36, t: "night", trim: 0xffdf8a });
      sleeves(k, { c: 0x4a4f8c, w: 0.21, len: 0.48, hand: 0xf6f1ea, trim: 0xffdf8a });
      k.ball(0, 1.35, 0.03, 0.29, 0.27, 0.28, 0xfaf6ef, { j: HEAD });
      k.ball(0, 1.27, 0.29, 0.03, 0.022, 0.02, 0xe07a7a, { j: HEAD });
      face(k, 1.37, 0.295, { gap: 0.13, c: 0x7a2230, s: 1.1, mouth: 0 });
      for (const [a, j] of [[1, EAR], [-1, EARR]]) {
        k.ball(a * 0.13, 1.92, -0.02, 0.095, 0.4, 0.06, 0xfaf6ef, { j, rz: -a * 0.12 });
        k.ball(a * 0.13, 1.92, 0.03, 0.05, 0.3, 0.03, 0xf3b7ae, { j, rz: -a * 0.12 });
      }
      k.tube([[-0.1, 1.55, 0.25], [0, 1.62, 0.27], [0.1, 1.55, 0.25]], 0.022, 0xffdf8a, { j: HEAD, g: 0.9 });
      k.ball(0, 0.45, -0.36, 0.12, 0.12, 0.1, 0xfaf6ef, { j: TAIL });
      carry(k);
    },
  },
  jelly: {
    p: { ...human, body: [0, 0.7, 0], head: [0, 1.1, 0], eyes: [0, 1.2, 0.42], armL: [0.3, 0.9, 0], armR: [-0.3, 0.9, 0], cup: [-0.45, 0.62, 0.12], legL: [0, 1, 0], legR: [0, 1, 0] }, float: 0.45, skirt: 1,
    make(k) {
      const c = 0xb79adf;
      k.lathe(0, 0.95, 0, [[0.5, 0], [0.54, 0.1], [0.44, 0.36], [0.2, 0.53], [0.01, 0.57]], c, { j: HEAD, g: 0.35, grad: 0xf0d2ee });
      k.lathe(0, 0.95, 0, [[0.02, 0.05], [0.5, 0]], 0x8d6cc0, { j: HEAD, two: 1, raw: 1 });
      for (let i = 0; i < 12; i++) k.ball(0.5 * Math.sin(i * 0.5236), 0.94, 0.5 * Math.cos(i * 0.5236), 0.11, 0.08, 0.11, 0xf0d2ee, { j: HEAD, id: 0.3 });
      for (let i = 0; i < 8; i++) { const a = i * 0.785, x = Math.sin(a) * 0.24, z = Math.cos(a) * 0.24; k.tube([[x, 1.0, z], [x * 1.4, 0.65, z * 1.3], [x * 0.9, 0.35, z], [x * 1.5, 0.05 + (i % 3) * 0.08, z * 1.4]], 0.032, i % 2 ? 0xd7c2f0 : 0xf2a7c0, { j: i % 2 ? LEGL : LEGR, g: 0.3 }); }
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.tube([[a * 0.3, 0.98, 0.1], [a * 0.46, 0.8, 0.1], [a * 0.45, 0.62, 0.15]], 0.04, 0xf0d2ee, { j });
      face(k, 1.18, 0.485, { gap: 0.16 });
      carry(k, -0.45, 0.6, 0.15);
    },
  },
  snail: {
    p: { ...human, head: [0, 0.6, 0.3], eyes: [0, 1.5, 0.52], tail: [0, 0.3, -0.2], ear: [0.12, 1.1, 0.45], earR: [-0.12, 1.1, 0.45], cup: [-0.4, 0.5, 0.5] }, wide: 1.3,
    make(k) {
      const c = 0xe8c79a;
      k.ball(0, 0.13, -0.1, 0.34, 0.15, 0.95, c, { j: BODY });
      k.lathe(0, 0.15, 0.4, [[0.3, 0], [0.26, 0.35], [0.24, 0.7], [0.2, 0.95]], c, { j: HEAD });
      k.ball(0, 1.12, 0.42, 0.25, 0.23, 0.24, c, { j: HEAD });
      // Its shell is an inn, lamps lit.
      k.cyl(-0.26, 0.85, -0.35, 0.62, 0.52, 0xb4553a, { j: TAIL, rz: -Math.PI / 2, seg: 24, t: "waves" });
      for (const a of [-1, 1]) for (const [r, q] of [[0.6, 0x8f2a2a], [0.42, gold], [0.22, 0x8f2a2a]]) k.ring(a * 0.27, 0.85, -0.35, r, 0.05, q, { j: TAIL, rz: Math.PI / 2 });
      k.cyl(0, 1.38, -0.35, 0.5, 0.36, 0x3f7f73, { j: TAIL, r2: 0.05, seg: 6 });
      k.box(0, 0.62, 0.22, 0.24, 0.36, 0.06, 0xffd890, { j: TAIL, g: 1 });
      for (const a of [-1, 1]) { k.tube([[a * 0.1, 1.28, 0.45], [a * 0.15, 1.45, 0.5]], 0.028, c, { j: HEAD }); }
      face(k, 1.5, 0.53, { gap: 0.15, mouth: 0, blush: 0 });
      for (const a of [-1, 1]) { k.ball(a * 0.15, 1.5, 0.48, 0.075, 0.085, 0.06, 0xfff8ea, { j: HEAD }); k.ball(a * 0.17, 1.08, 0.61, 0.05, 0.028, 0.02, 0xf08d74, { j: HEAD }); }
      k.tube([[-0.07, 1.09, 0.65], [0, 1.06, 0.665], [0.07, 1.09, 0.65]], 0.012, 0x8c3034, { j: HEAD });
      k.tube([[-0.22, 0.72, 0.52], [0, 0.66, 0.68], [0.22, 0.72, 0.52]], 0.06, teal, { j: HEAD });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.ball(a * 0.3, 0.6, 0.52, 0.08, 0.08, 0.1, c, { j });
      carry(k, -0.35, 0.58, 0.6);
    },
  },
  owl: {
    p: { ...human, body: [0, 0.2, 0], head: [0, 0.95, 0], eyes: [0, 1.22, 0.36], armL: [0.4, 0.95, 0], armR: [-0.4, 0.95, 0] }, wide: 1.15,
    make(k) {
      const c = 0x8a6a58;
      for (const [a, j] of [[1, LEGL], [-1, LEGR]]) k.ball(a * 0.16, 0.06, 0.1, 0.12, 0.06, 0.16, 0xe0a23f, { j });
      k.lathe(0, 0.08, 0, [[0.3, 0], [0.48, 0.3], [0.44, 0.75], [0.3, 1.0]], c, { j: BODY, grad: 0xa88468 });
      for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) k.ball(i * 0.13 + (j % 2) * 0.06, 0.35 + j * 0.15, 0.42 - Math.abs(i) * 0.045, 0.085, 0.09, 0.04, j % 2 ? 0xf0dcb8 : 0xdcc09a, { j: BODY, seg: 7 });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) { k.ball(a * 0.46, 0.66, 0, 0.13, 0.42, 0.26, 0x6d5046, { j, rz: a * 0.14 }); k.ball(a * 0.5, 0.42, 0.06, 0.1, 0.26, 0.2, 0x8a6a58, { j, rz: a * 0.14 }); }
      k.ball(0, 1.2, 0, 0.4, 0.34, 0.35, c, { j: HEAD });
      for (const a of [-1, 1]) { k.ball(a * 0.16, 1.22, 0.25, 0.19, 0.2, 0.12, 0xf6e8cc, { j: HEAD }); k.ball(a * 0.16, 1.22, 0.345, 0.1, 0.11, 0.03, gold, { j: HEAD }); k.add(new T.ConeGeometry(1, 1, 5), a * 0.28, 1.52, 0.02, 0.08, 0.24, 0.07, 0x6d5046, { j: HEAD, rz: -a * 0.5 }); }
      face(k, 1.22, 0.375, { gap: 0.16, s: 1, mouth: 0, blush: 0 });
      k.add(new T.ConeGeometry(1, 1, 6), 0, 1.12, 0.41, 0.05, 0.14, 0.06, 0xe0a23f, { j: HEAD, rx: Math.PI * 0.85 });
      k.tube([[-0.34, 0.98, 0.15], [0, 0.94, 0.38], [0.34, 0.98, 0.15], [0, 0.98, -0.32], [-0.34, 0.98, 0.15]], 0.07, 0x34507c, { j: BODY, n: 28 });
      carry(k, -0.52, 0.42, 0.24);
    },
  },
  gourd: {
    p: { ...human, body: [0, 0.15, 0], head: [0, 0.85, 0], eyes: [0, 1.1, 0.3], armL: [0.38, 0.65, 0], armR: [-0.38, 0.65, 0], ear: [0, 1.4, 0], cup: [-0.5, 0.4, 0.14] },
    make(k) {
      feet(k, 0.15, 0x7a4632, dark, 0.16);
      k.lathe(0, 0.12, 0, [[0.28, 0], [0.45, 0.24], [0.4, 0.52], [0.25, 0.7]], 0xe0963c, { j: BODY, grad: 0xf0b458 });
      k.lathe(0, 0.78, 0, [[0.22, 0], [0.34, 0.2], [0.28, 0.48], [0.08, 0.66]], 0xf0b458, { j: HEAD, grad: 0xd9c25a });
      k.tube([[0, 1.42, 0], [0.04, 1.58, 0], [0.16, 1.64, 0.02]], 0.035, 0x6d7a3c, { j: EAR });
      for (const a of [-1, 1]) k.ball(a * 0.14, 1.5, 0.02, 0.15, 0.03, 0.1, leaf, { j: EAR, rz: a * 0.3 });
      k.tube([[-0.24, 0.8, 0.1], [0, 0.78, 0.27], [0.24, 0.8, 0.1], [0, 0.8, -0.25], [-0.24, 0.8, 0.1]], 0.04, red, { j: BODY, n: 26 });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) { k.tube([[a * 0.38, 0.62, 0], [a * 0.52, 0.55, 0.06], [a * 0.5, 0.42, 0.14]], 0.04, 0x7a4632, { j }); k.ball(a * 0.5, 0.4, 0.14, 0.06, 0.06, 0.06, 0xf0b458, { j }); }
      face(k, 1.08, 0.31, { gap: 0.13 });
      carry(k, -0.5, 0.38, 0.16);
    },
  },
  crane: {
    p: { ...human, head: [0, 1.0, 0.1], eyes: [0, 1.62, 0.42], armL: [0.2, 0.8, 0], armR: [-0.2, 0.8, 0], tail: [0, 0.6, -0.2] }, float: 0.12,
    make(k) {
      // Folded from one sheet of patterned paper.
      const fold = (pts, c, o) => { const g = new T.BufferGeometry(); const p = []; for (let i = 1; i < pts.length - 1; i++) p.push(...pts[0], ...pts[i], ...pts[i + 1], ...pts[0], ...pts[i + 1], ...pts[i]); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Array((p.length / 3) * 2).fill(0).map((_, i) => ((i * 7) % 5) / 5), 2)); g.computeVertexNormals(); k.add(g, 0, 0, 0, 1, 1, 1, c, o); };
      for (const a of [-1, 1]) {
        fold([[0, 0.35, 0.35], [a * 0.36, 0.75, 0], [0, 1.0, 0.1]], 0xf6eedd, { j: BODY });
        fold([[0, 0.35, 0.35], [0, 0.3, -0.4], [a * 0.36, 0.75, 0]], 0xe8dcc4, { j: BODY });
        fold([[0, 1.0, 0.1], [a * 0.36, 0.75, 0], [0, 0.3, -0.4], [0, 0.85, -0.25]], 0xfff8ea, { j: BODY });
        fold([[a * 0.12, 0.85, 0.22], [a * 0.95, 1.15, -0.12], [a * 0.3, 0.7, -0.25]], 0xe0583c, { j: a > 0 ? ARML : ARMR, t: "waves" });
        fold([[a * 0.07, 0.85, 0.15], [0, 1.72, 0.32], [0, 0.85, 0.38]], 0xfff8ea, { j: HEAD });
        fold([[a * 0.07, 0.85, 0.15], [0, 0.85, 0.02], [0, 1.72, 0.32]], 0xf0e4cc, { j: HEAD });
        fold([[0, 1.72, 0.3], [a * 0.11, 1.6, 0.4], [0, 1.5, 0.78]], 0xe0583c, { j: HEAD });
        fold([[0, 1.72, 0.3], [0, 1.52, 0.28], [a * 0.11, 1.6, 0.4]], 0xfff8ea, { j: HEAD });
        fold([[0, 0.45, -0.3], [a * 0.12, 0.7, -0.35], [0, 1.35, -0.95]], 0x2f7d80, { j: TAIL });
        k.ball(a * 0.095, 1.62, 0.44, 0.028, 0.04, 0.03, dark, { j: EYES });
      }
      carry(k, -0.4, 0.62, 0.3);
    },
  },
  snowlet: {
    p: { ...human, body: [0, 0.15, 0], head: [0, 0.55, 0], eyes: [0, 0.72, 0.36], armL: [0.32, 0.45, 0], armR: [-0.32, 0.45, 0], ear: [0, 1.05, 0], cup: [-0.42, 0.3, 0.15], legL: [0.12, 0.15, 0], legR: [-0.12, 0.15, 0] }, small: 1,
    make(k) {
      feet(k, 0.12, 0x7fa6c0, 0x5a86a8, 0.12);
      k.lathe(0, 0.1, 0, [[0.28, 0], [0.4, 0.2], [0.42, 0.55], [0.26, 0.88], [0.02, 0.98]], 0xe6f1f5, { j: BODY, grad: 0xffffff, bend: (x, y) => [BODY, HEAD, Math.min(1, Math.max(0, (y - 0.45) / 0.3))] });
      k.lathe(0, 0.93, 0, [[0.36, 0], [0.24, 0.12], [0.03, 0.3]], 0xd9b45a, { j: EAR, t: "pale" });
      k.tube([[-0.36, 0.5, 0.15], [0, 0.44, 0.42], [0.36, 0.5, 0.15], [0, 0.5, -0.38], [-0.36, 0.5, 0.15]], 0.065, 0x4a86a0, { j: BODY, n: 28 });
      for (const [a, j] of [[1, ARML], [-1, ARMR]]) k.ball(a * 0.42, 0.38, 0.1, 0.09, 0.11, 0.09, 0xffffff, { j });
      face(k, 0.72, 0.395, { gap: 0.14, s: 1.05 });
      carry(k, -0.44, 0.3, 0.16);
    },
  },
};
// Saves and portraits use this order, so newcomers go on the end.
Object.assign(cast, travelers({ T, J: { ROOT, BODY, HEAD, EYES, ARML, ARMR, LEGL, LEGR, TAIL, EAR, EARR, CUP }, human, face, feet, robe, sleeves, carry, C: { gold, dark, cream, red, teal, indigo, leaf, wood } }));
// The rare guests, in the order of `rares` in tea/wonders.js.
export const RARE = Object.keys(cast).length;
Object.assign(cast, rarities({ J: { BODY, HEAD, ARML, ARMR, LEGL, LEGR, TAIL, EAR, EARR, CUP }, human, face, feet, robe, sleeves, C: { gold, dark, cream, red, teal, indigo, leaf } }));
export const kinds = Object.keys(cast);
// Everyone before this index works here.
export const STAFF = kinds.indexOf("moss");
const slot = { body: BODY, head: HEAD, eyes: EYES, armL: ARML, armR: ARMR, legL: LEGL, legR: LEGR, tail: TAIL, ear: EAR, earR: EARR, cup: CUP, tray: TRAY, extra: EXTRA };
// What trained helpers wear, fitted to each one: a scarf, then a gold crown too.
export function outfit(kind, made, rank) {
  const k = new Kit(true), at = cast[kind].p.head, p = made.p, n = p.length / 3;
  // The top of the head and the width of the neck, measured from the sculpture.
  let top = at[1], wide = 0.16, tx = 0, tz = 0;
  for (let i = 0; i < n; i++) {
    const j = made.joint[i * 3], [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
    if (j === HEAD && Math.abs(x) < 0.12 && y > top) [top, tz] = [y, z];
    if (j === BODY && Math.abs(y - at[1] + 0.06) < 0.06) wide = Math.max(wide, Math.hypot(x, z - at[2]));
  }
  wide = Math.min(0.42, wide + 0.03);
  if (rank < 10) {
    const y = at[1] - 0.05;
    k.ring(0, y, at[2], wide, 0.075, red, { j: BODY });
    k.ring(0, y + 0.05, at[2], wide * 0.96, 0.05, gold, { j: BODY });
    for (const [x, long] of [[0.07, 0.42], [0.17, 0.32]]) {
      k.box(x, y - long, at[2] + wide + 0.03, 0.1, long, 0.04, red, { j: BODY, rx: -0.12 });
      k.box(x, y - long, at[2] + wide + 0.06, 0.11, 0.05, 0.045, gold, { j: BODY, rx: -0.12 });
    }
  } else {
    k.lathe(tx, top - 0.05, tz, [[0.15, 0], [0.16, 0.02], [0.17, 0.12]], gold, { j: HEAD, raw: 1, two: 1, g: 0.25 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283;
      k.lathe(tx + 0.165 * Math.sin(a), top + 0.05, tz + 0.165 * Math.cos(a), [[0.05, 0], [0.001, 0.13]], gold, { j: HEAD, raw: 1, seg: 5, g: 0.25 });
      k.ball(tx + 0.165 * Math.sin(a), top + 0.18, tz + 0.165 * Math.cos(a), 0.025, 0.025, 0.025, i % 2 ? red : 0x7fd0c0, { j: HEAD, g: 0.5 });
    }
  }
  return k;
}
export function troupe(scene) {
  const data = new Float32Array(JOINTS * 3 * 4 * ACTORS);
  const tex = new T.DataTexture(data, JOINTS * 3, ACTORS, T.RGBAFormat, T.FloatType);
  tex.needsUpdate = true;
  shared.uBones.value = tex;
  const meshes = {}, worn = {}, mat = toon(true);
  // The Spirit Inn's guests are spirits, kept in a scene of their own (see `painter`).
  const spirit = spirits && toon(true, false, false, true);
  if (spirit) spirit.uniforms.uLamps.value[0].set(0, 0, 0, 0);
  // Characters stand in the open, so give them soft steady lantern light.
  mat.uniforms.uLamps.value[0].set(0, 0, 0, 0);
  for (const n of kinds) {
    const k = new Kit(true);
    cast[n].make(k);
    const ghost = spirit && kinds.indexOf(n) >= STAFF;
    const copies = (kit, count) => {
      const base = kit.geometry(true), g = new T.InstancedBufferGeometry();
      for (const a in base.attributes) g.setAttribute(a, base.attributes[a]);
      g.setIndex(base.index);
      g.setAttribute("aRow", new T.InstancedBufferAttribute(new Float32Array(count), 1));
      g.setAttribute("aTint", new T.InstancedBufferAttribute(new Float32Array(count * 4), 4));
      g.instanceCount = 0;
      const m = new T.Mesh(g, ghost ? spirit : mat);
      m.frustumCulled = false;
      (ghost ? spirits : scene).add(m);
      return m;
    };
    meshes[n] = copies(k, 64);
    // There is only one of each named helper.
    if (kinds.indexOf(n) < STAFF) worn[n] = [5, 10].map((rank) => Object.assign(copies(outfit(n, k, rank), 1), { rank, visible: false }));
    cast[n].pivots = Array.from({ length: JOINTS }, () => [0, 0, 0]);
    for (const j in cast[n].p) cast[n].pivots[slot[j]] = cast[n].p[j];
  }
  const world = Array.from({ length: JOINTS }, () => new T.Matrix4()), loc = new T.Matrix4(), e = new T.Euler(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  const R = Array.from({ length: JOINTS }, () => [0, 0, 0]), S = Array.from({ length: JOINTS }, () => [1, 1, 1]), D = Array.from({ length: JOINTS }, () => [0, 0, 0]);
  const zero = (a, v) => a.forEach((x) => x.fill(v));
  function pose(a, row, t) {
    const c = cast[a.kind];
    zero(R, 0);
    zero(S, 1);
    zero(D, 0);
    const ph = a.seed * 6.28, { walk = 0, sit = 0, sip = 0, work = 0, bow = 0, tray = 0, cheer = 0, play = 0, doze = 0, spill = 0 } = a.now;
    const step = a.stride || 0, sw = Math.sin(step), breathe = Math.sin(t * 1.9 + ph);
    const slow = c.big ? 0.6 : 1;
    // Weight: rise and squash with each footfall, lean into the walk.
    D[BODY][1] += walk * Math.abs(Math.cos(step)) * 0.055 * (c.big ? 1.4 : 1);
    S[BODY][1] *= 1 + breathe * 0.012 + walk * 0.025 * Math.cos(step * 2);
    S[BODY][0] = S[BODY][2] = 2 - S[BODY][1];
    R[BODY][2] += walk * sw * 0.055;
    R[BODY][1] += walk * sw * 0.07;
    R[BODY][0] += walk * 0.07 + bow * 0.62 + work * 0.13 * Math.sin(t * 3 + ph);
    R[LEGL][0] = -walk * sw * 0.75;
    R[LEGR][0] = walk * sw * 0.75;
    D[LEGL][1] = Math.max(0, walk * Math.cos(step) * 0.07);
    D[LEGR][1] = Math.max(0, -walk * Math.cos(step) * 0.07);
    R[ARML][0] = walk * sw * 0.5;
    R[ARMR][0] = -walk * sw * 0.5;
    R[ARML][2] = 0.03 * breathe;
    R[ARMR][2] = -0.03 * breathe;
    R[HEAD][2] = 0.045 * Math.sin(t * 0.8 + ph * 2) - walk * sw * 0.03;
    // Glancing about: hold, then turn quickly to somewhere new.
    const look = Math.floor(t * 0.4 + ph), f = Math.min(1, ((t * 0.4 + ph) % 1) * 5), at = (n) => Math.sin(n * 12.9 + ph * 7) * 0.45;
    R[HEAD][1] = (1 - walk) * (1 - tray * 0.6) * (at(look - 1) + (at(look) - at(look - 1)) * f * f * (3 - 2 * f));
    R[HEAD][0] = -bow * 0.15 + 0.02 * breathe;
    // Tentacles, tassels and roots hang all around, so they only sway.
    if (c.skirt) for (const j of [LEGL, LEGR]) {
      R[j][0] *= 0.3;
      D[j][1] *= 0.3;
    }
    // Sitting on a cushion: hips down, legs folded in front.
    D[ROOT][1] = 0;
    if (sit) {
      const drop = c.float || c.big || c.small ? 0.06 : 0.2;
      D[BODY][1] -= sit * drop;
      for (const j of [LEGL, LEGR]) {
        if (c.skirt) {
          // These can't fold. They sink with the body and bunch up on the floor.
          D[j][1] -= sit * drop;
          S[j][1] = 1 - (sit * drop) / (c.pivots[j][1] - 0.06);
          continue;
        }
        R[j][0] = R[j][0] * (1 - sit) - sit * 1.35;
        D[j][1] -= sit * drop * 0.9;
        D[j][2] += sit * 0.08;
      }
    }
    // Lift the cup, tip the head, sigh.
    const up = sip;
    R[ARMR][0] -= up * 1.55 + tray * 0.95;
    R[ARML][0] -= up * 0.95 + tray * 0.95;
    R[ARMR][1] += up * 0.55 + tray * 0.35;
    R[ARML][1] -= up * 0.4 + tray * 0.35;
    R[HEAD][0] -= Math.max(0, up - 0.6) * 0.5;
    const drink = a.cup ? 1 : 0;
    S[CUP].fill(a.kind === "potling" ? (a.load ? 1 : 0) : drink * Math.max(0.001, 1 - tray));
    if (a.kind !== "potling") {
      const [hx, hy, hz] = c.pivots[CUP], [px, py, pz] = c.pivots[EYES], g = up;
      D[CUP][0] = (px - hx) * g;
      D[CUP][1] = (py - 0.17 - hy) * g;
      D[CUP][2] = (pz + 0.12 - hz) * g + 0.1 * (1 - g);
      R[CUP][0] = -Math.max(0, g - 0.6) * 1.1;
    } else R[CUP][2] = 0.1 * Math.sin(t * 5 + ph) * walk;
    S[TRAY].fill(Math.max(0.0001, tray));
    R[TRAY][2] = 0.03 * Math.sin(t * 5 + ph) * walk;
    if (work) {
      const w = Math.sin(t * 5.2 + ph);
      R[ARML][0] -= work * (0.95 + 0.42 * w);
      R[ARMR][0] -= work * (0.95 - 0.42 * w);
      R[HEAD][0] += work * 0.16;
      R[BODY][1] += work * 0.09 * w;
    }
    if (play) {
      R[ARML][0] -= play * 0.95;
      R[ARML][1] -= play * 0.15;
      R[ARMR][0] -= play * (0.95 + 0.22 * Math.sin(t * 11 + ph));
      R[ARMR][1] += play * 0.7;
      R[BODY][2] += play * 0.09 * Math.sin(t * 2.6 + ph);
      R[HEAD][2] += play * 0.13 * Math.sin(t * 2.6 + ph + 0.5);
    }
    if (cheer) {
      const w = Math.sin(t * 9 + ph);
      R[ARML][0] -= cheer * (2.5 + 0.3 * w);
      R[ARMR][0] -= cheer * (2.5 - 0.3 * w);
      D[ROOT][1] += cheer * Math.abs(w) * 0.13 * slow;
    }
    // Nodding off, and catching themselves now and then.
    if (doze) {
      R[HEAD][1] *= 1 - doze;
      R[HEAD][0] += doze * (0.34 + 0.07 * Math.sin(t * 1.1 + ph));
      R[HEAD][2] += doze * 0.14;
      R[BODY][0] += doze * 0.09;
    }
    // Tea everywhere.
    if (spill) {
      R[CUP][2] += spill * 1.5;
      R[ARML][0] -= spill * 1.5;
      R[ARMR][0] -= spill * 1.2;
      R[HEAD][0] -= spill * 0.2;
      R[BODY][2] += spill * 0.07 * Math.sin(t * 26);
    }
    // Things that trail behind: tails, wings, ears, antennae.
    R[TAIL][1] = 0.16 * Math.sin(t * 1.7 + ph) + walk * 0.15 * Math.sin(step - 0.8);
    R[TAIL][0] = 0.05 * Math.sin(t * 2.3 + ph) + walk * 0.12;
    if (a.kind === "moth") {
      const flap = 0.12 * Math.sin(t * 2.2 + ph) + walk * 0.25 * Math.sin(step * 2) + cheer * 0.5 * Math.sin(t * 20);
      S[TAIL][0] = 0.85 + flap;
      R[TAIL][1] = 0;
      R[TAIL][0] = 0.12 + Math.abs(flap) * 0.4;
    }
    if (a.kind === "tortoise") R[TAIL][0] = R[TAIL][1] = 0;
    R[EAR][2] = 0.1 * Math.sin(t * 2.1 + ph) + walk * 0.12 * Math.sin(step * 2 - 0.9);
    R[EARR][2] = -0.1 * Math.sin(t * 2.4 + ph) - walk * 0.12 * Math.sin(step * 2 - 0.9);
    R[EAR][0] = R[EARR][0] = -walk * 0.2 - 0.05 * breathe;
    if (a.kind === "stag") R[EAR].fill(0), R[EARR].fill(0);
    // Blink, with a contented squint after tea.
    const b = (t * 0.27 + a.seed * 9) % 1, shut = b < 0.035 || (b > 0.07 && b < 0.095 && a.seed > 0.5);
    S[EYES][1] = shut || doze > 0.5 || sip > 0.75 || cheer > 0.7 ? 0.12 : 1;
    if (c.float) D[ROOT][1] += c.float * (0.75 + 0.25 * Math.sin(t * 1.5 + ph)) * (1 - sit * 0.55);
    e.set(a.rx || 0, a.ry, 0, "YXZ");
    for (let j = 0; j < JOINTS; j++) {
      const v = c.pivots[j];
      if (!j) {
        p.set(a.x, a.y + D[0][1], a.z);
        s.setScalar(a.size);
      } else {
        e.set(...R[j], "YXZ");
        p.set(v[0] + D[j][0], v[1] + D[j][1], v[2] + D[j][2]);
        s.set(...S[j]);
      }
      loc.compose(p, q.setFromEuler(e), s);
      if (j) {
        const m = loc.elements;
        m[12] -= m[0] * v[0] + m[4] * v[1] + m[8] * v[2];
        m[13] -= m[1] * v[0] + m[5] * v[1] + m[9] * v[2];
        m[14] -= m[2] * v[0] + m[6] * v[1] + m[10] * v[2];
        world[j].multiplyMatrices(world[parent[j]], loc);
      } else world[0].copy(loc);
      const m = world[j].elements, o = (row * JOINTS + j) * 12;
      for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) data[o + r * 4 + k] = m[r + k * 4];
    }
  }
  return {
    material: mat,
    draw(actors, t) {
      for (const k in worn) for (const m of worn[k]) m.visible = false;
      const n = {};
      let row = 0;
      if (spirits) spirits.at.length = 0;
      for (const a of actors) {
        if (a.hidden || row >= ACTORS) continue;
        const g = meshes[a.kind].geometry, i = (n[a.kind] = (n[a.kind] || 0) + 1) - 1;
        if (i >= 64) {
          n[a.kind] = 64;
          continue;
        }
        pose(a, row, t);
        if (meshes[a.kind].parent === spirits) spirits.at.push(a);
        g.attributes.aRow.array[i] = row;
        const l = a.light ?? 1;
        g.attributes.aTint.array.set([l, l * (a.shade || 1), l, a.outside ? 1 : 0], i * 4);
        if (a.rank >= 5||a.costume) for (const m of worn[a.kind] || []) if (a.rank >= m.rank||m.rank===5) {
          m.visible = true;
          m.geometry.instanceCount = 1;
          m.geometry.attributes.aRow.array[0] = row;
          m.geometry.attributes.aTint.array.set([...[ [l,l,l],[1.35,.64,.65],[.42,2.45,2.3],[1.42,1.94,.56]][a.costume||0],a.outside?1:0]);
          m.geometry.attributes.aRow.needsUpdate = m.geometry.attributes.aTint.needsUpdate = true;
        }
        row++;
      }
      for (const k of kinds) {
        const g = meshes[k].geometry;
        g.instanceCount = Math.min(64, n[k] || 0);
        meshes[k].visible = !!n[k];
        g.attributes.aRow.needsUpdate = g.attributes.aTint.needsUpdate = true;
      }
      tex.needsUpdate = true;
    },
  };
}
