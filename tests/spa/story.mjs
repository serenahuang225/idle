import assert from "node:assert/strict";
import game from "../../spa/game.js";
import story from "../../spa/story.js";
import codes from "../../spa/codes.js";
import reminding from "../../spa/reminders.js";
const {
  MOMENTS, PLAYS, SEASONAL, advance, brew, canReopen, canTell, claimWeek, fee, found, furnish,
  guests, initial, monthOf, needs, nextScene, ornaments, playsLeft, reopen, resorts, restore,
  reward, rooms, spendTicket, starGoals, tell, teaOf, teas, treasures, turnPage, visit, weekly,
} = game;
const { chapters, tales, line } = story;
const DAY = 86400e3,
  noon = new Date(2026, 5, 10, 12).getTime();
const begin = (x) => restore({ ...initial, stamp: noon, guide: false, ...x });

// Every scene has something to say, and every speaker is someone known.
const people = new Set();
assert.equal(chapters.length, resorts.length);
assert.equal(tales.length, guests.length);
for (const [title, scenes] of chapters) {
  assert.ok(title);
  assert.equal(scenes.length, 4);
  for (const lines of scenes) lines.forEach((l) => people.add(line(l).who));
}
for (const five of tales) {
  assert.equal(five.length, 5);
  for (const lines of five) lines.forEach((l) => people.add(line(l).who));
}
const cast = ["Pip", "Mochi", "Basil", "Maple", "Wally", "Nana", ...guests.map(([n]) => n)];
for (const who of people) assert.ok(!who || cast.includes(who) || /Nana/.test(who), who);

// Pages wait for stars, come in order, and stop at the end of the chapter.
let g = begin();
assert.equal(nextScene(g).part, 0);
g = turnPage(g);
assert.equal(nextScene(g), null);
assert.equal(turnPage(g), g);
g = { ...g, stars: starGoals[0] };
for (let k = 1; k < 4; k++) g = turnPage(g);
assert.equal(g.pages, 4);
assert.equal(turnPage(g), g);
// A resort left behind never holds the story up.
g = visit({ ...g, cash: 1e30 }, 1);
assert.equal(nextScene(g).chapter, 1);
// The whole story can be finished.
for (let place = 1; place < 8; place++) {
  g = { ...g, stars: 999, cash: 1e40 };
  while (nextScene(g)) g = turnPage(g);
  assert.equal(g.pages, place * 4 + 4);
  if (place < 7) g = visit(g, place + 1);
}
assert.equal(g.pages, 32);

// One new tale a day.
let t = begin({ hearts: guests.map(() => 200), pages: 1 });
assert.ok(canTell(t, 0));
t = tell(t, 0);
assert.equal(t.tales[0], 1);
assert.equal(tell(t, 1), t);
assert.ok(canTell({ ...t, stamp: t.stamp + DAY }, 1));

// Games pay for the first few each day, and never cost anything.
let p = begin({ pages: 1 });
for (let k = 0; k < PLAYS; k++) p = reward(p, 2, 3, 0.5);
assert.equal(playsLeft(p), 0);
assert.equal(p.hearts[2], PLAYS * 3);
assert.ok(found(p) > 0);
const spent = reward(p, 2, 3, 0.5);
assert.deepEqual(spent.hearts, p.hearts);
assert.deepEqual(spent.book, p.book);
assert.equal(playsLeft({ ...p, stamp: p.stamp + DAY }), PLAYS);
// Every pair of ingredients makes its own tea.
const made = new Set();
for (let a = 0; a < 6; a++)
  for (let b = a + 1; b < 6; b++) {
    assert.equal(teaOf(a, b), teaOf(b, a));
    made.add(teaOf(a, b));
  }
assert.equal(made.size, teas.length);
assert.equal(brew(p, 1, 1), p);
// Every treasure can be found somewhere, some time.
let hunt = begin({ pages: 1 });
const all = new Set();
for (let place = 0; place < 8; place++)
  for (let month = 0; month < 12; month++)
    for (const hour of [6, 12, 18, 23]) {
      hunt = { ...hunt, place, stamp: new Date(2027, month, 9, hour).getTime() };
      for (let k = 0; k < 8; k++) hunt = game.discover(hunt, 0.3);
    }
