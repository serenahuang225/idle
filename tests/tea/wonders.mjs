// Rare guests, weather, golden moments, secrets, yearly events and time away.
import assert from "node:assert/strict";
import game from "../../tea/game.js";
import wonders from "../../tea/wonders.js";
import content from "../../tea/content.js";
const { initial, restore, advance, serve, ring } = game;
const start = Date.UTC(2026, 6, 20, 12), json = (x) => JSON.parse(JSON.stringify(x));
const play = (g, seconds, each = (x) => x) => { for (let i = 0; i < seconds; i++) g = each(advance(g, g.stamp + 1000, true), i); return g; };

// A new game starts in the dark and holds its menus back. An old save does neither.
let g = restore({ ...initial, stamp: start });
assert.equal(g.wonders.opened, false);
assert.equal(play(g, 700).wonders.guest, null, "nothing happens before the lantern is lit");
assert.deepEqual(Object.values(wonders.reveals(g)).filter(Boolean), []);
g = wonders.begin(g);
assert.equal(wonders.begin(g), g);
const { wonders: _, ...before } = { ...initial, stamp: start, levels: [9, 12, 4, 1, 0, 0, 0, 0, 0, 0], cash: 1e6, earned: 1e6 };
let old = restore(before);
assert.ok(old.wonders.opened && old.wonders.pictured, "old saves skip the opening");
assert.ok(Object.values(wonders.reveals(old)).every(Boolean));
// Each menu opens once and stays open, however the coins go.
let seen = {};
for (let s = 0, h = g; s < 900; s++) {
  h = advance(h, h.stamp + 1000, true);
  for (const x of game.goalsNow(h)) if (x.done) h = game.claim(h, x.id);
  h = game.build(h);
  if (h.levels[2] && !h.known.length) h = game.blend(h, 0, 1);
  for (const i of [1, 0, 2]) h = game.upgrade(h, i);
  const now = wonders.reveals(h);
  for (const k in now) { assert.ok(!seen[k] || now[k], k + " went away again"); if (now[k] && !seen[k]) seen[k] = s + 1; }
}
assert.ok(seen.floors < 60 && seen.bell > seen.floors - 1 && seen.tea > seen.bell && seen.guests >= seen.tea, "menus appear one after another: " + JSON.stringify(seen));

// The first ten minutes: Wick, then a golden moment, then rain and its frog.
const when = {};
let first = { ...g, levels: [3, 5, 1, 0, 0, 0, 0, 0, 0, 0] };
first = play(first, 460, (x, s) => {
  const w = x.wonders;
  if (w.guest && !when["guest" + w.guest.kind]) when["guest" + w.guest.kind] = s;
  if (w.moment) when.moment ??= s;
  if (w.rain) when.rain ??= s;
  return wonders.watch(wonders.welcome(x));
});
assert.ok(when.guest0 < 150 && when.moment < 200 && when.rain < 330 && when.guest1 === when.rain, JSON.stringify(when));
assert.equal(first.wonders.rare[0], 1);
// Wick comes before the second floor is built, but nobody else does, and the sky waits.
const early = play({ ...g, levels: [3, 5, 0, 0, 0, 0, 0, 0, 0, 0], cash: 0 }, 400, (x) => wonders.welcome(x)).wonders;
assert.deepEqual([early.rare.filter(Boolean).length, early.moment, early.rain], [1, null, 0]);
assert.equal(first.wonders.rare[1], 1);

// Greeting pays once a visit, and only while they are there.
let v = { ...old, wonders: { ...old.wonders, guest: { kind: 3, room: 1, until: old.stamp + 50000, met: false } } };
const hi = wonders.welcome(v);
assert.ok(hi.cash > v.cash && hi.wonders.rare[3] === 1 && hi.life.tokens === 3);
assert.equal(wonders.welcome(hi), hi);
assert.equal(wonders.welcome({ ...v, stamp: v.stamp + 60000 }).cash, v.cash);
// Every rare guest has a way to come, and none come for no reason.
const at = (house, more) => ({ ...restore({ ...old, house, houses: content.places.map((_, h) => (h < house ? { levels: Array(10).fill(5) } : null)), levels: Array(10).fill(5), tea: -1 }), ...more });
const day = (hour) => start - (start % 420000) + hour * 420000, wet = (x) => ({ ...x, wonders: { ...x.wonders, rain: x.stamp + 5000 } });
assert.deepEqual(wonders.eligible(at(2, { stamp: day(0) - ((day(0) / 45000) % 2 >= 1 ? 45000 : 0) })), [0]);
assert.ok(wonders.eligible(wet(at(0))).includes(1) && wonders.eligible(wet(at(1))).includes(7));
assert.ok(wonders.eligible(at(0, { stamp: day(0.5) })).includes(2) && wonders.eligible(at(3, { stamp: day(0.5) })).includes(9));
assert.ok(!wonders.eligible(wet(at(3, { stamp: day(0.5) }))).includes(9));
assert.ok(wonders.eligible(at(0, { known: [1], tea: 1 })).includes(3) && !wonders.eligible(at(0, { known: [0], tea: 0 })).includes(3));
const cat = at(0); cat.life = json(cat.life); cat.life.homes[0].rooms[2].items[1] = 4;
assert.ok(wonders.eligible(cat).includes(4));
assert.ok(wonders.eligible(at(0, { wonders: { ...old.wonders, moment: { kind: 0, until: 9e15 } } })).includes(5));
assert.ok([0, 1, 2, 3].map((n) => at(0, { stamp: start + n * 3 * 864e5 })).some((x) => wonders.eligible(x).includes(6)));
assert.ok([0, 45000].some((n) => wonders.eligible(at(2, { stamp: day(0) + n })).includes(8)));
// Within two hours of play somebody with a varied house meets most of them.
let long = play({ ...at(0, { known: [1], tea: 1 }), life: cat.life }, 7200, (x) => wonders.watch(wonders.welcome(x)));
assert.ok(wonders.met(long) >= 6, "met " + long.wonders.rare);
assert.ok(long.wonders.moments.every(Boolean) && long.wonders.secrets.includes(7), "saw every kind of sky " + long.wonders.moments);

