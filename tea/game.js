// All the rules. State is plain data. Actions return a new state, or the same
// one when they are not allowed.
const { rooms, TIERS, MAX, helpers, guests, BEFRIEND, leaves, pairs, blends, moods, sideKinds, SIDE_MAX, sides, lessons } = require("./content");
const AWAY = 28800,
  GROWTH = 1.23,
  BELL = 20,
  BELL_REST = 150,
  STAYS = 100,
  TRAIN_MAX = 10,
  // Side rooms cost this much more each time, and so does training.
  SIDE_STEP = 9,
  TRAIN_STEP = 3;
const HONORED = [10, 11];
const TRAINING = [600, 3600, 14400, 57600];
const initial = {
  version: 1,
  cash: 120,
  earned: 120,
  levels: rooms.map((_, i) => +(i < 2)),
  helpers: helpers.map(() => null),
  work: helpers.map(() => 0),
  trained: helpers.map(() => 1),
  sides: sides.map(() => 0),
  known: [],
  tea: -1,
  hearts: guests.map(() => 0),
  goal: 0,
  bell: 0,
  bells: 0,
  vip: null,
  nextVip: 100,
  honored: 0,
  event: null,
  nextEvent: 200,
  events: 0,
  serial: 1,
  seed: 7,
  stamp: Date.now(),
  sound: true,
  music: true,
  haptics: true,
  still: false,
  tips: [],
};
const open = (g) => g.levels.filter(Boolean).length;
const stage = (level) => TIERS.filter((n) => level >= n).length;
const cost = (g, i, level = g.levels[i]) => (level ? Math.ceil(rooms[i][4] * GROWTH ** (level - 1) * (knows(g, helperIn(g, i), "thrift") ? 0.9 : 1)) : rooms[i][1]);
// Price of the next `n` upgrades, stopping at the top level.
function bulk(g, i, n) {
  let price = 0,
    count = 0;
  for (let l = g.levels[i]; l < MAX && count < n; l++, count++) price += cost(g, i, l);
  return { price, count };
}
function affordable(g, i) {
  let price = 0,
    count = 0;
  for (let l = g.levels[i]; l && l < MAX; l++, count++) {
    const c = cost(g, i, l);
    if (price + c > g.cash) break;
    price += c;
  }
  return { price, count };
}
const mood = (g) => (g.tea < 0 ? -1 : g.tea % 4);
// How much a blend's effect gives as the house tea, and what finding it adds to
// every price. Later blends do more.
const moodOf = (b) => moods[b % 4][1] * (1 + b / (blends.length - 1));
const worth = (b) => 0.03 + (0.17 * b) / (blends.length - 1);
const pouring = (g, kind) => (mood(g) === kind ? moodOf(g.tea) : 0);
// The bonus from every side room of one kind, or only those on one floor.
const sideBonus = (g, kind, floor) => sideKinds[kind][0] * sides.reduce((n, s, k) => n + (s[3] === kind && (floor == null || s[1] === floor) ? g.sides[k] : 0), 0);
const sideCost = (g, k) => (sides[k][1] === 1 ? 2500 : rooms[sides[k][1]][1] * 0.8) * SIDE_STEP ** g.sides[k];
function fix(g, k) {
  if (!sides[k] || !g.levels[sides[k][1]] || g.sides[k] >= SIDE_MAX || g.cash < sideCost(g, k)) return g;
  return { ...g, cash: g.cash - sideCost(g, k), sides: put(g.sides, k, g.sides[k] + 1) };
}
const skill = (g, j) => 1 + TRAINING.filter((n) => g.work[j] >= n).length;
const helperIn = (g, i) => g.helpers.indexOf(i);
// Whether a helper is at work and has learned a talent.
const knows = (g, j, talent) => j >= 0 && g.helpers[j] >= 0 && hired(g, j) && lessons[j].some((t, n) => t === talent && g.trained[j] >= 5 * (n + 1));
const together = (g, talent) => helpers.filter((_, j) => knows(g, j, talent)).length;
const trainCost = (g, j) => Math.ceil(helpers[j][2] * 0.6 * TRAIN_STEP ** (g.trained[j] - 1));
function train(g, j) {
  if (!helpers[j] || !hired(g, j) || g.trained[j] >= TRAIN_MAX || g.cash < trainCost(g, j)) return g;
  return { ...g, cash: g.cash - trainCost(g, j), trained: put(g.trained, j, g.trained[j] + 1) };
}
// A helper makes a room faster and dearer, more so in the room they know best.
const help = (g, i) => {
  const j = helperIn(g, i);
  return j < 0 ? 1 : 1 + ((helpers[j][3] === i ? 0.5 : 0.25) + 0.05 * (skill(g, j) - 1) + 0.05 * (g.trained[j] - 1)) * (1 + sideBonus(g, 6));
};
// The side rooms that speed up the hall, dock, pantry and boiler.
const SPEEDS = [3, 1, 2, 0];
const rate = (g, i) =>
  g.levels[i]
    ? rooms[i][2] * (1 + 0.05 * (g.levels[i] - 1)) * 1.4 ** stage(g.levels[i]) * help(g, i) * (1 + pouring(g, 1)) * (i < 4 ? 1 + sideBonus(g, SPEEDS.indexOf(i)) : 1) * (knows(g, helperIn(g, i), "swift") ? 1.2 : 1)
    : 0;
