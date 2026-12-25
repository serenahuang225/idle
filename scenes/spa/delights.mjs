// Things that come and go on the map: resort events, weather and celebrations.
const tau = Math.PI * 2;
const W = 0xfffbec,
  G = 0xffc030,
  P = 0xff8ca8,
  R = 0xda3426,
  O = 0xf4812a,
  L = 0x66b941,
  B = 0x8a4d31,
  A = 0x3fdbe8,
  S = 0xeab868,
  D = 0x3b3357;
export function delights({ put, origin, ball, cyl, ring }) {
  const orb = (x, y, z, r, c) => ball(x, y, z, r, r, r, c);
  const cone = (x, y, z, r, h, c) => put(4, x, y, z, r, h, r, c);
  // What there is to tap during each resort's event.
  const things = [
    () => {
      cone(0, 0.9, 0, 0.42, 1.8, L);
      cone(0.55, 0.6, 0.2, 0.3, 1.2, 0x9ed64f);
      cone(-0.5, 0.5, 0.25, 0.26, 1, 0x9ed64f);
    },
    () => {
      orb(0, 0.65, 0, 0.62, B);
      ball(0, 1.02, 0.1, 0.42, 0.2, 0.42, W);
      orb(0.85, 0.45, 0.3, 0.42, B);
    },
    () => {
      ball(0, 0.4, 0, 1.25, 0.75, 1.1, 0xffffff);
      ball(0.75, 0.3, 0.45, 0.7, 0.5, 0.6, 0xe7f3ff);
      ball(-0.7, 0.3, 0.4, 0.65, 0.45, 0.6, 0xe7f3ff);
    },
    () => {
      cyl(0, 0.75, 0, 0.09, 1.5, B);
      ball(0, 1.75, 0, 0.58, 0.68, 0.58, 0x9c4a3c);
      cyl(0, 2.4, 0, 0.3, 0.13, D);
    },
    () => {
      cone(0, 0.55, 0, 1.25, 1.1, S);
      cone(0.8, 0.35, 0.5, 0.7, 0.7, 0xf2cc88);
    },
    () => {
      ball(0, 0.3, 0, 0.95, 0.25, 0.75, P);
      ball(0, 0.75, -0.45, 0.95, 0.65, 0.22, 0xffb7c8);
      orb(0, 0.65, 0.1, 0.32, 0xffffff);
    },
    (t) => put(5, 0, 1.5 + 0.2 * Math.sin(t * 0.004), 0, 0.75, 0.95, 0.4, G, 0, t * 0.002),
    (t) => {
      put(6, 0, 0.75, 0, 0.8, 0.8, 0.8, D, 0, t * 0.001);
      orb(0.3, 1.05, 0.45, 0.3, O);
      orb(-0.4, 0.7, 0.5, 0.2, G);
    },
  ];
  function event(place, spots, t) {
    spots.forEach(({ x, z }, j) => {
      const s = 1 + 0.05 * Math.sin(t * 0.005 + j);
      origin(x, 0.05, z, j, s);
      things[place](t + j * 300);
      ring(0, 0.12, 0, 1.55 + 0.16 * Math.sin(t * 0.005 + j), G);
    });
    origin();
  }
  // Falling things across the visible map: color, size, drift and fall speed.
  const weather = {
    1: [0x82c23d, 0.16, 0.2, 0.7],
    2: [0xffffff, 0.2, 0.3, 0.6],
    3: [0xffb3d1, 0.16, 0.7, 0.45],
    4: [0xf0c987, 0.17, 2.4, 0.4],
    5: [0xd8fbff, 0.17, 0.2, -0.5],
    6: [0xffd45e, 0.18, 0.9, 0.9],
    7: [0xff9a3d, 0.24, 1.6, 1.7],
  };
  function sky(place, focus, size, t) {
    if (!weather[place]) return;
    const [color, r, drift, fall] = weather[place];
    for (let j = 0; j < 90; j++) {
      const u = (((t * 0.0001 * fall + j * 0.137) % 1) + 1) % 1,
        a = j * 2.399;
      const out = Math.sqrt(j / 90) * size;
      orb(
        focus.x + out * Math.cos(a) + drift * 6 * (0.5 - u),
        11 * (1 - u),
        focus.z + out * Math.sin(a),
        r * Math.min(1, size / 26),
        color,
      );
    }
  }
  // Lanterns drift up and confetti falls after a star or a new resort.
  function party(points, p, still, big = 1) {
    origin();
    points.forEach(({ x, z }, i) => {
      if (still) {
        ring(x, 0.6, z, 3.7, G);
        return;
      }
      for (let j = 0; j < 3; j++) {
        const a = i * 1.7 + (j * tau) / 3,
          y = 1 + p * (8 + j * 1.6);
        const size = 0.42 * big * Math.min(1, (1 - p) * 4, p * 9);
        ball(x + 2.7 * Math.cos(a), y, z + 2.7 * Math.sin(a), size, size * 1.2, size, O);
        orb(x + 2.7 * Math.cos(a), y - size * 0.6, z + 2.7 * Math.sin(a), size * 0.55, G);
      }
      for (let j = 0; j < 12; j++) {
        const a = j * 2.4 + i,
          out = (0.8 + ((j * 0.7) % 3)) * Math.sqrt(big),
          size = 0.17 * big * (1 - p);
        put(5, x + out * Math.cos(a), 1.5 + 9 * p * (1.1 - p) * (1 + (j % 3) * 0.3), z + out * Math.sin(a), size, size * 1.6, size, [G, P, A, W, R][j % 5], p * 9 + j);
      }
    });
  }
  function heart(x, y, z, s, color = 0xff5d86) {
    orb(x - 0.13 * s, y, z, 0.17 * s, color);
    orb(x + 0.13 * s, y, z, 0.17 * s, color);
    put(5, x, y - 0.12 * s, z, 0.24 * s, 0.26 * s, 0.13 * s, color);
  }
  function hat(kind) {
    if (kind === 0)
      for (let j = 0; j < 7; j++)
        orb(0.5 * Math.cos((j * tau) / 7), 1.95, 0.42 * Math.sin((j * tau) / 7), 0.17, [P, W, G][j % 3]);
    if (kind === 1) {
      cyl(0, 1.98, 0, 0.42, 0.16, G);
      for (let j = 0; j < 5; j++)
        cone(0.36 * Math.cos((j * tau) / 5), 2.2, 0.36 * Math.sin((j * tau) / 5), 0.12, 0.34, G);
      orb(0, 2.02, 0.42, 0.1, P);
    }
    if (kind === 2)
      for (const s of [-1, 1]) {
        cyl(0.28 * s, 2.12, 0, 0.04, 0.6, D);
        put(5, 0.28 * s, 2.52, 0, 0.2, 0.26, 0.2, G);
      }
  }
  return { event, sky, party, heart, hat };
}
