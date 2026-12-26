import assert from "node:assert/strict";
import rules from "../../tea/game.js";
import craft from "../../tea/life.js";
import content from "../../tea/content.js";
import { Kit } from "../../scenes/tea/kit.mjs";
import { furnishRoom } from "../../scenes/tea/atelier.mjs";
const { initial, restore, travel, advance, income } = rules;
const stamp = Date.UTC(2026, 11, 21, 8);
const old = { ...initial, life: undefined, stamp, levels: Array(10).fill(50), known: [0, 1], helpers: [1], cash: 1e18 };
let g = restore(old);
assert.equal(g.life.homes.length, 4);
assert.equal(travel(g, 3), g);
assert.equal(craft.decorate(g, 1, 0, 4), g);
assert.equal(craft.decorate(g, 10, 0, 1), g);
const chat = craft.meet(g, 1);
assert.equal(craft.meet(chat, 1), chat);
assert.ok(chat.hearts[1] > g.hearts[1]);
const work = craft.help(g, 0);
assert.equal(work.work[0], 60);
assert.equal(craft.help(work, 0), work);
assert.equal(craft.outfit(work, 0, 2).life.outfits[0], 2);
const pot = craft.brew(g, 0, craft.target(g, 0), 1, "Twilight");
assert.equal(craft.local(pot).perfect, 1);
assert.equal(craft.brew(pot, 1, 1, 1, "Another"), pot);
assert.equal(advance(pot, pot.stamp + 90000).cash, pot.cash + income(g) * (90 + 12));
const event = craft.surprise(g),
  found = craft.discover(g, event.t);
assert.equal(craft.discover(found, event.t), found);
assert.equal(craft.purchase(g, 4), g);
assert.equal(craft.purchase({ ...g, life: { ...g.life, tokens: 3 } }, 4).life.tokens, 0);
for (let house = 0; house < 4; house++) {
  g = travel(g, house);
  assert.equal(g.house, house);
  g = { ...g, levels: Array(10).fill(50), sides: g.sides.map(() => 3) };
  assert.equal(craft.local(g).rooms.length, 10 + content.places[house].sides.length);
  const home = craft.local(g);
  assert.equal(home.rooms[0].items[0], 0);
  g = craft.decorate(g, 0, 0, 1 + (house % 3));
  g = craft.decorate(g, 10, 4, 2);
  g = craft.decorate(g, 9, "wall", 3);
  assert.equal(craft.local(g).rooms[10].items[4], 2);
  assert.equal(craft.local(g).rooms[9].wall, 3);
  assert.equal(craft.decorate(g, 9, "floor", 77), g);
  for (let n = 0; n < 3; n++) {
    if (house === 2 && n < 2 && craft.high(g) !== !!n) g = { ...g, stamp: g.stamp + 45000 };
    if (house === 3 && n === 1 && !craft.night(g)) g = { ...g, stamp: g.stamp + 210000 };
    g = craft.activity(g);
  }
  assert.equal(craft.local(g).rounds, 1);
  assert.equal(craft.activity(g), g);
  g = restore(JSON.parse(JSON.stringify(g)));
}
const home = travel(g, 0);
assert.equal(craft.local(home).rooms[0].items[0], 1);
assert.equal(craft.local(home).rooms[10].items[4], 2);
assert.equal(craft.local(home).name, "");
for (const item of [1, 2, 3, 4, 5, 6, 7, 32]) {
  const k = new Kit();
  furnishRoom(k, 1, { items: Array(6).fill(item), wall: 1, lights: 2, floor: 3, roof: 2 }, true, 2);
  assert.ok(k.p.length && k.p.every(Number.isFinite));
}
console.log("Decorating, guest visits, special brews, timed rewards and all four local activities hold");