const friend = (g, k) => BEFRIEND.filter((n) => g.hearts[k] >= n).length;
const friendships = (g) => guests.reduce((n, _, k) => n + friend(g, k), 0);
const bonuses = (g) => ({
  blends: g.known.reduce((n, b) => n + worth(b), 0) * (1 + sideBonus(g, 4)),
  friends: 0.02 * friendships(g),
  goals: 0.03 * g.goal,
  // Better water, boats and leaves make every cup worth a little more.
  quality: 0.01 * (g.levels[0] + g.levels[1] + g.levels[2] - 2),
});
const boost = (g) => Object.values(bonuses(g)).reduce((n, b) => n * (1 + b), 1);
const fee = (g, i) =>
  rooms[i][3] *
  g.levels[i] *
  (1 + stage(g.levels[i]) * 0.5) *
  help(g, i) *
  boost(g) *
  (i === 1 && g.levels[2] ? 2 : 1) *
  (i > 3 ? 1 + pouring(g, 0) : 1) *
  (1 + sideBonus(g, 5, i)) *
  (knows(g, helperIn(g, i), "charm") ? 1.3 : 1);
// Tea needs water, guests, leaves and seats. The slowest one sets the pace.
const chain = (g) => [0, 1, 2, 3].filter((i) => g.levels[i]);
const flow = (g) => Math.min(...chain(g).map((i) => rate(g, i)));
const slowest = (g) => chain(g).reduce((a, i) => (rate(g, i) < rate(g, a) ? i : a));
const served = (g, i) => Math.min(rate(g, i), flow(g));
const incomeOf = (g, i) => served(g, i) * fee(g, i);
const ringing = (g) => g.bell > 0 && g.stamp < g.bell;
const bellWait = (g) => Math.max(0, Math.ceil((g.bell + BELL_REST * 1000 - g.stamp) / 1000));
const income = (g) => rooms.reduce((n, _, i) => n + (g.levels[i] ? incomeOf(g, i) : 0), 0);
// How much of each step is waiting on the others, from 0 to 1.
const backlog = (g, i) => (g.levels[i] ? Math.max(0, 1 - flow(g) / rate(g, i)) : 0);
const prize = (g, seconds) => Math.max(20, Math.floor(income(g) * seconds));

const pay = (g, amount) => ({ ...g, cash: g.cash + amount, earned: g.earned + amount });
const put = (list, i, v) => list.map((x, j) => (j === i ? v : x));
function build(g) {
  const i = open(g);
  if (i >= rooms.length || g.cash < rooms[i][1]) return g;
  return { ...g, cash: g.cash - rooms[i][1], levels: put(g.levels, i, 1) };
}
function upgrade(g, i, n = 1) {
  if (!g.levels[i]) return g;
  const { price, count } = bulk(g, i, n);
  if (!count || g.cash < price) return g;
  return { ...g, cash: g.cash - price, levels: put(g.levels, i, g.levels[i] + count) };
}
const hired = (g, j) => g.helpers[j] !== null;
function hire(g, j) {
  if (!helpers[j] || hired(g, j) || g.cash < helpers[j][2]) return g;
  const home = helpers[j][3];
  return {
    ...g,
    cash: g.cash - helpers[j][2],
    helpers: put(g.helpers, j, g.levels[home] && helperIn(g, home) < 0 ? home : -1),
  };
}
// Sends a helper to a room, swapping with whoever is there. -1 is a rest.
function assign(g, j, i) {
  if (!hired(g, j) || g.helpers[j] === i || (i !== -1 && !g.levels[i])) return g;
  const other = i < 0 ? -1 : helperIn(g, i);
  let list = put(g.helpers, j, i);
  if (other >= 0) list = put(list, other, g.helpers[j]);
  return { ...g, helpers: list };
}
const hasLeaf = (g, a) => open(g) >= leaves[a][1];
const blendCost = (g) => Math.max(150, Math.floor(income(g) * 60)); // the same wait every time
const canBlend = (g, b) => !!pairs[b] && pairs[b].every((a) => hasLeaf(g, a));
function blend(g, a, b) {
  const id = pairs.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
  if (id < 0 || g.known.includes(id) || !canBlend(g, id) || g.cash < blendCost(g)) return g;
  return { ...g, cash: g.cash - blendCost(g), known: [...g.known, id], tea: g.tea < 0 ? id : g.tea };
}
const pour = (g, id) => (g.known.includes(id) && g.tea !== id ? { ...g, tea: id } : g);
const bellTime = (g) => BELL + 5 * together(g, "echo");
function ring(g) {
  if (bellWait(g) || ringing(g)) return g;
  return { ...g, bell: g.stamp + bellTime(g) * 1000, bells: g.bells + 1 };
}
const visitors = (g) => guests.flatMap(([, , at], k) => (open(g) + 1 > at ? [k] : []));

