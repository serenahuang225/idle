// The ten rare guests, in the order of `rares` in tea/wonders.js. Built like
// everyone in cast.mjs, and kept after them so nobody's number changes.
export function rarities({ J, human, face, feet, robe, sleeves, C }) {
  const { BODY, HEAD, ARML, ARMR, LEGL, LEGR, TAIL, EAR, EARR, CUP } = J;
  const { gold, dark, cream, red, teal, indigo, leaf } = C;
  const arms = [[1, ARML], [-1, ARMR]], ears = [[1, EAR], [-1, EARR]];
  const cup = (k, x, y, z, c = teal) => k.lathe(x, y, z, [[0.03, 0], [0.065, 0.02], [0.09, 0.08], [0.095, 0.13]], c, { j: CUP });
  // Plain rounded arms ending in a paw.
  const limbs = (k, c, paw, { x = 0.3, y = 0.8, r = 0.075 } = {}) => {
    for (const [a, j] of arms) {
      k.tube([[a * x, y, 0.04], [a * (x + 0.12), y - 0.2, 0.12], [a * (x + 0.1), y - 0.34, 0.2]], r, c, { j });
      k.ball(a * (x + 0.1), y - 0.36, 0.21, r * 1.15, r * 1.1, r * 1.15, paw, { j });
    }
  };
  const blossom = (k, x, y, z, r, c, o) => {
    for (let i = 0; i < 5; i++) k.ball(x + r * Math.sin(i * 1.257), y + r * Math.cos(i * 1.257), z, r * 0.68, r * 0.68, r * 0.3, c, { ...o, seg: 7 });
    k.ball(x, y, z + r * 0.25, r * 0.34, r * 0.34, r * 0.25, gold, { ...o, seg: 6 });
  };
  return {
    // A stub of candle that got up and walked toward the light.
    wick: {
      p: { ...human, head: [0, 0.72, 0], eyes: [0, 0.98, 0.29], ear: [0, 1.3, 0], earR: [0, 1.3, 0], armL: [0.3, 0.7, 0.04], armR: [-0.3, 0.7, 0.04], cup: [-0.4, 0.38, 0.22] }, small: 1,
      make(k) {
        feet(k, 0.13, 0xffe6b0, 0xc98a45, 0.16);
        k.lathe(0, 0.12, 0, [[0.31, 0], [0.33, 0.06], [0.3, 0.34], [0.29, 0.6]], 0xfff0c8, { j: BODY, grad: 0xffd890, g: 0.12 });
        k.lathe(0, 0.72, 0, [[0.29, 0], [0.3, 0.22], [0.29, 0.44], [0.24, 0.53], [0.1, 0.5]], 0xfff0c8, { j: HEAD, g: 0.22, grad: 0xffe2a0 });
        // Wax that ran and set.
        for (const [a, l, r] of [[0.7, 0.3, 0.05], [1.5, 0.46, 0.06], [2.6, 0.26, 0.05], [3.6, 0.4, 0.055], [4.6, 0.2, 0.05], [5.5, 0.34, 0.05]]) {
          k.tube([[Math.sin(a) * 0.27, 1.22, Math.cos(a) * 0.27], [Math.sin(a) * 0.31, 1.14, Math.cos(a) * 0.31], [Math.sin(a) * 0.31, 1.2 - l, Math.cos(a) * 0.31]], r, 0xfff8e0, { j: HEAD });
          k.ball(Math.sin(a) * 0.31, 1.2 - l, Math.cos(a) * 0.31, r * 1.3, r * 1.5, r * 1.2, 0xfff8e0, { j: HEAD, seg: 8 });
        }
        k.cyl(0, 1.2, 0, 0.022, 0.14, dark, { j: EAR });
        k.lathe(0, 1.27, 0, [[0.02, 0], [0.11, 0.08], [0.12, 0.17], [0.05, 0.34], [0.005, 0.46]], 0xff9a35, { j: EAR, g: 1 });
        k.lathe(0, 1.29, 0.03, [[0.01, 0], [0.065, 0.06], [0.06, 0.14], [0.005, 0.27]], 0xfff2b0, { j: EAR, g: 1 });
        face(k, 0.98, 0.3, { gap: 0.115, s: 0.95 });
        limbs(k, 0xffecc0, 0xfff6dc, { x: 0.27, y: 0.68, r: 0.055 });
        // The dish they sit in, worn as a collar.
        k.lathe(0, 0.3, 0, [[0.3, 0], [0.42, 0.03], [0.46, 0.1]], gold, { j: BODY, two: 1 });
        k.ring(0.5, 0.36, 0, 0.09, 0.02, gold, { j: BODY, rx: Math.PI / 2 });
        cup(k, -0.4, 0.34, 0.22);
      },
    },
    puddle: {
      p: { ...human, head: [0, 0.78, 0.04], eyes: [0, 1.2, 0.27], ear: [0, 1.3, 0], tail: [0, 0.6, -0.2] },
      make(k) {
        const g = 0x6fae5a, pale = 0xe6eeb0;
        for (const [a, j] of [[1, LEGL], [-1, LEGR]]) {
          k.ball(a * 0.23, 0.2, 0.02, 0.15, 0.16, 0.2, g, { j });
          for (const q of [-0.09, 0, 0.09]) k.ball(a * 0.25 + q, 0.045, 0.23, 0.045, 0.035, 0.1, 0x8cc470, { j, seg: 7 });
        }
        k.lathe(0, 0.12, 0, [[0.28, 0], [0.38, 0.2], [0.33, 0.48], [0.22, 0.7]], g, { j: BODY, grad: 0x8cc470 });
        k.ball(0, 0.42, 0.17, 0.27, 0.3, 0.22, pale, { j: BODY });
        // A cape made of one big leaf.
        k.lathe(0, 0.26, -0.03, [[0.47, 0], [0.42, 0.24], [0.28, 0.52], [0.2, 0.58]], 0x3f7f8a, { j: BODY, sz: 0.94, two: 1, t: "indigo", uv: [3, 1] });
        k.ball(0, 0.8, 0.27, 0.06, 0.06, 0.04, gold, { j: BODY });
        k.ball(0, 1.05, 0.05, 0.39, 0.27, 0.34, g, { j: HEAD, grad: 0x9bd07e });
        k.ball(0, 0.96, 0.14, 0.33, 0.15, 0.28, pale, { j: HEAD });
        for (const a of [-1, 1]) k.ball(a * 0.2, 1.24, 0.13, 0.135, 0.135, 0.13, g, { j: HEAD });
        for (const a of [-1, 1]) { k.ball(a * 0.2, 1.25, 0.215, 0.095, 0.1, 0.06, 0xfff6d8, { j: HEAD }); }
        face(k, 1.25, 0.275, { gap: 0.2, s: 0.95, mouth: 0, blush: 0 });
        k.tube([[-0.24, 1.0, 0.31], [0, 0.94, 0.41], [0.24, 1.0, 0.31]], 0.013, 0x3f5a34, { j: HEAD });
        for (const a of [-1, 1]) k.ball(a * 0.29, 1.03, 0.27, 0.05, 0.03, 0.03, 0xf08d74, { j: HEAD, id: 0.5 });
        // The lotus leaf, with a drop still on it.
        k.lathe(0, 1.4, -0.02, [[0.02, 0.14], [0.2, 0.12], [0.4, 0.04], [0.52, -0.05]], 0x4f9a68, { j: EAR, two: 1, seg: 22 });
        for (let i = 0; i < 9; i++) k.tube([[0, 1.55, -0.02], [0.27 * Math.sin(i * 0.7), 1.52, 0.27 * Math.cos(i * 0.7) - 0.02], [0.5 * Math.sin(i * 0.7), 1.37, 0.5 * Math.cos(i * 0.7) - 0.02]], 0.012, 0x84c48c, { j: EAR, seg: 4, n: 8 });
        k.ball(0.17, 1.54, 0.2, 0.05, 0.035, 0.05, 0xc4ecf6, { j: EAR, g: 0.5 });
        k.tube([[0, 1.54, -0.02], [0.03, 1.68, -0.02], [0.13, 1.76, 0]], 0.022, 0x4f9a68, { j: EAR });
        limbs(k, g, 0x8cc470, { x: 0.3, y: 0.74 });
        cup(k, -0.42, 0.4, 0.22, 0xf3e2b4);
      },
    },
    hush: {
      p: { ...human, head: [0, 0.84, 0], eyes: [0, 1.13, 0.29], tail: [0, 0.85, -0.12], ear: [0.18, 1.36, 0], earR: [-0.18, 1.36, 0], armL: [0.24, 0.8, 0.05], armR: [-0.24, 0.8, 0.05] }, float: 0.12,
      make(k) {
        const fur = 0x5a4a7c, wing = 0x3c3060;
        feet(k, 0.11, 0x8a78ac, 0x8a78ac, 0.14);
        k.lathe(0, 0.12, 0, [[0.2, 0], [0.32, 0.18], [0.3, 0.46], [0.18, 0.74]], fur, { j: BODY, grad: 0x7a68a0 });
        k.ball(0, 0.62, 0.14, 0.23, 0.21, 0.19, 0xd9cdea, { j: BODY });
        // Wings folded round like a good coat.
        for (const a of [-1, 1]) {
          k.ball(a * 0.27, 0.54, 0, 0.13, 0.33, 0.25, wing, { j: TAIL, rz: a * 0.12, grad: 0x5a4a7c });
          const w = [[0, 0], [0.24, 0.24], [0.5, 0.2], [0.62, -0.14], [0.45, -0.1], [0.42, -0.4], [0.26, -0.28], [0.14, -0.52]].map(([x, y]) => [x * a, y]);
          k.cut(a * 0.16, 0.92, -0.22, a > 0 ? w : w.slice().reverse(), 0.025, wing, { j: TAIL });
          for (const [x, y] of [[0.5, 0.2], [0.42, -0.4]]) k.tube([[a * 0.18, 0.95, -0.2], [a * (0.16 + x), 0.92 + y, -0.2]], 0.017, 0x7a68a0, { j: TAIL, seg: 5, n: 4 });
        }
        k.ball(0, 1.1, 0.02, 0.33, 0.29, 0.29, fur, { j: HEAD, grad: 0x7a68a0 });
        k.ball(0, 1.03, 0.17, 0.2, 0.15, 0.16, 0xb9a8d4, { j: HEAD });
        for (const [a, j] of ears) {
          const e = [[-0.13, 0], [0.13, 0], [0.07 + a * 0.05, 0.3], [a * 0.09, 0.42]];
          k.cut(a * 0.19, 1.3, 0.02, e, 0.06, fur, { j });
          k.cut(a * 0.19, 1.32, 0.055, e.map(([x, y]) => [x * 0.6, y * 0.72]), 0.02, 0xe59ab0, { j });
        }
        face(k, 1.13, 0.29, { gap: 0.135, s: 1.12, my: 0.12 });
        for (const a of [-1, 1]) k.cut(a * 0.035, 1.02, 0.325, [[-0.012, 0], [0.012, 0], [0, -0.045]], 0.01, 0xffffff, { j: HEAD, smooth: false });
        // A moon on a ribbon, to tell the time by.
        k.ring(0, 0.82, 0.02, 0.21, 0.022, red, { j: BODY });
        k.disc(0, 0.68, 0.33, 0.085, 0xffe28a, { j: BODY, g: 0.8, rx: Math.PI / 2 });
        limbs(k, fur, 0x8a78ac, { x: 0.24, y: 0.78, r: 0.055 });
        cup(k, -0.36, 0.44, 0.22, 0xffe0a0);
      },
    },
    pit: {
      p: { ...human, body: [0, 0.2, 0], head: [0, 0.5, 0], eyes: [0, 0.72, 0.42], ear: [0, 1.1, 0], armL: [0.42, 0.6, 0.1], armR: [-0.42, 0.6, 0.1], cup: [-0.55, 0.32, 0.26] }, small: 1,
      make(k) {
        feet(k, 0.17, 0x8c5a3c, 0x7a4a34, 0.2);
        k.ball(0, 0.64, 0, 0.5, 0.47, 0.46, 0xb0436c, { j: BODY, grad: 0xe07a92, seg: 26 });
        // The crease every plum has, and the bloom on its skin.
        k.tube([[0, 1.1, -0.02], [0.02, 0.9, -0.38], [0, 0.6, -0.465], [0, 0.3, -0.33]], 0.035, 0x8a2f54, { j: BODY });
        k.ball(0.23, 0.9, 0.24, 0.13, 0.08, 0.09, 0xf0a8b8, { j: BODY, rz: -0.6, id: 0.42 });
        face(k, 0.72, 0.435, { gap: 0.165, s: 1.15, c: 0x3a1220, blush: 0xff9a8a });
        k.tube([[0, 1.06, 0], [0.03, 1.2, 0], [0.12, 1.3, 0.02]], 0.035, 0x7a4a34, { j: EAR });
        for (const [a, s] of [[1, 1], [-1, 0.8]]) {
          const l = [[0, 0], [0.12, -0.07], [0.28, -0.07], [0.42, 0], [0.3, 0.1], [0.12, 0.1]].map(([x, y]) => [x * s * a, y * s]);
          k.cut(0.05, 1.16, 0.02, a > 0 ? l : l.reverse(), 0.03, 0x7fae5a, { j: EAR, rz: a * 0.3 });
        }
        blossom(k, -0.24, 1.05, 0.2, 0.085, 0xffe3ec, { j: EAR });
        // A tidy little waist cloth.
        k.lathe(0, 0.24, 0, [[0.4, 0], [0.5, 0.13], [0.51, 0.22]], cream, { j: BODY, sz: 0.94, raw: 1 });
        k.ring(0, 0.46, 0, 0.5, 0.03, 0x4f7d57, { j: BODY, sz: 0.94 });
        limbs(k, 0xc85a7c, 0xe88aa0, { x: 0.42, y: 0.62, r: 0.055 });
        cup(k, -0.55, 0.24, 0.26, 0xf3e2b4);
      },
    },
    rattle: {
      p: { ...human, head: [0, 0.9, 0.12], eyes: [0, 1.17, 0.46], tail: [0, 0.42, -0.28], ear: [0.22, 1.42, 0.05], earR: [-0.22, 1.42, 0.05] }, wide: 1.1,
      make(k) {
        const o = 0xf0b03a, w = 0xfff6e2, s = 0x3a2a2c;
        feet(k, 0.17, o, w, 0.2);
        k.lathe(0, 0.12, 0, [[0.3, 0], [0.37, 0.18], [0.33, 0.5], [0.2, 0.78]], o, { j: BODY, t: "paper", uv: [2, 1] });
        k.ball(0, 0.46, 0.17, 0.24, 0.27, 0.2, w, { j: BODY });
        for (const [y, r] of [[0.32, 0.375], [0.5, 0.355], [0.67, 0.29]]) for (const a of [-1, 1]) k.tube([[a * r * 0.72, y, r * 0.72], [a * r * 1.01, y + 0.02, 0.05], [a * r * 0.7, y + 0.03, -r * 0.72]], 0.026, s, { j: BODY });
        // A big nodding head on a small neck, painted by hand.
        k.ball(0, 1.17, 0.1, 0.42, 0.35, 0.36, o, { j: HEAD, t: "paper", uv: [2, 1], seg: 24 });
        k.ball(0, 1.04, 0.32, 0.24, 0.16, 0.17, w, { j: HEAD });
        for (const a of [-1, 1]) {
          k.ball(a * 0.17, 1.33, 0.37, 0.11, 0.05, 0.05, w, { j: HEAD, rz: a * 0.3 });
          for (const [y, z] of [[1.25, 0.12], [1.12, 0.16], [1.0, 0.18]]) k.tube([[a * 0.4, y, z + 0.06], [a * 0.31, y + 0.01, z + 0.2]], 0.024, s, { j: HEAD, n: 4 });
          for (const q of [-0.03, 0.03]) k.tube([[a * 0.13, 1.05 + q, 0.47], [a * 0.42, 1.06 + q * 3, 0.4]], 0.008, s, { j: HEAD, seg: 4, n: 4 });
        }
        for (const [y, l] of [[1.46, 0.09], [1.4, 0.13]]) k.tube([[-l, y, 0.3], [l, y, 0.3]], 0.022, s, { j: HEAD, n: 4 });
        k.tube([[0, 1.5, 0.24], [0, 1.36, 0.36]], 0.022, s, { j: HEAD, n: 4 });
        for (const [a, j] of ears) { k.ball(a * 0.27, 1.46, 0.05, 0.11, 0.11, 0.06, o, { j }); k.ball(a * 0.27, 1.45, 0.09, 0.06, 0.06, 0.04, 0xe58a86, { j }); }
        face(k, 1.18, 0.445, { gap: 0.155, s: 1.1, my: 0.18 });
        k.ball(0, 1.1, 0.495, 0.05, 0.035, 0.03, 0xc4504a, { j: HEAD });
        k.tube([[0, 0.4, -0.3], [0.1, 0.42, -0.6], [0.16, 0.75, -0.72], [0.05, 1.0, -0.66]], 0.055, o, { j: TAIL });
        for (const [x, y, z] of [[0.13, 0.55, -0.67], [0.13, 0.82, -0.715]]) k.ball(x, y, z, 0.068, 0.045, 0.068, s, { j: TAIL });
        k.ring(0, 0.88, 0.02, 0.2, 0.045, red, { j: BODY });
        k.ball(0, 0.82, 0.24, 0.065, 0.065, 0.065, gold, { j: BODY, g: 0.2 });
        limbs(k, o, w, { x: 0.29, y: 0.78 });
        cup(k, -0.4, 0.42, 0.22, 0x8fb8d8);
      },
    },
    sable: {
      p: { ...human, head: [0, 0.86, 0.05], eyes: [0, 1.16, 0.32], ear: [0, 1.4, 0] },
      make(k) {
        const fur = 0x54434a, nose = 0xf0a0a0, smock = 0xf0dfba;
        feet(k, 0.15, fur, nose, 0.18);
        k.lathe(0, 0.12, 0, [[0.36, 0], [0.38, 0.1], [0.33, 0.42], [0.2, 0.76]], smock, { j: BODY, sz: 0.92, grad: 0xfff3d6 });
        // Every color they have ever used.
        for (const [a, y, c, r] of [[0.3, 0.3, red, 0.055], [-0.4, 0.5, teal, 0.045], [0.05, 0.56, gold, 0.04], [-0.15, 0.27, 0x6f63b0, 0.05], [0.5, 0.52, 0x5d9a62, 0.04], [0.75, 0.35, 0xe0768a, 0.05]]) k.ball(Math.sin(a) * 0.355, y, Math.cos(a) * 0.335, r, r * 0.8, 0.025, c, { j: BODY, ry: a, seg: 8 });
        k.lathe(0, 0.78, 0, [[0.24, 0], [0.2, 0.07], [0.17, 0.13]], 0x3a6a7c, { j: BODY });
        k.ball(0, 1.12, 0.05, 0.3, 0.28, 0.29, fur, { j: HEAD, grad: 0x74606a });
        k.lathe(0, 1.07, 0.27, [[0.15, 0], [0.11, 0.12], [0.06, 0.24]], 0x74606a, { j: HEAD, rx: Math.PI / 2 });
        k.ball(0, 1.075, 0.53, 0.075, 0.07, 0.06, nose, { j: HEAD, g: 0.1 });
        face(k, 1.19, 0.32, { gap: 0.125, s: 0.7, mouth: 0, blush: 0 });
        for (const a of [-1, 1]) k.ring(a * 0.125, 1.19, 0.335, 0.095, 0.014, gold, { j: HEAD, rx: Math.PI / 2 });
        k.tube([[-0.035, 1.2, 0.35], [0.035, 1.2, 0.35]], 0.011, gold, { j: HEAD, n: 3 });
        k.ball(0.05, 1.41, -0.02, 0.34, 0.1, 0.31, 0x3a6a7c, { j: EAR, rz: -0.18 });
        k.cyl(0.08, 1.48, -0.02, 0.022, 0.08, 0x3a6a7c, { j: EAR });
        limbs(k, smock, nose, { x: 0.29, y: 0.8, r: 0.085 });
        // A brush as long as they are, still wet.
        k.tube([[0.42, 0.2, 0.28], [0.4, 0.8, 0.26], [0.38, 1.28, 0.24]], 0.024, 0xc98a45, { j: ARML });
        k.lathe(0.38, 1.26, 0.24, [[0.035, 0], [0.06, 0.07], [0.045, 0.16], [0.004, 0.26]], 0xffb63a, { j: ARML, g: 0.35 });
        cup(k, -0.4, 0.42, 0.22, red);
      },
    },
    fawnlight: {
      p: { ...human, head: [0, 0.98, 0.02], eyes: [0, 1.32, 0.25], ear: [0.2, 1.42, 0], earR: [-0.2, 1.42, 0], tail: [0, 0.5, -0.24] }, float: 0.16,
      make(k) {
        const coat = 0xf3dcc4, pale = 0xfffaf2, pink = 0xf6b6c4;
        for (const [a, j] of [[1, LEGL], [-1, LEGR]]) { k.cyl(a * 0.13, 0.07, 0, 0.05, 0.28, coat, { j }); k.cyl(a * 0.13, 0, 0.01, 0.07, 0.09, 0xc98f8a, { j, r2: 0.055 }); }
        k.lathe(0, 0.24, 0, [[0.24, 0], [0.31, 0.16], [0.27, 0.48], [0.15, 0.76]], coat, { j: BODY, grad: pale });
        for (let i = 0; i < 9; i++) k.ball(0.25 * Math.sin(i * 2.4), 0.42 + (i % 4) * 0.09, -0.2 - 0.04 * Math.cos(i), 0.035, 0.035, 0.02, pale, { j: BODY, seg: 6 });
        // They wear a small cloud, and trail a bit of it behind.
        for (let i = 0; i < 10; i++) k.ball(0.27 * Math.sin(i * 0.628), 0.93 + 0.03 * (i % 2), 0.22 * Math.cos(i * 0.628), 0.14, 0.115, 0.13, i % 3 ? pale : 0xffe9ee, { j: BODY, id: 0.3, seg: 10 });
        for (const [x, y, z, r] of [[0, 0.5, -0.36, 0.15], [0.1, 0.42, -0.52, 0.11], [-0.06, 0.36, -0.64, 0.075]]) k.ball(x, y, z, r, r * 0.85, r, pale, { j: TAIL, seg: 10 });
        k.ball(0, 1.3, 0.03, 0.24, 0.26, 0.24, coat, { j: HEAD, grad: 0xffeedd });
        k.ball(0, 1.21, 0.21, 0.13, 0.11, 0.14, pale, { j: HEAD });
        k.ball(0, 1.245, 0.345, 0.045, 0.032, 0.03, 0xa8545c, { j: HEAD });
        face(k, 1.33, 0.235, { gap: 0.13, s: 1.05, mouth: 0 });
        for (const [a, j] of ears) k.ball(a * 0.31, 1.4, -0.02, 0.15, 0.07, 0.05, coat, { j, rz: a * 0.35 });
        for (const a of [-1, 1]) {
          k.tube([[a * 0.1, 1.5, 0], [a * 0.16, 1.72, -0.03], [a * 0.3, 1.9, 0], [a * 0.28, 2.1, 0.03]], 0.026, 0xb07a5c, { j: HEAD });
          k.tube([[a * 0.18, 1.76, -0.02], [a * 0.1, 1.94, 0.04]], 0.02, 0xb07a5c, { j: HEAD, n: 5 });
          for (const [x, y, r] of [[0.3, 1.92, 0.075], [0.27, 2.12, 0.085], [0.1, 1.97, 0.065], [0.17, 1.71, 0.055]]) blossom(k, a * x, y, 0.05, r, y > 2 ? 0xffd9e2 : pink, { j: HEAD });
        }
        limbs(k, coat, 0xc98f8a, { x: 0.23, y: 0.86, r: 0.06 });
        cup(k, -0.35, 0.5, 0.22, pink);
      },
    },
    flurry: {
      p: { ...human, body: [0, 0.16, 0], head: [0, 0.78, 0.03], eyes: [0, 1.04, 0.33], ear: [0.18, 1.32, 0], earR: [-0.18, 1.32, 0], armL: [0.36, 0.74, 0], armR: [-0.36, 0.74, 0], cup: [-0.44, 0.3, 0.3] }, small: 1,
      make(k) {
        const w = 0xfdfeff, blue = 0xc2d8ee;
        for (const [a, j] of [[1, LEGL], [-1, LEGR]]) for (const q of [-0.07, 0, 0.07]) k.ball(a * 0.15 + q, 0.04, 0.11, 0.032, 0.04, 0.09, 0xf0b050, { j, seg: 6 });
        k.lathe(0, 0.06, 0, [[0.27, 0], [0.42, 0.22], [0.41, 0.5], [0.3, 0.78]], w, { j: BODY, grad: 0xe8f1fb, seg: 24 });
        // Rows of soft gray flecks down the front.
        for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) { const a = (i + (r % 2) * 0.5) * 0.27, q = [0.36, 0.42, 0.415, 0.36][r]; k.ball(Math.sin(a) * q, 0.24 + r * 0.13, Math.cos(a) * q, 0.04, 0.026, 0.02, blue, { j: BODY, ry: a, seg: 6 }); }
        k.ball(0, 1.04, 0.02, 0.4, 0.34, 0.35, w, { j: HEAD, seg: 24 });
        for (const a of [-1, 1]) { k.ball(a * 0.145, 1.05, 0.245, 0.165, 0.18, 0.11, 0xeaf2fb, { j: HEAD, id: 0.37 }); k.ball(a * 0.15, 1.06, 0.31, 0.09, 0.09, 0.05, 0xffd76a, { j: HEAD }); }
        face(k, 1.06, 0.36, { gap: 0.15, s: 1.02, mouth: 0, blush: 0 });
        k.cyl(0, 0.99, 0.35, 0.055, 0.14, 0xf0a53a, { j: HEAD, r2: 0.008, rx: 1.95 });
        for (const [a, j] of ears) k.lathe(a * 0.2, 1.3, 0, [[0.08, 0], [0.06, 0.12], [0.005, 0.25]], w, { j, rz: -a * 0.35, grad: blue });
        // Wings held in close, tipped with frost.
        for (const [a, j] of arms) { k.ball(a * 0.41, 0.5, 0.02, 0.09, 0.32, 0.25, 0xf2f7fd, { j, rz: a * 0.14 }); for (let i = 0; i < 3; i++) k.ball(a * (0.45 + i * 0.005), 0.28 + i * 0.12, 0.14 - i * 0.05, 0.05, 0.1, 0.07, blue, { j, seg: 7 }); }
        // The satchel the snow is delivered from.
        k.tube([[-0.26, 0.82, 0.2], [0.05, 0.62, 0.42], [0.36, 0.34, 0.27]], 0.024, 0x9c5a3c, { j: BODY });
        k.box(0.34, 0.2, 0.25, 0.25, 0.2, 0.13, 0xb8704a, { j: BODY, ry: 0.75 });
        k.box(0.365, 0.31, 0.275, 0.26, 0.1, 0.14, 0x8c4a34, { j: BODY, ry: 0.75 });
        for (const [x, y, z] of [[0.3, 0.44, 0.22], [0.38, 0.45, 0.26], [0.42, 0.43, 0.18]]) k.ball(x, y, z, 0.055, 0.05, 0.055, 0xffffff, { j: BODY, g: 0.35, seg: 7 });
        k.ring(0, 0.79, 0.02, 0.29, 0.05, red, { j: BODY });
        cup(k, -0.44, 0.24, 0.3, 0x8fb8d8);
      },
    },
    pearl: {
      p: { ...human, head: [0, 0.92, 0.02], eyes: [0, 1.2, 0.26], tail: [0, 0.24, -0.25], ear: [0.2, 1.38, 0], earR: [-0.2, 1.38, 0] },
      make(k) {
        const fur = 0x8a6a56, pale = 0xf0dcc0;
        for (const [a, j] of [[1, LEGL], [-1, LEGR]]) { k.cyl(a * 0.15, 0.05, 0, 0.09, 0.2, fur, { j }); k.ball(a * 0.16, 0.05, 0.1, 0.1, 0.045, 0.16, 0x6c5144, { j }); }
        k.lathe(0, 0.14, 0, [[0.25, 0], [0.34, 0.16], [0.29, 0.5], [0.2, 0.84]], fur, { j: BODY, grad: 0xa5846c });
        k.ball(0, 0.52, 0.14, 0.22, 0.33, 0.2, pale, { j: BODY });
        k.tube([[0, 0.3, -0.24], [0.04, 0.12, -0.6], [0.16, 0.08, -0.95]], 0.12, fur, { j: TAIL });
        k.ball(0.17, 0.08, -0.98, 0.1, 0.09, 0.14, 0x6c5144, { j: TAIL });
        k.ball(0, 1.18, 0.03, 0.29, 0.26, 0.26, fur, { j: HEAD, grad: 0xa5846c });
        k.ball(0, 1.09, 0.17, 0.215, 0.145, 0.16, pale, { j: HEAD });
        k.ball(0, 1.155, 0.325, 0.06, 0.042, 0.035, dark, { j: HEAD });
        for (const a of [-1, 1]) for (const q of [-0.035, 0, 0.035]) k.tube([[a * 0.12, 1.08 + q, 0.3], [a * 0.36, 1.08 + q * 2.4, 0.25]], 0.0075, 0xfff6e2, { j: HEAD, seg: 4, n: 4 });
        for (const [a, j] of ears) k.ball(a * 0.23, 1.36, 0, 0.075, 0.07, 0.05, fur, { j });
        face(k, 1.21, 0.265, { gap: 0.145, s: 1.05, my: 0.15 });
        // A ribbon of kelp, a shell to pin it, and the stone.
        k.ring(0, 0.92, 0.01, 0.215, 0.05, 0x3f8f7c, { j: BODY });
        k.tube([[-0.13, 0.9, 0.2], [-0.19, 0.7, 0.32], [-0.13, 0.52, 0.34]], 0.042, 0x3f8f7c, { j: BODY });
        k.ball(-0.1, 0.89, 0.23, 0.075, 0.07, 0.04, 0xffc9b4, { j: BODY });
        limbs(k, fur, 0x6c5144, { x: 0.27, y: 0.84 });
        k.ball(0.37, 0.52, 0.33, 0.19, 0.18, 0.18, 0xf2f4ff, { j: ARML, g: 0.42, seg: 18 });
        k.ball(0.32, 0.6, 0.47, 0.045, 0.045, 0.03, 0xffffff, { j: ARML, g: 1 });
        cup(k, -0.38, 0.44, 0.22, 0xffc9b4);
      },
    },
    tailwind: {
      p: { ...human, head: [0, 0.96, 0.02], eyes: [0, 1.24, 0.27], tail: [0, 0.4, -0.22], ear: [0.11, 1.46, 0], earR: [-0.11, 1.46, 0] }, float: 0.1,
      make(k) {
        const coat = 0x3a4f8c, light = 0xbcd6ff, star = 0xfff0b0;
        feet(k, 0.13, coat, light, 0.22);
        k.lathe(0, 0.14, 0, [[0.24, 0], [0.31, 0.16], [0.26, 0.5], [0.16, 0.86]], coat, { j: BODY, grad: 0x6a82c4 });
        k.ball(0, 0.54, 0.14, 0.18, 0.27, 0.16, light, { j: BODY });
        k.ball(0, 1.22, 0.02, 0.27, 0.26, 0.26, coat, { j: HEAD, grad: 0x6a82c4 });
        k.ball(0, 1.14, 0.19, 0.15, 0.11, 0.12, light, { j: HEAD });
        k.ball(0, 1.185, 0.305, 0.035, 0.026, 0.02, 0xff9ab0, { j: HEAD });
        // Ears blown back by all that running.
        for (const [a, j] of ears) { k.tube([[a * 0.11, 1.42, 0], [a * 0.17, 1.72, -0.07], [a * 0.21, 2.0, -0.26]], 0.075, coat, { j }); k.tube([[a * 0.12, 1.5, 0.05], [a * 0.17, 1.72, 0], [a * 0.2, 1.9, -0.13]], 0.038, 0xff9ab0, { j }); k.ball(a * 0.215, 2.02, -0.28, 0.06, 0.07, 0.06, star, { j, g: 0.9 }); }
        face(k, 1.25, 0.27, { gap: 0.13, s: 1.08, mouth: 0 });
        // The tail is most of them.
        for (const [r, c, g, l] of [[0.17, 0x7fd8ff, 0.75, 1], [0.1, star, 1, 0.82]]) {
          const p = [[0, 0.44, -0.24], [0.14, 0.52, -0.56], [0.32, 0.86, -0.72], [0.36, 1.28, -0.64]].slice(0, l < 1 ? 3 : 4);
          p.forEach(([x, y, z], i) => k.ball(x, y, z + (l < 1 ? 0.07 : 0), r * (1 - i * 0.17), r * (1 - i * 0.17), r * (1 - i * 0.17), c, { j: TAIL, g }));
          k.tube(p, r * 0.6, c, { j: TAIL, g });
        }
        for (const [x, y, z, r] of [[0.48, 1.12, -0.6, 0.035], [0.22, 1.42, -0.6, 0.045], [0.5, 1.5, -0.56, 0.03], [0.34, 1.62, -0.58, 0.035]]) k.ball(x, y, z, r, r, r, star, { j: TAIL, g: 1, seg: 6 });
        for (const [x, y, z] of [[0.18, 0.34, 0.24], [-0.2, 0.62, 0.17], [0.2, 0.74, 0.13], [-0.22, 0.4, 0.2], [0.15, 1.42, 0.14], [-0.2, 1.36, 0.13]]) k.ball(x, y, z, 0.02, 0.02, 0.014, star, { g: 1, seg: 6, j: y > 1 ? HEAD : BODY });
        // A scarf that never quite settles.
        k.ring(0, 0.96, 0, 0.2, 0.052, 0xf08a4a, { j: BODY });
        k.tube([[-0.14, 0.95, -0.14], [-0.34, 1.02, -0.36], [-0.54, 0.94, -0.52]], 0.05, 0xf08a4a, { j: BODY });
        limbs(k, coat, light, { x: 0.24, y: 0.88, r: 0.06 });
        cup(k, -0.36, 0.5, 0.22, star);
      },
    },
  };
}
