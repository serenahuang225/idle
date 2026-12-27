// Draws one icon at a time for scripts/render-icons.mjs. Not part of the game.
import * as T from "three";
import { createKit, cream, gold, honey, leaf, pink, sea, tau, white, wood } from "./kit.mjs";
import { NANA, animals } from "./animals.mjs";
import { delights } from "./delights.mjs";
import { furniture } from "./furniture.mjs";
import { landscape } from "./world.mjs";
import keepsakes from "../../spa/keepsakes.js";
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100),
  r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
r.setSize(900, 900);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
const sun = new T.DirectionalLight(0xffe8c8, 2.5);
sun.position.set(4, 9, 7);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
sun.shadow.normalBias = 0.05;
scene.add(sun, new T.HemisphereLight(0xffffff, 0xc7b2e6, 2.1));
const kit = createKit(scene, 1, 900),
  { put, ball, box, cyl, ring, flower, origin } = kit,
  extras = delights(kit),
  { animal, crew } = animals(kit, extras.hat),
  world = landscape(kit),
  pieces = furniture(kit);
kit.live.forEach((m) => (m.castShadow = true));
crew.bare = crew.awake = true;
const orb = (x, y, z, s, c) => ball(x, y, z, s, s, s, c),
  cone = (x, y, z, s, h, c, a = 0, b = 0, f = 0) => put(4, x, y, z, s, h, s, c, a, b, f),
  gem = (x, y, z, w, h, c, f = 0) => put(5, x, y, z, w, h, w, c, 0, 0, f),
  rod = (x, y, z, w, h, c, a = 0, b = 0, f = 0) => put(2, x, y, z, w, h, w, c, a, b, f),
  many = (n, f) => {
    for (let j = 0; j < n; j++) f(j, (j * tau) / n);
  };
