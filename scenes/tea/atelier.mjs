import { planFloor, resolve } from "./layout.mjs";
import { furniture } from "./furniture.mjs";
import { house, HEIGHTS } from "./style.mjs";
import { SPIN, BOB, SWING } from "./kit.mjs";
const gold = 0xffd782,
  moon = 0xfff4ca,
  aqua = 0x72ecff,
  midnight = 0x383468;
const palettes = [
  [0xd74c31, 0x46ae94, 0xa76397],
  [0x427766, 0xa6daff, 0xe7844f],
  [0xf86b63, 0x30c9cb, 0xffbe53],
  [0x9475e6, 0xffdb7e, 0x72ecff],
];
const glow = { g: 0.85 },
  tau = Math.PI * 2;
const orb = (k, x, y, z, r, c, opt = {}) => k.ball(x, y, z, r, r, r, c, opt);
export function clouds(k) {
  for (let i = 0; i < 52; i++) {
    const a = i * 2.4,
      r = 15 + (i % 7) * 2.9;
    k.ball(Math.cos(a) * r, -4 - (i % 4) * 1.4, Math.sin(a) * r - 7, 6, 3, 5, i % 2 ? 0xd3c3ff : 0xaea7ee, {
      out: 1,
      g: 0.24,
    });
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      x = Math.cos(a) * 33,
      y = i * 3.9,
      z = -25 + Math.sin(a) * 9;
    k.ball(x, y, z, 4, 1.8, 3, 0xada6ed, { out: 1, g: 0.24 });
    k.ball(x + 2, y + 0.66, z, 2, 1.6, 2, 0xffcff4, { out: 1, g: 0.3 });
    orb(k, x, y + 3, z, 0.48, gold, { g: 1, move: BOB });
  }
}
export function observatory(k, w) {
  k.cyl(0, 0.02, -9, w + 5, 1.9, midnight, { r2: w + 3 });
  k.dome(0, 1, -9, 10, 7, 0x6651a8, { g: 0.28 });
  for (let j = 0; j < 4; j++) k.ring(0, 1 + j * 1.7, -9, 10 - j * 0.85, 0.19, gold, glow);
  for (let j = 0; j < 14; j++) {
    const a = (j * tau) / 14,
      x = Math.cos(a) * 12,
      z = -9 + Math.sin(a) * 9;
    k.cyl(x, 3, z, 0.22, 5, midnight);
    orb(k, x, 5.7, z, 0.65, aqua, glow);
  }
  orb(k, 12, 10, -9, 2, aqua, glow);
  orb(k, 0, 11, -9, 3.2, moon, glow);
  for (let j = 0; j < 3; j++)
    k.ring(0, 11, -9, 4.6 + j, 0.16, j === 1 ? aqua : gold, {
      rx: 0.45 + j * 0.55,
      rz: 0.4,
      g: 0.72,
      move: SPIN,
      pivot: [0, 11, -9],
    });
}
export function orrery(k, s, o, h) {
  k.cyl(0, 0.18, -4, 1.6, 0.38, midnight);
  k.disc(0, 0.39, -4, 1.55, aqua, { liquid: 1, g: 0.75 });
  k.ring(0, 0.42, -4, 1.58, 0.08, gold);
  for (let i = 0; i < 3 + s; i++) {
    const a = i * 2.4;
    k.with({ move: 7, pivot: [0, 0, -4], g: 0.9 }, () => {
      const x = Math.sin(a),
        z = -4 + Math.cos(a);
      k.ball(x, 0.52, z, 0.14, 0.12, 0.34, i % 2 ? 0xf58761 : moon, {
        ry: a + 1.57,
      });
      k.ball(x - 0.34 * Math.cos(a), 0.53, z + 0.34 * Math.sin(a), 0.1, 0.065, 0.2, gold, { ry: a });
    });
  }
  orb(k, 0, h * 0.53, -4, 1.42, moon, glow);
  for (let i = 0; i < 3; i++)
    k.ring(0, h * 0.53, -4, 2.2 + i * 0.34, 0.058, i % 2 ? aqua : gold, {
      rx: i * 0.7,
      rz: 0.65,
      move: SPIN,
      pivot: [0, h * 0.53, -4],
      g: 0.88,
    });
  o.lamps.push([0, h * 0.53, -4, 3]);
}
export function furnishRoom(k, i, r, night, season, side = false, festive = false, o, wing) {
  const h = side ? 6 : HEIGHTS[i],
    colors = palettes[house],
    wood = [0x903635, 0x684438, 0x237b8a, midnight][house];
  if (house === 3 && !side) {
    for (const side of [-1, 1]) {
      const x = side * 4.34;
      k.cyl(x, 0, 0.11, 0.16, h, midnight);
      for (let j = 1; j <= 4; j++) k.ring(x, (j * h) / 5, 0.11, 0.22, 0.055, gold, glow);
      k.tube(
        [
          [x, h - 0.6, 0.18],
          [x * 0.72, h - 1.6, 0.16],
          [x * 0.42, h - 0.55, 0.15],
        ],
        0.045,
        gold,
      );
      orb(k, x * 0.72, h - 1.64, 0.18, 0.21, aqua, glow);
    }

    for (let j = 0; j < 8; j++) {
      const y = h - 1.1 - 0.55 * Math.cos(j * 2);
      orb(k, j - 3.5, y, -1, 0.13 + (j % 2) * 0.055, night ? gold : aqua, {
        move: BOB,
        g: night ? 1 : 0.47,
      });
      if (j % 2 === 0)
        k.ring(j - 3.5, y, -1, 0.38, 0.035, night ? aqua : gold, {
          rx: 1.57,
          g: 0.83,
        });
    }
    if (night) k.ring(0, h * 0.6, -5.8, 1.52, 0.1, gold, { g: 1, rx: 1.57 });
  }
  if (festive && !side) {
    for (const x of [-4.1, 4.1]) {
      const tint = [0xffa0b1, 0xc8f9ff, 0xffae54, 0xffdfaa][season];
      k.panel(x, h - 2.55, 0.24, 0.62, 2.3, tint, { t: "noren", g: 0.27 });
      k.ring(x, h - 1.28, 0.3, 0.25, 0.036, gold, { rx: 1.57, g: 0.7 });
    }
  }
  if (!r) return;
  if (r.wall) {
    const c = colors[r.wall - 1];
    for (const x of [-3, 0, 3]) {
      k.panel(x, 0.1, side ? -4.5 : -6.54, 2.88, h - 0.37, c, {
        t: ["waves", "indigo", "night"][r.wall - 1],
        uv: [1, 2],
        g: 0.2,
      });
      k.box(x, h - 1.26, side ? -4.45 : -6.49, 2.88, 0.08, 0.07, gold);
      k.ring(x, h - 1.8, side ? -4.36 : -6.42, 0.49, 0.045, gold, { rx: 1.57 });
    }
  }
  if (r.floor) {
    const c = colors[r.floor - 1];
    k.box(0, 0.021, -3.4, 9, 0.044, 6.8, c, { t: "carpet", uv: [3, 3] });
    for (const x of [-4, -3.8, 3.8, 4]) k.box(x, 0.05, -3.4, 0.08, 0.01, 6.8, gold);
    for (let j = -4; j <= 4; j++) k.box(j, 0.051, -0.42, 0.43, 0.012, 0.43, gold, { ry: 0.78 });
  }
  if (r.lights)
    for (let j = -2; j <= 2; j++) {
      const c = colors[r.lights - 1],
        y = h - 1.15 + 0.23 * (j % 2);
      k.cyl(j * 1.72, h - 0.36, -0.1, 0.024, 0.78, wood);
      k.ball(j * 1.72, y, -0.1, 0.34, 0.46, 0.34, c, {
        g: 0.94,
        move: SWING,
        pivot: [j * 1.72, h, -0.1],
      });
      k.cyl(j * 1.72, y - 0.48, -0.1, 0.11, 0.22, gold);
    }
  if (r.roof) {
    k.box(0, h - 0.23, 0.18, 9.52, 0.5, 0.78, colors[r.roof - 1], {
      t: "tiles",
      uv: [5, 1],
    });
    k.box(0, h - 0.53, 0.48, 9.58, 0.08, 0.15, gold);
  }
  if (!r.editing && !r.items.some(Boolean)) return;
  const plan = planFloor(k, o || { seats: [], work: [], queue: [], stand: [] }, i, wing, r);
  if (r.editing) return;
  const { placed } = resolve(plan, r, drawPiece);
  for (const t of placed) {
    k.at(t.x, t.y, t.z, t.ry, 1, () => piece(k, t.id, t.n, season));
    if (!o) continue;
    if (!wing) {
      (o.objects ||= []).push(t);
      if (t.chair) o.seats.push(t);
    } else (o.wingObjects ||= []).push({ ...t, plan });
  }
}
export const drawPiece = (k, id) => piece(k, id, 0);
export function piece(k, id, n, season = 0) {
  const colors = palettes[house],
    wood = [0x903635, 0x684438, 0x237b8a, midnight][house];
  const scale = 0.76;
  k.at(0, 0, 0, 0, scale, () => {
    // The color belongs to the object, so it always matches its preview.
    const c = colors[id % 3];
    if (id >= 100) return furniture(k, house, id - 100, wood, colors);
    if (id === 1) {
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(a * 0.51, 0.14, b * 0.32, 0.12, 0.63, 0.14, wood);
      k.box(0, 0.48, 0, 1.4, 0.22, 1, wood);
      k.ball(0, 0.73, 0, 0.69, 0.22, 0.51, c, { t: "carpet" });
      k.box(0, 1, -0.46, 1.39, 0.82, 0.16, c, { t: "waves" });
    } else if (id === 2) {
      k.lathe(
        0,
        0,
        0,
        [
          [0.29, 0],
          [0.47, 0.48],
          [0.2, 0.75],
          [0.25, 0.92],
        ],
        c,
        { two: 1 },
      );
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          X = Math.cos(a) * 0.5,
          Z = Math.sin(a) * 0.41,
          Y = 1.3 + 0.18 * (j % 3);
        k.tube(
          [
            [0, 0.72, 0],
            [X * 0.52, 1, Z * 0.52],
            [X, Y, Z],
          ],
          0.029,
          0x499251,
        );
        for (let u = 0; u < 5; u++)
          orb(
            k,
            X + 0.145 * Math.cos((u * tau) / 5),
            Y + 0.145 * Math.sin((u * tau) / 5),
            Z,
            0.108,
            [0xffb6ca, moon, 0xff6672, aqua][house],
          );
        orb(k, X, Y, Z + 0.06, 0.095, gold);
      }
    } else if (id === 3) {
      k.cyl(0, 0.15, 0, 0.51, 0.26, wood);
      k.ball(0, 0.92, 0, 0.54, 0.7, 0.54, c, glow);
      for (let j = 0; j < 5; j++) k.ring(0, 0.56 + j * 0.18, 0, 0.54, 0.032, gold);
      k.cyl(0, 1.65, 0, 0.43, 0.16, wood);
    } else if (id === 4) {
      orb(k, 0, 0.42, 0, 0.54, c);
      orb(k, 0, 1, 0, 0.51, moon);
      for (const s of [-1, 1]) {
        k.ball(s * 0.33, 1.41, 0, 0.15, house === 1 ? 0.43 : 0.22, 0.14, c);
        orb(k, s * 0.2, 1.05, 0.46, 0.061, midnight);
      }
      orb(k, 0, 0.89, 0.51, 0.075, wood);
    } else if (id === 5) {
      for (let j = -1; j <= 1; j++)
        k.box(0.47 * j, 0.98, 0, 0.47, 2, 0.095, c, {
          t: "ginkgo",
          ry: j * 0.36,
        });
    } else if (id === 6) {
      for (const s of [-1, 1]) k.cyl(0.56 * s, 0.66, 0, 0.08, 1.42, wood);
      k.ring(0, 1, 0, 0.72, 0.085, [0xffb9d7, moon, 0xff9945, aqua][season], {
        rx: 1.57,
        g: 0.72,
      });
      orb(k, 0, 1.42, 0, 0.2, gold, glow);
    } else {
      k.box(0, 0.18, 0, 1.4, 0.32, 1, wood);
      k.ring(0, 1, 0, 0.66, 0.07, gold, { rx: 1.57 });
      k.lathe(
        0,
        0.36,
        0,
        [
          [0.26, 0],
          [0.45, 0.51],
          [0.13, 0.84],
          [0.21, 1],
        ],
        colors[id % 3],
        { g: 0.5, t: "waves" },
      );
      for (let j = 0; j < 3 + (id % 5); j++) orb(k, 0.39 * Math.sin(j), 0.83 + 0.07 * j, 0.33, 0.072, moon, glow);
    }
  });
}
// A small model for each optional activity. Lift and guest routes remain clear.
export function curio(k, kind) {
  const color = palettes[house][0];
  if (kind === 2) {
    for (let j = 0; j < 4; j++)
      k.ball(j * 0.27 - 0.4, 0.08, 0.13 * Math.sin(j * 4), 0.47, 0.055, 0.38, 0xb4652b, { g: 0.3 });
    k.cyl(0.48, 0.18, 0, 0.26, 0.48, moon, { rz: 1.51 });
  } else if (kind === 3) {
    k.lathe(
      0,
      0.17,
      0,
      [
        [0.2, 0],
        [0.34, 0.12],
        [0.43, 0.58],
        [0.46, 0.64],
      ],
      gold,
      { two: 1, g: 0.9 },
    );
    k.disc(0, 0.74, 0, 0.42, 0xa4522a);
    k.ring(0.42, 0.56, 0, 0.21, 0.06, gold, { rx: 1.57 });
  } else if (kind === 4) {
    k.cyl(0, 0.05, 0, 0.14, 1.24, midnight);
    k.ball(0, 1.42, 0, 0.47, 0.66, 0.47, color);
    k.cyl(0, 2, 0, 0.39, 0.2, midnight);
  } else {
    const rare = kind === 6;
    orb(k, 0, 0.57, 0, 0.47, rare ? aqua : moon);
    orb(k, 0, 1.04, 0.11, 0.51, rare ? 0xb6f0e5 : gold);
    for (const s of [-1, 1]) {
      k.ball(0.31 * s, 1.46, 0, 0.14, rare ? 0.4 : 0.21, 0.15, color);
      orb(k, s * 0.21, 1.13, 0.57, 0.066, midnight);
      orb(k, s * 0.29, 0.26, 0.31, 0.15, moon);
    }
    if (rare) k.ring(0, 1.94, 0, 0.44, 0.048, gold, glow);
    if (kind === 1) k.ball(0, 0.71, 0.59, 0.43, 0.24, 0.25, 0xe99544);
    if (kind === 5) k.cyl(0, 1.39, 0, 0.6, 0.33, color, { r2: 0.04 });
  }
}
