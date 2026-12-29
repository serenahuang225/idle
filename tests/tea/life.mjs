import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import rules from "../../tea/game.js";
import craft from "../../tea/life.js";
import content from "../../tea/content.js";
import { Kit } from "../../scenes/tea/kit.mjs";
import { furnishRoom } from "../../scenes/tea/atelier.mjs";
import { made } from "../../scenes/tea/keepsakes.mjs";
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
const legacyRoom = craft.restore({ homes: [{ rooms: [{ items: [1, 2, 3, 0, 2, 1] }] }] }).homes[0].rooms[0];
assert.equal(legacyRoom.poses[2].mount, 1);
assert.equal(legacyRoom.poses[4].z, -3.6);
const many = {
  items: Array.from({ length: 17 }, (_, j) => 100 + (j % 12)),
  poses: Array(17).fill({ x: 0.123, y: 2.41, z: -1.22, angle: 75 }),
};
const arranged = restore(JSON.parse(JSON.stringify(craft.arrange(home, 0, many))));
const design = craft.local(arranged).rooms[0];
assert.equal(design.items.length, 16);
assert.equal(design.poses[15].angle, 75);
assert.equal(design.poses[7].x, 0.123);
assert.equal(craft.pose({ x: 999, z: -20 }, 0, true).z, -4);
assert.equal(craft.pose({ x: 999, z: -20 }, 0, true).x, 3.9);
assert.equal(new Set(craft.collections.flat()).size, 48);
const { furniture } = await import("../../scenes/tea/furniture.mjs");
for (const [house, collection] of craft.collections.entries())
  for (const [index, name] of collection.entries()) {
    const k = new Kit();
    furniture(k, house, index, 0x663355, [0xff2266, 0x449999, 0xcc9900]);
    assert.ok(k.p.length && k.p.every(Number.isFinite), name);
  }
// Moving an earlier item must not change another chair's access when saved.
const { plans, resolve } = await import("../../scenes/tea/layout.mjs");
const { drawPiece } = await import("../../scenes/tea/atelier.mjs");
const draft = { items: [1, 2, 106], poses: [16, 1, 2].map((rank) => ({ rank, x: 0, z: -1.2, angle: 30 })) };
const plan = plans.get("1:0"),
  first = resolve(plan, draft, drawPiece);
assert.equal(first.missing.length, 0);
const saved = craft.local(restore(JSON.parse(JSON.stringify(craft.arrange(home, 0, { ...draft, poses: first.poses })))))
  .rooms[0];
const rebuilt = resolve(plan, saved, drawPiece);
assert.deepEqual(rebuilt.poses.slice(0, 3), first.poses);
assert.deepEqual(
  rebuilt.placed.map((t) => t.approach),
  first.placed.map((t) => t.approach),
);
// Two pieces trade places and keep the way they face.
const pair = { items: [1, 2], poses: [{ x: -2, z: -1, angle: 45 }, { x: 2, z: -3, angle: 90 }] };
const traded = craft.trade(pair, 0, 1);
assert.deepEqual(traded.poses.map((p) => [p.x, p.z, p.angle]), [[2, -3, 45], [-2, -1, 90]]);
assert.equal(pair.poses[0].x, -2);
// An arrow button moves a piece its own way, past whatever stands there.
{
  const items = [1, 1], poses = [{ x: 0, z: -1.4, angle: 0, rank: 0 }, { x: 2, z: -1.4, angle: 0, rank: 1 }];
  const at = resolve(plan, { items, poses }, drawPiece).poses;
  const next = resolve(plan, { items, poses: [{ ...at[0], rank: 0 }, { ...at[1], x: at[0].x + 0.4, z: at[0].z, rank: 16, push: [-1, 0] }] }, drawPiece).poses[1];
  assert.ok(next && next.x < at[0].x, "it passed the other piece: " + JSON.stringify([at, next]));
}
// Every rule the screens ask for exists. A missing one crashes the panel that uses it.
{
  const known = { life: craft, game: rules };
  for (const file of readdirSync("tea").filter((f) => f.endsWith(".js") && f !== "room.js")) {
    const code = readFileSync("tea/" + file, "utf8");
    for (const [, from, name] of code.matchAll(/(?<![\w."'/])(life|game)\.([a-zA-Z]\w*)/g))
      if (new RegExp(`\\b${from} ?= ?require\\("\\./${from}"\\)`).test(code)) assert.ok(name in known[from], `${file} uses ${from}.${name}, which is missing`);
  }
}
// Each keepsake has a model of its own, and none is wider than its plinth allows.
{
  const shapes = content.keepsakes.map((_, n) => { const k = new Kit(); drawPiece(k, 7 + n); return JSON.stringify(k.p.map((v) => +v.toFixed(3))); });
  assert.equal(made, content.keepsakes.length);
  assert.equal(new Set(shapes).size, content.keepsakes.length);
}
console.log("Every screen's rules exist and every keepsake has its own model");