const star = (c, s = 1) => {
  many(5, (j, a) => gem(0.62 * s * Math.sin(a), 0.62 * s * Math.cos(a), 0, 0.42 * s, 0.85 * s, c, -a));
  put(0, 0, 0, 0.05, 0.62 * s, 0.62 * s, 0.4 * s, c);
};
const petals = (n, d, c, w = 0.42, h = 0.62) => many(n, (_, a) => ball(d * Math.sin(a), d * Math.cos(a), 0, w, h, 0.2, c, 0, 0, -a));
const tub = (side, water) => {
  cyl(0, 0.5, 0, 1.45, 1, side);
  cyl(0, 1.01, 0, 1.25, 0.06, water);
  ring(0, 1.02, 0, 1.4, cream);
};
const treasure = {
  stone: (c) => {
    ball(0, 0.5, 0, 1.15, 0.6, 0.85, c, 0, 0.3);
    ball(-0.3, 0.8, 0.45, 0.35, 0.16, 0.2, white, 0.6);
  },
  leaf: (c) => {
    ball(0, 1, 0, 0.7, 1.15, 0.16, c, 0, 0, -0.4);
    rod(-0.38, 0.35, 0.05, 0.06, 1.5, 0x5b4636, 0, 0, -0.4);
  },
  shell: (c) => many(7, (j) => ball((j - 3) * 0.3, 1 - 0.04 * (j - 3) ** 2, 0, 0.24, 1.05 - 0.05 * Math.abs(j - 3), 0.3, j % 2 ? c : white, 0, 0, (3 - j) * 0.24)),
  snow: (c) => many(6, (_, a) => {
    rod(0.6 * Math.sin(a), 0.6 * Math.cos(a), 0, 0.11, 1.2, c === white ? 0xe6f1ff : c, 0, 0, -a);
    orb(1.2 * Math.sin(a), 1.2 * Math.cos(a), 0, 0.22, 0x9cc8ee);
  }),
  gem: (c) => {
    gem(0, 1, 0, 0.85, 1.15, c);
    gem(0.6, 0.6, 0.35, 0.4, 0.6, white, 0.3);
  },
  coin: (c) => {
    rod(0, 1, 0, 1.05, 0.26, c, Math.PI / 2);
    rod(0, 1, 0.15, 0.72, 0.06, 0xfff0c0, Math.PI / 2);
    gem(0, 1, 0.22, 0.3, 0.42, c);
  },
  flower: (c) => {
    petals(6, 0.7, c);
    orb(0, 0, 0.15, 0.4, gold);
  },
  drop: (c) => {
    orb(0, 0.7, 0, 0.8, c);
    cone(0, 1.6, 0, 0.66, 1.2, c);
    ball(-0.28, 0.85, 0.68, 0.14, 0.26, 0.1, white, 0, 0, 0.4);
  },
  feather: (c) => {
    many(9, (j) => {
      for (const s of [-1, 1]) ball(s * 0.26, 0.4 + j * 0.22, 0, 0.36 - j * 0.02, 0.13, 0.08, j % 3 === 2 ? white : c, 0, 0, s * 0.6);
    });
    rod(0, 1, 0.04, 0.05, 2.6, cream);
  },
  star: (c) => star(c, 1.1),
  heart: (c) => extras.heart(0, 1, 0, 4, c),
};
const cup = (tea) => {
  cyl(0, 0.08, 0, 1.4, 0.13, cream);
  cyl(0, 0.75, 0, 0.95, 1.15, white);
  put(3, 1.05, 0.8, 0, 0.38, 0.38, 2.6, white);
  cyl(0, 1.34, 0, 0.8, 0.05, tea);
  many(3, (j) => ball(-0.4 + j * 0.4, 1.95 + 0.2 * (j % 2), 0, 0.11, 0.36, 0.1, 0xe8eef2, 0, 0, 0.25));
};
const icons = {
  s0: () => {
    orb(0, 1, 0, 1, 0xff9526);
    ball(0.3, 2.05, 0, 0.5, 0.13, 0.26, leaf, 0, 0, 0.4);
    rod(0, 2, 0, 0.09, 0.3, wood);
  },
  s1: () => {
    many(5, (j) => rod((j - 2) * 0.5, 0.9, 0, 0.27, 1.8, j % 2 ? honey : wood));
    many(3, (j) => orb((j - 1) * 0.5, 2.2 + 0.25 * (j % 2), 0, 0.36, white));
  },
  s2: () => many(3, (j) => ball(0.08 * (j % 2), 0.35 + j * 0.62, 0, 1.15 - j * 0.28, 0.36, 0.95 - j * 0.24, [0x6f7a86, 0xa1abb3, 0x7f7488][j])),
  s3: () => {
    box(0, 0.8, 0, 1.5, 1.5, 1.5, 0x9fdcf7, 0, 0.5);
    gem(0.9, 1.7, 0.3, 0.3, 0.7, white, -0.3);
    box(-0.3, 0.9, 1.05, 0.2, 0.7, 0.06, white, 0, 0.5, 0.4);
  },
  s4: () => {
    petals(5, 0.72, pink, 0.5, 0.66);
    orb(0, 0, 0.2, 0.36, gold);
  },
  s5: () => {
    cyl(0, 0.65, 0, 1.15, 1.1, 0x3d7f6a);
    cyl(0, 1.22, 0, 1, 0.08, 0xa8d860);
    rod(0.7, 1.9, 0, 0.1, 1.5, honey, 0, 0, -0.5);
  },
  s6: () => {
    orb(0, 0.9, 0, 0.9, 0x9fe3f7);
    orb(1, 1.75, 0, 0.5, 0xc4b5f7);
    orb(-0.85, 1.9, 0.1, 0.38, 0xffc6de);
    orb(-0.35, 1.25, 0.75, 0.2, white);
  },
  s7: () => {
    ball(0, 1, 0, 1.1, 0.72, 0.5, 0xff8a3c);
    cone(-1.35, 1, 0, 0.62, 0.9, 0xffb35c, 0, 0, -Math.PI / 2);
    orb(0.6, 1.15, 0.42, 0.14, 0x2f2a3a);
    ball(0, 1.72, 0, 0.5, 0.35, 0.12, 0xffb35c);
  },
  s8: () => {
    box(0, 0.9, 0, 1.9, 1.6, 0.4, 0x6e3b2b);
    many(4, (j) => box(-0.46 + (j % 2) * 0.92, 0.52 + Math.floor(j / 2) * 0.76, 0.22, 0.75, 0.6, 0.2, 0x8f5138));
    box(0, 0.35, 0.06, 2, 0.75, 0.5, 0xe0574a);
  },
  s9: () => {
    rod(0, 1, 0, 1.1, 0.4, 0x5fae52, Math.PI / 2);
    rod(0, 1, 0.12, 0.92, 0.36, 0xd9f2b4, Math.PI / 2);
    many(6, (_, a) => ball(0.45 * Math.sin(a), 1 + 0.45 * Math.cos(a), 0.32, 0.09, 0.17, 0.05, cream, 0, 0, -a));
  },
  s10: () => {
    tub(0xa9674a, 0x7b4a35);
    orb(-0.4, 1.05, 0.2, 0.28, 0x8f5a42);
    orb(0.35, 1.05, -0.2, 0.2, 0x8f5a42);
    flower(0.4, 1.2, 0.4, pink);
  },
  s11: () => {
    cyl(0, 0.6, 0, 0.7, 1.2, 0xff5f8f);
    cyl(0, 1.65, 0, 0.3, 1, 0x3b3357);
    ball(-0.32, 0.8, 0.55, 0.1, 0.34, 0.1, white);
  },
  s12: () => {
    many(7, (j) => ball(0.95 * Math.sin((j - 3) * 0.5), 0.55 + 0.5 * Math.cos((j - 3) * 0.5), j % 2 ? 0 : 0.25, 0.32, 0.85, 0.22, j % 2 ? 0xb79af0 : 0xf0a6d8, 0, 0, (3 - j) * 0.45));
    ball(0, 0.2, 0.1, 1.2, 0.2, 0.6, leaf);
  },
  s13: () => {
    for (const s of [-1, 1]) {
      put(3, s * 0.5, 0.35, 0, 0.42, 0.42, 3, 0xe0574a);
      ball(s * -0.33, 1.6, 0, 0.17, 0.95, 0.1, 0xb9c4cc, 0, 0, s * 0.35);
    }
    orb(0, 0.95, 0.12, 0.13, gold);
  },
  s14: () => {
    cyl(0, 0.8, 0, 0.95, 1.4, 0xffb52e);
    cyl(0, 1.6, 0, 1, 0.3, cream);
    rod(0.55, 2.3, 0, 0.1, 1.6, wood, 0, 0, -0.35);
    ball(0, 0.75, 0.92, 0.5, 0.4, 0.08, cream);
  },
  s15: () => {
    gem(0, 1.15, 0, 0.7, 1.4, 0xb07cf2);
    gem(0.75, 0.75, 0.1, 0.42, 0.95, 0x6fd6e0, -0.35);
    gem(-0.75, 0.7, 0.1, 0.42, 0.9, 0xf28fb8, 0.35);
  },
  s16: () => {
    many(4, (j) => orb([-0.85, -0.2, 0.55, 1.05][j], [0.55, 0.95, 0.8, 0.45][j], 0, [0.55, 0.75, 0.62, 0.42][j], white));
    ball(0.1, 0.35, 0.05, 1.35, 0.35, 0.55, 0xe9efff);
    many(3, (j) => gem(-0.6 + j * 0.65, 2.15 - 0.3 * (j % 2), 0, 0.17, 0.28, gold));
  },
  s17: () => {
    cone(0, 0.8, 0, 1.35, 1.7, 0x5b3a42);
    cone(0, 1.5, 0, 0.55, 0.5, 0xff6a2c);
    many(5, (j) => orb((j - 2) * 0.3, 1.9 + 0.35 * (j % 2), 0, 0.22, [0xff8a3c, gold][j % 2]));
    ball(0.3, 0.95, 0.75, 0.14, 0.6, 0.12, 0xff6a2c, -0.6);
  },
  h0: () => many(4, (j) => {
    rod(-0.75 + j * 0.5, 1 + 0.25 * (j % 2), 0, 0.18, 2 + 0.5 * (j % 2), j % 2 ? 0x74b04a : leaf);
    ball(-0.45 + j * 0.5, 2 + 0.3 * (j % 2), 0.1, 0.42, 0.12, 0.12, 0xa6d84b, 0, 0, 0.5);
  }),
  h1: () => {
    orb(0, 0.95, 0, 0.98, 0x8a5434);
    cyl(0, 1.72, 0, 0.66, 0.12, cream);
    rod(0.35, 2.2, 0, 0.08, 1.1, pink, 0, 0, -0.3);
    cone(-0.5, 2.15, 0, 0.55, 0.35, gold, 0, 0, 0.3);
  },
  h2: () => {
    orb(0, 0.7, 0, 0.8, white);
    orb(0, 1.75, 0, 0.56, white);
    cone(0, 1.75, 0.6, 0.1, 0.45, 0xff8a3c, Math.PI / 2);
    for (const s of [-1, 1]) orb(s * 0.2, 1.92, 0.48, 0.08, 0x3b3357);
    ring(0, 1.3, 0, 0.52, 0xe0574a);
    cyl(0, 1.28, 0, 0.55, 0.17, 0xe0574a);
  },
  h3: () => {
    petals(5, 0.7, 0xffb3cc, 0.48, 0.7);
    petals(5, 0.35, 0xf5789f, 0.16, 0.36);
    orb(0, 0, 0.22, 0.2, gold);
  },
  h4: () => {
    cyl(0, 0.75, 0, 0.8, 1.5, 0xf3cf9d);
    orb(0, 1.65, 0, 0.75, 0x25a79d);
    cone(0, 2.6, 0, 0.13, 0.6, gold);
    ball(0, 0.6, 0.78, 0.32, 0.6, 0.12, 0x9a4f3a);
  },
  h5: () => {
    icons.event5();
  },
  h6: () => {
    icons.s16();
    many(3, (j) => put(3, 0, 0.5, -0.3, 1.5 - j * 0.22, 1.5 - j * 0.22, 3, [0xf47a8c, gold, 0x7fc8ee][j]));
  },
  h7: () => {
    orb(0, 1, 0, 0.88, 0xb07cf2);
    ball(0.25, 1.3, 0.6, 0.35, 0.14, 0.2, 0xd9c2fb);
    put(3, 0, 1, 0, 1.5, 1.5, 3, gold, 1.25, 0.3);
  },
  linens: () => many(3, (j) => {
    box(0, 0.3 + j * 0.5, 0, 2 - j * 0.12, 0.42, 1.3, [sea, white, pink][j]);
    box(0, 0.3 + j * 0.5, 0.66, 0.3, 0.44, 0.03, cream);
  }),
  water: () => treasure.drop(0x5cc3ee),
  scents: () => {
    cyl(0, 0.75, 0, 0.75, 1.3, 0xb79af0);
    cyl(0, 1.55, 0, 0.3, 0.45, cream);
    many(3, (j) => rod(-0.25 + j * 0.25, 2.2, 0, 0.05, 1.3, wood, 0, 0, (1 - j) * 0.25));
    flower(0, 0.9, 0.72, pink);
  },
  build: () => {
    rod(0, 0.85, 0, 0.17, 2.3, honey, 0, 0, -0.5);
    box(0.6, 1.95, 0, 1.45, 0.62, 0.62, 0x6f86a8, 0, 0, -0.5);
  },
  crew: () => {
    ball(0, 0.6, 0, 0.85, 0.68, 0.35, 0xf08a6c);
    many(4, (j) => ball(-0.98 + j * 0.65, 1.5 + (j % 3 ? 0.35 : 0), 0, 0.29, 0.38, 0.26, 0xf08a6c));
  },
  decorate: () => {
    rod(0, 0.6, 0, 0.09, 1.4, leaf);
    ball(0.45, 0.6, 0, 0.55, 0.17, 0.2, 0x66b35c, 0, 0, 0.7);
    for (const s of [-1, 0, 1]) ball(s * 0.36, 1.75, s ? 0 : 0.2, 0.36, 0.72, 0.36, s ? 0xf26d85 : 0xff9db2, 0, 0, -s * 0.2);
  },
  journal: () => {
    box(0, 1.1, 0, 1.7, 2.1, 0.42, 0x8d5aa8);
    box(0.08, 1.1, 0, 1.68, 1.95, 0.32, cream);
    box(-0.72, 1.1, 0.02, 0.28, 2.12, 0.46, 0x6e4289);
    extras.heart(0.12, 1.25, 0.24, 1.7, gold);
  },
  travel: () => {
    orb(0, 1.75, 0, 1, 0xf2705a);
    many(5, (j) => ball((j - 2) * 0.4, 1.75, 0.03, 0.14, 1.0 - 0.08 * (j - 2) ** 2, 1.0 - 0.1 * (j - 2) ** 2, j % 2 ? cream : 0xf2705a));
    for (const s of [-1, 1]) rod(s * 0.38, 0.65, 0, 0.035, 0.7, wood, 0, 0, s * 0.35);
    box(0, 0.15, 0, 0.75, 0.55, 0.6, honey);
  },
  supplies: () => {
    cyl(0, 0.55, 0, 1.15, 1, honey);
    many(3, (j) => ring(0, 0.25 + j * 0.32, 0, 1.17, wood));
    many(3, (j) => ball(-0.55 + j * 0.55, 1.2, 0, 0.42, 0.36, 0.7, [white, sea, pink][j]));
    put(3, 0, 1.1, 0, 1.1, 1.25, 2.4, wood);
  },
  home: () => {
    box(0, 0.75, 0, 1.9, 1.5, 1.5, cream);
    put(4, 0, 2.15, 0, 1.75, 1.4, 1.5, 0xe0705a, 0, 0);
    box(0, 0.5, 0.77, 0.55, 1, 0.06, wood);
    for (const s of [-1, 1]) orb(s * 0.65, 0.95, 0.76, 0.17, gold);
  },
  play: () => {
    many(3, (j) => ball(-0.55 + j * 0.1, 0.3 + j * 0.5, 0, 0.75 - j * 0.18, 0.28, 0.6, [0x7f8b97, 0xb1bac0, 0x8f8398][j]));
    origin(0.95, 0.95, 0.2, 0, 0.55);
    star(gold, 1);
    origin();
  },
  coin: () => treasure.coin(0xffc02e),
  star: () => star(0xffc02e, 1.15),
  heart: () => extras.heart(0, 1, 0, 4, 0xff5f86),
  gift: () => {
    box(0, 0.7, 0, 1.7, 1.3, 1.5, 0x5fc4b0);
    box(0, 1.45, 0, 1.85, 0.34, 1.65, 0x49a897);
    box(0, 0.8, 0, 0.32, 1.72, 1.7, gold);
    for (const s of [-1, 1]) put(3, s * 0.36, 1.9, 0, 0.36, 0.28, 4, gold, 0, 0, s * 0.4);
  },
  key: () => {
    const c = 0xc46a2b;
    put(3, 0, 1.7, 0, 0.52, 0.52, 9, c);
    rod(0, 0.55, 0, 0.18, 1.5, c);
    for (const y of [0, 0.4]) box(0.3, y, 0, 0.5, 0.25, 0.25, c);
  },
  lock: () => {
    put(3, 0, 1.35, 0, 0.56, 0.72, 4.5, 0xa9b4c4);
    box(0, 0.6, 0, 1.6, 1.3, 0.7, 0x8d9bb8);
    orb(0, 0.65, 0.36, 0.2, 0x3b3357);
  },
  trophy: () => {
    cyl(0, 0.15, 0, 0.75, 0.3, wood);
    cyl(0, 0.6, 0, 0.15, 0.7, gold);
    ball(0, 1.45, 0, 0.8, 0.75, 0.7, gold);
    cyl(0, 1.9, 0, 0.82, 0.16, 0xffe08a);
    for (const s of [-1, 1]) put(3, s * 0.9, 1.5, 0, 0.36, 0.42, 3, gold);
  },
  compass: () => {
    rod(0, 1, 0, 1.1, 0.3, 0xe0a04c, Math.PI / 2);
    rod(0, 1, 0.14, 0.88, 0.1, cream, Math.PI / 2);
    gem(0.17, 1.28, 0.28, 0.17, 0.52, 0xe0574a, -0.55);
    gem(-0.17, 0.72, 0.28, 0.17, 0.52, 0x5b7fae, -0.55);
  },
  camera: () => {
    box(0, 0.8, 0, 2, 1.3, 0.7, 0x5fc4b0);
    box(-0.45, 1.55, 0, 0.6, 0.3, 0.5, 0x3d8f7a);
    rod(0.1, 0.8, 0.42, 0.46, 0.3, cream, Math.PI / 2);
    rod(0.1, 0.8, 0.55, 0.32, 0.12, 0x3b3357, Math.PI / 2);
    orb(0.72, 1.2, 0.36, 0.12, gold);
  },
  lantern: () => {
    ball(0, 1, 0, 0.85, 0.92, 0.85, 0xffb52e);
    many(3, (j) => ring(0, 0.55 + j * 0.45, 0, j === 1 ? 0.87 : 0.74, 0xe0574a));
    for (const y of [0.1, 1.9]) cyl(0, y, 0, 0.42, 0.2, 0xe0574a);
    put(3, 0, 2.2, 0, 0.26, 0.3, 2, wood);
  },
  unlit: () => {
    ball(0, 1, 0, 0.85, 0.92, 0.85, 0xb9b3c4);
    many(3, (j) => ring(0, 0.55 + j * 0.45, 0, j === 1 ? 0.87 : 0.74, 0x8d869c));
    for (const y of [0.1, 1.9]) cyl(0, y, 0, 0.42, 0.2, 0x8d869c);
    put(3, 0, 2.2, 0, 0.26, 0.3, 2, 0x8d869c);
  },
  letter: () => {
    box(0, 0.85, 0, 2.2, 1.5, 0.16, cream);
    box(-0.52, 1.18, 0.1, 1.3, 0.05, 0.05, 0xd9b98a, 0, 0, -0.6);
    box(0.52, 1.18, 0.1, 1.3, 0.05, 0.05, 0xd9b98a, 0, 0, 0.6);
    extras.heart(0, 0.85, 0.13, 1.4, 0xe0574a);
  },
  tea: () => cup(0x8fc46a),
  sparkle: () => many(3, (j) => gem([0, 0.95, -0.85][j], [1, 1.75, 1.6][j], 0, [0.5, 0.26, 0.2][j], [1.1, 0.6, 0.45][j], gold)),
  moon: () => {
    orb(0, 1, 0, 0.95, 0xffe7a0);
    orb(-0.35, 1.25, 0.72, 0.18, 0xf2cf78);
    orb(0.3, 0.8, 0.82, 0.13, 0xf2cf78);
    orb(0.35, 1.4, 0.7, 0.1, 0xf2cf78);
  },
  calendar: () => {
    box(0, 0.95, 0, 1.9, 1.8, 0.3, cream);
    box(0, 1.68, 0.03, 1.92, 0.5, 0.34, 0xe0705a);
    many(6, (j) => orb(-0.55 + (j % 3) * 0.55, 1.1 - Math.floor(j / 3) * 0.55, 0.17, 0.16, j === 4 ? gold : 0xa9c9bd));
  },
  i0: () => {
    petals(9, 0.72, white, 0.24, 0.5);
    orb(0, 0, 0.1, 0.46, gold);
  },
  i1: () => {
    for (const s of [-1, 1]) ball(s * 0.55, 0.95, 0, 0.5, 0.85, 0.14, s > 0 ? 0x4fb37a : 0x3d9a68, 0, 0, -s * 0.6);
    ball(0, 1.5, 0.12, 0.42, 0.72, 0.14, 0x7fd6a0);
  },
  i2: () => {
    ball(0, 0.8, 0, 1.05, 0.45, 0.45, 0xd9a45f, 0, 0, 0.2);
    ball(0.55, 1.35, 0, 0.35, 0.55, 0.35, 0xe2b070, 0, 0, -0.4);
    ball(-0.55, 0.3, 0.1, 0.33, 0.46, 0.33, 0xcf9750, 0, 0, -0.5);
  },
  i3: () => {
    rod(0, 1, 0, 1.05, 0.32, 0xffa52e, Math.PI / 2);
    rod(0, 1, 0.12, 0.9, 0.24, 0xfff0c8, Math.PI / 2);
    many(8, (_, a) => ball(0.48 * Math.sin(a), 1 + 0.48 * Math.cos(a), 0.25, 0.15, 0.33, 0.07, 0xffb84a, 0, 0, -a));
  },
  i4: () => icons.s14(),
  i5: () => icons.h3(),
};
["linens", "water", "scents"].forEach((k, j) => (icons["p" + j] = icons[k]));
for (let k = 0; k < 8; k++) icons["event" + k] = () => extras.event(k, [{ x: 0, z: 0 }], 0);
for (let k = 0; k < 25; k++) icons["o" + k] = () => world.ornament({ x: 0, z: 0, kind: k });
for (let k = 0; k < 3; k++)
  icons["hat" + k] = () => {
    origin(0, -1.5, 0);
    extras.hat(k);
  };
