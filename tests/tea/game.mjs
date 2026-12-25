import assert from "node:assert/strict";
import game from "../../tea/game.js";
import content from "../../tea/content.js";
const { initial, restore, advance, build, upgrade, bulk, affordable, cost, hire, assign, blend, pour, ring, claim, goal, goals, answer, serve, canServe, income, flow, rate, slowest, open, stage, friend, BELL, BELL_REST, AWAY, SIDE_MAX, TRAIN_MAX, bellTime, fix, sideCost, train, trainCost, worth, fee, blendCost } = game;
const { rooms, helpers, guests, blends, pairs, upgrades, TIERS, leaves, sides, sideKinds, talents, lessons } = content;
const start = restore({ ...initial, stamp: 0 }), rich = { ...start, cash: 1e30 };
// Tables line up.
assert.equal(blends.length, pairs.length);
assert.equal(new Set(blends).size, blends.length);
assert.ok(upgrades.length === rooms.length && upgrades.every((u) => u.length === TIERS.length));
assert.ok(helpers.every((h) => rooms[h[3]]) && new Set(helpers.map((h) => h[3])).size === helpers.length);
assert.ok(guests.every((v) => blends[v[3]]));
// Actions that are not allowed return the same state.
const poor = { ...start, cash: 0 };
for (const next of [build(poor), upgrade(poor, 1), upgrade(rich, 5), hire(poor, 0), assign(rich, 0, 1), blend(rich, 0, 1), pour(rich, 3), claim(start), serve(start), answer(start, 1)])
  assert.ok(next === poor || next === rich || next === start);
