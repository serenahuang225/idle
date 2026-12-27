import assert from "node:assert/strict";
import game from "../../spa/game.js";
import save from "../../spa/save.js";
const { initial, restore, advance, visit, buy, services } = game;
const { loadSave, writeSave } = save;
const copy = (x) => JSON.parse(JSON.stringify(x));

// Valid progress survives a save and load unchanged, including other resorts.
let g = restore({ ...initial, stamp: 0, cash: 1e9 });
for (let i = 1; i < 6; i++) g = buy(g, i);
g = advance(visit({ ...advance(g, 200000), stars: 99 }, 1), 260000);
assert.deepEqual(restore(copy(g)), g);

// Any single missing or invalid field still gives a playable game.
const junk = [undefined, null, -1, 1.5, 999, "x", NaN, [], [null], {}, { 0: 1 }];
for (const key of Object.keys(g))
  for (const value of junk) {
    const x = restore({ ...copy(g), [key]: value }),
      label = key + " = " + JSON.stringify(value);
    const later = advance(x, x.stamp + 60000);
    assert.ok(later.cash > x.cash, label);
    assert.ok(later.active[later.selected], label);
    assert.ok(later.levels[0] >= 1, label);
    assert.equal(later.staff.length, 5, label);
  }

// A clock moved back does not freeze the game, and tapping still works.
const ahead = restore({ ...initial, stamp: 1e9 });
const back = advance(ahead, 1000);
assert.equal(back.stamp, 1000);
assert.ok(advance(back, 61000).cash > ahead.cash);
assert.equal(advance(ahead, 1000, true).stamp, 1000);

function memory(data = {}) {
  return {
    data,
    getItem: async (k) => data[k] ?? null,
    setItem: async (k, v) => void (data[k] = v),
  };
}
const good = JSON.stringify(g);
let s = memory();
assert.equal((await loadSave(s)).status, "new");
await writeSave(s, g, true);
assert.equal(s.data.snooze1, good);
assert.equal(s.data["snooze1-backup"], good);
assert.deepEqual((await loadSave(s)).state, g);

for (const bad of ["{", "", "null", "[]", "7", "{}"]) {
  s = memory({ snooze1: bad, "snooze1-backup": good });
  let r = await loadSave(s);
  assert.equal(r.status, "recovered", bad);
  assert.deepEqual(r.state, g);
  assert.equal(s.data["snooze1-damaged"], bad);
  s = memory({ snooze1: bad });
  r = await loadSave(s);
  assert.equal(r.status, "damaged", bad);
  assert.equal(s.data["snooze1-damaged"], bad);
}

// Storage that cannot be read must never be overwritten.
const broken = { getItem: () => Promise.reject(Error("no")) };
const r = await loadSave(broken);
assert.equal(r.status, "unavailable");
assert.equal(r.writable, false);
// A brief failure is retried.
let calls = 0;
s = memory({ snooze1: good });
const flaky = {
  ...s,
  getItem: (k) => (calls++ ? s.getItem(k) : Promise.reject(Error("busy"))),
};
assert.equal((await loadSave(flaky)).status, "loaded");
assert.equal(services.length, 19);
// Bulk buying matches buying one at a time, and never overspends.
let one = restore({ ...initial, stamp: 0, cash: 5000 });
const ten = game.bulk(one, 0, 10);
const many = game.buyMany(one, 0, 10);
for (let n = 0; n < 10; n++) one = buy(one, 0);
assert.deepEqual(many, one);
assert.equal(many.cash, 5000 - ten.price);
const most = game.buyMany(many, 0, Infinity);
assert.ok(most.cash >= 0 && most.cash < game.cost(most, 0));
const poor = { ...many, cash: 0 };
assert.equal(game.buyMany(poor, 0, Infinity), poor);
assert.equal(game.bulk({ ...many, levels: many.levels.map(() => 48) }, 0, 10).n, 2);

// Arranging without the map always lands on a valid spot.
let room = restore({ ...initial, stamp: 0, cash: 1e9 });
for (let i = 1; i < 6; i++) room = buy(room, i);
for (let place = 0; place < 8; place++) {
  let x = restore({ ...copy(room), place, highest: 7, cash: 1e30 });
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]])
    x = game.nudge(x, 1, dx, dz);
  assert.ok(x.positions[1], "resort " + place);
  for (let n = 0; n < 12; n++) x = game.addOrnament(x, n % 6);
  assert.equal(x.decor.length, 12, "resort " + place);
  assert.deepEqual(restore(copy(x)), x);
}
assert.equal(game.nudge(room, 9, 1, 0), room);

// Layouts from when the world was smaller spread out once, and only once.
{
  const { WIDE } = await import("../../spa/trails.mjs");
  const old = { ...game.initial, levels: game.services.map((_, i) => Number(i < 6)), decor: [{ kind: 1, x: -20, z: 10 }] };
  delete old.land;
  const now = game.restore(old);
  assert.equal(now.land, WIDE);
  assert.deepEqual(now.decor, [{ kind: 1, x: -20 * WIDE, z: 10 * WIDE }]);
  const again = game.restore(JSON.parse(JSON.stringify(now)));
  assert.deepEqual(again.decor, now.decor);
  assert.deepEqual(again.positions, now.positions);
}
console.log("Saves load, recover and survive clock changes.");
