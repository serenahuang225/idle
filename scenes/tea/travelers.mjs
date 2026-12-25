// The guests met at the later teahouses: four from the snow country, then four
// from the southern islands. Built like everyone in cast.mjs.
export function travelers({ T, J, human, face, feet, robe, sleeves, carry, C }) {
  const { ROOT, BODY, HEAD, EYES, ARML, ARMR, LEGL, LEGR, TAIL, EAR, EARR, CUP } = J;
  const { gold, dark, cream, red, teal, indigo, leaf, wood } = C;
  const arms = [[1, ARML], [-1, ARMR]], legs = [[1, LEGL], [-1, LEGR]], ears = [[1, EAR], [-1, EARR]];
  const rope = (k, y, r, c, o = {}) => k.tube(Array.from({ length: 13 }, (_, i) => [r * Math.sin(i * 0.5236), y + 0.015 * (i % 2), r * Math.cos(i * 0.5236) * (o.sz || 1)]), o.w || 0.045, c, { j: BODY, n: 34, ...o });
  return {
    // --- the snow country ---
    // An old fir so loaded with snow that it became somebody.
    fir: {
      p: { ...human, body: [0, 0.1, 0], head: [0, 1.35, 0.1], eyes: [0, 1.5, 0.74], armL: [0.66, 1.15, 0.1], armR: [-0.66, 1.15, 0.1], legL: [0.28, 0.2, 0.1], legR: [-0.28, 0.2, 0.1], ear: [0, 2.35, 0], cup: [-0.92, 0.5, 0.45] }, big: 1, wide: 1.9,
      make(k) {
        for (const [a, j] of legs) { k.lathe(a * 0.3, 0, 0.12, [[0.26, 0], [0.2, 0.12], [0.16, 0.34]], 0x5e4438, { j }); for (const q of [-0.5, 0.5]) k.tube([[a * 0.3, 0.06, 0.24], [a * 0.3 + q * 0.4, 0.04, 0.5]], 0.05, 0x5e4438, { j }); }
        // Skirts of branches, each with its own shelf of snow.
        for (const [y, r, h, j] of [[0.22, 0.98, 0.66, BODY], [0.68, 0.9, 0.62, BODY], [1.12, 0.76, 0.6, HEAD], [1.56, 0.58, 0.54, HEAD], [1.94, 0.38, 0.46, HEAD]]) {
          k.lathe(0, y, 0, [[r * 0.9, 0.02], [r, 0], [r * 0.72, h * 0.42], [r * 0.34, h]], 0x3f6e62, { j, t: "leaves", uv: [6, 1.4], seg: 26 });
          k.lathe(0, y + 0.05, 0, [[r * 0.97, 0], [r * 0.99, 0.07], [r * 0.7, h * 0.47], [r * 0.3, h + 0.05]], 0xf4f9ff, { j, seg: 26 });
          for (let i = 0; i < 11; i++) { const a = i * 0.571 + y; k.ball(r * 0.95 * Math.sin(a), y + 0.045, r * 0.95 * Math.cos(a), 0.15, 0.085, 0.13, i % 3 ? 0xf4f9ff : 0x4f8274, { j, seg: 8 }); }
        }
        k.ball(0, 1.46, 0.46, 0.39, 0.31, 0.27, 0xc8b49a, { j: HEAD });
        // Frosty brows and a long white beard.
        for (const a of [-1, 1]) k.ball(a * 0.17, 1.66, 0.69, 0.13, 0.05, 0.06, 0xffffff, { j: HEAD, rz: -a * 0.25 });
        for (let i = -3; i <= 3; i++) k.ball(i * 0.085, 1.16 - 0.05 * Math.cos(i), 0.63 - Math.abs(i) * 0.03, 0.075, 0.24 - Math.abs(i) * 0.035, 0.07, 0xfbfdff, { j: HEAD });
        k.ball(0, 1.42, 0.75, 0.05, 0.045, 0.05, 0xd98a72, { j: HEAD });
        face(k, 1.51, 0.72, { gap: 0.165, s: 1.15, mouth: 0 });
        for (const [a, j] of arms) { k.tube([[a * 0.62, 1.16, 0.1], [a * 0.86, 0.95, 0.24], [a * 0.92, 0.6, 0.38]], 0.075, 0x5e4438, { j }); k.ball(a * 0.84, 1.06, 0.22, 0.2, 0.08, 0.16, 0xf4f9ff, { j }); for (const q of [-0.1, 0, 0.1]) k.tube([[a * 0.92, 0.62, 0.38], [a * 0.92 + q, 0.46, 0.44]], 0.026, 0x5e4438, { j }); }
        k.lathe(0, 2.36, 0, [[0.16, 0], [0.1, 0.2], [0.01, 0.4]], 0xf4f9ff, { j: EAR });
        k.ball(0.3, 2.0, 0.3, 0.075, 0.075, 0.075, 0xc4465a, { j: HEAD }); k.ball(0.38, 2.02, 0.22, 0.06, 0.06, 0.06, 0xc4465a, { j: HEAD });
        k.lathe(-0.92, 0.42, 0.45, [[0.05, 0], [0.11, 0.05], [0.15, 0.2]], teal, { j: CUP });
      },
    },
    // Straight from the bath, towel still folded on his head.
    monkey: {
      p: { ...human, head: [0, 1.02, 0.02], eyes: [0, 1.27, 0.27], ear: [0.1, 1.55, 0], earR: [-0.1, 1.55, 0], tail: [0, 0.4, -0.25] },
      make(k) {
        const fur = 0xb9a58e, pale = 0xd8c8b2, skin = 0xe07f72;
        feet(k, 0.15, skin, skin, 0.18);
        k.lathe(0, 0.12, 0, [[0.3, 0], [0.4, 0.22], [0.35, 0.58], [0.2, 0.88]], fur, { j: BODY, grad: pale });
        k.lathe(0, 0.18, 0.02, [[0.4, 0], [0.42, 0.2], [0.37, 0.42]], 0x4a7fa8, { j: BODY, sz: 0.95, t: "indigo", uv: [4, 1] });
        k.lathe(0, 0.54, 0.02, [[0.39, 0], [0.4, 0.05], [0.38, 0.1]], cream, { j: BODY, sz: 0.95, raw: 1 });
        for (const [a, j] of arms) { k.ball(a * 0.3, 0.88, 0, 0.13, 0.12, 0.13, fur, { j }); k.cyl(a * 0.4, 0.48, 0.07, 0.075, 0.42, fur, { r2: 0.1, rz: a * 0.24, rx: 0.12, j }); k.ball(a * 0.41, 0.45, 0.09, 0.075, 0.07, 0.07, skin, { j }); }
        k.ball(0, 1.3, 0, 0.35, 0.32, 0.31, fur, { j: HEAD, grad: pale });
        for (let i = 0; i < 13; i++) { const a = -2.2 + i * 0.367; k.ball(0.33 * Math.sin(a), 1.27 + 0.29 * Math.cos(a), 0.05, 0.09, 0.09, 0.12, pale, { j: HEAD, seg: 8, id: 0.31 }); }
        k.ball(0, 1.29, 0.17, 0.23, 0.2, 0.15, skin, { j: HEAD });
        k.ball(0, 1.18, 0.27, 0.13, 0.085, 0.08, 0xeb9a8a, { j: HEAD });
        for (const a of [-1, 1]) { k.ball(a * 0.025, 1.235, 0.345, 0.014, 0.012, 0.01, 0x7a3030, { j: HEAD }); k.ball(a * 0.35, 1.28, 0, 0.065, 0.085, 0.04, skin, { j: HEAD }); }
        // He has never once opened his eyes in the water.
        for (const a of [-1, 1]) k.tube([[a * 0.05, 1.33, 0.325], [a * 0.105, 1.355, 0.32], [a * 0.16, 1.325, 0.29]], 0.015, 0x4a1f24, { j: EYES });
        k.tube([[-0.05, 1.15, 0.35], [0, 1.135, 0.36], [0.05, 1.15, 0.35]], 0.011, 0x7a3030, { j: HEAD });
        k.box(0, 1.585, 0.02, 0.4, 0.075, 0.27, 0xffffff, { j: HEAD }); k.box(0.02, 1.655, 0.02, 0.37, 0.065, 0.25, cream, { j: HEAD }); k.box(0.1, 1.585, 0.157, 0.05, 0.075, 0.01, 0x4a7fa8, { j: HEAD });
        k.ball(0, 0.36, -0.36, 0.09, 0.08, 0.09, pale, { j: TAIL });
        carry(k, -0.42, 0.42, 0.18);
      },
    },
    // A fox with a satchel of letters and somewhere to be.
    fox: {
      p: { ...human, head: [0, 1.06, 0], eyes: [0, 1.38, 0.25], ear: [0.14, 1.56, 0], earR: [-0.14, 1.56, 0], tail: [0, 0.45, -0.26] },
      make(k) {
        const fur = 0xe07a3a;
        feet(k, 0.13, 0x4a3230, 0x4a3230);
        robe(k, { c: 0x34508a, sash: 0xd9b26a, r: 0.35, trim: 0xf4ead6 });
        // Straw cape against the snow.
        k.lathe(0, 0.72, 0, [[0.42, 0], [0.36, 0.16], [0.2, 0.42]], 0xc9ac72, { j: BODY, t: "pale", uv: [7, 1], two: 1 });
        for (let i = 0; i < 18; i++) k.tube([[0.4 * Math.sin(i * 0.349), 0.76, 0.4 * Math.cos(i * 0.349)], [0.45 * Math.sin(i * 0.349), 0.62, 0.45 * Math.cos(i * 0.349)]], 0.02, i % 2 ? 0xb3945a : 0xd9bf88, { j: BODY, seg: 4, n: 2 });
        sleeves(k, { c: 0x34508a, hand: 0x4a3230, w: 0.16, trim: 0xf4ead6 });
        k.ball(0, 1.36, 0, 0.28, 0.25, 0.26, fur, { j: HEAD });
        for (const a of [-1, 1]) k.ball(a * 0.15, 1.27, 0.12, 0.14, 0.11, 0.14, 0xfff6e8, { j: HEAD });
        k.add(new T.ConeGeometry(1, 1, 12), 0, 1.29, 0.33, 0.12, 0.3, 0.1, 0xfff6e8, { j: HEAD, rx: Math.PI / 2 });
        k.add(new T.ConeGeometry(1, 1, 12), 0, 1.33, 0.31, 0.1, 0.27, 0.07, fur, { j: HEAD, rx: Math.PI / 2 });
        k.ball(0, 1.31, 0.48, 0.034, 0.03, 0.03, dark, { j: HEAD });
        face(k, 1.39, 0.245, { gap: 0.125, mouth: 0, s: 1.05, blush: 0 });
        for (const [a, j] of ears) { k.add(new T.ConeGeometry(1, 1, 5), a * 0.17, 1.68, -0.01, 0.105, 0.3, 0.06, fur, { j, rz: -a * 0.2 }); k.add(new T.ConeGeometry(1, 1, 5), a * 0.17, 1.66, 0.03, 0.06, 0.2, 0.03, 0x4a3230, { j, rz: -a * 0.2 }); }
        // The cap of office, with its little gold badge.
        k.cyl(0, 1.55, 0.02, 0.17, 0.1, 0x34508a, { j: HEAD, r2: 0.19 }); k.cyl(0, 1.535, 0.05, 0.2, 0.025, dark, { j: HEAD }); k.ball(0, 1.6, 0.2, 0.035, 0.035, 0.015, gold, { j: HEAD, g: 0.4 });
        k.tube([[0.22, 1.02, 0.1], [0, 0.82, 0.36], [-0.3, 0.52, 0.26]], 0.024, wood, { j: BODY });
        k.box(-0.36, 0.34, 0.14, 0.16, 0.24, 0.32, 0x9a5a38, { j: BODY }); k.box(-0.45, 0.42, 0.14, 0.02, 0.12, 0.33, 0x7a4630, { j: BODY });
        for (const [y, c, r] of [[0.52, cream, 0.1], [0.55, 0xf2b8a0, -0.1]]) k.box(-0.36, y, 0.14, 0.03, 0.15, 0.22, c, { j: BODY, rx: r });
        k.tube([[0, 0.42, -0.26], [0.08, 0.42, -0.6], [0.2, 0.7, -0.84], [0.16, 1.02, -0.86]], 0.13, fur, { j: TAIL }); k.ball(0.15, 1.08, -0.86, 0.13, 0.2, 0.13, 0xfff6e8, { j: TAIL });
        carry(k);
      },
    },
    // A snow hut with a lamp inside, out for a walk.
    hut: {
      p: { ...human, body: [0, 0.15, 0], head: [0, 0.5, 0], eyes: [0, 1.06, 0.5], armL: [0.55, 0.55, 0.1], armR: [-0.55, 0.55, 0.1], ear: [0, 1.25, 0], cup: [-0.64, 0.42, 0.22], legL: [0.2, 0.16, 0], legR: [-0.2, 0.16, 0] }, wide: 1.4,
      make(k) {
        for (const [a, j] of legs) { k.cyl(a * 0.2, 0.02, 0.04, 0.09, 0.18, 0xc9ac72, { j }); k.ball(a * 0.2, 0.06, 0.12, 0.12, 0.075, 0.18, 0xb3945a, { j }); }
        k.lathe(0, 0.14, 0, [[0.52, 0], [0.62, 0.14], [0.6, 0.5], [0.46, 0.88], [0.2, 1.1], [0.01, 1.15]], 0xe4eef8, { j: BODY, grad: 0xffffff, seg: 26, bend: (x, y) => [BODY, HEAD, Math.min(1, Math.max(0, (y - 0.4) / 0.4))] });
        // The doorway, with the warmth showing.
        k.cut(0, 0.2, 0.5, [[-0.24, 0], [-0.24, 0.3], [-0.14, 0.48], [0, 0.54], [0.14, 0.48], [0.24, 0.3], [0.24, 0]], 0.1, 0xffb45a, { j: BODY, g: 1, smooth: false });
        k.tube([[-0.27, 0.2, 0.6], [-0.27, 0.5, 0.6], [-0.15, 0.7, 0.575], [0, 0.77, 0.56], [0.15, 0.7, 0.575], [0.27, 0.5, 0.6], [0.27, 0.2, 0.6]], 0.055, 0xffffff, { j: BODY, n: 30 });
        k.lathe(0, 0.2, 0.62, [[0.07, 0], [0.09, 0.08], [0.05, 0.16]], 0x8c4a3a, { j: BODY }); k.ball(0, 0.4, 0.63, 0.04, 0.07, 0.04, 0xfff0b0, { j: BODY, g: 1 });
        face(k, 1.05, 0.5, { gap: 0.17, s: 1.15, my: 0.1 });
        for (const [a, j] of arms) { k.tube([[a * 0.56, 0.6, 0.12], [a * 0.68, 0.54, 0.18], [a * 0.66, 0.44, 0.24]], 0.032, wood, { j }); k.ball(a * 0.66, 0.42, 0.25, 0.085, 0.09, 0.085, red, { j }); }
        // A straw hat it was given in thanks, and never takes off.
        k.lathe(0, 1.2, 0, [[0.42, 0], [0.26, 0.13], [0.03, 0.3]], 0xc9ac72, { j: EAR, t: "pale", uv: [6, 1], two: 1 }); k.lathe(0, 1.24, 0, [[0.36, 0.01], [0.25, 0.13], [0.02, 0.32]], 0xf8fcff, { j: EAR });
        rope(k, 0.86, 0.6, 0xc4465a, { w: 0.055 }); k.box(0.34, 0.6, 0.48, 0.12, 0.26, 0.05, 0xc4465a, { j: BODY, ry: 0.6 });
        carry(k, -0.66, 0.4, 0.26);
      },
    },
    // --- the southern islands ---
    // Two centuries of barnacles, and a captain's coat.
    turtle: {
      p: { ...human, head: [0, 1.0, 0.12], eyes: [0, 1.4, 0.36], armL: [0.36, 0.92, 0], armR: [-0.36, 0.92, 0], tail: [0, 0.6, -0.2], cup: [-0.56, 0.5, 0.16] }, wide: 1.25,
      make(k) {
        const skin = 0x6aa88a, spot = 0x3f7a66;
        for (const [a, j] of legs) k.ball(a * 0.2, 0.09, 0.08, 0.15, 0.09, 0.24, skin, { j, ry: a * 0.3 });
        k.lathe(0, 0.1, 0, [[0.34, 0], [0.44, 0.24], [0.38, 0.62], [0.2, 0.92]], 0xf4e2b0, { j: BODY });
        for (const y of [0.3, 0.5, 0.7]) k.ring(0, y, 0.02, 0.44 - (y - 0.3) * 0.16, 0.012, 0xc9a860, { j: BODY });
        // Shell, with a reef growing on it.
        k.ball(0, 0.66, -0.2, 0.56, 0.62, 0.34, 0x7a6a3c, { j: TAIL, grad: 0xa89850 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 0.32 : 0; k.ball(r * Math.sin(a), 0.68 + r * 1.05 * Math.cos(a), -0.5 + r * 0.3, 0.17, 0.18, 0.05, i % 2 ? 0x8f8248 : 0x5e6a3c, { j: TAIL, seg: 7 }); }
        for (const [x, y, c] of [[-0.26, 1.12, 0xf0708a], [0.2, 1.2, 0xf4a25a], [0.38, 0.92, 0xfbe3c0]]) for (const q of [-0.09, 0, 0.09]) k.tube([[x, y - 0.06, -0.3], [x + q * 0.6, y + 0.08, -0.32], [x + q * 1.3, y + 0.17 - Math.abs(q) * 0.4, -0.32]], 0.026, c, { j: TAIL, seg: 6 });
        // Navy coat, gold buttons.
        for (const a of [-1, 1]) { k.surface((u, v) => { const t = a * (0.34 + u * 1.9), r = 0.46 - 0.16 * v; return [Math.sin(t) * r, 0.24 + v * 0.74, Math.cos(t) * r * 0.98]; }, 10, 5, 0x2c4a78, { j: BODY, two: 1 }); for (let i = 0; i < 3; i++) k.ball(a * 0.19, 0.42 + i * 0.17, 0.42 - i * 0.045, 0.03, 0.03, 0.02, gold, { j: BODY }); }
        for (const [a, j] of arms) { k.ball(a * 0.36, 0.9, 0, 0.13, 0.1, 0.12, 0x2c4a78, { j }); k.ball(a * 0.5, 0.68, 0.07, 0.1, 0.27, 0.12, 0x2c4a78, { j, rz: a * 0.35 }); k.ring(a * 0.57, 0.53, 0.09, 0.09, 0.022, gold, { j, rz: a * 0.35 }); k.ball(a * 0.6, 0.43, 0.11, 0.085, 0.13, 0.05, skin, { j, rz: a * 0.35 }); }
        k.lathe(0, 0.92, 0.08, [[0.16, 0], [0.14, 0.2], [0.15, 0.3]], skin, { j: HEAD });
        k.ball(0, 1.36, 0.14, 0.27, 0.23, 0.27, skin, { j: HEAD, grad: 0x8cc6a2 }); k.ball(0, 1.27, 0.32, 0.16, 0.11, 0.13, 0x9ad0ac, { j: HEAD });
        for (let i = 0; i < 6; i++) k.ball(0.17 * Math.sin(i * 1.1), 1.5 + 0.05 * Math.cos(i * 2), 0.06 - 0.1 * Math.cos(i), 0.05, 0.03, 0.05, spot, { j: HEAD, seg: 7 });
        face(k, 1.4, 0.375, { gap: 0.14, s: 1, my: 0.14 });
        for (const a of [-1, 1]) k.ball(a * 0.15, 1.49, 0.36, 0.08, 0.022, 0.03, 0xf4ead6, { j: HEAD, rz: a * 0.25 });
        k.cyl(0, 1.55, 0.1, 0.23, 0.12, 0xffffff, { j: HEAD, r2: 0.27 }); k.cyl(0, 1.535, 0.16, 0.24, 0.03, 0x20304c, { j: HEAD }); k.ball(0, 1.6, 0.34, 0.045, 0.045, 0.02, gold, { j: HEAD, g: 0.3 });
        carry(k, -0.58, 0.38, 0.18);
      },
    },
    // Not yet big enough for the roof. Practices on cushions.
    cub: {
      p: { ...human, body: [0, 0.2, 0], head: [0, 0.68, 0.05], eyes: [0, 0.95, 0.35], armL: [0.26, 0.55, 0.08], armR: [-0.26, 0.55, 0.08], legL: [0.16, 0.24, -0.04], legR: [-0.16, 0.24, -0.04], tail: [0, 0.45, -0.3], ear: [0.24, 1.18, 0], earR: [-0.24, 1.18, 0], cup: [-0.36, 0.34, 0.24] }, small: 1,
      make(k) {
        const c = 0xd9694a, lite = 0xf0a070, mane = 0xf6e6c4;
        for (const [a, j] of legs) { k.ball(a * 0.17, 0.2, -0.02, 0.13, 0.17, 0.15, c, { j }); k.ball(a * 0.17, 0.07, 0.07, 0.12, 0.075, 0.16, lite, { j }); }
        k.lathe(0, 0.14, 0, [[0.26, 0], [0.34, 0.2], [0.26, 0.5], [0.16, 0.62]], c, { j: BODY, grad: lite }); k.ball(0, 0.42, 0.2, 0.18, 0.22, 0.13, mane, { j: BODY });
        for (const [a, j] of arms) { k.tube([[a * 0.24, 0.6, 0.08], [a * 0.32, 0.46, 0.16], [a * 0.3, 0.34, 0.24]], 0.075, c, { j }); k.ball(a * 0.3, 0.31, 0.26, 0.095, 0.075, 0.1, lite, { j }); }
        k.ball(0, 0.98, 0.04, 0.36, 0.32, 0.31, c, { j: HEAD, grad: lite });
        // Curls all the way round, each one a small spiral.
        for (let i = 0; i < 15; i++) { const a = i * 0.419, x = 0.35 * Math.sin(a), y = 0.98 + 0.34 * Math.cos(a); k.ball(x, y, -0.02, 0.105, 0.105, 0.1, i % 2 ? mane : 0xe8cc98, { j: HEAD, seg: 9 }); k.ring(x * 1.03, y + 0.004, 0.075, 0.05, 0.016, 0xb8925a, { j: HEAD, rx: Math.PI / 2 }); }
        k.ball(0, 0.86, 0.29, 0.21, 0.14, 0.14, lite, { j: HEAD }); k.ball(0, 0.94, 0.42, 0.06, 0.042, 0.035, 0x5a2a2c, { j: HEAD });
        k.tube([[-0.17, 0.83, 0.38], [0, 0.79, 0.44], [0.17, 0.83, 0.38]], 0.017, 0x5a2a2c, { j: HEAD });
        for (const a of [-1, 1]) { k.add(new T.ConeGeometry(1, 1, 6), a * 0.1, 0.78, 0.42, 0.025, 0.07, 0.022, 0xffffff, { j: HEAD, rx: Math.PI }); k.ball(a * 0.14, 1.12, 0.31, 0.085, 0.032, 0.04, mane, { j: HEAD, rz: a * 0.45 }); }
        face(k, 1.0, 0.335, { gap: 0.145, s: 1.3, mouth: 0, blush: 0xf08070 });
        for (const [a, j] of ears) k.ball(a * 0.27, 1.27, 0.02, 0.09, 0.12, 0.05, c, { j, rz: -a * 0.6 });
        k.tube([[0, 0.4, -0.3], [0, 0.6, -0.5], [0.06, 0.86, -0.46]], 0.06, c, { j: TAIL }); for (const [x, y, r] of [[0.05, 0.94, 0.14], [-0.06, 0.86, 0.1], [0.16, 0.86, 0.1]]) k.ball(x, y, -0.46, r, r, r * 0.8, mane, { j: TAIL });
        rope(k, 0.67, 0.24, 0x1f8a96, { w: 0.045 }); k.ball(0, 0.62, 0.29, 0.055, 0.055, 0.05, gold, { j: BODY, g: 0.3 });
        carry(k, -0.34, 0.3, 0.3);
      },
    },
    // One tree with a hundred legs, most of them roots.
    banyan: {
      p: { ...human, body: [0, 0.1, 0], head: [0, 1.4, 0.1], eyes: [0, 1.42, 0.52], armL: [0.6, 1.3, 0.1], armR: [-0.6, 1.3, 0.1], legL: [0.28, 0.35, 0.1], legR: [-0.28, 0.35, 0.1], ear: [0, 2.0, 0], cup: [-0.94, 0.5, 0.45], tail: [0, 1.9, -0.2] }, big: 1, wide: 1.9,
      make(k) {
        const bark = 0xa08468, deep = 0x7e6450;
        k.lathe(0, 0.3, 0, [[0.5, 0], [0.42, 0.4], [0.44, 0.9], [0.5, 1.4], [0.34, 1.75]], bark, { j: BODY, t: "rock", uv: [3, 2], bend: (x, y) => [BODY, HEAD, Math.min(1, Math.max(0, (y - 0.9) / 0.5))] });
        for (let i = 0; i < 9; i++) { const a = i * 0.698, x = Math.sin(a), z = Math.cos(a), j = i % 2 ? LEGL : LEGR; k.tube([[x * 0.34, 0.75, z * 0.34], [x * 0.5, 0.4, z * 0.5], [x * 0.66, 0.1, z * 0.62], [x * 0.86, 0.05, z * 0.8]], 0.085, i % 3 ? bark : deep, { j, seg: 7 }); }
        // Roots let down from the branches, like a beaded curtain.
        for (let i = 0; i < 12; i++) { const a = 0.75 + i * 0.44, r = 0.72 + (i % 3) * 0.1, x = Math.sin(a) * r, z = Math.cos(a) * r; k.tube([[x, 2.0, z], [x * 1.04, 1.4, z * 1.04], [x * 0.98, 0.7 + (i % 4) * 0.14, z]], 0.026, i % 2 ? deep : 0xbfa384, { j: TAIL, seg: 5 }); }
        k.with({ t: "leaves", uv: [4, 2] }, () => { for (const [x, y, z, r] of [[0, 2.35, 0, 0.7], [0.6, 2.1, 0.1, 0.48], [-0.6, 2.12, 0.1, 0.5], [0.3, 2.15, -0.5, 0.46], [-0.32, 2.15, -0.48, 0.46], [0.22, 2.14, 0.5, 0.42], [-0.3, 2.2, 0.46, 0.4]]) k.ball(x, y, z, r, r * 0.62, r * 0.9, 0x3f9a5c, { j: HEAD, grad: 0xa8dc78, gradY: [1.8, 2.7] }); });
        for (let i = 0; i < 7; i++) k.ball(0.75 * Math.sin(i * 0.9), 2.18 + 0.16 * Math.sin(i * 2), 0.7 * Math.cos(i * 0.9), 0.06, 0.06, 0.06, i % 2 ? 0xf0527a : 0xffe07a, { j: HEAD });
        face(k, 1.44, 0.53, { gap: 0.17, s: 1.3, my: 0.17, blush: 0xe89a7a });
        k.ball(0, 1.36, 0.56, 0.07, 0.1, 0.07, deep, { j: HEAD }); for (const a of [-1, 1]) k.ball(a * 0.18, 1.6, 0.5, 0.12, 0.04, 0.07, 0x4faa66, { j: HEAD, rz: a * 0.2, t: "leaves" });
        for (const [a, j] of arms) { k.tube([[a * 0.42, 1.42, 0.1], [a * 0.74, 1.2, 0.2], [a * 0.92, 0.72, 0.36]], 0.1, bark, { j, t: "rock" }); for (const q of [-0.1, 0, 0.1]) k.tube([[a * 0.92, 0.74, 0.36], [a * 0.93 + q, 0.5, 0.44]], 0.035, bark, { j }); }
        k.lathe(-0.94, 0.42, 0.46, [[0.05, 0], [0.11, 0.05], [0.15, 0.2]], 0x1f8a96, { j: CUP });
      },
    },
    // Wings for arms, goggles for luck.
    flyfish: {
      p: { ...human, body: [0, 0.4, 0], head: [0, 0.98, 0.05], eyes: [0, 1.24, 0.3], armL: [0.26, 0.9, 0], armR: [-0.26, 0.9, 0], tail: [0, 0.35, -0.15], ear: [0, 1.5, 0], cup: [-0.46, 0.6, 0.18] }, float: 0.34,
      make(k) {
        const blue = 0x3a7fc4, belly = 0xeaf6f8;
        k.lathe(0, 0.2, 0, [[0.09, 0], [0.24, 0.3], [0.31, 0.66], [0.26, 0.95]], blue, { j: BODY, grad: 0x5aa8dc }); k.ball(0, 0.72, 0.13, 0.23, 0.38, 0.2, belly, { j: BODY });
        for (const a of [-1, 1]) { k.cut(a * 0.03, 0.24, -0.06, (a > 0 ? (p) => p : (p) => p.reverse())([[0, 0], [0.2, -0.1], [0.34, -0.36], [0.12, -0.24], [0, -0.1]].map(([x, y]) => [x * a, y])), 0.04, 0x2c5f9c, { j: TAIL }); }
        // Long fins, ribbed like fans.
        for (const [a, j] of arms) {
          const fin = [[0, 0.06], [0.34, 0.2], [0.78, 0.16], [0.86, -0.02], [0.6, -0.26], [0.26, -0.3], [0.02, -0.14]].map(([x, y]) => [x * a, y]);
          k.cut(a * 0.24, 0.86, -0.08, a > 0 ? fin : fin.slice().reverse(), 0.025, 0x9fdcec, { j, g: 0.12 });
          for (const [x, y] of [[0.78, 0.15], [0.82, 0], [0.62, -0.22], [0.34, -0.27]]) k.tube([[a * 0.24, 0.88, -0.05], [a * (0.24 + x), 0.86 + y, -0.05]], 0.014, 0x2c5f9c, { j, seg: 5, n: 2 });
          k.tube([[a * 0.26, 0.86, 0.08], [a * 0.42, 0.72, 0.13], [a * 0.44, 0.6, 0.18]], 0.045, blue, { j });
        }
        k.ball(0, 1.22, 0.04, 0.31, 0.27, 0.3, blue, { j: HEAD, grad: 0x5aa8dc }); k.ball(0, 1.13, 0.15, 0.25, 0.17, 0.22, belly, { j: HEAD });
        face(k, 1.24, 0.325, { gap: 0.155, s: 1.15, my: 0.12 });
        for (const a of [-1, 1]) { k.ring(a * 0.13, 1.44, 0.17, 0.1, 0.026, 0x9a5a38, { j: HEAD, rx: 1.15 }); k.disc(a * 0.13, 1.445, 0.175, 0.09, 0xbff0f4, { j: HEAD, rx: 0.42, g: 0.3 }); }
        k.tube([[-0.3, 1.36, 0.04], [0, 1.43, 0.22], [0.3, 1.36, 0.04], [0, 1.36, -0.27], [-0.3, 1.36, 0.04]], 0.024, 0x6a4434, { j: HEAD, n: 30 });
        k.cut(0, 1.42, -0.14, [[0, 0], [0.03, 0.2], [0, 0.3], [-0.16, 0.14], [-0.2, 0]], 0.03, 0x2c5f9c, { j: EAR, ry: Math.PI / 2 });
        k.tube([[-0.24, 0.97, 0.12], [0, 0.93, 0.29], [0.24, 0.97, 0.12], [0, 0.99, -0.24], [-0.24, 0.97, 0.12]], 0.05, 0xf2703a, { j: BODY, n: 28 }); k.tube([[0.1, 0.95, -0.24], [0.24, 0.88, -0.5], [0.2, 0.94, -0.78]], 0.045, 0xf2703a, { j: TAIL });
        carry(k, -0.46, 0.56, 0.2);
      },
    },
  };
}