// Title, progress and where to do it: a room, a menu or the bell.
// Goals come one at a time. Each finished goal adds 3% to everything.
const goals = [
  ["Upgrade the Lantern Dock to level 3", (g) => [g.levels[1], 3], 1],
  ["Build the Leaf Pantry", (g) => [open(g), 3], "floors"],
  ["Ring the red bell", (g) => [g.bells, 1], "bell"],
  ["Mix your first tea", (g) => [g.known.length, 1], "tea"],
  ["Build the Grand Tea Hall", (g) => [open(g), 4], "floors"],
  ["Hire your first helper", (g) => [g.helpers.filter((x) => x !== null).length, 1], "helpers"],
  ["Upgrade the Boiler Cellar to level 15", (g) => [g.levels[0], 15], 0],
  ["Discover 3 teas", (g) => [g.known.length, 3], "tea"],
  ["Upgrade the Grand Tea Hall to level 15", (g) => [g.levels[3], 15], 3],
  ["Earn 3 hearts from your guests", (g) => [friendships(g), 3], "guests"],
  ["Build the Paper Rooms", (g) => [open(g), 5], "floors"],
  ["Hire 3 helpers", (g) => [g.helpers.filter((x) => x !== null).length, 3], "helpers"],
  ["Serve an honored guest", (g) => [g.honored, 1], "guests"],
  ["Upgrade the Leaf Pantry to level 30", (g) => [g.levels[2], 30], 2],
  ["Discover 6 teas", (g) => [g.known.length, 6], "tea"],
  ["Build the Steam Kitchen", (g) => [open(g), 6], "floors"],
  ["Help out in 3 festivals or storms", (g) => [g.events, 3], "guests"],
  ["Upgrade the Grand Tea Hall to level 30", (g) => [g.levels[3], 30], 3],
  ["Hire 5 helpers", (g) => [g.helpers.filter((x) => x !== null).length, 5], "helpers"],
  ["Build the Moon Garden", (g) => [open(g), 7], "floors"],
  ["Discover 12 teas", (g) => [g.known.length, 12], "tea"],
  ["Earn 20 hearts from your guests", (g) => [friendships(g), 20], "guests"],
  ["Upgrade the Lantern Dock to level 50", (g) => [g.levels[1], 50], 1],
  ["Build the Teacup Baths", (g) => [open(g), 8], "floors"],
  ["Upgrade the Steam Kitchen to level 50", (g) => [g.levels[5], 50], 5],
  ["Serve 10 honored guests", (g) => [g.honored, 10], "guests"],
  ["Build the Cricket Hall", (g) => [open(g), 9], "floors"],
  ["Hire 8 helpers", (g) => [g.helpers.filter((x) => x !== null).length, 8], "helpers"],
  ["Discover 20 teas", (g) => [g.known.length, 20], "tea"],
  ["Upgrade the Grand Tea Hall to level 75", (g) => [g.levels[3], 75], 3],
  ["Build the Owner's Attic", (g) => [open(g), 10], "floors"],
  ["Earn 45 hearts from your guests", (g) => [friendships(g), 45], "guests"],
  ["Discover all 28 teas", (g) => [g.known.length, 28], "tea"],
  ["Hire everyone", (g) => [g.helpers.filter((x) => x !== null).length, 10], "helpers"],
  ["Upgrade the Owner's Attic to level 50", (g) => [g.levels[9], 50], 9],
  ["Upgrade every floor to level 100", (g) => [g.levels.filter((l) => l >= 100).length, 10], "floors"],
  ["Fix up 5 side rooms", (g) => [g.sides.filter(Boolean).length, 5], "floors"],
  ["Train a helper to level 5", (g) => [Math.max(...g.trained), 5], "helpers"],
  ["Finish every side room", (g) => [g.sides.filter((n) => n >= SIDE_MAX).length, sides.length], "floors"],
];
function goal(g) {
  if (!goals[g.goal]) return null;
  const [title, test, to] = goals[g.goal], [have, need] = test(g);
  return { title, to, have: Math.min(have, need), need, done: have >= need, reward: prize(g, 90) };
}
const claim = (g) => (goal(g)?.done ? { ...pay(g, goal(g).reward), goal: g.goal + 1 } : g);

