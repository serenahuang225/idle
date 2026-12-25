// The bungalow's furniture: three styles for each of its six places, in the
// order of `rooms` in keepsakes.js. Each is drawn around its own origin.
import { cream, gold, honey, leaf, pink, sea, tau, white, wood } from "./kit.mjs";
export function furniture({ put, box, ball, cyl, ring, flower }) {
  const orb = (x, y, z, r, c) => ball(x, y, z, r, r, r, c);
  const many = (n, f) => {
    for (let j = 0; j < n; j++) f(j, (j * tau) / n);
  };
  const plum = 0x8d5aa8,
    night = 0x3c3a78;
  const bed = (frame, sheet, pillow) => {
    box(0, 0.35, 0, 2.2, 0.4, 3.2, frame);
    box(0, 0.68, 0.1, 2, 0.35, 2.9, cream);
    box(0, 0.78, 0.55, 2.08, 0.3, 2, sheet);
    ball(0, 0.98, -1.05, 0.7, 0.2, 0.36, pillow);
  };
  const table = (top, leg) => {
    cyl(0, 0.85, 0, 1, 0.14, top);
    cyl(0, 0.42, 0, 0.16, 0.8, leg);
    cyl(0, 0.07, 0, 0.5, 0.12, leg);
  };
  const cup = (x, z, c) => {
    cyl(x, 1.02, z, 0.15, 0.2, c);
    cyl(x, 1.13, z, 0.12, 0.02, 0x9acb6a);
  };
  return [
    () => {
      bed(honey, 0x86bf9a, white);
      box(0, 0.8, -1.6, 2.2, 1.1, 0.16, honey);
    },
    () => {
      bed(white, 0xcfe4fb, 0xffdbe8);
      many(9, (j) => orb((j - 4) * 0.28, 1.25 + 0.25 * Math.cos((j - 4) * 0.4), -1.55, 0.36, white));
      many(8, (j) => orb(j % 2 ? 1.05 : -1.05, 0.4, -1.2 + Math.floor(j / 2) * 0.85, 0.36, white));
    },
    () => {
      for (const s of [-1, 1]) cyl(0, 1.2, s * 1.65, 0.1, 2.4, wood);
      many(13, (j) => {
        const u = (j - 6) / 6;
        box(0, 0.75 + 1.15 * u * u, u * 1.55, 1.35 - 0.6 * Math.abs(u), 0.1, 0.32, j % 2 ? plum : 0xb79af0, -u * 0.75);
      });
      many(9, (j, a) => a < 4.4 && orb(1.05, 2.5 + 0.55 * Math.sin(a + 1), 0.55 * Math.cos(a + 1), 0.2 - 0.02 * Math.abs(j - 3), gold));
    },
    () => {
      many(7, (j) => box((j - 3) * 0.5, 0.04, 0, 0.5, 0.08, 2.3, j % 2 ? 0xe8956b : cream));
    },
    () => {
      many(8, (j, a) => ball(1.05 * Math.cos(a), 0.05, 1.05 * Math.sin(a), 0.72, 0.06, 0.45, j % 2 ? pink : 0xffc2d2, 0, -a));
      cyl(0, 0.08, 0, 0.55, 0.1, gold);
    },
    () => {
      cyl(0, 0.04, 0, 1.75, 0.08, night);
      many(5, (j, a) => put(5, 0.75 * Math.cos(a), 0.1, 0.75 * Math.sin(a), 0.75, 0.05, 0.3, gold, 0, -a));
      cyl(0, 0.1, 0, 0.42, 0.05, gold);
      many(10, (j, a) => orb(1.5 * Math.cos(a), 0.1, 1.5 * Math.sin(a), 0.07, white));
    },
    () => {
      cyl(0, 0.08, 0, 0.4, 0.14, wood);
      cyl(0, 0.8, 0, 0.06, 1.4, wood);
      ball(0, 1.85, 0, 0.55, 0.6, 0.55, 0xfff0c0);
      many(3, (j) => ring(0, 1.55 + j * 0.3, 0, j === 1 ? 0.57 : 0.5, honey));
    },
    () => {
      cyl(0, 0.75, 0, 0.24, 1.5, cream);
      ball(0, 1.65, 0, 0.95, 0.55, 0.95, 0xe0574a);
      many(6, (j, a) => orb(0.62 * Math.cos(a), 1.95 - 0.1 * (j % 2), 0.62 * Math.sin(a), 0.16, white));
      ball(0, 1.42, 0, 0.75, 0.12, 0.75, 0xffe2a0);
    },
    () => {
      cyl(0, 1.2, 0, 0.12, 2.4, wood);
      many(5, (j, a) => {
        const x = 0.85 * Math.cos(a),
          z = 0.85 * Math.sin(a),
          y = 2.2 - 0.18 * j;
        put(2, x / 2, y + 0.12, z / 2, 0.05, 0.95, 0.05, wood, Math.PI / 2, Math.atan2(x, z));
        ball(x, y - 0.25, z, 0.24, 0.3, 0.24, [gold, 0xff9d5c, pink, 0x9fe0d0, 0xffe7a8][j]);
      });
    },
    () => {
      box(0, 0.42, 0, 1.5, 0.84, 1.1, honey);
      for (const s of [-1, 1]) box(0, 0.42 + s * 0.24, 0.56, 1.52, 0.09, 0.05, wood);
      cup(-0.35, 0.05, white);
      cup(0.35, -0.1, pink);
    },
    () => {
      table(cream, wood);
      ball(0, 1.18, 0, 0.32, 0.27, 0.32, sea);
      ball(0.35, 1.22, 0, 0.17, 0.07, 0.07, sea, 0, 0, 0.6);
      orb(0, 1.45, 0, 0.07, gold);
      cup(-0.6, 0.3, white);
      cup(0.5, 0.5, white);
    },
    () => {
      cyl(0, 0.42, 0, 1.05, 0.84, 0x5b7f9a);
      cyl(0, 0.87, 0, 0.92, 0.06, sea);
      ring(0, 0.9, 0, 1, cream);
      ball(0.3, 0.93, 0.2, 0.12, 0.05, 0.34, 0xff7a3c, 0, 0.7);
      ball(-0.35, 0.93, -0.2, 0.12, 0.05, 0.34, white, 0, 2.4);
      cyl(-0.45, 0.93, 0.45, 0.22, 0.04, leaf);
    },
    () => {
      cyl(0, 0.3, 0, 0.36, 0.6, 0xc96f4d);
      many(9, (j, a) => ball(0.42 * Math.cos(a), 1.05 + 0.2 * (j % 3), 0.42 * Math.sin(a), 0.16, 0.12, 0.62, j % 2 ? leaf : 0x66b35c, -0.65, Math.PI / 2 - a));
    },
    () => {
      box(0, 0.25, 0, 1.1, 0.36, 0.75, 0x4a6fa5);
      ball(0.05, 0.9, 0, 0.12, 0.6, 0.12, wood, 0, 0, 0.35);
      many(7, (j, a) => orb(-0.15 + 0.5 * Math.cos(a), 1.5 + 0.18 * (j % 2), 0.4 * Math.sin(a), 0.35, j % 2 ? pink : 0xffc7d6));
    },
    () => {
      cyl(0, 0.35, 0, 0.55, 0.7, wood);
      ball(0, 1.15, 0, 0.62, 0.55, 0.62, 0xbfeaf2);
      ball(0.2, 1.15, 0.5, 0.2, 0.12, 0.1, 0xff7a3c);
      put(4, 0.45, 1.15, 0.5, 0.12, 0.18, 0.05, 0xff7a3c, 0, 0, 1.57);
      cyl(0, 1.62, 0, 0.42, 0.08, white);
    },
    () => {
      many(6, (j) => box(0.12 * Math.sin(j * 2), 0.13 + j * 0.24, 0, 1 - 0.05 * j, 0.22, 0.7, [0xe0574a, sea, gold, plum, leaf, pink][j], 0, 0.25 * Math.sin(j * 3)));
    },
    () => {
      for (const s of [-1, 1]) box(s * 0.85, 1.1, 0, 0.12, 2.2, 0.6, wood);
      many(4, (j) => box(0, 0.1 + j * 0.68, 0, 1.7, 0.1, 0.6, honey));
      orb(-0.45, 0.4, 0, 0.2, sea);
      put(5, 0.4, 0.45, 0, 0.2, 0.28, 0.2, plum);
      flower(-0.4, 1.02, 0, pink);
      cyl(0.4, 1.02, 0, 0.18, 0.3, gold);
      many(4, (j) => box(-0.5 + j * 0.22, 1.72, 0, 0.17, 0.5, 0.4, [pink, sea, gold, leaf][j]));
    },
    (t) => {
      cyl(0, 0.12, 0, 0.55, 0.2, wood);
      cyl(0, 0.5, 0, 0.1, 0.8, gold);
      orb(0, 1.45, 0, 0.68, night);
      many(9, (j, a) => put(5, 0.66 * Math.cos(a + t * 0.0004), 1.45 + 0.4 * Math.sin(j * 2.3), 0.66 * Math.sin(a + t * 0.0004), 0.1, 0.13, 0.1, gold));
      put(3, 0, 1.45, 0, 0.95, 0.95, 0.95, gold, 1.2, 0.4);
    },
  ];
}
