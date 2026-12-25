// The building behind each station. Local coordinates as in art.mjs: the guest
// is at the center, so a building stands between z -2.6 and -3.7, behind the
// milestone pieces. It gains banners, then lanterns, then gold as it levels up.
import { cream, gold, honey, leaf, pink, sea, white, wood } from "./kit.mjs";
export function halls({ put, box, ball, cyl, ring, flower }) {
  const B = -3.15,
    dark = 0x32314a,
    sky = 0x63dafa;
  const pair = (f) => [-1, 1].forEach(f);
  const row = (n, f) => {
    for (let j = 0; j < n; j++) f(j - (n - 1) / 2, j);
  };
  const orb = (x, y, z, r, c) => ball(x, y, z, r, r, r, c),
    cone = (x, y, z, r, h, c) => put(4, x, y, z, r, h, r, c),
    // Four-sided roofs and spires.
    peak = (x, y, z, r, h, c) => put(11, x, y, z, r, h, r, c),
    gem = (x, y, z, r, h, c, f = 0) => put(5, x, y, z, r, h, r, c, 0, 0, f),
    hoop = (x, y, z, r, c, thick = 2.4) => put(3, x, y, z, r, r, r * thick, c),
    tip = (x, y, z, c = gold) => {
      cyl(x, y, z, 0.05, 0.36, c);
      orb(x, y + 0.24, z, 0.12, c);
    };
  const dome = (x, y, z, r, c, trim = gold) => {
    ball(x, y, z, r, r * 0.92, r, c);
    ring(x, y + 0.02, z, r * 1.02, trim);
    tip(x, y + r * 0.92 + 0.12, z, trim);
  };
  const onion = (x, y, z, r, c, trim = gold) => {
    ball(x, y + r * 0.5, z, r, r * 0.85, r, c);
    cone(x, y + r * 1.5, z, r * 0.62, r * 1.1, c);
    ring(x, y - r * 0.12, z, r * 0.88, trim);
    tip(x, y + r * 2.1, z, trim);
  };
  const tower = (x, z, h, r, c, trim) => {
    cyl(x, h / 2, z, r, h, c);
    cyl(x, 0.2, z, r * 1.2, 0.3, trim);
    cyl(x, h, z, r * 1.22, 0.2, trim);
  };
  const columns = (n, wide, h, c, trim) =>
    row(n, (j) => {
      const x = (j * wide) / (n - 1);
      cyl(x, h / 2, B + 0.35, 0.17, h, c);
      box(x, 0.2, B + 0.35, 0.5, 0.2, 0.5, trim);
      box(x, h - 0.06, B + 0.35, 0.5, 0.2, 0.5, trim);
    });
  const wall = (w, h, c, trim) => {
    box(0, h / 2, B - 0.15, w, h, 0.5, c);
    box(0, h + 0.08, B - 0.05, w + 0.5, 0.26, 1, trim);
    box(0, 0.22, B, w + 0.4, 0.3, 0.8, trim);
  };
  const arches = (n, wide, y, c, trim) =>
    row(n, (j) => {
      const x = (j * wide) / (n - 1);
      box(x, y - 0.35, B + 0.14, 0.72, 1.3, 0.1, c);
      put(2, x, y + 0.3, B + 0.14, 0.36, 0.1, 0.36, c, Math.PI / 2);
      hoop(x, y + 0.3, B + 0.2, 0.4, trim);
    });
  // A sloped roof seen from the front, with a ridge.
  const gable = (y, w, h, c, trim) => {
    const run = Math.hypot(w / 2, h),
      tilt = Math.atan2(h, w / 2);
    pair((s) => {
      box((s * w) / 4, y + h / 2, B, run + 0.25, 0.26, 1.7, c, 0, 0, -s * tilt);
      box((s * w) / 4, y + h / 2 + 0.03, B + 0.84, run + 0.32, 0.34, 0.14, trim, 0, 0, -s * tilt);
    });
    box(0, y + h + 0.1, B, 0.3, 0.24, 1.9, trim);
  };
  const pagoda = (x, y, z, r, c, trim, tiers = 2) => {
    for (let j = 0; j < tiers; j++) {
      const s = r * (1 - j * 0.27),
        Y = y + j * 1.3;
      box(x, Y - 0.26, z, s * 1.2, 0.8, s * 0.8, cream);
      peak(x, Y + 0.62, z, s, 1.1, c);
      box(x, Y + 0.07, z, s * 2.06, 0.13, s * 2.06, trim);
      pair((s2) => orb(x + s2 * s, Y + 0.12, z + s, 0.13, gold));
    }
    tip(x, y + tiers * 1.3 - 0.05, z);
  };
  const awning = (y, w, c, d = white) =>
    row(9, (j, k) => {
      box((j * w) / 9, y, B + 0.75, w / 9, 0.14, 1.5, k % 2 ? d : c, 0.42);
      ball((j * w) / 9, y - 0.32, B + 1.42, w / 18, 0.2, 0.1, k % 2 ? d : c);
    });
  const shapes = [
    // Citrus Springs: an orangery of columns under orange globes.
    () => {
      columns(6, 6, 3, cream, honey);
      box(0, 3.12, B + 0.2, 6.7, 0.34, 1, honey);
      box(0, 3.36, B + 0.2, 6.3, 0.16, 0.8, cream);
      row(6, (j, k) => k % 5 === 0 && dome(j * 1.2, 3.75, B + 0.2, 0.6, 0xff9a3d, cream));
      pair((s) => dome(s * 1.7, 3.6, B + 0.1, 0.42, 0xffc04d, cream));
      dome(0, 3.7, B, 1.15, 0xff8a2b, cream);
    },
    // Cedar Sauna: a tall lodge.
    () => {
      wall(5.6, 3.4, 0xb8703f, wood);
      gable(3.4, 6.9, 2.1, 0x7b4632, honey);
      cyl(0, 4.3, B + 0.75, 0.52, 0.1, honey);
      put(2, 0, 4.25, B + 0.88, 0.5, 0.1, 0.5, 0xffd98a, Math.PI / 2);
      pair((s) => tower(s * 2.95, B + 0.1, 3.2, 0.3, wood, honey));
      box(2.1, 5.2, B - 0.3, 0.6, 1.6, 0.6, 0x8d8792);
    },
    // Stone Massage: a moon gate between stone towers.
    () => {
      hoop(0, 2.6, B, 2.05, 0x8f8a99, 5);
      hoop(0, 2.6, B + 0.08, 1.85, cream, 3);
      pair((s) => {
        tower(s * 2.75, B, 3.6, 0.52, 0xa7a2b0, 0x6f6b80);
        pagoda(s * 2.75, 4, B, 0.85, 0xe0776f, cream, 1);
      });
      box(0, 4.75, B, 4.6, 0.3, 0.9, 0x6f6b80);
      pagoda(0, 5.2, B, 1.2, 0xe0776f, cream, 1);
    },
    // Glacier Plunge: an ice palace.
    () => {
      wall(5.4, 2.7, 0xcdf1ff, white);
      arches(4, 3.9, 1.55, 0x7fc9ee, white);
      [[-2.9, 3.4], [2.9, 3.4], [-1.5, 4.1], [1.5, 4.1], [0, 5]].forEach(([x, h], j) => {
        tower(x, B - 0.1, h, j < 2 ? 0.5 : 0.42, j % 2 ? 0xdaf5ff : 0xb5e6fb, white);
        cone(x, h + 0.85, B - 0.1, j < 2 ? 0.62 : 0.52, 1.6, j === 4 ? 0x63c3f0 : 0x8ad6f5);
      });
    },
    // Petal Bath: a glasshouse with a rose dome.
    () => {
      wall(5.8, 2.5, 0xffe9ee, 0xf59bb0);
      arches(5, 4.8, 1.45, 0xffc2d0, white);
      dome(0, 2.7, B - 0.1, 1.75, 0xffb3c6, white);
      for (let a = 0; a < 5; a++) hoop(0, 2.7, B - 0.1, 0.4 + a * 0.35, white, 1);
      pair((s) => dome(s * 2.4, 2.7, B - 0.05, 0.75, 0xf58aa6, white));
      row(9, (j) => flower(j * 0.68, 2.76, B + 0.5, Math.round(j) % 2 ? pink : white));
    },
    // Matcha Facial: a tea house of stacked roofs.
    () => {
      wall(4.8, 2.4, 0xfff3d8, 0x7a4f3a);
      arches(3, 2.9, 1.35, 0xffe2a4, 0x7a4f3a);
      pagoda(0, 2.9, B, 2.1, 0x5f9b57, 0x7a4f3a, 3);
      pair((s) => orb(s * 2.1, 2.45, B + 2.1, 0.26, 0xff7d54));
    },
    // Bubble Bath: a bathhouse of pastel bubbles.
    () => {
      wall(5.8, 2.6, 0xe9f8ff, 0x7ecdf0);
      arches(5, 4.7, 1.5, 0xa8e2fa, white);
      onion(0, 3, B, 1.25, 0x8bd8f5, white);
      pair((s) => {
        onion(s * 1.95, 2.9, B, 0.8, 0xffb7d2, white);
        tower(s * 3.05, B, 3, 0.36, white, 0x7ecdf0);
        orb(s * 3.05, 3.55, B, 0.55, 0xc9b5f7);
      });
    },
    // Fish Pedicure: an aquarium hall with a wave roof.
    () => {
      wall(6, 3, 0x2f9fae, cream);
      row(3, (j) => {
        put(2, j * 1.85, 1.75, B + 0.13, 0.76, 0.1, 0.76, 0x8fe6ee, Math.PI / 2);
        hoop(j * 1.85, 1.75, B + 0.2, 0.8, gold);
      });
      row(7, (j, k) => ball(j * 0.92, 3.35 + 0.2 * (3 - Math.abs(j)), B, 0.62, 0.62, 0.7, k % 2 ? 0x5fd0d3 : 0x2fb3bd));
      tip(0, 4.7, B);
    },
    // Chocolate Wrap: a confectioner's palace.
    () => {
      wall(5.4, 2.8, 0x9a5a3c, cream);
      arches(4, 3.8, 1.5, 0xffe2b8, cream);
      row(8, (j, k) => ball(j * 0.74, 2.78 - (k % 2) * 0.16, B + 0.42, 0.3, 0.42 + (k % 3) * 0.12, 0.2, cream));
      pair((s) => {
        tower(s * 2.8, B, 3.6, 0.55, 0xb87350, cream);
        cone(s * 2.8, 4.4, B, 0.78, 1.4, 0xf28aa5);
        tip(s * 2.8, 5.2, B);
      });
      dome(0, 3, B, 1.35, 0x6d3a2c, cream);
      orb(0, 4.55, B, 0.34, 0xe83d4c);
    },
    // Cucumber Lounge: a long green pergola.
    () => {
      columns(5, 5.8, 3, white, leaf);
      awning(3.5, 6.6, 0x7cc35a);
      box(0, 3.85, B, 6.9, 0.24, 0.5, leaf);
      row(7, (j, k) => orb(j * 0.95, 4.1, B, 0.34 + (k % 2) * 0.1, k % 2 ? 0x4f9d58 : 0x9ed36a));
      dome(0, 4.05, B - 0.2, 0.95, 0xb9e27f, white);
    },
    // Mud Bath: rounded clay houses.
    () => {
      ball(0, 0.4, B, 2.1, 3.7, 1.05, 0xc58058);
      pair((s) => {
        ball(s * 2.2, 0.4, B, 1.25, 2.6, 0.9, 0xb06a48);
        cyl(s * 2.2, 3, B, 0.3, 0.5, 0x8d5039);
        put(2, s * 2.2, 1.7, B + 0.75, 0.36, 0.2, 0.36, 0xffd08a, 1.4);
      });
      cyl(0, 4.1, B, 0.52, 0.6, 0x8d5039);
      put(2, 0, 2.5, B + 0.86, 0.62, 0.2, 0.62, 0xffd08a, 1.35);
      row(5, (j) => cyl(j * 0.62, 3.25 - Math.abs(j) * 0.24, B + 0.85, 0.07, 0.6, wood));
    },
    // Nail Salon: a scalloped vanity pavilion.
    () => {
      wall(5.4, 3, 0xffe3ec, gold);
      awning(3.2, 6.3, 0xf26d92);
      row(7, (j) => ball(j * 0.86, 3.5 + 0.55 * Math.cos(j * 0.5), B - 0.1, 0.5, 0.75, 0.3, Math.round(j) % 2 ? 0xff9ab5 : white));
      pair((s) => tower(s * 3, B + 0.1, 3.7, 0.24, white, gold));
      pair((s) => orb(s * 3, 4.05, B + 0.1, 0.34, 0xf26d92));
    },
    // Yoga Garden: an open temple under a lotus.
    () => {
      columns(6, 5.6, 3, white, 0x9a86e0);
      box(0, 3.15, B + 0.1, 6.5, 0.3, 1.3, 0x9a86e0);
      box(0, 3.4, B + 0.1, 5.9, 0.2, 1.1, white);
      row(9, (j) => ball(j * 0.42, 4 + 0.5 * Math.cos(j * 0.38), B, 0.34, 1.05, 0.3, Math.round(j) % 2 ? 0xffb0c8 : 0xffdce6, 0, 0, -j * 0.26));
      orb(0, 4.15, B + 0.3, 0.36, gold);
    },
    // Hair Salon: a smart shopfront.
    () => {
      wall(5.8, 3.6, 0xfff0df, 0xd6504f);
      awning(2.9, 6, 0xe65a57);
      put(2, 0, 4.35, B + 0.1, 1.05, 0.3, 1.05, 0xe65a57, Math.PI / 2);
      hoop(0, 4.35, B + 0.28, 1.05, gold);
      pair((s) => {
        tower(s * 3.1, B + 0.1, 4, 0.3, white, gold);
        row(4, (j) => cyl(s * 3.1, 2 + j * 0.9, B + 0.1, 0.32, 0.3, j < 0 ? 0xe65a57 : 0x5fc3e6));
        orb(s * 3.1, 4.4, B + 0.1, 0.36, gold);
      });
    },
    // Honey Ritual: a great golden hive.
    () => {
      for (let j = 0; j < 7; j++) cyl(0, 0.45 + j * 0.62, B, 2.35 * Math.cos(j * 0.2), 0.66, j % 2 ? 0xffc64a : 0xf0a52e);
      tip(0, 4.75, B);
      put(2, 0, 1.3, B + 2.15, 0.62, 0.3, 0.62, 0x7a4526, Math.PI / 2);
      pair((s) => {
        for (let j = 0; j < 4; j++) cyl(s * 2.75, 0.4 + j * 0.5, B, 0.8 - j * 0.15, 0.54, j % 2 ? 0xffc64a : 0xf0a52e);
        tip(s * 2.75, 2.35, B);
      });
    },
    // Crystal Healing: a grotto of standing crystals.
    () => {
      box(0, 0.5, B, 6.2, 1, 1.4, 0x6f62b8);
      row(9, (j, k) => gem(j * 0.72, 1.9 + (4 - Math.abs(j)) * 0.3, B - 0.1, 0.52, 1.6 + (4 - Math.abs(j)) * 0.45, [0xb78aff, 0xf0a0ff, 0x7be0f5][k % 3], -j * 0.09));
      pair((s) => tower(s * 3.2, B + 0.2, 2.6, 0.3, 0xe7dcff, gold));
      pair((s) => gem(s * 3.2, 3.3, B + 0.2, 0.34, 0.7, 0x7be0f5));
    },
    // Dream Pods: a castle on a cloud.
    () => {
      row(7, (j, k) => orb(j * 1, 0.5, B, 0.95 + (k % 2) * 0.2, white));
      wall(4.4, 3, 0xc9d2ff, white);
      arches(3, 2.6, 1.9, 0xffe7a0, white);
      [[-2.5, 3.8], [2.5, 3.8], [0, 4.4]].forEach(([x, h]) => {
        tower(x, B, h, x ? 0.5 : 0.72, 0xdfe4ff, white);
        cone(x, h + 0.85, B, x ? 0.72 : 1, 1.6, x ? 0x8f9cf0 : 0x7a6fd8);
        gem(x, h + 1.8, B, 0.17, 0.26, gold);
      });
    },
    // Volcanic Therapy: an amphitheater of basalt.
    () => {
      row(11, (j, k) => {
        const h = 2.1 + 0.42 * Math.abs(j) + (k % 2) * 0.35;
        put(12, j * 0.6, h / 2, B - 0.1 + 0.03 * j * j, 0.4, h, 0.4, k % 2 ? 0x4b3a4a : 0x614a57);
        put(12, j * 0.6, h, B - 0.1 + 0.03 * j * j, 0.36, 0.1, 0.36, k % 2 ? 0xff7a3c : 0x7b6070);
      });
      pair((s) => {
        cyl(s * 3.2, 2.2, B + 0.6, 0.12, 4.2, 0x3b2c38);
        cone(s * 3.2, 4.5, B + 0.6, 0.35, 0.8, 0xff8a35);
      });
    },
  ];
  // The house special takes the shape of its resort.
  const special = [
    () => pagoda(0, 2.9, B, 2.2, 0x3f8f63, 0x9a6a3c, 3),
    () => {
      columns(5, 5.6, 2.9, 0xb9804f, wood);
      cone(0, 4.1, B, 3.5, 2.3, 0xe0b35c);
      cone(0, 5.1, B, 1.9, 1.5, 0xf0c873);
      tip(0, 6, B);
    },
    () => {
      wall(5.4, 3, 0xa9683f, white);
      gable(3, 6.9, 2.4, white, 0x7f97cc);
      pair((s) => orb(s * 1.3, 1.7, B + 0.2, 0.34, 0xffe08a));
    },
    () => pagoda(0, 2.9, B, 2.2, 0xc9443f, 0x45375f, 3),
    () => {
      wall(5.8, 2.8, 0xffe9bd, 0x1199a0);
      arches(4, 4, 1.6, 0x3fc0b4, gold);
      onion(0, 3.2, B, 1.35, 0x1199a0);
      pair((s) => {
        tower(s * 3, B, 4, 0.34, 0xffe9bd, gold);
        onion(s * 3, 4.2, B, 0.48, 0x1199a0);
      });
    },
    () => {
      wall(5.6, 2.6, 0x7fd0d2, 0xfff2e0);
      row(9, (j, k) => ball(j * 0.42, 3.6, B, 0.4, 1.7, 0.4, k % 2 ? 0xf58fa8 : 0xffd0a8, 0, 0, -j * 0.24));
      orb(0, 3.2, B + 0.6, 0.6, white);
    },
    () => {
      row(7, (j, k) => orb(j, 0.6, B, 1 + (k % 2) * 0.2, white));
      columns(5, 5, 3.2, white, gold);
      box(0, 3.4, B + 0.2, 6, 0.3, 1.2, gold);
      dome(0, 3.6, B, 1.6, 0xffdbe8);
      pair((s) => dome(s * 2.3, 3.6, B, 0.7, 0xa9d3f5));
    },
    () => {
      wall(5.4, 2.8, 0x4b4dc3, sky);
      dome(0, 3, B, 1.8, 0x7b66c9, sky);
      put(3, 0, 3.6, B, 2.7, 2.7, 4, 0xffb45c, 1.35, 0.15);
      pair((s) => tower(s * 3, B, 4.2, 0.26, dark, sky));
      pair((s) => orb(s * 3, 4.6, B, 0.36, sea));
    },
  ];
  return function hall(i, place, tier, accent) {
    if (i === 18 || !shapes[i]) special[place]();
    else shapes[i]();
    // Banners, then a string of lanterns, then gilded urns.
    if (tier >= 2)
      pair((s) => {
        cyl(s * 3.42, 2.3, -2.35, 0.07, 4.5, wood);
        box(s * 3.42, 3.5, -2.27, 0.72, 1.7, 0.06, accent);
        gem(s * 3.42, 2.6, -2.27, 0.26, 0.4, gold);
        orb(s * 3.42, 4.62, -2.35, 0.15, gold);
      });
    if (tier >= 4)
      row(9, (j, k) => orb(j * 0.72, 2.7 + 0.075 * j * j, -2.2 + 0.02, 0.16, k % 2 ? 0xffd98a : 0xff9a6b));
    // Turrets on both sides.
    if (tier >= 5)
      pair((s) => {
        tower(s * 4.2, -3.3, 2.7, 0.42, cream, accent);
        peak(s * 4.2, 3.35, -3.3, 0.55, 1.2, accent);
        tip(s * 4.2, 4.05, -3.3);
      });
    if (tier >= 6)
      pair((s) => {
        cyl(s * 2.55, 0.5, 2.3, 0.2, 0.5, gold);
        ball(s * 2.55, 0.92, 2.3, 0.36, 0.34, 0.36, gold);
        orb(s * 2.55, 1.35, 2.3, 0.3, accent);
      });
  };
}
