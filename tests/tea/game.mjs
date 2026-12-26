import assert from "node:assert/strict";
import game from "../../tea/game.js";
import content from "../../tea/content.js";
import culture from "../../tea/culture.js";
const { initial, restore, advance, build, upgrade, bulk, affordable, cost, hire, assign, blend, pour, ring, claim, goal, goals, answer, serve, canServe, income, flow, rate, slowest, open, stage, friend, BELL, BELL_REST, AWAY, SIDE_MAX, TRAIN_MAX, bellTime, fix, sideCost, train, trainCost, worth, fee, blendCost, asks, canTravel, crowns, display, favor, finish, friendships, goalsNow, granted, greet, land, openIn, place, requests, show, tasks, travel, within, boost, ORDER, SHELF, FLOORS } = game;
const { rooms, helpers, guests, blends, pairs, upgrades, TIERS, leaves, sides, sideKinds, talents, lessons, places, BEFRIEND, tales, keepsakes, gifts, wishes } = content;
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
assert.equal(b.known.length, 28); // the rest need ingredients from the later teahouses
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
let quiet = g;
for (let n = 1; n <= 2000; n++) quiet = advance(quiet, n * 1000);
assert.ok(!quiet.vip && !quiet.event);
// Three goals show at once, easy ones first, and any of the three can be collected.
assert.deepEqual(goalsNow(start).map((x) => x.id), [0, 1, 2]);
const belled = claim(ring(small), 2);
assert.deepEqual([belled.done, goalsNow(belled).map((x) => x.id)], [[2], [0, 1, 3]]);
assert.equal(claim(belled, 0), belled);
assert.deepEqual([...ORDER].sort((x, y) => x - y), goals.map((_, id) => id));
// Every goal can be reached, each teahouse's own while you are there.
const all = rooms.map(() => 100), finished = (h) => ({ cash: 1, earned: 1, levels: all, sides: places[h].sides.map(() => SIDE_MAX) });
const full = { ...b, ...finished(0), houses: [null, finished(1), finished(2),finished(3)], known: blends.map((_, n) => n), helpers: helpers.map((_, j) => helpers[j][3]), hearts: guests.map(() => 1e9), favors: guests.map(() => 1), shown: [0], bells: 9, honored: 99, events: 99, days: 99, counts: { served: 1e9, bought: 999, poured: 9, tipped: 99 }, trained: helpers.map(() => TRAIN_MAX) };
let done = full;
for (const h of [0, 1, 2,3]) { done = travel(done, h); for (const _ of goals) done = claim(done); assert.equal(goal(done), null, places[h].name); }
assert.equal(done.done.length, goals.length);

// Later teahouses are bigger, share the same ten kinds of floor, and open one at a time.
assert.ok(places.every((p, h) => p.rooms.length === FLOORS && p.upgrades.length === FLOORS && p.purpose.length === FLOORS && (!h || p.sides.length > places[h - 1].sides.length)));
for (const p of places) {
  assert.ok(p.rooms.every((x, i) => i < 3 || x[1] > p.rooms[i - 1][1]), p.name + " gets dearer going up");
  assert.ok(p.sides.every((x) => p.rooms[x[1]] && sideKinds[x[3]]) && new Set(p.sides.map((x) => x[1] + ":" + x[2])).size === p.sides.length);
}
assert.equal(travel(b, 1).house, 1);
assert.equal(travel(start, 1), start);
assert.equal(travel(b, 2), b);
assert.equal(travel(b, 0), b);
const there = travel(b, 1);
assert.deepEqual([open(there), there.cash, there.sides.length, openIn(there, 0), there.known], [2, places[1].start, 34, 10, b.known]);
const home = travel(there, 0);
assert.deepEqual([home.levels, home.cash, home.sides, home.house], [b.levels, b.cash, b.sides, 0]);
// The house you left keeps earning, and its helpers stay at work there.
const later = advance(there, there.stamp + 3600e3);
assert.ok(Math.abs(later.houses[0].cash - b.cash - income(within(there, 0)) * 3600) < 1e-3 * later.houses[0].cash);
assert.ok(later.cash > there.cash);
const crew = travel(well, 1), moved = assign(crew, 2, 1);
assert.deepEqual([crew.helpers[2], moved.helpers[2]], [1, FLOORS + 1]);
assert.ok(income(moved) > income(crew) && income(within(moved, 0)) < income(within(crew, 0)));
// Reaching the top pays for good, and so does bringing every floor to 50.
assert.equal(crowns(start), 0);
assert.deepEqual([crowns(g), crowns({ ...g, levels: all }), crowns(full)], [1, 2, 8]);
assert.ok(boost({ ...g, levels: g.levels.map(() => 50) }) > boost({ ...g, levels: g.levels.map(() => 49) }) * 1.3);

