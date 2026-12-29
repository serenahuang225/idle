// The rock island under the tower. It is solid all the way around, with one
// opening at the front for the cellar.
import { C, X, tree } from "./parts.mjs";
import { grounds } from "./houses.mjs";
import { END, FLOOR, ROUGH, TOP, profile, rows, scenery } from "./lands.mjs";
import { ROCK, SPREAD, house } from "./style.mjs";
const OPEN = X + 0.15, ACROSS = ROCK.w / 15.6, BACK = ROCK.b / 18.6;
const bump = (a, b) => Math.sin(a * 2.7 + b * 1.3) * 0.5 + Math.sin(a * 6.1 - b * 3.7) * 0.26 + Math.sin(a * 11 + b * 8) * 0.1;
const wide = (y) => profile(y).wide, front = (y) => profile(y).front, back = (y) => profile(y).back;
// Where the front face stands at a given x.
export function face(x, y) {
  const z = front(y), c = (z + back(y)) / 2;
  return c + (z - c) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / wide(y), 6)), 1 / 6);
}
// A point on the skin. `a` runs once around from 0 to 1, starting at the front.
function skin(a, y) {
  let p = (((a % 1) + 1) % 1) * 8, q;
  if (p < 1) q = [p, 1];
  else if (p < 3) q = [1, 2 - p];
  else if (p < 5) q = [4 - p, -1];
  else if (p < 7) q = [-1, p - 6];
  else q = [p - 8, 1];
  const s = Math.pow(q[0] ** 6 + q[1] ** 6, -1 / 6), z = front(y), c = (z + back(y)) / 2;
  return [q[0] * s * wide(y), c + q[1] * s * (z - c), Math.atan2(q[0] ** 5, q[1] ** 5)];
}
const near = [-10, -8.6, -7.2, -6, -OPEN, -3, -1.5, 0, 1.5, 3, OPEN, 6, 7.2, 8.6, 10], ROUND = Math.round(64 * ACROSS);
function point(col, y) {
  let x, z, turn = 0, calm = 1;
  // The front columns draw together where the rock is narrow.
  const pull = Math.min(1, wide(y) / 14);
  if (col < near.length) {
    x = near[col] * pull;
    z = face(x, y);
    // The rock stays flat beside the opening so the frame fits.
    calm = Math.min(1, Math.max(0, Math.max(Math.abs(x) - OPEN, FLOOR - y) / 2.4));
  } else {
    const from = (10 * pull) / wide(y) / 8;
    [x, z, turn] = skin(from + ((1 - 2 * from) * (col - near.length + 1)) / (ROUND + 1), y);
  }
  const out = calm * pull * ROUGH * (0.95 * bump(x * 0.45 + z * 0.21, y * 0.55 + z * 0.3) + 0.2), s = Math.min(1, (TOP - y) / 1.2 + 0.35);
  return [x + Math.sin(turn) * out * s, y + 0.3 * calm * bump(z * 0.5, x * 0.4) * (y < TOP ? 1 : 0), z + Math.cos(turn) * out * s];
}
export function island(k, o) {
  const n = near.length + ROUND, cols = n;
  k.with({ out: 1, t: "rock", id: 0.37 }, () => {
    k.surface((u, v) => point(Math.round(u * cols) % n, rows[Math.round(v * (rows.length - 1))]), cols, rows.length - 1, 0xbeb2b0, {
      uv: [Math.round(16 * ACROSS), 6], two: 1, flip: 1, grad: 0x8fa870, gradY: [3.8, 7],
      skip: (i, j) => i >= 4 && i < 10 && j < 8,
    });
    // Mossy ground on top.
    k.surface((u, v) => {
      const [x, y, z] = point(Math.round(u * cols) % n, TOP), q = 1 - v;
      return [0.5 + (x - 0.5) * q, y + 0.01, -9.2 * BACK + (z + 9.2 * BACK) * q];
    }, cols, 5, 0x7da058, { t: "leaves", uv: [14, 4], two: 1, flip: 1, grad: 0x7da058 });
  });
  // Boulders, mossy ledges and lamps break up the face of the rock.
  for (let i = 0; i < 150 * SPREAD; i++) {
    const y = 5.6 - ((i * 3.77) % Math.min(24, 5 - END)), [x, z, ry] = skin((i * 0.618034) % 1, y), q = 0.5 + ((i * 1.37) % 1.3);
    if (Math.abs(x) < 7.4 && z > -3 && y > -2.4) continue;
    k.ball(x, y, z, q * 1.3, q * 0.8, q * 0.7, [0xb0a6ac, 0x9a929c, 0xc0b4aa][i % 3], { t: "rock", out: 1, ry, rz: 0.3 * Math.sin(i), seg: 9 });
    if (i % 3 === 0) k.ball(x + Math.sin(ry) * 0.1, y + q * 0.55, z + Math.cos(ry) * 0.1, q * 1.15, q * 0.3, q * 0.72, 0x7da058, { t: "leaves", uv: [2, 1], out: 1, ry, grad: 0xb0ca6c, seg: 9 });
  }
  // Waterfalls run off the front corners and down the back, all the way to
  // where the rock ends, and break into foam there.
  for (const [at, y, wide0, rear] of [[-12.2, 6.3, 1.1], [9.6, 6.3, 1.1], [3, 6.3, 2.2, 1]]) {
    const x = at * (house ? SPREAD : at < 0 ? 0.97 : 1), w = wide0 * [1, 2.3, 1.5, 1.5][house];
    // Where the rock leans in, the water falls straight.
    const z = (yy) => { const q = house % 3 ? yy : Math.max(yy, 3); return rear ? back(q) - 1.15 : face(x, q) + 0.95; };
    if (house === 1) {
      // Winter stopped these halfway down: folds of ice with ragged ends.
      for (const [q, dz, c, e] of [[1, 0, 0xc4e2f2, 0.72], [0.7, 0.42, 0xe2f3fb, 0.5], [0.4, 0.75, 0xf4fbff, 0.34]]) {
        const s = rear ? -1 : 1, tall = (y - END) * e;
        k.surface((u, v) => {
          const px = x + (u - 0.5) * (w + 2.6) * q * (1 - 0.18 * v), rag = 0.72 + 0.28 * Math.abs(Math.sin(u * 17 + q * 9)) + 0.1 * Math.sin(u * 47), yy = y + 0.35 * Math.sin(u * Math.PI) - tall * rag * v;
          return [px, yy, z(yy) + s * (-0.55 + dz + (0.75 + 0.2 * Math.sin(u * 26 + v * 2)) * Math.sin(u * Math.PI) ** 0.6 * (1 - 0.75 * v ** 3) + 0.14 * Math.sin(v * 15 + u * 5))];
        }, 44, 16, c, { out: 1, two: 1, g: 0.14, id: 0.44 + dz * 0.1 });
      }
      for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * (w + 2), yy = y - (y - END) * (0.5 + 0.2 * Math.sin(i * 2.3)); k.lathe(x + q, yy - 1.6, z(yy) + (rear ? -0.35 : 0.35), [[0.01, 0], [0.1, 0.9], [0.2, 1.9]], 0xe2f3fb, { out: 1, seg: 7, g: 0.16, raw: 1 }); }
      continue;
    }
    if (house === 3) {
      // Nothing to land on here, so these thin out into spray.
      const tall = rear ? 21 : 17;
      k.surface((u, v) => [x + (rear ? -1 : 1) * (u - 0.5) * w * (1 - 0.93 * v ** 1.6), y + 0.35 * (v < 0.02) - v * tall, z(y) - (v < 0.02 ? (rear ? -1.4 : 1.4) : 0)], 5, 26, 0xa8dce8, { liquid: 1, uv: [1, 3], out: 1, two: 1, g: 0.2 });
      for (const q of [0.55, 0.8, 1]) o.steam.push({ x, y: y - tall * q, z: z(y), size: 1.1, rise: -1.6, n: 6, speed: 0.12, wide: 0.7, a: 0.6 });
      continue;
    }
    k.surface((u, v) => [x + (rear ? -1 : 1) * (u - 0.5) * (w + v * 1.3), y + 0.35 * (v < 0.02) - v * (y - END), z(y - v * (y - END)) - (v < 0.02 ? (rear ? -1.4 : 1.4) : 0)], 5, 34, 0x8fc4cc, { liquid: 1, uv: [1, 4], out: 1, two: 1, g: 0.12 });
    for (let i = 0; i < 9; i++) k.ball(x + (i / 8 - 0.5) * (w + 2.6), END + 0.12 * (i % 3), z(END) + (rear ? -1 : 1) * 0.3 * (i % 2), 0.62, 0.4, 0.55, 0xe4f4f2, { g: 0.12, out: 1, seg: 9 });
    o.steam.push({ x, y: END + 0.6, z: z(END), size: 1.6, rise: 1.6, n: 8, speed: 0.16, wide: w + 1, a: 0.7 });
  }
  scenery(k, o);
  if (house) grounds(k, o, { face, TOP, END });
  for (const [x0, z0, h, c, t, b] of [[-13.6, -5.4, 4.6, 0x3f7560, 0x9ec28a, -0.6], [-12.6, -9.5, 5, 0xd9583c, 0xffb25a, -0.4], [-8, -12, 4.6, 0xe08a9a, 0xffe3dc, 0.3], [-10.4, -15.6, 5, 0x5d8a5b, 0xb5cf7c, -0.4], [-2, -17, 3.4, 0xd9583c, 0xffb25a, 0.2], [14.6, -4.6, 4.4, 0x3f7560, 0x9ec28a, 0.6], [14.4, -13.4, 4.8, 0xe08a9a, 0xffe3dc, 0.4], [9.4, -17.2, 3.4, 0x3f7560, 0x9ec28a, 0.3]]) tree(k, x0 * ACROSS, TOP - 0.1, z0 * BACK, h * (house ? 1.2 : 1), c, { bend: b, out: 1, top: t });
}
