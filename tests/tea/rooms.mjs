// Every milestone must change its room, and every seat must be on the floor.
// Checks one teahouse per run: HOUSE=0, 1 or 2.
import assert from "node:assert/strict";
import { Kit } from "../../scenes/tea/kit.mjs";
import { HEIGHTS, arm, roof, rooms, scaffold } from "../../scenes/tea/rooms.mjs";
import { STAFF, cast, kinds, outfit } from "../../scenes/tea/cast.mjs";
import { house, spans } from "../../scenes/tea/style.mjs";
import { parts, seen } from "../../scenes/tea/outside.mjs";
import { island } from "../../scenes/tea/island.mjs";
import { leaf } from "../../scenes/tea/front.mjs";
import { X, Z } from "../../scenes/tea/parts.mjs";
import content from "../../tea/content.js";
assert.equal(rooms.length, content.rooms.length);
assert.equal(HEIGHTS.length, rooms.length);
assert.equal(STAFF, content.helpers.length);
assert.equal(kinds.length - STAFF, content.guests.length);
const spots = () => ({ lamps: [], steam: [], seats: [], stand: [], work: [], queue: [], pile: null });
let most = 0;
rooms.forEach((room, i) => {
  let last;
  for (let s = 0; s <= 6; s++) {
    const k = new Kit(), o = spots();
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
const { sides } = content.places[house], taken = sides.map(([, floor, place]) => floor + ":" + place);
const places = Array.from({ length: 10 }, (_, i) => [-1, 1].flatMap((side) => spans(i, side).map((x) => i + ":" + x.place))).flat();
assert.deepEqual([...taken].sort(), [...places].sort());
// Each repair to a side room shows.
sides.forEach(([name, floor, place, kind]) => {
  let last;
  for (let level = 0; level <= 5; level++) {
    const k = new Kit();
    arm(k, spots(), floor, Math.sign(place), sides.filter((s) => s[1] === floor).map((s) => ({ place: s[2], level: s[2] === place ? level : 0, kind: s[3] })));
    assert.ok(k.p.every(Number.isFinite) && k.c.every(Number.isFinite));
    const look = k.p.length + ":" + k.c.reduce((a, b) => a + b, 0).toFixed(1);
    assert.notEqual(look, last, name + " looks the same at level " + level);
    last = look;
  }
});
for (const kind of kinds) {
  const k = new Kit();
  cast[kind].make(k);
  if (kinds.indexOf(kind) < STAFF) for (const rank of [5, 10]) { const w = outfit(kind, k, rank); assert.ok(w.p.length && w.p.every(Number.isFinite), kind + " has nothing to wear"); }
  assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 14000, kind + " is too heavy or broken: " + k.p.length / 3);
}
for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
  const k = new Kit();
  leaf(k, spots(), s, i, HEIGHTS[i]);
  assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 90000, "front " + i + ": " + k.p.length / 3);
}
for (let i = 1; i < 10; i++) for (const part of parts) {
  const k = new Kit();
  part(k, spots(), i, HEIGHTS[i]);
  assert.ok(k.p.every(Number.isFinite) && k.p.length / 3 < 150000, "outside of " + i + ": " + k.p.length / 3);
}
// From the front you see rooms, from behind only the back wall.
assert.deepEqual(seen(5, { x: 0, z: 40 }), { parts: [true, false, false, false], rooms: true });
assert.deepEqual(seen(5, { x: 0, z: -40 }), { parts: [true, false, false, true], rooms: false });
assert.deepEqual(seen(5, { x: 40, z: -2 }).parts, [true, true, false, false]);
const rock = new Kit();
island(rock, spots());
assert.ok(rock.p.every(Number.isFinite));
for (let i = 1; i < 10; i++) scaffold(new Kit(), spots(), i);
for (let i = 1; i < 10; i++) roof(new Kit(), spots(), i);
console.log(content.places[house].name + ": rooms change at every milestone; the largest has " + Math.round(most / 1000) + "k points");