// Hearts: the fourth waits for a favor, the fifth gives a keepsake to display.
assert.ok([tales, keepsakes, wishes].every((x) => x.length === guests.length) && tales.every((t) => t.length === 3 && t.every((x) => x.length > 20)));
assert.ok(keepsakes.every((x) => gifts[x[1]]));
wishes.forEach(([kind, which, level], k) => { if (kind === "tea") assert.ok(blends[guests[k][3]]); else assert.ok(kind === "floor" ? rooms[which] && level <= 100 : sides[which] && level <= SIDE_MAX, guests[k][0]); });
const fond = { ...full, favors: guests.map(() => 0), shown: [] };
guests.forEach(([name, , , likes], k) => {
  assert.equal(friend(fond, k), 3, name);
  const ready = { ...fond, tea: likes };
  assert.ok(asks(ready, k) && granted(ready, k), name + "'s favor can be done");
  const thanked = favor(ready, k);
  assert.ok(thanked.cash > ready.cash && friend(thanked, k) === 5);
  assert.equal(favor(thanked, k), thanked);
});
const shy = { ...start, hearts: guests.map(() => BEFRIEND[2]) }, wants = wishes.findIndex(([kind]) => kind === "floor");
assert.ok(asks(shy, wants) && !granted(shy, wants));
assert.equal(favor(shy, wants), shy);
let shelf = full;
for (let k = 0; k < 6; k++) shelf = show(shelf, k);
assert.equal(shelf.shown.length, SHELF);
assert.equal(show(start, 0), start);
gifts.forEach((_, kind) => { const k = keepsakes.findIndex((x) => x[1] === kind); assert.ok(display(show({ ...full, shown: [] }, k), kind) > 0); });

// Three requests a day, different ones, that pay once and never punish.
const noon = (day) => new Date(2030, 0, day, 12).getTime(), tick = (q, t) => advance({ ...q, stamp: t - 1000 }, t, true);
let day = tick(b, noon(1));
assert.equal(new Set(day.daily.list.map((t) => t.kind)).size, 3);
assert.deepEqual(tick(day, noon(1) + 60e3).daily, day.daily);
assert.equal(finish(day, 0), day);
day = { ...day, cash: 0, bells: 99, honored: 99, events: 99, counts: { served: 1e12, bought: 999, poured: 99, tipped: 99 } };
assert.ok(requests(day).every((t) => t.done));
for (const n of [0, 1, 2]) { const was = day; day = finish(day, n); assert.ok(day.cash > was.cash && finish(day, n) === day); }
assert.equal(day.days, 1);
const skipped = tick(day, noon(5));
assert.ok(skipped.days === 1 && skipped.daily.day !== day.daily.day && requests(skipped).every((t) => !t.done && !t.paid));
const asked = new Set();
for (let n = 1; n < 40; n++) for (const t of tick(b, noon(n)).daily.list) asked.add(t.kind);
assert.equal(asked.size, tasks.length);
const early = new Set();
for (let n = 1; n < 40; n++) for (const t of tick(start, noon(n)).daily.list) early.add(t.kind);
assert.ok(![4, 5, 6].some((k) => early.has(k)), "a new player is never asked for something locked");

