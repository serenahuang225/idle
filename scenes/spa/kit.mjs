// Draws thousands of simple shapes quickly. Everything in the game is made of
// these, on the map, in the bungalow, in the mini games and in the icons.
import * as T from "three";
import { baseGeometries, baseIndex } from "./bases.mjs";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const wood = 0x965237,
  honey = 0xe89b58,
  cream = 0xffefcc,
  leaf = 0x348457,
  dark = 0x412b29,
  gold = 0xffbb21,
  pink = 0xff829f,
  white = 0xffffff,
  sea = 0x39ccc7,
  tau = Math.PI * 2;
const geos = [
  new T.SphereGeometry(1, 16, 12),
  new RoundedBoxGeometry(1, 1, 1, 1, 0.1),
  new T.CylinderGeometry(1, 1, 1, 16),
  new T.TorusGeometry(1, 0.039, 8, 56),
  new T.ConeGeometry(1, 1, 20),
  new T.OctahedronGeometry(1),
  new T.DodecahedronGeometry(1),
  // Simpler spheres for small details, chosen by size in put().
  new T.SphereGeometry(1, 12, 8),
  new T.SphereGeometry(1, 8, 6),
  // Smoother cylinder for large round platforms.
  new T.CylinderGeometry(1, 1, 1, 56),
  // Smoother sphere for large domes and clouds.
  new T.SphereGeometry(1, 40, 24),
  // Four-sided roof, turned so its edges face the front.
  new T.ConeGeometry(Math.SQRT2, 1, 4).rotateY(Math.PI / 4),
  // Six-sided stone column.
  new T.CylinderGeometry(1, 1, 1, 6),
];
// Station bases follow, and need far fewer copies.
const BASES = geos.length;
geos.push(...baseGeometries());
const obj = new T.Object3D(),
  paint = new T.Color();
function batches(scene, size, still) {
  return geos.map((geo, k) => {
    const m = new T.InstancedMesh(
      geo,
      new T.MeshStandardMaterial({ roughness: 0.63 }),
      k < BASES ? size : 260,
    );
    m.frustumCulled = false;
    m.castShadow = still;
    m.receiveShadow = true;
    m.count = 0;
    scene.add(m);
    return m;
  });
}
// `still` shapes cast shadows. `live` ones are redrawn every frame.
export function createKit(scene, still = 6500, moving = 2200) {
  const fixed = batches(scene, still, true),
    live = batches(scene, moving, false);
  // Changes a color before it is drawn, when set.
  const look = { tone: null };
let batch = null,
  ox = 0,
  oy = 0,
  oz = 0,
  rot = 0,
  scale = 1,
  cos = 1,
  sin = 0;
function origin(x = 0, y = 0, z = 0, a = 0, s = 1) {
  ox = x;
  oy = y;
  oz = z;
  rot = a;
  scale = s;
  cos = Math.cos(a);
  sin = Math.sin(a);
}
function begin(b) {
  batch = b;
  origin();
  for (const m of b) m.count = 0;
}
function commit() {
  // Send only the slots in use. An empty range would upload the whole buffer.
  for (const m of batch)
    if (m.count)
      for (const a of [m.instanceMatrix, m.instanceColor]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, m.count * a.itemSize);
        a.needsUpdate = true;
      }
}
function put(k, x, y, z, w, h, d, c, a = 0, b = 0, f = 0) {
  if (k === 0) {
    const size = Math.max(w, h, d) * scale;
    if (size < 0.24) k = 8;
    else if (size < 0.65) k = 7;
    else if (size > 1.6) k = 10;
  }
  if (k === 2 && Math.max(w, d) * scale > 1.4) k = 9;
  const m = batch[k];
  if (m.count >= m.instanceMatrix.count) return;
  const n = m.count++;
  obj.position.set(
    ox + scale * (x * cos + z * sin),
    oy + y * scale,
    oz + scale * (-x * sin + z * cos),
  );
  obj.scale.set(w * scale, h * scale, d * scale);
  obj.rotation.set(a, b + rot, f, "YXZ");
  obj.updateMatrix();
  m.setMatrixAt(n, obj.matrix);
  m.setColorAt(n, look.tone ? look.tone(c) : paint.setHex(c));
}
const ball = (...a) => put(0, ...a),
  box = (...a) => put(1, ...a),
  cyl = (x, y, z, r, h, c) => put(2, x, y, z, r, h, r, c),
  ring = (x, y, z, r, c) => put(3, x, y, z, r, r, r, c, Math.PI / 2);
// A flat slab in one of the shapes from bases.mjs.
const slab = (shape, y, r, h, c) => put(BASES + baseIndex(shape), 0, y, 0, r, h, r, c);
function tree(x, z, h, c) {
  cyl(x, h * 0.36, z, 0.14, h * 0.72, wood);
  for (let a = -1; a < 2; a++)
    ball(
      x + a * 0.43,
      h - Math.abs(a) * 0.29,
      z + 0.14 * Math.sin(a),
      0.62,
      0.89,
      0.61,
      a === 0 ? c : c === leaf ? 0x64b645 : c,
    );
}
function flower(x, y, z, c) {
  for (let a = 0; a < 5; a++)
    ball(
      x + 0.15 * Math.sin((a * tau) / 5),
      y,
      z + 0.15 * Math.cos((a * tau) / 5),
      0.14,
      0.12,
      0.14,
      c,
    );
  ball(x, y + 0.07, z, 0.1, 0.11, 0.1, gold);
}
  return {
    fixed, live, look, begin, commit, origin, put, ball, box, cyl, ring, slab, tree, flower,
    show: (on) => [...fixed, ...live].forEach((m) => (m.visible = on)),
  };
}
