// Floor-space rules shared by the editor and the furnished scene.
import { Kit } from "./kit.mjs";
import { ground, room, cellCenter } from "./path.mjs";
import { house } from "./style.mjs";

const dimensions = new Map();
const seats = [0.93, 0.92, 0.72, 0.92];
const measure = (draw, id, angle) => {
  const key = id + ":" + angle;
  if (dimensions.has(key)) return dimensions.get(key);
  const model = new Kit();
  model.at(0, 0, 0, angle, 1, () => draw(model, id));
  let left = 0,
    right = 0,
    back = 0,
    front = 0,
    bottom = Infinity;
  for (let j = 0; j < model.p.length; j += 3) {
    left = Math.min(left, model.p[j]);
    right = Math.max(right, model.p[j]);
    bottom = Math.min(bottom, model.p[j + 1]);
    back = Math.min(back, model.p[j + 2]);
    front = Math.max(front, model.p[j + 2]);
  }
  const bounds = { left, right, back, front, bottom };
  if (dimensions.size > 512) dimensions.clear();
  dimensions.set(key, bounds);
  return bounds;
};
export const plans = new Map();
export function planFloor(k, o, i, wing, finish) {
  const { mid = 0, scale = 1, from = 0, place = 0 } = wing || {};
  let kit = k;
  if (wing) {
    const p = k.p.slice(from * 3);
    for (let j = 0; j < p.length; j += 3) {
      p[j] = (p[j] - mid) / scale;
      p[j + 1] /= scale;
      p[j + 2] /= scale;
    }
    const ix = [];
    for (let j = k.ix.length - 3; j >= 0 && k.ix[j] >= from; j -= 3)
      ix.push(k.ix[j] - from, k.ix[j + 1] - from, k.ix[j + 2] - from);
    kit = { p, ix, move: k.move.slice(from * 4) };
  }
  const map = ground([[kit, 0]], -4.5, false, [], true);
  const fixed = [...o.seats, ...o.queue, ...o.work, ...o.stand]
    .filter((s) => (s.y || 0) < 1.5)
    .map((s) => ({ x: (s.x - mid) / scale, z: s.z / scale }));
  const plan = { map, fixed, side: !!wing, base: finish?.floor ? 0.065 : 0, mid, scale };
  plans.set(i + ":" + place, plan);
  return plan;
}
const gap = (r, x, z) => Math.hypot(Math.max(0, r.l - x, x - r.r), Math.max(0, r.b - z, z - r.f));
const overlaps = (a, b) => a.l < b.r + 0.07 && a.r > b.l - 0.07 && a.b < b.f + 0.07 && a.f > b.b - 0.07;
// Flood the walking lane from the lift. A drop cannot trap a previous approach
// or cut the room off from its entrance. Side rooms have their own residents.
function access(plan, taken, box) {
  if (plan.side) return () => true;
  const w = 46,
    h = 33,
    open = new Uint8Array(w * h),
    queue = new Uint16Array(w * h);
  const boxes = [...taken.map((t) => t.box), box];
  const index = (x, z) => Math.round((x + 4.4) * 5) + w * Math.round((-z - 0.4) * 5);
  for (let j = 0; j < open.length; j++) {
    const x = (j % w) * 0.2 - 4.4,
      z = -0.4 - Math.floor(j / w) * 0.2;
    if (room(plan.map, x, z) < 0.19) continue;
    open[j] = 1;
    for (const b of boxes)
      if (x > b.l - 0.28 && x < b.r + 0.28 && z > b.b - 0.28 && z < b.f + 0.28) {
        open[j] = 0;
        break;
      }
  }
  let head = 0,
    tail = 0;
  function visit(j) {
    if (open[j] === 1) {
      open[j] = 2;
      queue[tail++] = j;
    }
  }
  for (let j = 0; j < 12; j++) visit(j * w + w - 1);
  while (head < tail) {
    const j = queue[head++];
    if (j % w) visit(j - 1);
    if (j % w < w - 1) visit(j + 1);
    visit(j - w);
    visit(j + w);
  }
  return (x, z) => open[index(x, z)] === 2;
}
function fit(plan, taken, shape, x, z, angle) {
  const box = { l: x + shape.left, r: x + shape.right, b: z + shape.back, f: z + shape.front };
  if (box.l < -4.23 || box.r > 4.18 || box.f > -0.13 || box.b < (plan.side ? -4.36 : -6.33)) return;
  if (taken.some((t) => overlaps(box, t.box) || gap(box, ...t.approach) < 0.39)) return;
  if (plan.fixed.some((p) => gap(box, p.x, p.z) < 0.43)) return;
  for (let X = box.l; X <= box.r + 0.08; X += 0.08)
    for (let Z = box.b; Z <= box.f + 0.08; Z += 0.08)
      if (room(plan.map, Math.min(X, box.r), Math.min(Z, box.f)) < 0.095) return;
  const reaches = access(plan, taken, box);
  if (taken.some((t) => !reaches(...t.approach))) return;
  // Reserve an accessible spot for getting on and off, even if later pieces are added.
  for (const turn of [0, 1, -1, 2]) {
    const a = angle + (turn * Math.PI) / 2,
      dx = Math.sin(a),
      dz = Math.cos(a);
    const d =
      Math.min(
        Math.abs((dx > 0 ? shape.right : shape.left) / (dx || 1e-8)),
        Math.abs((dz > 0 ? shape.front : shape.back) / (dz || 1e-8)),
      ) + 0.51;
    const px = x + d * dx,
      pz = z + d * dz;
    if (px < -4 || px > 4.15 || pz > -0.4 || pz < (plan.side ? -4 : -6.3) || room(plan.map, px, pz) < 0.32) continue;
    if (
      !reaches(px, pz) ||
      taken.some((t) => gap(t.box, px, pz) < 0.39 || Math.hypot(t.approach[0] - px, t.approach[1] - pz) < 0.82) ||
      plan.fixed.some((p) => Math.hypot(p.x - px, p.z - pz) < 0.5)
    )
      continue;
    return { box, approach: [px, pz] };
  }
}
export function resolve(plan, r, draw) {
  const placed = [],
    poses = r.items.map(() => null),
    missing = [];
  // Resolve older pieces first. Keep this order across edits, saves and scene rebuilds
  // so a chair's reserved approach stays on the same side after a reload.
  const rank = (n) => r.poses?.[n]?.rank ?? n;
  const order = r.items.map((_, n) => n).sort((a, b) => rank(a) - rank(b));
  for (const n of order) {
    const id = r.items[n];
    if (!id) continue;
    const p = r.poses?.[n] || { x: 0, z: -1, angle: 0 },
      ry = (p.angle * Math.PI) / 180;
    const shape = measure(draw, id, ry);
    const height = id === 1 ? 0.93 : id === 106 ? seats[house] : 0;
    let x = p.x,
      z = p.z,
      found = fit(plan, placed, shape, x, z, ry);
    if (!found) {
      const candidates = [];
      for (let a = -39; a <= 39; a += 2)
        for (let b = -2; b >= (plan.side ? -40 : -60); b -= 2)
          candidates.push([(x - a / 10) ** 2 + (z - b / 10) ** 2, a / 10, b / 10]);
      // An arrow button keeps going its own way past whatever is in the road.
      if (p.push) {
        const [dx, dz] = p.push;
        for (const c of candidates) {
          const on = (c[1] - x) * dx + (c[2] - z) * dz;
          c[0] = on < 0 ? c[0] + 1e4 : on * on + 6 * (c[0] - on * on);
        }
      }
      candidates.sort((a, b) => a[0] - b[0]);
      for (const [, tx, tz] of candidates) {
        found = fit(plan, placed, shape, tx, tz, ry);
        if (found) {
          x = tx;
          z = tz;
          break;
        }
      }
    }
    if (!found) {
      missing.push(n);
      continue;
    }
    const y = plan.base - shape.bottom;
    poses[n] = { x, y, z, angle: p.angle, mount: 0, rank: placed.length };
    placed.push({ ...found, x, y, z, ry, id, n, custom: true, chair: height > 0, lift: y + height * 0.76 - 0.11 });
  }
  if (plan.side && placed.length) {
    // Overlay the placed furniture on the wing's static clearance field.
    const far = plan.map.far.slice();
    for (let i = 0; i < far.length; i++) {
      const [x, z] = cellCenter(i);
      for (const t of placed) far[i] = Math.min(far[i], gap(t.box, x, z));
    }
    plan.walk = { far };
  }
  return { placed, poses, missing };
}