// Floors open in order, up to ten.
let g = rich;
for (let i = 2; i < 10; i++) {
  g = build(g);
  assert.equal(open(g), i + 1);
  assert.ok(income(g) > 0);
}
assert.equal(build(g), g);
// The slowest step sets the pace, and only fixing that step helps.
const s = slowest(g), other = [0, 1, 2, 3].find((i) => i !== s && rate(g, i) > rate(g, s));
assert.equal(flow(g), rate(g, s));
assert.equal(flow(upgrade(g, other)), flow(g));
assert.ok(flow(upgrade(g, s)) > flow(g));
// Buying in bulk costs the same as one at a time.
let one = g;
for (let n = 0; n < 7; n++) one = upgrade(one, 3);
const seven = bulk(g, 3, 7).price;
assert.equal(seven, Array.from({ length: 7 }, (_, n) => cost(g, 3, 1 + n)).reduce((a, b) => a + b));
assert.deepEqual(one.levels, upgrade(g, 3, 7).levels);
const tight = { ...g, cash: seven };
assert.equal(affordable(tight, 3).count, 7);
assert.equal(upgrade(tight, 3, 7).cash, 0);
assert.equal(upgrade(g, 3, 500).levels[3], 100);
assert.equal(stage(100), 6);
// Helpers swap places, never share a room.
let h = hire(hire(g, 0), 1);
assert.deepEqual(h.helpers.slice(0, 2), [0, 3]);
h = assign(h, 0, 3);
assert.deepEqual(h.helpers.slice(0, 2), [3, 0]);
assert.ok(income(hire(g, 1)) > income(g));
// Blends need the leaves, and each pair is found once.
let b = blend(g, 1, 0);
assert.deepEqual([b.known, b.tea], [[0], 0]);
assert.equal(blend(b, 0, 1), b);
assert.equal(blend({ ...rich, levels: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0] }, 0, 7).known.length, 0);
for (let y = 1; y < leaves.length; y++) for (let x = 0; x < y; x++) b = blend(b, x, y);
assert.equal(b.known.length, 28);
// Cozy, bright, calm and lucky teas each do what they say.
const plain = pour(b, 3);
assert.ok(income(pour(b, 0)) > income(plain));
assert.ok(flow(pour(b, 1)) > flow(plain));
const night = (t) => { const q = { ...pour(b, t), cash: 0 }; return advance(q, 3600e3).cash - q.cash; };
assert.ok(night(2) > night(3) * 1.45);
// Every new tea costs a minute of income, however many you know, and later ones are worth more.
assert.ok(Math.abs(blendCost(b) / income(b) - 60) < 0.01 && Math.abs(blendCost(g) / income(g) - 60) < 0.01);
assert.ok(blends.every((_, n) => !n || worth(n) > worth(n - 1)));
assert.ok(income(pour({ ...b, tea: 0 }, 24)) > income({ ...b, tea: 0 }));
// Side rooms need their floor, cost more each time, and each kind does its job.
assert.equal(new Set(sides.map((s) => s[1] + ":" + s[2])).size, sides.length);
assert.ok(sides.every((s) => rooms[s[1]] && sideKinds[s[3]]));
assert.equal(fix(rich, 1), rich);
assert.equal(fix({ ...g, cash: 0 }, 0).sides[0], 0);
const well = { ...helpers.reduce((q, _, j) => hire(q, j), { ...b, cash: 1e30 }), cash: 1e40 };
sides.forEach(([name, floor, , kind], k) => {
  let q = well, price = 0;
  for (let n = 0; n < SIDE_MAX; n++) { assert.ok(sideCost(q, k) > price); price = sideCost(q, k); q = fix(q, k); }
  assert.equal(q.sides[k], SIDE_MAX);
  assert.equal(fix(q, k), q);
  if (kind < 4) assert.ok(rate(q, [3, 1, 2, 0][kind]) > rate(well, [3, 1, 2, 0][kind]) * 1.39, name);
  else if (kind === 5) assert.ok(fee(q, floor) > fee(well, floor) * 1.7, name);
  else assert.ok(income(q) > income(well), name);
});
// Training costs more each level, stops at ten, and teaches two talents.
assert.equal(train(rich, 0), rich);
assert.ok(lessons.length === helpers.length && lessons.every((l) => l.length === 2 && l[0] !== l[1] && l.every((t) => talents[t])));
let pupil = well, paidFor = 0;
for (let n = 1; n < TRAIN_MAX; n++) { assert.ok(trainCost(pupil, 0) > paidFor); paidFor = trainCost(pupil, 0); const was = income(pupil); pupil = train(pupil, 0); assert.ok(income(pupil) >= was); }
assert.equal(train(pupil, 0), pupil);
assert.equal(bellTime(pupil), BELL + 5);
assert.equal(bellTime(assign(pupil, 0, -1)), BELL); // only while working
const saver = { ...well, trained: helpers.map(() => 5) };
assert.ok(cost(saver, 6) < cost(well, 6));
// The bell triples income for its time, then rests.
const small = restore({ ...initial, stamp: 1e9 }), rung = ring(small);
assert.equal(ring(rung), rung);
const gain = (q, t) => advance(q, q.stamp + t * 1000).cash - q.cash;
assert.ok(Math.abs(gain(rung, BELL) - 3 * gain(small, BELL)) < 1e-6);
assert.ok(Math.abs(gain(rung, 60) - gain(small, 60 + 2 * BELL)) < 1e-6);
const rested = advance(rung, 1e9 + (BELL + BELL_REST) * 1000);
assert.notEqual(ring(rested), rested);
// One long gap pays the same as many short ones, and stops at eight hours.
let ticked = small;
for (let n = 1; n <= 50; n++) ticked = advance(ticked, 1e9 + n * 1000);
assert.ok(Math.abs(ticked.cash - advance(small, 1e9 + 50000).cash) < 1e-6);
assert.equal(advance(small, 1e9 + AWAY * 1000).cash, advance(small, 1e9 + AWAY * 5000).cash);
assert.equal(advance(small, 1e9 + 500), small);
// A clock set back carries on from the new time.
assert.equal(advance({ ...small, stamp: 2e9 }, 1e9).stamp, 1e9);
// Honored guests and events come only while watching.
let live = { ...g, cash: 0 }, seen = new Set();
let served = 0;
for (let n = 1; n <= 3000; n++) {
  live = advance(live, n * 1000, true);
  if (live.vip && !canServe(live)) live = { ...blend({ ...live, cash: 1e30 }, ...pairs[live.vip.want]), cash: 0 };
  if (live.vip) { const k = live.vip.kind; live = serve(live); assert.equal(live.vip, null); assert.ok(live.hearts[k] > 0); served++; }
  if (live.event) {
    seen.add(live.event.kind);
    const n0 = live.events;
    for (const spot of live.event.spots) { const paid = answer(live, spot.id); assert.ok(paid.cash > live.cash); live = paid; }
    assert.equal(live.event, null);
    assert.equal(live.events, n0 + 1);
  }
}
assert.ok(served > 5 && seen.size === 2);
assert.equal(friend({ ...live, hearts: live.hearts.map(() => 1e9) }, 10), 5);
let quiet = g;
for (let n = 1; n <= 2000; n++) quiet = advance(quiet, n * 1000);
assert.ok(!quiet.vip && !quiet.event);
// Every goal can be reached.
const full = { ...b, levels: rooms.map(() => 100), helpers: helpers.map((_, j) => helpers[j][3]), hearts: guests.map(() => 1e9), bells: 9, honored: 99, events: 99, trained: helpers.map(() => TRAIN_MAX), sides: sides.map(() => SIDE_MAX) };
let done = full;
for (const _ of goals) done = claim(done);
assert.equal(done.goal, goals.length);
assert.equal(goal(done), null);
console.log("Rules hold");

// Goals and tips lead somewhere real, and every tip goes away once it is done or closed.
const menus = ["floors", "tea", "helpers", "guests", "bell"], { tips, tip, close: shutTip } = (await import("../../tea/tips.js")).default;
for (const [title, , to] of goals) assert.ok(menus.includes(to) || rooms[to], title);
const newcomer = restore({ ...initial, cash: 120 });
assert.equal(tip(newcomer).id, "upgrade");
assert.equal(tip(upgrade(newcomer, 1)), null);
assert.equal(tip(shutTip(newcomer, "upgrade")), null);
assert.deepEqual(restore(shutTip(newcomer, "upgrade")).tips, ["upgrade"]);
assert.equal(shutTip(shutTip(newcomer, "bell"), "bell").tips.length, 1);
for (const t of tips) assert.ok(t.go == null || menus.includes(t.go) || rooms[t.go], t.id);
// Someone far along never sees beginner tips.
const veteran = restore({ ...initial, cash: 1e12, levels: [40, 40, 30, 30, 5, 0, 0, 0, 0, 0], known: [1], helpers: [0], trained: [2], sides: [1] });
assert.equal(tip(veteran), null);