hunt.book.forEach((n, k) => n && all.add(k));
assert.equal(all.size, treasures.length);

// The week's wishes give one ticket, once.
let w = begin({ pages: 1, tickets: 0 });
assert.equal(claimWeek(w), w);
w = restore({ ...w, week: game.weekOf(noon), deeds: w.deeds.map(() => 999) });
assert.ok(weekly(w).ready);
w = claimWeek(w);
assert.equal(w.tickets, 1);
assert.equal(claimWeek(w), w);
w = spendTicket(w, SEASONAL + 3);
assert.ok(w.owned.includes(SEASONAL + 3) && w.tickets === 0);
assert.equal(spendTicket(w, SEASONAL + 4), w);
assert.ok(ornaments[SEASONAL + 11]);
assert.ok(MOMENTS > 0 && monthOf(noon) % 12 === 5);

// Furniture is bought once and swapped freely after that.
let h = begin({ cash: 1e9 });
h = furnish(h, 0, 1);
const paid = h.cash;
assert.ok(paid < 1e9);
h = furnish(furnish(h, 0, 0), 0, 1);
assert.equal(h.cash, paid);
assert.equal(furnish(h, 1, 2), h, "Needs " + needs(1) + " treasures");
assert.equal(furnish(h, rooms.length, 0), h);

// Reopening keeps everything collected and raises every fee.
const old = begin({
  highest: 1, stars: starGoals[0], cash: 5e6, pages: 5, hearts: guests.map(() => 50),
  book: treasures.map(() => 1), levels: initial.levels.map(() => 10),
});
assert.ok(canReopen(old));
assert.equal(canReopen({ ...old, highest: 0 }), false);
const fresh = reopen(old);
assert.equal(fresh.moons[0], 1);
for (const key of ["stars", "cash", "pages", "hearts", "book", "decor"])
  assert.deepEqual(fresh[key], old[key], key);
assert.equal(fresh.levels.filter(Boolean).length, 1);
assert.ok(fee(fresh, 0) > fee({ ...fresh, moons: old.moons }, 0));
assert.equal(reopen(fresh), fresh);
assert.ok(advance(fresh, noon + 60000).cash > fresh.cash);

// Codes bring back a whole game, or show a spa. Anything else is refused.
const back = codes.read("hello\n" + codes.backup(old) + "\n", noon);
assert.equal(back.kind, "save");
assert.deepEqual(back.g, restore(JSON.parse(JSON.stringify(old))));
const card = codes.read(codes.postcard(old), noon);
assert.equal(card.kind, "spa");
assert.deepEqual(card.g.levels, old.levels);
assert.equal(card.g.pages, 0);
for (const bad of ["", "BUBBLE-SAVE:", "BUBBLE-SAVE:abc", codes.backup(old).slice(0, 90), null])
  assert.equal(codes.read(bad, noon), null);
// Reminders are off until asked for, come twice at most, and never at night.
const { reminders } = reminding;
assert.equal(begin().reminders, false);
assert.deepEqual(reminders(begin(), noon), []);
for (let hour = 0; hour < 24; hour++) {
  const now = new Date(2026, 5, 10, hour, 30).getTime(),
    list = reminders(begin({ reminders: true, pages: 1 }), now);
  assert.equal(list.length, 2);
  assert.ok(list[0].at >= now + 8 * 3600e3 && list[1].at > list[0].at + DAY);
  for (const { at, title, body } of list) {
    assert.ok(new Date(at).getHours() >= 10 && new Date(at).getHours() < 20);
    assert.ok(title && body);
  }
}
const about = (x) => reminders(begin({ reminders: true, ...x }), noon)[0].title;
assert.equal(about({ pages: 0 }), "The story goes on");
assert.match(about({ pages: 1, hearts: guests.map((_, k) => (k ? 0 : 5)) }), /^Coco/);
assert.match(about({ pages: 1 }), /^Pip/);
console.log("The story, keepsakes, reopening and codes all work.");
