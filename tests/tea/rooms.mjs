import { furnishRoom, drawPiece } from "../../scenes/tea/atelier.mjs";
import { plans, resolve } from "../../scenes/tea/layout.mjs";
import { ground, room as clearance, route } from "../../scenes/tea/path.mjs";
// Every milestone must change its room, and every seat must be on the floor.
// Checks one teahouse per run: HOUSE=0, 1, 2 or 3.
import assert from "node:assert/strict";
import { Kit } from "../../scenes/tea/kit.mjs";
import { HEIGHTS, arm, roof, rooms, scaffold } from "../../scenes/tea/rooms.mjs";
import { RARE, STAFF, cast, kinds, outfit } from "../../scenes/tea/cast.mjs";
import { house, spans } from "../../scenes/tea/style.mjs";
import { parts, seen } from "../../scenes/tea/outside.mjs";
import { island } from "../../scenes/tea/island.mjs";
import { leaf } from "../../scenes/tea/front.mjs";
import { X, Z } from "../../scenes/tea/parts.mjs";
import content from "../../tea/content.js";
import wonders from "../../tea/wonders.js";
assert.equal(rooms.length, content.rooms.length);
assert.equal(HEIGHTS.length, rooms.length);
assert.equal(STAFF, content.helpers.length);
assert.equal(RARE - STAFF, content.guests.length);
assert.equal(kinds.length - RARE, wonders.rares.length);
const spots = () => ({ lamps: [], steam: [], seats: [], stand: [], work: [], queue: [], pile: null });
let most = 0;
rooms.forEach((room, i) => {
  let last;
  for (let s = 0; s <= 6; s++) {
    const k = new Kit(),
      o = spots();
    room(k, s, o);
    assert.ok(k.p.every(Number.isFinite) && k.n.every(Number.isFinite), "room " + i + " has broken shapes");
    const look = k.p.length + ":" + k.p.reduce((a, b) => a + Math.abs(b), 0).toFixed(1);
    assert.notEqual(look, last, content.upgrades[i][s - 1] + " changes nothing");
    last = look;
    most = Math.max(most, k.p.length / 3);
    for (const p of o.seats) assert.ok(Math.abs(p.x) < X && p.z < 0 && p.z > Z, "a seat is outside room " + i);
    for (const w of o.work) assert.ok(cast[w.kind], w.kind);
  }
});
// Every side room has a place on its wing, and nothing is left without one.
const { sides } = content.places[house],
  taken = sides.map(([, floor, place]) => floor + ":" + place);
const places = Array.from({ length: 10 }, (_, i) =>
  [-1, 1].flatMap((side) => spans(i, side).map((x) => i + ":" + x.place)),
).flat();
assert.deepEqual([...taken].sort(), [...places].sort());
// Each repair to a side room shows.
sides.forEach(([name, floor, place, kind]) => {
  let last;
  for (let level = 0; level <= 5; level++) {
    const k = new Kit();
    arm(
      k,
      spots(),
      floor,
      Math.sign(place),
      sides.filter((s) => s[1] === floor).map((s) => ({ place: s[2], level: s[2] === place ? level : 0, kind: s[3] })),
    );
    assert.ok(k.p.every(Number.isFinite) && k.c.every(Number.isFinite));
    const look = k.p.length + ":" + k.c.reduce((a, b) => a + b, 0).toFixed(1);
    assert.notEqual(look, last, name + " looks the same at level " + level);
    last = look;
  }
});
for (const kind of kinds) {
  const k = new Kit();
  cast[kind].make(k);
  if (kinds.indexOf(kind) < STAFF)
    for (const rank of [5, 10]) {
      const w = outfit(kind, k, rank);
      assert.ok(w.p.length && w.p.every(Number.isFinite), kind + " has nothing to wear");
    }
  assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 14000, kind + " is too heavy or broken: " + k.p.length / 3);
}
for (let i = 0; i < 10; i++)
  for (const s of [-1, 1]) {
    const k = new Kit();
    leaf(k, spots(), s, i, HEIGHTS[i]);
    assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 90000, "front " + i + ": " + k.p.length / 3);
  }
for (let i = 1; i < 10; i++)
  for (const part of parts) {
    const k = new Kit();
    part(k, spots(), i, HEIGHTS[i]);
    assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 150000, "outside of " + i + ": " + k.p.length / 3);
  }