for (let k = 0; k < 18; k++) icons["f" + k] = () => pieces[k](0);
keepsakes.treasures.forEach(([, shape, color], k) => (icons["t" + k] = () => treasure[shape](color)));
for (let k = 0; k <= NANA; k++) icons["g" + k] = () => animal(k, 0, 0, 0, 0.12, 0, 1);
for (let k = 0; k < 5; k++) icons["c" + k] = () => animal(0, 0, 0, 0, 0.12, 0, 1, true, k);
window.names = Object.keys(icons).filter((n) => !["linens", "water", "scents"].includes(n));
// Returns the icon as a PNG, cropped to what was drawn and centered.
window.icon = (name, size) => {
  kit.begin(kit.live);
  icons[name]();
  origin();
  kit.commit();
  const face = /^[gc]\d+$/.test(name),
    flat = /^(s4|h3|i0|i5|star|crew|heart|key|coin|build)$/.test(name);
  cam.position.set(face || flat ? 1.2 : 3.4, face ? 2.4 : flat ? 2 : 5, 9);
  cam.lookAt(0, 1, 0);
  r.render(scene, cam);
  const read = document.createElement("canvas");
  read.width = read.height = 900;
  const c = read.getContext("2d", { willReadFrequently: true });
  c.drawImage(r.domElement, 0, 0, 900, 900);
  const { data } = c.getImageData(0, 0, 900, 900);
  let x0 = 900, y0 = 900, x1 = 0, y1 = 0;
  for (let y = 0; y < 900; y++)
    for (let x = 0; x < 900; x++)
      if (data[(y * 900 + x) * 4 + 3] > 20) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  // Portraits show the head and shoulders.
  if (face) y1 = y0 + (y1 - y0) * 0.74;
  const out = document.createElement("canvas"),
    side = Math.max(x1 - x0, y1 - y0) * 1.04;
  out.width = out.height = size;
  const o = out.getContext("2d");
  o.imageSmoothingQuality = "high";
  const k = size / side,
    w = x1 - x0,
    h = y1 - y0;
  o.drawImage(read, x0, y0, w, h, (size - w * k) / 2, face ? size - h * k : (size - h * k) / 2, w * k, h * k);
  return out.toDataURL("image/png");
};