// Each guest off the whale leaves one tip, for as long as they are floating down.
let sky = land({ ...b, stamp: 5e9, nextWhale: 0 });
assert.equal(land(sky), sky);
const tips0 = sky.counts.tipped;
for (let n = 0; n < 30; n++) sky = greet(sky);
assert.deepEqual([sky.counts.tipped - tips0, sky.whale], [18, null]);
assert.equal(greet(sky), sky);
const gone = { ...land({ ...b, stamp: 5e9, nextWhale: 0 }), stamp: 5e9 + 60000 };
assert.equal(greet(gone), gone);


// Goals and tips lead somewhere real, and every tip goes away once it is done or closed.
const menus = ["floors", "tea", "helpers", "guests", "bell", "today", "travel", "whale", "rating"], { tips, tip, close: shutTip } = (await import("../../tea/tips.js")).default;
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
// Culture cards: one for each picture, complete, and on a floor of their own.
{
  const { cards, traditions } = culture, { found, unread, reading, MENDED } = game;
  assert.equal(cards.length, 22);
  assert.equal(new Set(cards.map((c) => c.house + ":" + c.floor)).size, 22);
  for (const c of cards) {
    assert.ok(c.title && c.word && c.say && traditions[c.kind] && c.from && c.house in places && c.floor > 0 && c.floor < 10, c.word);
    assert.match(c.url, /^https:\/\//, c.word);
    assert.ok(c.text.length > 90 && c.text.length < 420, c.word + " is " + c.text.length + " letters");
    assert.ok((c.also || "").length < 330, c.word + " adds " + c.also?.length);
  }
  // Okinawan ideas are never filed under a Japanese tradition.
  for (const c of cards) if (/Okinawa|Ryukyu/.test(c.text) && c.kind !== "okinawa") assert.match(c.also || "", /Okinawa/, c.word);
  const almost = restore({ ...initial, levels: [30, 29, 30, 1, 0, 0, 0, 0, 0, 0] }), all = found(almost);
  assert.deepEqual(all.map((id) => cards[id].floor), [2]);
  const opened = reading(almost, all[0]);
  assert.deepEqual([unread(almost).length, unread(opened).length, opened.cash], [1, 0, almost.cash]);
  assert.equal(reading(opened, all[0]), opened);
  assert.equal(reading(almost, 0), almost, "a card nobody found stays shut");
  assert.equal(MENDED, 30);
}

// The waiting line and the rating.
{
  const { behind, crowded, excess, judged, leaving, overrun, fee, land, travel } = game, near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.02, what + ": " + a);
  const calm = { nextVip: 9e15, nextEvent: 9e15, nextWhale: 9e15 }, at = (levels, more) => ({ ...restore({ ...initial, stamp: 1e6, levels: [...levels, 0, 0, 0, 0, 0, 0] }), ...calm, ...more });
  const live = (g, seconds) => { for (let i = 0; i < seconds; i++) g = advance(g, g.stamp + 1000, true); return g; };
  const packed = at([5, 40, 5, 5]), roomy = at([20, 5, 20, 20]);
  assert.deepEqual([crowded(packed), crowded(roomy), judged(at([5, 40, 5, 0]))], [true, false, false]);
  // Boats fill the line, and only a full one sends guests home.
  assert.ok(live(packed, 5).line > 0.1 && live(packed, 5).stars >= 3);
  const full = live(packed, 60);
  assert.equal(full.line, 1);
  assert.ok(leaving(full) > 0 && leaving(full) <= 1 && live(full, 60).stars < full.stars - 0.1, "a full line costs stars");
  near(live({ ...full, stars: 5 }, 180).stars, 5 - excess(full), "a star every three minutes at worst");
  assert.ok(live(full, 3600).stars < 2 && live(full, 3600).stars >= 1);
  // Even a little crowding brings a good rating down in the end.
  const some = live({ ...at([12, 16, 12, 12]), stars: 5, line: 1 }, 7200);
  assert.ok(leaving(some) < 0.4 && some.stars < 3, "a few leaving still costs stars: " + some.stars);
  // The rating shows in prices: a tenth for each star.
  near(fee({ ...roomy, stars: 5 }, 3) / fee(roomy, 3), 1.2, "five stars");
  near(fee({ ...roomy, stars: 1 }, 3) / fee(roomy, 3), 0.8, "one star");
  // Upgrading the slow room clears the line and wins the stars back.
  assert.ok([0, 2, 3].includes(behind(full)));
  const fixed = live({ ...full, stars: 2, levels: roomy.levels }, 300);
  assert.equal(fixed.line, 0);
  near(fixed.stars, 3, "a star in five minutes");
  assert.equal(live({ ...roomy, stars: 5 }, 60).stars, 5);
  // The bell clears a line that is not hopeless.
  const busy = at([12, 16, 12, 12]);
  assert.ok(crowded(busy) && !crowded(ring(busy)));
  assert.ok(live(ring({ ...busy, line: 1 }), 10).line < 0.5);
  // The whale's crowd takes a third of the line at once, and costs stars only if it does not fit.
  near(land({ ...roomy, nextWhale: 0 }).line, 0.34, "the whale's crowd");
  assert.equal(land({ ...roomy, nextWhale: 0 }).stars, 3);
  assert.ok(land({ ...packed, line: 0.9, nextWhale: 0 }).stars < 3);
  // The dock says when one more upgrade would be too many.
  let dock = at([12, 1, 12, 12]);
  while (!overrun(dock)) { assert.ok(!crowded(dock)); dock = { ...dock, levels: dock.levels.map((l, i) => l + (i === 1)) }; }
  assert.ok(!crowded(dock) && crowded({ ...dock, levels: dock.levels.map((l, i) => l + (i === 1)) }));
  assert.equal(overrun(at([5, 40, 5, 0])), false);
  // Nothing happens before there is a hall, or while nobody is playing.
  assert.deepEqual([live(at([1, 40, 1, 0]), 120).stars, live(at([1, 40, 1, 0]), 120).line], [3, 0]);
  const back = advance({ ...full, stars: 4 }, full.stamp + 7200000);
  assert.deepEqual([back.stars, back.line], [4, 0]);
  // Each teahouse keeps its own.
  const tall = { ...restore({ ...initial, levels: Array(10).fill(60) }), stars: 4.5, line: 0.5 }, lodge = travel(tall, 1);
  assert.deepEqual([lodge.stars, lodge.line, travel(lodge, 0).stars], [3, 0, 4.5]);
}