// Going away ends what was on, and surprises nobody.
const gone = advance({ ...hi, wonders: { ...hi.wonders, rain: hi.stamp + 9e4, moment: { kind: 0, until: hi.stamp + 4e4 } } }, hi.stamp + 7200000);
assert.deepEqual([gone.wonders.rain, gone.wonders.moment, gone.wonders.guest], [0, null, null]);
assert.equal(gone.wonders.nextRare, hi.wonders.nextRare);
const story = wonders.visits(hi, gone, 7200);
assert.equal(story.list.length, 3);
assert.equal(story.list.reduce((n, x) => n + x.cash, 0), gone.cash - hi.cash, "the shares add up");
assert.ok(story.list.every((x) => x.text && !x.text.includes("undefined")) && new Set(story.list.map((x) => x.kind)).size === 3);
assert.ok(story.clue >= 0 && !gone.wonders.rare[story.clue]);

// Secrets are found once, on floors that exist.
assert.equal(wonders.secret(old, 5), old);
const found = wonders.secret(old, 2);
assert.ok(found.cash > old.cash && wonders.secret(found, 2) === found);
assert.equal(wonders.secret(old, 99), old);
assert.ok(ring({ ...old, stamp: day(0.5) }).wonders.secrets.includes(6) && !ring({ ...old, stamp: day(0) }).wonders.secrets.includes(6));

// The year: every date in an event, one step a day, and nothing lost over a year.
const on = (y, m, d) => { const s = new Date(y, m - 1, d, 12).getTime(); return { ...old, stamp: s }; };
assert.deepEqual([[1, 3], [2, 10], [4, 1], [6, 20], [9, 20], [11, 5], [12, 28], [8, 1]].map(([m, d]) => wonders.feast(on(2027, m, d))), [0, 1, 2, 3, 4, 5, 0, -1]);
let y = on(2027, 9, 6);
for (let n = 0; n < 4; n++) { const x = wonders.celebrate(y); assert.notEqual(x, y); assert.equal(wonders.celebrate(x), x, "once a day"); y = { ...x, stamp: x.stamp + 864e5 }; }
assert.equal(wonders.celebrate({ ...y, stamp: on(2027, 8, 1).stamp }).wonders.feasts[4].n, 4);
y = { ...y, stamp: on(2028, 9, 20).stamp };
for (let n = 0; n < 3; n++) y = { ...wonders.celebrate(y), stamp: y.stamp + 864e5 };
assert.deepEqual([y.wonders.feasts[4].n, y.wonders.feasts[4].done], [0, 1], "last year's days still counted");
assert.equal(wonders.celebrate(y), y, "finished for this year");
assert.ok(wonders.canJoin({ ...y, stamp: on(2029, 9, 20).stamp }));
// New Year's event runs across two years but finishes once.
let ny = { ...on(2027, 12, 26) };
for (let n = 0; n < 8; n++) ny = { ...wonders.celebrate(ny), stamp: ny.stamp + 864e5 };
assert.equal(ny.wonders.feasts[0].done, 1);

// Pouring by hand pays more, and a helper's pour is what it always was.
const guest = { ...old, vip: { kind: 10, room: 3, want: -1, until: old.stamp + 5000 } }, gain = (s) => serve(guest, s).cash - guest.cash;
assert.equal(serve(guest).cash, serve(guest, 1).cash);
assert.ok(gain(2) > gain(1) && gain(3) > gain(2) && gain(3) <= gain(1) * 1.5 + 1);
assert.equal(serve(guest, 4), guest);
assert.equal(serve(guest, 3).wonders.perfect, 1);

// Saves: a round trip changes nothing, and nonsense is survivable.
const kept = restore(json(long));
assert.deepEqual(kept.wonders, long.wonders);
for (const bad of [null, 7, "x", [], { rare: "no", guest: { kind: 99 }, moment: { kind: 1, until: "soon" }, feasts: [null, { n: 50 }], secrets: [1, 1, 80, "a"], seed: 0, rain: 9e99 }]) {
  const x = restore({ ...before, wonders: bad });
  assert.equal(x.wonders.rare.length, wonders.rares.length);
  assert.ok(x.wonders.secrets.length <= 1 && !x.wonders.rain && !x.wonders.guest);
  play(x, 5);
}
// Rare visitors met before they had names are remembered.
const past = json(old); delete past.wonders; past.life.homes[2].rare = 4;
assert.equal(restore(past).wonders.rare[8], 4);
console.log("wonders: ok", JSON.stringify(seen), JSON.stringify(when));