// From the front you see rooms, from behind only the back wall.
// The inn's towers also have walls facing each other across the gap.
const gap = (...walls) => (house === 3 ? walls : []);
assert.equal(parts.length, house === 3 ? 6 : 4);
assert.deepEqual(seen(5, { x: 0, z: 40 }), { parts: [true, false, false, false, ...gap(false, true)], rooms: true });
assert.deepEqual(seen(5, { x: 0, z: -40 }), { parts: [true, false, false, true, ...gap(false, true)], rooms: false });
assert.deepEqual(seen(5, { x: 40, z: -2 }).parts, [true, true, false, false, ...gap(true, false)]);
const rock = new Kit();
island(rock, spots());
assert.ok(rock.p.every(Number.isFinite));
for (let i = 1; i < 10; i++) scaffold(new Kit(), spots(), i);
for (let i = 1; i < 10; i++) roof(new Kit(), spots(), i);
console.log(
  content.places[house].name +
    ": rooms change at every milestone; the largest has " +
    Math.round(most / 1000) +
    "k points",
);

// Three pieces requested at exactly the same floating point, including a rotated seat.
const decor = { items: [1, 2, 106], poses: Array(3).fill({ x: 0, y: 5, z: -2, angle: 15 }) };
function checkObjects(objects, label) {
  assert.ok(objects?.length >= 1, label);
  for (const item of objects) {
    assert.ok(item.y <= 0.01 && item.y > -0.3, label + " is grounded");
    const a = item.box;
    assert.ok(a.l >= -4.23 && a.r <= 4.18 && a.f <= -0.13, label + " within walls");
    for (const t of objects) {
      const b = t.box,
        [x, z] = item.approach;
      assert.ok(x < b.l || x > b.r || z < b.b || z > b.f, label + " clear approach");
      if (item !== t) assert.ok(a.l > b.r || b.l > a.r || a.b > b.f || b.b > a.f, label + " collision");
    }
  }
}
rooms.forEach((room, i) => {
  const k = new Kit(),
    o = spots();
  room(k, 3, o, [], house, true);
  furnishRoom(k, i, decor, false, 0, false, false, o);
  checkObjects(o.objects, "floor " + i);
  if (spans(i, 1).length) {
    const wing = spots();
    arm(new Kit(), wing, i, 1, [{ place: 1, kind: 1, level: 4, decor }]);
    checkObjects(wing.wingObjects, "side " + i);
  }
});

// Try placing two identical pieces on top of one another at every rotation.
const empty = new Kit();
furnishRoom(empty, 0, { items: [], editing: true }, false, 0);
const plan = plans.get("0:0");
let count = 0;
for (const id of [1, 2, 3, 4, 5, 6, ...Array.from({ length: 12 }, (_, i) => 100 + i)])
  for (let angle = 0; angle < 360; angle += 15) {
    const poses = [
      { angle, x: 0, y: 4, z: -3.2 },
      { angle, x: 0, y: 2, z: -3.2 },
    ];
    const a = resolve(plan, { items: [id, id], poses }, drawPiece);
    assert.equal(a.placed.length, 2);
    const [left, right] = a.placed.map((t) => t.box);
    assert.ok(left.r < right.l || left.l > right.r || left.b > right.f || left.f < right.b);
    const k = new Kit();
    k.at(a.poses[0].x, a.poses[0].y, a.poses[0].z, (angle * Math.PI) / 180, 1, () => drawPiece(k, id));
    let min = Infinity;
    for (let j = 1; j < k.p.length; j += 3) min = Math.min(min, k.p[j]);
    assert.ok(Math.abs(min) < 0.0001, String([id, angle, min]));
    count++;
  }
const map = ground([], -4.45, false, [{ box: { l: -1, r: 1, b: -4, f: -2 } }]);
let x = -3,
  z = -3;
const way = route(map, x, z, 3, -3);
assert.ok(way.length > 1);
for (const [u, v] of way) {
  for (let j = 0; j < 50; j++) assert.ok(clearance(map, x + ((u - x) * j) / 50, z + ((v - z) * j) / 50) > 0);
  x = u;
  z = v;
}
console.log(house, count, "placements and reroute passed");