const next = (seed) => (seed * 16807) % 2147483647;
// Guests and weather that only turn up while someone is watching.
function happenings(g, seconds) {
  let seed = g.seed;
  const rnd = (n) => ((seed = next(seed)), Math.floor((seed / 2147483647) * n));
  let { vip, event, nextVip, nextEvent, serial } = g;
  if (vip && g.stamp >= vip.until) vip = null;
  if (event && g.stamp >= event.until) event = null;
  if (g.levels[3]) {
    if (!vip && (nextVip -= seconds) <= 0) {
      const kind = HONORED[rnd(2)];
      // Mostly something you can pour, sometimes a hint at a new blend.
      const hint = pairs.flatMap((_, b) => (canBlend(g, b) && !g.known.includes(b) ? [b] : []));
      const from = g.known.length && (rnd(10) < 7 || !hint.length) ? g.known : hint;
      const rooms = g.levels.flatMap((l, i) => (l && i > 2 ? [i] : []));
      vip = { kind, room: rooms[rnd(rooms.length)], want: from.length ? from[rnd(from.length)] : -1, until: g.stamp + STAYS * 1000 };
      nextVip = 150 + rnd(90);
    }
    if (!event && (nextEvent -= seconds) <= 0) {
      const kind = rnd(2) ? "festival" : "storm", n = kind === "storm" ? 4 : 8;
      event = {
        kind,
        until: g.stamp + 45000,
        spots: Array.from({ length: n }, (_, k) => ({ id: serial + k, room: rnd(open(g)), x: kind === "storm" ? rnd(7) - 3 : -4.2 + k * 1.2 })),
      };
      serial += n;
      nextEvent = 200 + rnd(120);
    }
  }
  return { ...g, vip, event, nextVip, nextEvent, serial, seed };
}
const luck = (g) => 1 + pouring(g, 3);
const eventPrize = (g) => prize(g, g.event?.kind === "storm" ? 25 : 14) * luck(g);
function answer(g, id) {
  if (!g.event || !g.event.spots.some((s) => s.id === id)) return g;
  const spots = g.event.spots.filter((s) => s.id !== id);
  return { ...pay(g, eventPrize(g)), event: spots.length ? { ...g.event, spots } : null, events: g.events + !spots.length };
}
const vipPrize = (g) => prize(g, 240) * luck(g);
const canServe = (g) => !!g.vip && (g.vip.want < 0 || g.known.includes(g.vip.want));
function serve(g) {
  if (!canServe(g)) return g;
  const k = g.vip.kind, step = BEFRIEND[friend(g, k)] ?? 0;
  return {
    ...pay(g, vipPrize(g)),
    vip: null,
    honored: g.honored + 1,
    // Honored guests come rarely, so three visits fill each heart.
    hearts: put(g.hearts, k, g.hearts[k] + Math.ceil(step / 3)),
  };
}
// Moves time forward. Time away is capped and never brings surprises.
function advance(g, now, watching = false) {
  const gap = Math.floor((now - g.stamp) / 1000);
  if (gap < 1) return now < g.stamp - 60000 ? { ...g, stamp: now, bell: 0, vip: null, event: null } : g;
  const seconds = Math.min(AWAY, gap), away = gap > 60;
  const rung = Math.max(0, Math.min(seconds, (g.bell - g.stamp) / 1000));
  const made = income(g) * (seconds + 2 * rung) * (away ? (1 + pouring(g, 2)) * (1 + 0.2 * together(g, "night")) : 1);
  const list = visitors(g).filter((k) => !HONORED.includes(k)), each = ((flow(g) * seconds) / Math.max(1, list.length)) * (1 + 0.5 * together(g, "host"));
  const hearts = g.hearts.map((h, k) => (list.includes(k) ? h + each * (g.tea === guests[k][3] ? 3 : 1) : h));
  const work = g.work.map((w, j) => (g.helpers[j] >= 0 && hired(g, j) ? w + seconds : w));
  const after = { ...pay(g, made), hearts, work, stamp: g.stamp + gap * 1000 };
  if (away) return { ...after, vip: null, event: null };
  return watching ? happenings(after, seconds) : after;
}

