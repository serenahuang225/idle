// The ground shapes stations stand on, seen from above. Each is an outline
// given as a distance from the center for every angle, where 0 is the front.
import * as T from "three";
const tau = Math.PI * 2;
// A straight-sided shape with soft corners.
const sided = (n, turn = 0, soft = 0.06) => (a) => {
  const part = tau / n,
    u = ((((a - turn) % part) + part) % part) - part / 2;
  const flat = Math.cos(part / 2) / Math.cos(u);
  return Math.min(flat, 1 - soft) * 1.06;
};
const squarish = (w, d, n) => (a) =>
  (Math.abs(Math.sin(a) / w) ** n + Math.abs(Math.cos(a) / d) ** n) ** (-1 / n);
export const outlines = {
  square: squarish(0.95, 0.95, 7),
  wide: squarish(1.1, 0.9, 2.8),
  hexagon: sided(6, Math.PI / 6),
  octagon: sided(8, 0),
  // Eight round petals.
  flower: (a) => 0.89 + 0.18 * Math.abs(Math.cos(a * 4)) ** 0.7,
  // Eight pointed petals.
  lotus: (a) => 0.87 + 0.22 * (1 - Math.abs(Math.sin(a * 4))) ** 1.15,
  scallop: (a) => 0.95 + 0.09 * Math.abs(Math.cos(a * 9)) ** 0.8,
  cloud: (a) => 0.86 + 0.2 * Math.abs(Math.cos(a * 2.5)) ** 0.55,
  pebble: (a) => 0.97 + 0.055 * Math.sin(2 * a + 0.5) + 0.055 * Math.sin(3 * a + 1.9) + 0.02 * Math.sin(5 * a),
  rock: (a) => sided(7, 0.2, 0.02)(a) * (1 + 0.04 * Math.sin(a * 2 + 1)),
  star: (a) => 0.86 + 0.23 * (1 - Math.abs(Math.sin(a * 3))),
  // A square with its corners cut in.
  cross: (a) => {
    const u = Math.abs(Math.sin(a)),
      v = Math.abs(Math.cos(a)),
      bar = (x, y) => Math.min(1.02 / Math.max(u * x + v * y, 1e-6), 0.74 / Math.max(u * y + v * x, 1e-6));
    return Math.max(bar(1, 0), bar(0, 1));
  },
  circle: () => 1,
};
const bend = (radius) => {
  const shape = new T.Shape(),
    n = 144;
  for (let j = 0; j <= n; j++) {
    const a = (j / n) * tau,
      r = radius(a) - 0.02;
    shape[j ? "lineTo" : "moveTo"](r * Math.sin(a), -r * Math.cos(a));
  }
  // A small bevel catches the light along the top edge.
  const geo = new T.ExtrudeGeometry(shape, { depth: 0.84, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.08, bevelSegments: 2, steps: 1 });
  geo.translate(0, 0, -0.42);
  geo.rotateX(-Math.PI / 2);
  return geo;
};
const names = Object.keys(outlines);
export const baseGeometries = () => names.map((name) => bend(outlines[name]));
export const baseIndex = (name) => names.indexOf(name);
// Every station has its own ground. The house special changes with the resort.
const shapes = [
  "circle", "square", "octagon", "hexagon", "flower", "cross", "cloud", "wide", "square",
  "wide", "pebble", "scallop", "lotus", "square", "hexagon", "star", "cloud", "rock",
];
const special = ["octagon", "pebble", "hexagon", "cross", "star", "scallop", "cloud", "circle"];
export const shapeOf = (i, place) => shapes[i] || special[place];
