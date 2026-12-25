// Places to notice in the open land around each resort: ponds, huts, groves,
// ruins. Each entry is the room it needs and how to draw it around (0, 0).
import { random, shore as bank } from "../../spa/trails.mjs";
import { cream, gold, tau, white, wood } from "./kit.mjs";
export function createLand(kit, plants) {
  const { origin, put, ball, box, cyl, ring, slab } = kit,
    { palm, pine, torii, coral, bamboo, tree } = plants;
  const cone = (x, y, z, r, h, c) => put(4, x, y, z, r, h, r, c),
    gem = (x, y, z, r, h, c, tilt = 0) => put(5, x, y, z, r, h, r, c, 0, 0, tilt),
    orb = (x, y, z, r, c) => put(7, x, y, z, r, r, r, c),
    blob = (x, y, z, w, h, d, c) => put(7, x, y, z, w, h, d, c),
    rock = (x, z, r, c) => put(6, x, r * 0.3, z, r, r * 0.8, r, c, 0, x * 3 + z),
    roof = (x, y, z, w, h, c) => put(11, x, y, z, w * 0.66, h, w * 0.66, c),
    many = (n, f) => {
      for (let j = 0; j < n; j++) f(j, (j / n) * tau);
    },
    // An upright hoop, half buried to make an arch.
    arch = (x, y, z, r, c) => put(3, x, y, z, r, r, r, c),
    // Spreads things evenly over a round patch.
    dots = (n, r, f) => many(n, (j) => f(r * Math.sqrt((j + 0.5) / n) * Math.sin(j * 2.4), r * Math.sqrt((j + 0.5) / n) * Math.cos(j * 2.4), j));
  const water = (r, edge, c) => {
    slab("pebble", 0.02, r, 0.14, edge);
    slab("pebble", 0.06, r - 0.45, 0.14, c);
  };
  const meadow = (ground, colors) => () => {
    slab("pebble", 0, 6, 0.06, ground);
    dots(34, 5.4, (x, z, j) => {
      cyl(x, 0.25, z, 0.04, 0.5, 0x5d9a4a);
      orb(x, 0.55, z, 0.17 + (j % 3) * 0.04, colors[j % colors.length]);
    });
  };
  const pagoda = (wall, tiles) => () => {
    slab("square", 0.2, 3.4, 0.5, 0xe6d8bd);
    many(3, (j) => {
      const w = 4 - j * 0.9,
        y = 0.5 + j * 2.2;
      box(0, y + 0.8, 0, w, 1.6, w, wall);
      box(0, y + 0.7, w / 2, w * 0.3, 1.2, 0.12, 0x6b3b2f);
      roof(0, y + 2, 0, w * 0.98, 0.95, tiles);
    });
    cyl(0, 7.4, 0, 0.1, 1.4, gold);
    orb(0, 8.1, 0, 0.22, gold);
  };
  const grove = (draw) => () => dots(7, 4.6, (x, z, j) => draw(x, z, 2.6 + ((j * 7) % 5) * 0.45));
  const rocks = (c, moss) => () => {
    many(6, (j, a) => rock(2.4 * Math.sin(a * 1.3), 2.1 * Math.cos(a * 1.3), 0.8 + (j % 3) * 0.55, c));
    if (moss) many(5, (j, a) => blob(2.7 * Math.sin(a + 0.6), 0.12, 2.7 * Math.cos(a + 0.6), 0.6, 0.3, 0.6, moss));
  };
  const cabin = () => {
    slab("square", 0.1, 3.2, 0.3, 0xeef5ff);
    box(0, 1.3, 0, 4, 2.4, 3.2, 0xa8683d);
    many(4, (j) => box(0, 0.5 + j * 0.6, 1.63, 4.1, 0.1, 0.1, 0x8a5230));
    for (const s of [-1, 1]) box(s * 1.2, 3.1, 0, 3, 0.35, 4, white, 0, 0, s * -0.65);
    box(1.2, 4, -0.7, 0.6, 1.4, 0.6, 0x8d8f9c);
    box(0, 1, 1.66, 0.9, 1.7, 0.12, 0x5a3626);
    for (const s of [-1, 1]) box(s * 1.35, 1.5, 1.66, 0.7, 0.7, 0.12, 0xffd98a);
  };
  const lands = [
    // Bamboo Retreat
    [
      [6.5, () => {
        water(5.4, 0xe2cf9e, 0x55b9c4);
        dots(8, 3.8, (x, z, j) => {
          cyl(x, 0.17, z, 0.42, 0.05, 0x6fb84f);
          if (j % 3 === 0) orb(x, 0.32, z, 0.2, 0xffb3cf);
        });
        many(5, (j) => cyl(-4.4 + j * 0.25, 0.8, 2.4 + (j % 2) * 0.4, 0.05, 1.5, 0x7a9c46));
        rock(4.2, 2, 0.9, 0xa7a59a);
        rock(3.4, 3, 0.6, 0xa7a59a);
      }],
      [5.5, grove(bamboo)],
      [5.2, pagoda(0xf7ead2, 0x3f7d5a)],
      [7, () => {
        many(4, (j) => {
          slab("pebble", 0.15 + j * 0.55, 6.2 - j * 1.35, 0.6, j % 2 ? 0x8ec65a : 0x74b04e);
          many(12, (k, a) => blob((5.6 - j * 1.35) * Math.sin(a), 0.6 + j * 0.55, (5.6 - j * 1.35) * Math.cos(a), 0.16, 0.34, 0.16, 0xd8ea7a));
        });
      }],
      [6.5, meadow(0x9bd36b, [0xffffff, 0xffd257, 0xff9fbd])],
      [4, rocks(0xa9a798, 0x5f9d4b)],
    ],
    // Tropical Island
    [
      [4.8, () => {
        many(4, (j, a) => cyl(1.7 * Math.sin(a + 0.8), 0.7, 1.7 * Math.cos(a + 0.8), 0.14, 1.6, wood));
        cyl(0, 1.5, 0, 2.7, 0.24, 0xd9a566);
        cyl(0, 2.6, 0, 2, 2, 0xf6dfb0);
        cone(0, 4.5, 0, 3.1, 2.4, 0xd8a24b);
        cone(0, 5.5, 0, 1.7, 1.5, 0xe9bb66);
        box(0, 2.4, 1.95, 1, 1.6, 0.2, 0x3aa79c);
        many(4, (j) => box(0, 1.3 - j * 0.35, 2.9 + j * 0.4, 1.3, 0.12, 0.4, wood));
      }],
      [4.5, () => {
        for (const [x, z, c] of [[-1.8, 0, 0xff7d6b], [2, 0.8, 0x3cc0c9]]) {
          cyl(x, 1.5, z, 0.08, 3, cream);
          cone(x, 3, z, 1.8, 0.9, c);
          cone(x, 3.12, z, 1, 0.7, white);
          box(x + 0.3, 0.1, z + 1.5, 1.1, 0.1, 2.2, c);
        }
        orb(0.2, 0.4, 2.6, 0.42, 0xffd257);
      }],
      [4.5, () => {
        const sand = 0xf0c27a;
        box(0, 0.7, 0, 3.4, 1.4, 3.4, sand);
        for (const a of [-1, 1]) for (const b of [-1, 1]) {
          cyl(a * 1.7, 1.2, b * 1.7, 0.62, 2.4, 0xf6d08e);
          cone(a * 1.7, 2.9, b * 1.7, 0.75, 1.1, sand);
        }
        cyl(0, 2.2, 0, 0.9, 2, 0xf6d08e);
        cone(0, 3.8, 0, 1.05, 1.4, sand);
        cyl(0, 4.9, 0, 0.05, 1, wood);
        box(0.35, 5.2, 0, 0.7, 0.4, 0.06, 0xff6f61);
        box(0, 0.5, 1.75, 0.8, 1, 0.1, 0xb98249);
      }],
      [6, () => {
        water(4.8, 0xfff0c9, 0x4fcfd1);
        for (const [x, z, h] of [[-4.4, -1.6, 4.4], [4, -2.6, 3.7], [4.6, 1.6, 4.8]]) palm(x, z, h);
        put(6, 1, 0.3, 0.5, 0.6, 0.5, 0.6, 0xff9b6a);
        many(5, (j, a) => orb(3.9 * Math.sin(a), 0.2, 3.9 * Math.cos(a), 0.22, j % 2 ? 0xffc0b0 : white));
      }],
      [5, () => {
        dots(5, 3.6, (x, z, j) => palm(x, z, 3.4 + (j % 3) * 0.8));
        dots(9, 4.2, (x, z, j) => blob(x, 0.3, z, 0.7, 0.45, 0.7, j % 2 ? 0x4bb56b : 0xff8fae));
      }],
      [4.4, () => {
        // A little boat pulled up on the sand.
        blob(0, 0.5, 0, 1.3, 0.7, 3.2, 0xe2604f);
        blob(0, 0.8, 0, 1, 0.55, 2.7, 0xffe7c2);
        box(0, 1.05, 0.4, 1.9, 0.14, 0.4, wood);
        cyl(0, 2.4, -0.4, 0.09, 3.6, wood);
        put(4, 0.7, 2.7, -0.4, 0.9, 2.4, 0.08, white);
        ring(2.6, 0.2, 1.6, 0.7, 0xff8a5c);
      }],
    ],
    // Alpine Resort
    [
      [8, () => {
        for (const [x, z, r, h] of [[0, 0, 4.6, 9], [-4, 1.4, 3.2, 5.6], [3.9, 1, 3, 6.2]]) {
          cone(x, h / 2, z, r, h, 0x8ea2cf);
          cone(x, h * 0.76, z, r * 0.56, h * 0.52, white);
        }
        many(5, (j) => rock(-4 + j * 2, 4, 0.6 + (j % 2) * 0.4, 0xb9c6e6));
      }],
      [5, cabin],
      [3.6, () => {
        orb(0, 0.9, 0, 1.15, white);
        orb(0, 2.3, 0, 0.82, white);
        orb(0, 3.35, 0, 0.6, white);
        put(4, 0, 3.35, 0.8, 0.13, 0.7, 0.13, 0xff9040, Math.PI / 2);
        for (const s of [-1, 1]) {
          orb(s * 0.22, 3.5, 0.52, 0.08, 0x2a2a3a);
          box(s * 1.3, 2.5, 0, 1.4, 0.1, 0.1, wood, 0, 0, s * 0.45);
        }
        cyl(0, 2.85, 0, 0.62, 0.24, 0xe4574c);
        cyl(0, 3.86, 0, 0.62, 0.12, 0x37405e);
        cyl(0, 4.2, 0, 0.42, 0.7, 0x37405e);
      }],
      [6.4, () => {
        water(5.4, white, 0xbfe6f7);
        many(3, (j) => ring(-1.2 + j * 1.2, 0.15, (j % 2) * 1.2 - 0.4, 0.9, 0xe9f8ff));
        many(8, (j, a) => blob(5 * Math.sin(a), 0.2, 5 * Math.cos(a), 0.9, 0.5, 0.7, white));
        pine(-4.6, -3, 3.4);
        pine(4.7, -2.7, 2.8);
      }],
      [6, grove(pine)],
      [4, () => many(7, (j, a) => gem(1.9 * Math.sin(a) * (j % 2 ? 1 : 0.4), 1.1, 1.9 * Math.cos(a), 0.5, 1.6 + (j % 3) * 0.7, j % 2 ? 0x9fdcf5 : 0xd3f1ff, (j - 3) * 0.12))],
    ],
    // Kyoto Gardens
    [
      [5.2, pagoda(0xfff0e4, 0xb84a5e)],
      [5, () => {
        many(4, (j) => torii(0, -4 + j * 2.6, 0.62 + j * 0.05));
        many(7, (j) => cyl((j % 2) * 0.5 - 0.25, 0.05, -5 + j * 1.6, 0.6, 0.12, 0xcfc7c4));
      }],
      [6, () => {
        slab("square", 0.02, 5, 0.12, 0xa9696f);
        slab("square", 0.07, 4.7, 0.12, 0xf7ead9);
        for (const [x, z, r] of [[-1.6, -1.2, 1.1], [1.9, 1.3, 0.8]]) {
          many(3, (j) => ring(x, 0.14, z, r + 0.45 + j * 0.45, 0xe0cfba));
          rock(x, z, r, 0x918c94);
        }
        many(7, (j) => box(0, 0.14, 3 + j * 0.24, 8.4, 0.04, 0.07, 0xe0cfba));
      }],
      [6, () => {
        slab("pebble", 0, 5.4, 0.05, 0xffd3e0);
        dots(6, 4.2, (x, z, j) => tree(x, z, 3 + (j % 3) * 0.6, [0xffb0cb, 0xffd3e2, 0xf58fb4][j % 3]));
        dots(20, 5, (x, z, j) => orb(x, 0.1, z, 0.12, j % 2 ? 0xff9fc0 : white));
      }],
      [6.4, () => {
        water(5.4, 0xcbb9b4, 0x62b8bd);
        // A red bridge over the pond, and koi under it.
        many(11, (j) => box(-4.5 + j * 0.9, 0.35 + 1.15 * Math.sin((j / 10) * Math.PI), 0, 0.94, 0.14, 1.5, 0xd8493f));
        for (const s of [-1, 1]) many(4, (j) => cyl(-3 + j * 2, 1.3 + 0.7 * Math.sin(((j + 0.6) / 4.2) * Math.PI), s * 0.72, 0.07, 1, 0xd8493f));
        many(5, (j, a) => blob(3 * Math.sin(a), 0.16, 3 * Math.cos(a), 0.22, 0.1, 0.5, j % 2 ? 0xff7a45 : white));
      }],
      [3.6, () => many(3, (j, a) => {
        const x = 1.7 * Math.sin(a),
          z = 1.7 * Math.cos(a);
        cyl(x, 0.6, z, 0.24, 1.2, 0xb8b0b4);
        box(x, 1.5, z, 0.85, 0.7, 0.85, 0xffdf9e);
        roof(x, 2.1, z, 0.95, 0.6, 0x8d8791);
      })],
    ],
    // Desert Oasis
    [
      [8, () => {
        many(6, (j) => box(0, 0.7 + j * 1.35, 0, 10.4 - j * 1.75, 1.4, 10.4 - j * 1.75, j % 2 ? 0xf3c37c : 0xe8b066));
        cone(0, 9, 0, 0.7, 1.3, gold);
        box(0, 1.1, 5.25, 1.7, 2.2, 0.3, 0x9a5a3a);
      }],
      [5.4, () => {
        for (const [x, z, c] of [[-2.2, 0, 0xe0604f], [2.4, 0.8, 0x2fa8a0]]) {
          put(12, x, 1, z, 1.7, 2, 1.7, cream);
          put(4, x, 2.9, z, 2.2, 2, 2.2, c);
          orb(x, 4, z, 0.2, gold);
          box(x, 0.8, z + 1.5, 0.8, 1.5, 0.2, c);
        }
        ring(0.2, 0.15, 3, 0.7, 0x9b8268);
        cone(0.2, 0.5, 3, 0.35, 0.9, 0xff9a3d);
      }],
      [4.6, () => dots(6, 3.6, (x, z, j) => {
        const h = 1.8 + (j % 3) * 0.7;
        blob(x, h / 2, z, 0.42, h * 0.62, 0.42, 0x5fa06a);
        for (const s of j % 2 ? [-1, 1] : [1]) {
          blob(x + s * 0.7, h * 0.55, z, 0.5, 0.2, 0.2, 0x5fa06a);
          blob(x + s * 1, h * 0.72, z, 0.2, 0.5, 0.2, 0x5fa06a);
        }
        orb(x, h * 1.1, z, 0.2, 0xff7fa5);
      })],
      [6.4, () => {
        water(4.6, 0x9ccb6a, 0x3fb9bd);
        for (const [x, z, h] of [[-4.6, -1.8, 4.6], [-3.6, -3.4, 3.6], [4.4, -2.2, 5], [4.8, 1.6, 3.8]]) palm(x, z, h);
        many(9, (j, a) => blob(4.6 * Math.sin(a), 0.3, 4.6 * Math.cos(a), 0.6, 0.4, 0.6, 0x7fb95c));
      }],
      [7.5, () => {
        blob(0, 0, 0, 7, 1.9, 4.2, 0xffd592);
        blob(3.4, 0, 2.6, 4.6, 1.2, 2.8, 0xffdfa8);
        blob(-3.4, 0, 2.2, 3.6, 0.9, 2.4, 0xf8c67e);
      }],
      [5.4, () => {
        slab("square", 0.1, 4.4, 0.3, 0xeecb98);
        many(5, (j) => {
          const h = [4.2, 4.2, 2.1, 3.4, 1.2][j],
            x = -3.4 + j * 1.7;
          cyl(x, h / 2, -2, 0.48, h, 0xfbe5bd);
          box(x, h + 0.15, -2, 1.2, 0.34, 1.2, 0xeecb98);
        });
        box(-2.5, 4.7, -2, 3.2, 0.5, 1.2, 0xf6d9a8);
        put(9, 1.7, 0.5, 1.4, 0.48, 2.4, 0.48, 0xfbe5bd, 0, 0.6, Math.PI / 2);
      }],
    ],
    // Undersea Spa
    [
      [5, () => {
        // A giant clam with its pearl.
        many(7, (j) => {
          const a = (j - 3) * 0.36;
          blob(2.6 * Math.sin(a), 0.6, 1.1 * Math.cos(a), 0.75, 0.6, 1.9, 0xd9a6e0);
          blob(2.4 * Math.sin(a), 2.3, -1.5, 0.7, 2 - Math.abs(j - 3) * 0.2, 0.5, 0xf0c1ec);
        });
        orb(0, 1.5, 0.6, 0.85, 0xfff6ee);
      }],
      [7.5, () => {
        // A sunken ship, leaning.
        blob(0, 1.2, 0, 2.4, 1.9, 6, 0x8c5a48);
        box(0, 2.3, 0, 3.8, 0.3, 9, 0xb9785a, 0, 0, 0.16);
        cyl(0.4, 5, 1, 0.22, 6, 0x9a6650);
        box(0.6, 5.8, 1, 4.6, 0.2, 0.2, 0x9a6650, 0, 0, 0.12);
        put(4, 0.8, 4.6, 1, 2, 2.2, 0.1, 0xbfe3e2);
        box(0.2, 3.3, -3.4, 3, 1.8, 2.2, 0xa56a52, 0, 0, 0.16);
        many(6, (j) => coral(j % 2 ? 3.4 : -3.6, -4 + j * 1.6, 1.3));
      }],
      [5, () => dots(9, 4, (x, z, j) => coral(x, z, 1.8 + (j % 4) * 0.6))],
      [5, () => dots(11, 4, (x, z, j) => many(5, (k) => blob(x + 0.22 * Math.sin(k * 1.4 + j), 0.6 + k * 1.05, z, 0.2, 0.72, 0.36, k % 2 ? 0x3fae84 : 0x2f8f78)))],
      [5, () => {
        for (const [x, r] of [[0, 3.4], [2.8, 2]]) {
          arch(x, 0.2, -x * 0.5, r, 0x5a86ae);
          rock(x - r, -x * 0.5, 1, 0x5a86ae);
          rock(x + r, -x * 0.5, 0.9, 0x6f9cc0);
        }
        many(6, (j, a) => blob(3.6 * Math.sin(a), 0.2, 2.4 + Math.cos(a), 0.5, 0.35, 0.5, [0xff9d84, 0xffd16e, 0xc58af0][j % 3]));
      }],
      [3.6, () => {
        box(0, 0.7, 0, 2.6, 1.4, 1.7, 0x9a5f3d);
        box(0, 1.7, -0.75, 2.6, 1.5, 0.4, 0xb4744a, -0.5);
        for (const s of [-1, 1]) box(s * 0.9, 0.75, 0.05, 0.22, 1.5, 1.8, gold);
        dots(14, 1, (x, z, j) => orb(x, 1.45 + (j % 3) * 0.12, z * 0.6, 0.24, j % 4 ? gold : 0xff7f9d));
      }],
    ],
    // Cloud Kingdom
    [
      [7, () => {
        [0xff8f9f, 0xffc27a, 0xfff0a0, 0x9fe0b4, 0x9cc8ff, 0xc9a9ff].forEach((c, j) => put(3, 0, 0, j * 0.02, 5.6 - j * 0.42, 5.6 - j * 0.42, 5.6, c));
        for (const s of [-1, 1]) many(5, (j) => orb(s * 4.6 + (j - 2) * 0.7, 0.4 + (j % 2) * 0.4, 0.3, 0.95, white));
      }],
      [4.5, () => {
        blob(0, 5.6, 0, 2.3, 2.6, 2.3, 0xff9fb6);
        many(6, (j, a) => blob(1.35 * Math.sin(a), 5.6, 1.35 * Math.cos(a), 0.95, 2.45, 0.95, j % 2 ? 0xfff2e2 : 0xff9fb6));
        for (const [x, z] of [[-0.6, -0.6], [0.6, 0.6], [-0.6, 0.6], [0.6, -0.6]]) cyl(x, 2.6, z, 0.04, 2.2, wood);
        box(0, 1.2, 0, 1.5, 1, 1.5, 0xc98d55);
        many(5, (j) => orb(-1.8 + j * 0.9, 0.2, 0.4, 0.8, white));
      }],
      [6, () => {
        many(9, (j, a) => orb(3.4 * Math.sin(a), 0.4, 3.4 * Math.cos(a), 1.5, white));
        for (const [x, z, h] of [[0, -0.6, 5.4], [-2.3, 0.6, 3.8], [2.3, 0.6, 3.8]]) {
          cyl(x, h / 2 + 0.6, z, 0.95, h, 0xfdf3ff);
          cone(x, h + 1.7, z, 1.25, 2.1, x ? 0xaecbff : 0xffb3d0);
          orb(x, h + 2.9, z, 0.2, gold);
        }
        box(0, 1.6, 0.6, 3.4, 2, 0.6, 0xf3e4ff);
      }],
      [6, () => dots(8, 4.4, (x, z, j) => many(3, (k) => orb(x, 0.4 + k * 1.05, z, 1.2 - k * 0.33, [white, 0xffe3f0, 0xd9e6ff][(j + k) % 3])))],
      [5.4, () => {
        slab("cloud", 0.02, 5, 0.12, 0xffffff);
        slab("cloud", 0.07, 4.4, 0.1, 0xa9d4ff);
        dots(9, 3.4, (x, z, j) => put(5, x, 0.5, z, 0.3, 0.42, 0.3, j % 2 ? gold : 0xffb9d6));
      }],
      [4.4, () => dots(7, 3.4, (x, z, j) => {
        cyl(x, 1 + (j % 3) * 0.3, z, 0.07, 2 + (j % 3) * 0.6, 0xcdb7f2);
        put(5, x, 2.3 + (j % 3) * 0.6, z, 0.5, 0.62, 0.5, [gold, 0xff9fc6, 0x9fd0ff][j % 3]);
      })],
    ],
    // Galactic Spa
    [
      [6.4, () => {
        many(18, (j, a) => rock(5 * Math.sin(a), 5 * Math.cos(a), 0.85 + (j % 3) * 0.25, 0x6257ad));
        slab("circle", 0.02, 4.7, 0.1, 0x2c2560);
        many(6, (j, a) => gem(1.6 * Math.sin(a), 0.7, 1.6 * Math.cos(a), 0.35, 0.9, j % 2 ? 0x66f0e6 : 0xd08bff));
      }],
      [4.4, () => {
        cyl(0, 3.4, 0, 1.15, 4.6, 0xf4f1ff);
        cone(0, 6.8, 0, 1.17, 2.2, 0xff6f8c);
        orb(0, 4.4, 1.02, 0.5, 0x68e8f0);
        many(3, (j, a) => box(1.35 * Math.sin(a), 1.6, 1.35 * Math.cos(a), 0.2, 1.9, 1.5, 0xff6f8c, 0, a));
        cone(0, 0.7, 0, 0.8, 1.2, 0xffb14d);
        slab("circle", 0.1, 3, 0.2, 0x8379d6);
      }],
      [5, () => {
        orb(0, 4.6, 0, 2.1, 0xffa46b);
        put(3, 0, 4.6, 0, 3.3, 3.3, 3.3, 0xffe3b0, 1.25, 0, 0.4);
        put(3, 0, 4.6, 0, 2.8, 2.8, 2.8, 0xff8fb0, 1.25, 0, 0.4);
        cyl(0, 1.2, 0, 0.3, 2.4, 0x8379d6);
        cyl(0, 0.2, 0, 1.6, 0.4, 0x8379d6);
      }],
      [5.4, () => {
        slab("hexagon", 0.1, 4.4, 0.3, 0x7a70cf);
        for (const [x, z, r] of [[-1.4, 0, 2.3], [2.4, 0.8, 1.4]]) {
          blob(x, 0.3, z, r, r, r, 0xa6e9f5);
          ring(x, 0.35, z, r, 0xf4f1ff);
          box(x, 0.8, z + r * 0.95, 0.9, 1.3, 0.4, 0xf4f1ff);
        }
        cyl(-1.4, 3.3, 0, 0.06, 1.6, 0xf4f1ff);
        orb(-1.4, 4.2, 0, 0.2, 0xff6f8c);
      }],
      [5, () => dots(10, 4, (x, z, j) => gem(x, 1 + (j % 3) * 0.4, z, 0.55, 1.7 + (j % 4) * 0.7, [0x9b7bff, 0x5fe8e0, 0xf08be0][j % 3], ((j % 5) - 2) * 0.14))],
      [4, () => {
        cyl(0, 1.6, 0, 0.22, 3.2, 0xd9d5f5);
        many(3, (j, a) => box(0.8 * Math.sin(a), 0.5, 0.8 * Math.cos(a), 0.16, 1.3, 0.16, 0xd9d5f5, 0.4 * Math.cos(a), 0, -0.4 * Math.sin(a)));
        put(0, 0, 3.9, 0.3, 2, 2, 0.6, 0xf4f1ff, -0.6);
        cyl(0, 4.7, 1.1, 0.07, 1.6, 0xff6f8c);
        orb(0, 5.4, 1.5, 0.24, 0xff6f8c);
      }],
    ],
  ];
  // Where they stand. Anything the player puts there pushes them out.
  let spots = [];
  function scatter(p, sites, decor, plan, cliffs) {
    const rand = random(911 + p * 53),
      kinds = lands[p];
    spots = [];
    const clear = (x, z, list, gap) => list.every((s) => Math.hypot(x - s.x, z - s.z) > gap);
    for (let n = 0; n < 1400 && spots.length < 58; n++) {
      // More of them close to the resort, where they're seen.
      const reach = n < 700 ? 62 : 108,
        x = (rand() * 2 - 1) * reach,
        z = (rand() * 2 - 1) * reach,
        kind = spots.length % kinds.length,
        size = 0.85 + rand() * 0.35,
        turn = (rand() - 0.5) * 0.9,
        r = kinds[kind][0] * size;
      if (
        bank(p, x, z) < r + 0.8 ||
        !clear(x, z, sites, r + 10.5) ||
        !clear(x, z, decor, r + 2.4) ||
        !clear(x, z, cliffs, r + 8) ||
        spots.some((s) => Math.hypot(x - s.x, z - s.z) < r + s.r + 2) ||
        plan.edges.some((e) => Math.hypot(x - e.a[0], z - e.a[1]) < r + 2)
      )
        continue;
      spots.push({ x, z, r, small: true });
      origin(x, 0, z, turn, size);
      kinds[kind][1]();
    }
    origin();
    return spots;
  }
  return { scatter, at: (x, z) => spots.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < (s.r + 0.6) ** 2) };
}