const count = (v, low = 0, high = Infinity) => Number.isInteger(v) && v >= low && v <= high;
const amount = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);
const record = (v) => !!v && typeof v === "object" && !Array.isArray(v);
// Accepts any saved object. Bad fields fall back and the rest is kept.
function restore(saved) {
  const g = { ...initial, ...saved, version: initial.version };
  for (const k of ["cash", "earned", "stamp", "bell"]) g[k] = amount(g[k], initial[k]);
  for (const k of ["bells", "honored", "events", "serial", "nextVip", "nextEvent"]) g[k] = count(g[k]) ? g[k] : initial[k];
  g.seed = count(g.seed, 1, 2147483646) ? g.seed : initial.seed;
  g.goal = count(g.goal, 0, goals.length) ? g.goal : 0;
  for (const k of ["sound", "music", "haptics", "still"]) if (typeof g[k] !== "boolean") g[k] = initial[k];
  g.levels = rooms.map((_, i) => (count(g.levels?.[i], 0, MAX) ? g.levels[i] : 0));
  g.levels[0] ||= 1;
  g.levels[1] ||= 1;
  // Floors stack, so none can float above a missing one.
  const gapAt = g.levels.indexOf(0);
  if (gapAt >= 0) g.levels = g.levels.map((l, i) => (i > gapAt ? 0 : l));
  g.tips = Array.isArray(g.tips) ? [...new Set(g.tips)].filter((id) => typeof id === "string") : [];
  const taken = new Set();
  g.helpers = helpers.map((_, j) => {
    const i = g.helpers?.[j];
    if (i == null || !count(i, -1, rooms.length - 1)) return null;
    if (i < 0 || !g.levels[i] || taken.has(i)) return -1;
    taken.add(i);
    return i;
  });
  g.work = helpers.map((_, j) => amount(g.work?.[j], 0));
  g.trained = helpers.map((_, j) => (count(g.trained?.[j], 1, TRAIN_MAX) ? g.trained[j] : 1));
  g.sides = sides.map((s, k) => (g.levels[s[1]] && count(g.sides?.[k], 0, SIDE_MAX) ? g.sides[k] : 0));
  g.hearts = guests.map((_, k) => amount(g.hearts?.[k], 0));
  g.known = Array.isArray(g.known) ? [...new Set(g.known)].filter((b) => count(b, 0, blends.length - 1)) : [];
  if (!g.known.includes(g.tea)) g.tea = g.known.length ? g.known[0] : -1;
  const v = g.vip;
  if (!record(v) || !HONORED.includes(v.kind) || !g.levels[v.room] || !count(v.want, -1, blends.length - 1) || !Number.isFinite(v.until)) g.vip = null;
  const e = g.event;
  if (!record(e) || !["festival", "storm"].includes(e.kind) || !Number.isFinite(e.until) || !Array.isArray(e.spots) || !e.spots.length || !e.spots.every((s) => record(s) && count(s.id) && g.levels[s.room] && Number.isFinite(s.x))) g.event = null;
  // A clock set forward and back must not leave the bell stuck.
  if (g.bell > g.stamp + bellTime(g) * 1000) g.bell = 0;
  return g;
}
module.exports = {
  SIDE_MAX, TRAIN_MAX, bellTime, fix, knows, moodOf, sideBonus, sideCost, train, trainCost, worth,
  AWAY, BELL, BELL_REST, HONORED, advance, affordable, answer, assign, backlog, bellWait, blend, blendCost, bonuses, boost, build, bulk, canBlend, canServe,
  claim, cost, eventPrize, fee, flow, friend, friendships, goal, goals, hasLeaf, help, helperIn, hire, hired, income, incomeOf, initial, open, pour, prize,
  rate, restore, ring, ringing, serve, served, skill, slowest, stage, upgrade, vipPrize, visitors,
};