// A completed home still boosts a lodge while the player is at home.
{
  const tower = restore({ ...initial, levels: Array(10).fill(50) });
  const lodge = travel(tower, 1), returned = travel(lodge, 0);
  assert.equal(crowns(within(returned, 1)), 2);
  const paid = advance(returned, returned.stamp + 30000);
  assert.ok(Math.abs(paid.houses[1].cash - lodge.cash - 30 * income(lodge)) < 1e-6);
}
{
  const g = restore({ ...initial, levels: [12,16,12,12], line: 0.8, stamp: 1e9 });
  assert.equal(game.overrun(ring(g)), game.overrun(g));
  assert.ok(game.overrun(g));
  const delayed = advance(ring(g), g.stamp + 45000, true);
  let ticking = ring(g);
  for (let i = 0; i < 45; i++) ticking = advance(ticking, ticking.stamp + 1000, true);
  assert.ok(Math.abs(delayed.line - ticking.line) < 1e-6);
  assert.ok(Math.abs(delayed.stars - ticking.stars) < 1e-6);
  const until = g.stamp + 3000;
  const live = { ...g, vip: { kind: game.HONORED[0], want: -1, until }, event: { until, spots: [{ id: 7 }] }, whale: { until, left: 1 }, nextWhale: until };
  const expired = { ...live, stamp: until };
  assert.equal(serve(expired), expired);
  assert.equal(answer(expired, 7), expired);
  for (const stamp of [until, g.stamp - 90000]) {
    const resumed = advance(live, stamp);
    assert.deepEqual([resumed.vip, resumed.event, resumed.whale], [null, null, null]);
  }
  const broken = restore({ ...g, daily: { day: game.dayOf(g.stamp), list: [{ kind: "map", need: 1, from: 0 }] } });
  assert.deepEqual(requests(broken), []);
}
console.log("Rules hold");
