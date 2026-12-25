import assert from "node:assert/strict";
import game from "../../spa/game.js";
import data from "../../spa/delights.js";
const { initial, restore, advance, assign, buy, deal, visit, services } = game;
const { events, friendship, gifts, training, ornaments } = data;
const now = Date.UTC(2026, 5, 15, 12);
const start = (x) => restore({ ...initial, stamp: now, ...x });
const open = (n, l = 5) => services.map((_, i) => (i < n ? l : 0));
const live = (g, n) => {
  for (let k = 0; k < n; k++) g = advance(g, g.stamp + 1000);
  return g;
};

// Visitors come after the first few stars, while someone is watching, and wait for a while.
let g = live(start({ levels: open(6), stars: 4 }), 45);
assert.ok(g.visitor);
assert.equal(live(g, 41).visitor, null);
assert.equal(advance(start({ levels: open(6), stars: 4 }), now + 9e5).visitor, null);
const wants = { kind: 2, at: 0, want: 3, until: 1e6 };
g = { ...g, visitor: wants, seen: [0] };
assert.equal(game.greet(g, 0), g);
let after = game.greet(g, 3);
assert.ok(after.cash > g.cash);
assert.equal(after.visitor, null);
assert.equal(after.hearts[2], 3);
assert.ok(after.seen.includes(2));
assert.equal(game.friendLevel(after, 2), 1);
g = { ...g, visitor: { kind: 1, at: 2, want: -1, until: 1e6 } };
assert.equal(game.greet(g, 1), g);
assert.notEqual(game.greet(g, 2), g);

// Friends give a decoration or a hat, and nothing locked can be used before.
assert.equal(gifts.length, initial.hearts.length);
const spot = (x, kind) => game.addOrnament(x, kind);
gifts.forEach(({ ornament, hat }, kind) => {
  const rich = start({ cash: 1e9 }),
    hearts = rich.hearts.map((_, k) => (k === kind ? friendship[1] : 0)),
    pal = { ...rich, hearts };
  if (ornament != null) {
    assert.ok(ornaments[ornament]);
    assert.equal(spot(rich, ornament), rich);
    assert.equal(spot(pal, ornament).decor.length, 1);
  } else {
    assert.equal(game.wear(rich, 0, hat), rich);
    assert.equal(game.wear(pal, 0, hat).hats[0], hat);
  }
});

// Decorations cost more each time, and make stations and sets worth more.
g = start({ cash: 1e9, levels: open(3) });
const plain = game.fee(g, 0),
  first = game.ornamentCost(g);
let d = game.addOrnament(g, 0);
assert.equal(d.cash, g.cash - first);
assert.ok(game.ornamentCost(d) > first);
assert.ok(game.fee(d, 0) > plain);
for (let n = 0; n < 2; n++) d = game.addOrnament(d, 0);
assert.deepEqual(game.arrangement(d).sets, [0]);
const sold = game.design(d, 0, { action: "remove", index: 0 });
assert.ok(sold.cash > d.cash && sold.cash - d.cash < first * 2);
assert.equal(game.addOrnament({ ...g, cash: 0 }, 0).decor.length, 0);

// Crew learn on the job, travel along, and like to work side by side.
g = live(start({ levels: open(3) }), 60);
assert.ok(g.crewXp[0] > 0);
const slow = (x) => game.speed({ ...x}, 0);
const expert = { ...g, crewXp: g.crewXp.map(() => training[1]) };
assert.equal(game.crewLevel(expert, 0), 3);
assert.ok(slow(expert) > slow(g));
assert.ok(game.fee(expert, 0) > game.fee(g, 0));
g = start({ cash: 1e12, stars: 99, levels: open(6) });
g = assign(g, 1, 1);
const near = game.bonuses(g, 0).pair;
const apart = { ...g, positions: { 0: { x: -45, z: 0 }, 1: { x: 45, z: 0 } } };
assert.equal(game.bonuses(apart, 0).pair, 0);
const beside = { ...g, positions: { 0: { x: 20, z: 0 }, 1: { x: 32, z: 0 } } };
assert.equal(game.bonuses(beside, 0).pair, 0.2);
assert.ok([0, 0.2].includes(near));
const moved = visit(g, 1);
assert.equal(moved.place, 1);
assert.equal(moved.hired[1], true);
assert.equal(game.hireCost(moved, 1), 0);
assert.ok(game.hireCost(moved, 2) > 0);
// Saves from before crew travelled keep everyone who was ever hired.
const { hired, ...older } = moved;
assert.equal(restore(older).hired[1], true);

// Every resort has an event that can be finished, and it helps.
for (let place = 0; place < 8; place++) {
  g = { ...start({ place, highest: 7, levels: open(8) }), nextEvent: 1 };
  g = live(g, 2);
  assert.ok(g.event, events[place].name);
  if (events[place].slow)
    assert.ok(game.speed(g, 2) < game.speed({ ...g, event: null }, 2));
  const before = { ...g };
  let x = before;
  while (x.event) x = game.collect(x, 0);
  assert.ok(
    x.cash > before.cash || x.buff,
    events[place].name,
  );
  assert.equal(live({ ...g, nextVisitor: 1e9 }, 61).event, null);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(g))), g);
}

// Every other offer can be finished, and pays a star and some hearts.
for (let round = 0; round < 10; round++) {
  g = game.choose(start({ round, stars: round, cash: 1e12, levels: open(10) }), 1);
  assert.ok(deal(g).alt);
  assert.equal(game.claim(g), g);
  for (let n = 0; n < 1200 && !deal(g).ready; n++) {
    g = advance(g, g.stamp + 1000);
    if (g.asks.length) g = game.care(g, g.asks[0], 2);
    if (g.visitor) g = game.greet(g, g.visitor.want < 0 ? g.visitor.at : g.visitor.want);
    if (n % 9 === 0) g = buy(g, n % 10);
  }
  assert.ok(deal(g).ready, deal(g).title);
  const paid = game.claim(g);
  assert.equal(paid.stars, g.stars + 1);
  assert.equal(paid.choice, 0);
  assert.ok(paid.hearts[deal(g).friend] > g.hearts[deal(g).friend]);
}

// One present a day, none lost, and none before the first star.
assert.equal(game.present(start({}), now), null);
g = start({ stars: 1 });
assert.ok(game.present(g, now));
g = game.unwrap(g, now);
assert.equal(game.unwrap(g, now + 3600e3), g);
assert.notEqual(game.unwrap(g, now + 5 * 86400e3), g);

// The grand rating goes on after the last resort.
g = start({ place: 7, highest: 7, levels: services.map(() => 10), stars: 40 });
assert.deepEqual(game.meritsAt(g, 7), [true, true, true, false, false]);
assert.equal(game.grandRating(g), 3);
assert.ok(game.bonuses(g, 5).grand > 0);
// Greeting visitors and clearing events is worth doing, but never required.
function play(attentive) {
  let x = start({ stars: 4, levels: open(8, 8), staff: [0, 1, -1, -1, -1] });
  for (let n = 0; n < 1800; n++) {
    x = advance(x, x.stamp + 1000);
    if (n % 6) continue;
    if (x.asks.length) x = game.care(x, x.asks[0], 2);
    if (!attentive) continue;
    if (x.visitor) x = game.greet(x, x.visitor.want < 0 ? x.visitor.at : x.visitor.want);
    if (x.event) x = game.collect(x, 0);
  }
  return x.cash;
}
const gain = play(true) / play(false);
console.log("Attentive play earns " + gain.toFixed(2) + "x");
assert.ok(gain > 1.1 && gain < 1.6);
// Caring for a guest pays by how well it went, and only when they asked.
g = start({ levels: open(4) });
g = live(g, 20);
assert.ok(g.asks.length > 0 && g.asks.length <= 3);
const [asking] = g.asks;
const paid = [1, 2, 3].map((score) => game.care(g, asking, score).cash - g.cash);
assert.ok(paid[0] > 0 && paid[1] > paid[0] && paid[2] > paid[1]);
assert.equal(game.care(g, asking, 4), g);
assert.equal(game.care(game.care(g, asking, 2), asking, 2).cared, g.cared + 1);
assert.equal(game.care(g, 9, 3), g);
// Harder puzzles are remembered, and pay coins.
after = game.reward(g, 0, 3, "towels");
assert.equal(after.skills.towels, 1);
assert.ok(after.cash > g.cash);
assert.deepEqual(game.reward(g, 0, 1, "towels").skills, {});
console.log("Guests, crew, events, offers and gifts all pay off.");
