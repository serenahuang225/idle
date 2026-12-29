// All the rules. State is plain data. Actions return a new state, or the same
// one when they are not allowed.
const life = require("./life");
const wonders = require("./wonders");
const { cards } = require("./culture");
const { places, TIERS, MAX, helpers, guests, BEFRIEND, leaves, pairs, blends, moods, sideKinds, SIDE_MAX, lessons, keepsakes, gifts, wishes } = require("./content");
const { rooms } = places[0], FLOORS = rooms.length;
const AWAY = 28800,
  // Upgrades get dearer quickly at first, then more gently, so that the last
  // decorations are within reach.
  GROWTH = 1.23,
  LATER = 1.15,
  LAST = 1.06,
  KNEE = 40,
  PEAK = 75,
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
  version: 2,life:life.restore(),
  wonders: null, // filled in below
  // The teahouse you are in. Its coins, floors and side rooms are the fields
  // below, and the others wait in `houses`.
  house: 0,
  houses: places.map(() => null),
  cash: 120,
  earned: 120,
  levels: rooms.map((_, i) => +(i < 2)),
  helpers: helpers.map(() => null),
  work: helpers.map(() => 0),
  trained: helpers.map(() => 1),
  sides: places[0].sides.map(() => 0),
  stars: 3, // this teahouse's rating, from 1 to 5
  line: 0, // how full the waiting line is, from 0 to 1
  known: [],
  tea: -1,
  hearts: guests.map(() => 0),
  favors: guests.map(() => 0),
  shown: [], // keepsakes on display
  read: [], // culture cards already opened, by ID
  done: [], // goals already collected, by ID
  daily: null,
  days: 0,
  counts: { served: 0, bought: 0, poured: 0, tipped: 0 },
  whale: null,
  nextWhale: 0,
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
  sheet: 0.4, // how much of the screen an open panel covers
  tips: [],
};
initial.wonders = wonders.restore();
const open = (g) => g.levels.filter(Boolean).length;
const place = (g) => places[g.house];
const roomsOf = (g) => places[g.house].rooms;
const sidesOf = (g) => places[g.house].sides;
// The same player, standing in another teahouse.
// Keep the active tower in the snapshot so its crowns still count elsewhere.
const within = (g, h) => (h === g.house ? g : { ...g, house: h, bell: 0, ...g.houses[h], houses: put(put(g.houses, g.house, stay(g)), h, null) });
const levelsIn = (g, h) => (h === g.house ? g.levels : g.houses[h]?.levels || []);
const openIn = (g, h) => levelsIn(g, h).filter(Boolean).length;
// The owner's floor at the top of one teahouse opens the way to the next.
const canTravel = (g, h) => !!places[h] && (h === 0 || h === g.house || !!g.houses[h] || openIn(g, h - 1) >= FLOORS);
const fresh = (h) => ({ cash: places[h].start, earned: places[h].start, levels: rooms.map((_, i) => +(i < 2)), sides: places[h].sides.map(() => 0), stars: 3 });
const stay = ({ cash, earned, levels, sides, stars }) => ({ cash, earned, levels, sides, stars });
function travel(g, h) {
  if (h === g.house || !canTravel(g, h)) return g;
  return { ...g, ...(g.houses[h] || fresh(h)), house: h, houses: put(put(g.houses, g.house, stay(g)), h, null), vip: null, event: null, whale: null, bell: 0, line: 0, wonders: { ...g.wonders, guest: null } };
}
// One bonus for reaching the top of a teahouse, another for bringing every floor to 50.
const crowns = (g) => places.reduce((n, _, h) => n + (openIn(g, h) >= FLOORS) + (openIn(g, h) >= FLOORS && levelsIn(g, h).every((l) => l >= 50)), 0);
// A helper's post is their teahouse and floor in one number, or -1 to rest.
const post = (g, j) => (g.helpers[j] == null || g.helpers[j] < 0 ? null : { house: Math.floor(g.helpers[j] / FLOORS), room: g.helpers[j] % FLOORS });
const steep = (n) => GROWTH ** Math.min(n, KNEE) * LATER ** Math.min(Math.max(0, n - KNEE), PEAK - KNEE) * LAST ** Math.max(0, n - PEAK);
const stage = (level) => TIERS.filter((n) => level >= n).length;
const cost = (g, i, level = g.levels[i]) => (level ? Math.ceil(roomsOf(g)[i][4] * steep(level - 1) * (knows(g, helperIn(g, i), "thrift") ? 0.9 : 1)) : roomsOf(g)[i][1]);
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
const moodOf = (b) => moods[b % 4][1] * (1 + b / 27);
const worth = (b) => 0.03 + (0.17 * b) / 27;
const pouring = (g, kind) => (mood(g) === kind ? moodOf(g.tea) : 0);
// The bonus from every side room of one kind, or only those on one floor.
const sideBonus = (g, kind, floor) => sideKinds[kind][0] * sidesOf(g).reduce((n, s, k) => n + (s[3] === kind && (floor == null || s[1] === floor) ? g.sides[k] : 0), 0);
const sideCost = (g, k) => { const floor = sidesOf(g)[k][1]; return (floor === 1 ? 2500 * place(g).dear : roomsOf(g)[floor][1] * 0.8) * SIDE_STEP ** g.sides[k]; };
function fix(g, k) {
  if (!sidesOf(g)[k] || !g.levels[sidesOf(g)[k][1]] || g.sides[k] >= SIDE_MAX || g.cash < sideCost(g, k)) return g;
  return { ...g, cash: g.cash - sideCost(g, k), sides: put(g.sides, k, g.sides[k] + 1) };
}
const skill = (g, j) => 1 + TRAINING.filter((n) => g.work[j] >= n).length;
const helperIn = (g, i) => g.helpers.indexOf(g.house * FLOORS + i);
// How much the keepsakes on display add, by kind.
const display = (g, kind) => gifts[kind][0] * g.shown.filter((k) => keepsakes[k][1] === kind).length;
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
    ? roomsOf(g)[i][2] * (1 + display(g, 1)) * (1 + 0.05 * (g.levels[i] - 1)) * 1.4 ** stage(g.levels[i]) * help(g, i) * (1 + pouring(g, 1)) * (i < 4 ? 1 + sideBonus(g, SPEEDS.indexOf(i)) : 1) * (knows(g, helperIn(g, i), "swift") ? 1.2 : 1)
    : 0;
// The fourth heart waits until you have done what they asked.
const friend = (g, k) => Math.min(g.favors[k] ? 5 : 3, BEFRIEND.filter((n) => g.hearts[k] >= n).length);
const asks = (g, k) => friend(g, k) === 3 && !g.favors[k];
function granted(g, k) {
  const [kind, which, level] = wishes[k];
  if (kind === "tea") return g.tea === guests[k][3];
  return (kind === "floor" ? levelsIn(g, 0)[which] : within(g, 0).sides[which]) >= level;
}
const favorPrize = (g) => prize(g, 600);
function favor(g, k) {
  if (!guests[k] || !asks(g, k) || !granted(g, k)) return g;
  return { ...pay(g, favorPrize(g)), favors: put(g.favors, k, 1), hearts: put(g.hearts, k, Math.max(g.hearts[k], BEFRIEND[2])) };
}
const SHELF = 3;
// Puts a keepsake on the shelf, or takes it down.
function show(g, k) {
  if (g.shown.includes(k)) return { ...g, shown: g.shown.filter((x) => x !== k) };
  return !keepsakes[k] || friend(g, k) < 5 || g.shown.length >= SHELF ? g : { ...g, shown: [...g.shown, k] };
}
const friendships = (g) => guests.reduce((n, _, k) => n + friend(g, k), 0);
const bonuses = (g) => ({
  blends: g.known.reduce((n, b) => n + worth(b), 0) * (1 + sideBonus(g, 4)),
  friends: 0.02 * friendships(g),
  goals: 0.03 * g.done.length,
  days: 0.01 * Math.min(50, g.days),
  keepsakes: display(g, 0),
  houses: 0.5 * crowns(g),
  // Three stars is an ordinary teahouse. Each star more or less is worth a tenth.
  stars: 0.1 * (g.stars - 3),
  // Better water, boats and leaves make every cup worth a little more.
  quality: 0.01 * (g.levels[0] + g.levels[1] + g.levels[2] - 2),
});
const boost = (g) => Object.values(bonuses(g)).reduce((n, b) => n * (1 + b), 1);
const fee = (g, i) =>
  roomsOf(g)[i][3] *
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
const ordinary = (g) => rooms.reduce((n, _, i) => n + (g.levels[i] ? incomeOf(g, i) : 0), 0);
// How much of each step is waiting on the others, from 0 to 1.
const uplift=(g,seconds)=>Math.min(seconds,Math.max(0,(life.local(g).bonus-g.stamp)/1000))
const income=g=>ordinary(g)*(life.local(g).bonus>g.stamp?1.2:1)
const backlog = (g, i) => (g.levels[i] ? Math.max(0, 1 - flow(g) / rate(g, i)) : 0);

// --- The waiting line and the rating ------------------------------------------
// Boats bring guests at the dock's pace. If the other rooms can't keep up, a line
// forms. Once it is full, new guests turn around and tell their friends.
// It only counts once there is a hall to sit in, and only while someone plays.
const ROOMY = 0.1, FILL = 30, DRAIN = 12, FALL = 180, CLIMB = 300, PARTY_LINE = 0.34, HUFF = 0.1;
const judged = (g) => g.levels[3] > 0;
const others = (g) => [0, 2, 3].filter((i) => g.levels[i]);
// The share of arriving guests that nobody has time for. Below zero is room to spare.
const excess = (g, dock = rate(g, 1)) => (judged(g) ? 1 - (Math.min(...others(g).map((i) => rate(g, i))) * (ringing(g) ? 3 : 1)) / dock : 0);
const crowded = (g) => excess(g) > ROOMY;
const leaving = (g) => (g.line >= 1 && crowded(g) ? Math.min(1, excess(g)) : 0);
// The room that is holding up the line.
const behind = (g) => others(g).reduce((a, i) => (rate(g, i) < rate(g, a) ? i : a));
// Whether `n` more dock upgrades would bring more guests than the rooms can serve.
const overrun = (g, n = 1) => crowded({ ...g, bell: 0, levels: put(g.levels, 1, Math.min(MAX, g.levels[1] + n)) });
// The rating settles here if this share of guests keeps being turned away. It is
// always under three stars, and never so low that a first day feels hopeless.
const lowest = (share) => 3 - 1.6 * (Math.max(0, Math.min(1, share) - ROOMY) / (1 - ROOMY));
const falling = (g) => leaving(g) > 0 && g.stars > lowest(excess(g));
const between = (v, low, high) => Math.max(low, Math.min(high, v));
function wait(g, seconds) {
  if (!judged(g)) return g.line ? { ...g, line: 0 } : g;
  const share = excess(g), line = between(g.line + (seconds * (Math.max(-1, share) - ROOMY)) / (share > ROOMY ? FILL : DRAIN), 0, 1);
  // The worst crowding costs a star in three minutes. It takes five to earn one back.
  // While the line has room nobody is turned away, so the rating climbs.
  const filling = share > ROOMY ? Math.min(seconds, ((1 - g.line) * FILL) / (share - ROOMY)) : seconds;
  const peak = Math.min(5, g.stars + filling / CLIMB);
  const stars = Math.min(peak, Math.max(lowest(share), peak - (Math.min(1, share) * (seconds - filling)) / FALL));
  return { ...g, line, stars: between(stars, 1, 5) };
}
const prize = (g, seconds) => Math.max(20, Math.floor(income(g) * seconds));

const pay = (g, amount) => ({ ...g, cash: g.cash + amount, earned: g.earned + amount });
const tally = (g, k, n) => ({ ...g.counts, [k]: g.counts[k] + n });
const put = (list, i, v) => list.map((x, j) => (j === i ? v : x));
function build(g) {
  const i = open(g);
  if (i >= FLOORS || g.cash < roomsOf(g)[i][1]) return g;
  return { ...g, cash: g.cash - roomsOf(g)[i][1], levels: put(g.levels, i, 1) };
}
function upgrade(g, i, n = 1) {
  if (!g.levels[i]) return g;
  const { price, count } = bulk(g, i, n);
  if (!count || g.cash < price) return g;
  return { ...g, cash: g.cash - price, levels: put(g.levels, i, g.levels[i] + count), counts: tally(g, "bought", count) };
}
const hired = (g, j) => g.helpers[j] !== null;
function hire(g, j) {
  if (!helpers[j] || hired(g, j) || g.cash < helpers[j][2]) return g;
  const home = helpers[j][3];
  return {
    ...g,
    cash: g.cash - helpers[j][2],
    helpers: put(g.helpers, j, g.levels[home] && helperIn(g, home) < 0 ? g.house * FLOORS + home : -1),
  };
}
// Sends a helper to a room, swapping with whoever is there. -1 is a rest.
function assign(g, j, i) {
  const to = i < 0 ? -1 : g.house * FLOORS + i;
  if (!hired(g, j) || g.helpers[j] === to || (i !== -1 && !g.levels[i])) return g;
  const other = i < 0 ? -1 : helperIn(g, i);
  let list = put(g.helpers, j, to);
  if (other >= 0) list = put(list, other, g.helpers[j]);
  return { ...g, helpers: list };
}
const hasLeaf = (g, a) => openIn(g, leaves[a][3] || 0) >= leaves[a][1];
const blendCost = (g) => Math.max(150, Math.floor(income(g) * 60)); // the same wait every time
const canBlend = (g, b) => !!pairs[b] && pairs[b].every((a) => hasLeaf(g, a));
function blend(g, a, b) {
  const id = pairs.findIndex(([x, y]) => x === Math.min(a, b) && y === Math.max(a, b));
  if (id < 0 || g.known.includes(id) || !canBlend(g, id) || g.cash < blendCost(g)) return g;
  return { ...g, cash: g.cash - blendCost(g), known: [...g.known, id], tea: g.tea < 0 ? id : g.tea };
}
const pour = (g, id) => (g.known.includes(id) && g.tea !== id ? { ...g, tea: id, counts: tally(g, "poured", 1) } : g);
const bellTime = (g) => BELL + 5 * together(g, "echo");
function ring(g) {
  if (bellWait(g) || ringing(g)) return g;
  const rung = { ...g, bell: g.stamp + bellTime(g) * 1000, bells: g.bells + 1 };
  return life.night(g) && g.levels[2] ? wonders.secret(rung, 6) : rung;
}
const visitors = (g) => guests.flatMap(([, , at, , , h = 0], k) => (openIn(g, h) >= at ? [k] : []));

// Title, progress and where to do it: a room, a menu or the bell.
// Three show at once. Each finished goal adds 3% to everything.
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
  ["Finish every side room", (g) => [g.sides.filter((n) => n >= SIDE_MAX).length, g.sides.length], "floors"],
  // From here on, a fourth entry names the one teahouse where a goal shows.
  ["Finish a day's three requests", (g) => [g.days, 1], "today"],
  ["Collect 10 tips from the sky whale's guests", (g) => [g.counts.tipped, 10], "whale"],
  ["Do a favor for a guest", (g) => [g.favors.filter(Boolean).length, 1], "guests"],
  ["Put a keepsake on display", (g) => [g.shown.length, 1], "guests"],
  ["Upgrade every floor to level 25", (g) => [g.levels.filter((l) => l >= 25).length, 10], "floors"],
  ["Upgrade every floor to level 50", (g) => [g.levels.filter((l) => l >= 50).length, 10], "floors"],
  ["Finish 10 days of requests", (g) => [g.days, 10], "today"],
  ["Earn all five hearts from 5 guests", (g) => [guests.filter((_, k) => friend(g, k) === 5).length, 5], "guests"],
  ["Ride the whale to Snowbell Lodge", (g) => [+(!!g.houses[1] || g.house >= 1), 1], "travel", null],
  ["Build the Great Hearth Hall", (g) => [open(g), 4], "floors", 1],
  ["Fix up 8 side rooms", (g) => [g.sides.filter(Boolean).length, 8], "floors", 1],
  ["Find a tea made with yuzu", (g) => [+g.known.some((b) => pairs[b].includes(8)), 1], "tea", 1],
  ["Build the Bamboo Garden", (g) => [open(g), 7], "floors", 1],
  ["Bring every guest of the lodge a heart", (g) => [[18, 19, 20, 21].filter((k) => friend(g, k)).length, 4], "guests", 1],
  ["Upgrade every floor to level 25", (g) => [g.levels.filter((l) => l >= 25).length, 10], "floors", 1],
  ["Build the Snow-Viewing Loft", (g) => [open(g), 10], "floors", 1],
  ["Finish all 34 side rooms", (g) => [g.sides.filter((n) => n >= SIDE_MAX).length, g.sides.length], "floors", 1],
  ["Upgrade every floor to level 100", (g) => [g.levels.filter((l) => l >= 100).length, 10], "floors", 1],
  ["Ride the whale to Tidesong House", (g) => [+(!!g.houses[2] || g.house === 2), 1], "travel", null],
  ["Build the Hall of Sails", (g) => [open(g), 4], "floors", 2],
  ["Fix up 12 side rooms", (g) => [g.sides.filter(Boolean).length, 12], "floors", 2],
  ["Find a tea made with black sugar", (g) => [+g.known.some((b) => pairs[b].includes(9)), 1], "tea", 2],
  ["Build the Banyan Garden", (g) => [open(g), 7], "floors", 2],
  ["Bring every guest of the islands a heart", (g) => [[22, 23, 24, 25].filter((k) => friend(g, k)).length, 4], "guests", 2],
  ["Discover all 45 teas", (g) => [g.known.length, 45], "tea", 2],
  ["Build the Sunrise Loft", (g) => [open(g), 10], "floors", 2],
  ["Finish all 45 side rooms", (g) => [g.sides.filter((n) => n >= SIDE_MAX).length, g.sides.length], "floors", 2],
  ["Upgrade every floor to level 100", (g) => [g.levels.filter((l) => l >= 100).length, 10], "floors", 2],
  ["Earn every heart", (g) => [friendships(g), guests.length * 5], "guests"],
];
goals.push(
 ["Ride to Moonlit Spirit Inn",g=>[+(g.house===3||!!g.houses[3]),1],"travel",null],
 ["Open the Hall of Orbits",g=>[open(g),4],"floors",3],
 ["Open the Koi Moon Pools",g=>[open(g),8],"floors",3],
 ["Build the Dawn Observatory",g=>[open(g),10],"floors",3],
 ["Mend every lunar side room",g=>[g.sides.filter(x=>x>=SIDE_MAX).length,51],"floors",3]
);
// The order goals are offered in. Easy ones come first. IDs never change.
const ORDER = [0, 1, 2, 3, 4, 5, 39, 36, 6, 7, 8, 40, 9, 10, 11, 12, 37, 13, 14, 15, 16, 17, 18, 41, 19, 20, 21, 22, 42, 23, 24, 25, 26, 27, 43, 28, 29, 45, 30, 47, 31, 32, 33, 46, 44, 34, 38, 35,
  48, 49, 50, 51, 52, 53, 54, 55, 57, 56, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67,68,69,70,71,72];
// Goals about one teahouse's floors only show there. IDs 0 to 38 came first and
// have no fourth entry, so the ones that count floors or side rooms are listed.
const HERE = [0, 1, 4, 6, 8, 10, 13, 15, 17, 19, 22, 23, 24, 26, 29, 30, 34, 35, 36, 38, 43, 44];
const homeOf = (id) => goals[id][3] ?? (HERE.includes(id) ? 0 : null);
// A goal that can be worked on now.
const offered = (g, id) => (homeOf(id) == null || homeOf(id) === g.house) && !g.done.includes(id) && (goals[id][2] !== "travel" || canTravel(g, id === 47 ? 1 : id===68?3:2));

const GOALS = 3;
function describe(g, id) {
  const [title, test, to] = goals[id], [have, need] = test(g);
  return { id, title, to, have: Math.min(have, need), need, done: have >= need, reward: prize(g, 90) };
}
const goalsNow = (g) => ORDER.filter((id) => offered(g, id)).slice(0, GOALS).map((id) => describe(g, id));
const goal = (g) => goalsNow(g)[0] || null;
function claim(g, id = goalsNow(g).find((x) => x.done)?.id) {
  const x = goalsNow(g).find((x) => x.id === id);
  return x?.done ? { ...pay(g, x.reward), done: [...g.done, id] } : g;
}

// --- Three small requests a day ----------------------------------------------
// Words, how many, which counter, and when it can be asked. Missing a day costs nothing.
const tasks = [
  [(n) => `Serve ${n.toLocaleString("en-US")} guests`, (g) => Math.max(20, Math.round((flow(g) * 600) / 10) * 10), (g) => g.counts.served, () => true],
  [(n) => `Buy ${n} floor upgrades`, () => 5, (g) => g.counts.bought, (g) => g.levels.some((l) => l && l < MAX - 5)],
  [(n) => `Ring the bell ${n} times`, () => 2, (g) => g.bells, () => true],
  [(n) => `Collect ${n} tips from the whale's guests`, () => 6, (g) => g.counts.tipped, () => true],
  [() => "Help out in a festival or storm", () => 1, (g) => g.events, (g) => !!g.levels[3]],
  [() => "Serve an honored guest", () => 1, (g) => g.honored, (g) => !!g.levels[3] && g.known.length > 0],
  [() => "Pour a different tea", () => 1, (g) => g.counts.poured, (g) => g.known.length > 1],
];
// The player's own calendar day.
const dayOf = (stamp) => { const d = new Date(stamp); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function morning(g) {
  const day = dayOf(g.stamp);
  if (g.daily && g.daily.day >= day) return g;
  const can = tasks.flatMap((t, k) => (t[3](g) ? [k] : []));
  let seed = (day * 48271 + 11) % 2147483647;
  const list = [];
  while (list.length < 3 && can.length) {
    seed = next(seed);
    const [kind] = can.splice(seed % can.length, 1);
    list.push({ kind, need: tasks[kind][1](g), from: Math.floor(tasks[kind][2](g)), paid: false });
  }
  return { ...g, daily: { day, list } };
}
const DAILY = 300;
const requests = (g) => (g.daily?.list || []).map((t) => {
  const have = Math.min(t.need, Math.max(0, Math.floor(tasks[t.kind][2](g)) - t.from));
  return { ...t, title: tasks[t.kind][0](t.need), have, done: have >= t.need, reward: prize(g, DAILY) };
});
function finish(g, n) {
  const t = requests(g)[n];
  if (!t?.done || t.paid) return g;
  const list = put(g.daily.list, n, { ...g.daily.list[n], paid: true });
  return { ...pay(g, t.reward), daily: { ...g.daily, list }, days: g.days + list.every((x) => x.paid) };
}

// --- Culture cards -----------------------------------------------------------
// A card is found once its floor is fully repaired. Reading one pays nothing:
// these are things people hold dear, not prizes.
const MENDED = TIERS[2];
const found = (g) => cards.flatMap((c, id) => ((levelsIn(g, c.house)[c.floor] || 0) >= MENDED ? [id] : []));
const unread = (g) => found(g).filter((id) => !g.read.includes(id));
const reading = (g, id) => (unread(g).includes(id) ? { ...g, read: [...g.read, id] } : g);
// --- The sky whale -----------------------------------------------------------
const PARTY = 18, WHALE = 60000;
// The whale is on its way. Each of its guests leaves one tip if you greet them.
// They join the line all at once, and whoever doesn't fit goes home cross.
function land(g) {
  if (g.stamp < g.nextWhale) return g;
  const line = judged(g) ? g.line + PARTY_LINE : 0;
  return { ...g, whale: { left: PARTY, until: g.stamp + 48000 }, nextWhale: g.stamp + WHALE, line: Math.min(1, line), stars: between(g.stars - (HUFF * Math.max(0, line - 1)) / PARTY_LINE, 1, 5) };
}
const tipPrize = (g) => prize(g, 8) * luck(g);
function greet(g) {
  if (!g.whale?.left || g.stamp >= g.whale.until) return g;
  const left = g.whale.left - 1;
  return { ...pay(g, tipPrize(g)), whale: left ? { ...g.whale, left } : null, counts: tally(g, "tipped", 1) };
}

const next = (seed) => (seed * 16807) % 2147483647;
// Guests and weather that only turn up while someone is watching.
function happenings(g, seconds) {
  let seed = g.seed;
  const rnd = (n) => ((seed = next(seed)), Math.floor((seed / 2147483647) * n));
  let { vip, event, nextVip, nextEvent, serial } = g;
  if (vip && g.stamp >= vip.until) vip = null;
  if (event && g.stamp >= event.until) event = null;
  const whale = g.whale && g.stamp < g.whale.until ? g.whale : null;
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
  return { ...g, whale, vip, event, nextVip, nextEvent, serial, seed };
}
const luck = (g) => (1 + pouring(g, 3)) * (1 + display(g, 3));
const eventPrize = (g) => prize(g, g.event?.kind === "storm" ? 25 : 14) * luck(g);
function answer(g, id) {
  if (!g.event || g.stamp >= g.event.until || !g.event.spots.some((s) => s.id === id)) return g;
  const spots = g.event.spots.filter((s) => s.id !== id);
  return { ...pay(g, eventPrize(g)), event: spots.length ? { ...g.event, spots } : null, events: g.events + !spots.length };
}
const vipPrize = (g) => prize(g, 240) * luck(g);
const canServe = (g) => !!g.vip && g.stamp < g.vip.until && (g.vip.want < 0 || g.known.includes(g.vip.want));
// How well the tea was brewed by hand, from 1 (or a helper pouring) to 3.
const POURED = [1, 1.25, 1.5];
function serve(g, score = 1) {
  if (!canServe(g) || !POURED[score - 1]) return g;
  const k = g.vip.kind, step = BEFRIEND[friend(g, k)] ?? 0;
  return {
    ...pay(g, vipPrize(g) * POURED[score - 1]),
    wonders: score === 3 ? { ...g.wonders, perfect: g.wonders.perfect + 1 } : g.wonders,
    vip: null,
    honored: g.honored + 1,
    // Honored guests come rarely, so three visits fill each heart.
    hearts: put(g.hearts, k, g.hearts[k] + Math.ceil(step / 3)),
  };
}
// Moves time forward. Time away is capped and never brings surprises.
function advance(g, now, watching = false) {
  const gap = Math.floor((now - g.stamp) / 1000);
  if (gap < 1) return now < g.stamp - 60000 ? { ...g, stamp: now, bell: 0, vip: null, event: null, whale: null, nextWhale: 0, daily: null } : g;
  const seconds = Math.min(AWAY, gap), away = gap > 60;
  const rung = Math.max(0, Math.min(seconds, (g.bell - g.stamp) / 1000));
  const rest = away ? (1 + pouring(g, 2)) * (1 + 0.2 * together(g, "night")) * (1 + display(g, 2)) : 1, made = ordinary(g) * (seconds + 2 * rung + .2*uplift(g,seconds) + .4*uplift(g,rung)) * rest;
  // The other teahouses keep earning too.
  const houses = g.houses.some(Boolean) ? g.houses.map((x, h) => (x ? stay(pay(x, ordinary(within(g,h))*(seconds+.2*uplift(within(g,h),seconds))*rest)) : x)) : g.houses;
  const list = visitors(g).filter((k) => !HONORED.includes(k)), each = ((flow(g) * seconds) / Math.max(1, list.length)) * (1 + 0.5 * together(g, "host"));
  const hearts = g.hearts.map((h, k) => (list.includes(k) ? h + each * (g.tea === guests[k][3] ? 3 : 1) : h));
  const work = g.work.map((w, j) => (g.helpers[j] >= 0 && hired(g, j) ? w + seconds : w));
  const after = { ...pay(g, made), houses, hearts, work, counts: tally(g, "served", flow(g) * (seconds + 2 * rung)), stamp: g.stamp + gap * 1000 };
  if (away) return wonders.quiet({ ...after, vip: null, event: null, whale: null, line: 0 });
  if (!watching) return {
    ...after,
    vip: after.vip?.until > after.stamp ? after.vip : null,
    event: after.event?.until > after.stamp ? after.event : null,
    whale: after.whale?.until > after.stamp ? after.whale : null,
  };
  // A frame stall can straddle the bell's expiry. Only the boosted interval
  // should clear the queue at triple speed.
  const boosted = rung ? wait(g, rung) : g;
  const current = { ...after, line: boosted.line, stars: boosted.stars };
  return morning(wonders.live(happenings(rung < seconds ? wait(current, seconds - rung) : current, seconds), seconds));
}

const count = (v, low = 0, high = Infinity) => Number.isInteger(v) && v >= low && v <= high;
const amount = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);
const list = (v, size) => (Array.isArray(v) ? [...new Set(v)].filter((n) => count(n, 0, size - 1)) : []);
const record = (v) => !!v && typeof v === "object" && !Array.isArray(v);
// One teahouse's coins, floors and side rooms. Floors stack, so none can float
// above a missing one.
function tidy(x, h) {
  const base = fresh(h), levels = rooms.map((_, i) => (count(x.levels?.[i], 0, MAX) ? x.levels[i] : 0));
  levels[0] ||= 1;
  levels[1] ||= 1;
  const gapAt = levels.indexOf(0);
  if (gapAt >= 0) levels.fill(0, gapAt);
  return { cash: amount(x.cash, base.cash), earned: amount(x.earned, base.earned), levels, sides: places[h].sides.map((s, k) => (levels[s[1]] && count(x.sides?.[k], 0, SIDE_MAX) ? x.sides[k] : 0)), stars: Number.isFinite(x.stars) ? between(x.stars, 1, 5) : base.stars };
}
// What each heart took before friendships were made slower.
const ONCE = [0, 30, 200, 1200, 7000, 40000];
// Accepts any saved object. Bad fields fall back and the rest is kept.
function restore(saved) {
  const g = { ...initial, ...saved, version: initial.version };
  g.life=life.restore(saved?.life);
  const old = saved && saved.version !== initial.version && !Array.isArray(saved.done);
  for (const k of ["stamp", "bell", "nextWhale"]) g[k] = amount(g[k], initial[k]);
  for (const k of ["bells", "honored", "events", "serial", "nextVip", "nextEvent", "days"]) g[k] = count(g[k]) ? g[k] : initial[k];
  g.seed = count(g.seed, 1, 2147483646) ? g.seed : initial.seed;
  for (const k of ["sound", "music", "haptics", "still"]) if (typeof g[k] !== "boolean") g[k] = initial[k];
  g.house = count(g.house, 0, places.length - 1) ? g.house : 0;
  Object.assign(g, tidy(g, g.house));
  g.line = Number.isFinite(g.line) ? between(g.line, 0, 1) : 0;
  g.houses = places.map((_, h) => (h !== g.house && (record(g.houses?.[h]) || h < g.house) ? tidy(g.houses?.[h] || {}, h) : null));
  // Goals used to be a single number, counting up from the first.
  g.done = old ? (count(g.goal, 0, 39) ? Array.from({ length: g.goal }, (_, i) => i) : []) : list(g.done, goals.length);
  delete g.goal;
  g.read = list(g.read, cards.length);
  g.sheet = Number.isFinite(g.sheet) && g.sheet >= 0.15 && g.sheet <= 0.75 ? g.sheet : initial.sheet;
  g.tips = Array.isArray(g.tips) ? [...new Set(g.tips)].filter((id) => typeof id === "string") : [];
  const taken = new Set();
  g.helpers = helpers.map((_, j) => {
    const at = g.helpers?.[j];
    if (at == null || !count(at, -1, places.length * FLOORS - 1)) return null;
    if (at < 0 || !levelsIn(g, Math.floor(at / FLOORS))[at % FLOORS] || taken.has(at)) return -1;
    taken.add(at);
    return at;
  });
  g.work = helpers.map((_, j) => amount(g.work?.[j], 0));
  g.trained = helpers.map((_, j) => (count(g.trained?.[j], 1, TRAIN_MAX) ? g.trained[j] : 1));
  g.hearts = guests.map((_, k) => amount(g.hearts?.[k], 0));
  g.favors = guests.map((_, k) => +(g.favors?.[k] === 1));
  // Nobody loses a heart they had already given you.
  if (old) g.hearts = g.hearts.map((n, k) => {
    const had = ONCE.filter((x) => x && n >= x).length, to = [0, ...BEFRIEND];
    if (had > 3) g.favors[k] = 1;
    return had > 4 ? to[5] : Math.floor(to[had] + ((n - ONCE[had]) / (ONCE[had + 1] - ONCE[had])) * (to[had + 1] - to[had]) * 0.999);
  });
  g.shown = list(g.shown, keepsakes.length).filter((k) => friend(g, k) === 5).slice(0, SHELF);
  g.known = list(g.known, blends.length);
  if (!g.known.includes(g.tea)) g.tea = g.known.length ? g.known[0] : -1;
  g.counts = Object.fromEntries(Object.keys(initial.counts).map((k) => [k, amount(g.counts?.[k], 0)]));
  const d = g.daily;
  if (!record(d) || !count(d.day) || d.day > dayOf(g.stamp) + 1 || !Array.isArray(d.list) || !d.list.length || !d.list.every((t) => record(t) && count(t.kind, 0, tasks.length - 1) && count(t.need, 1) && Number.isFinite(t.from))) g.daily = null;
  const v = g.vip;
  if (!record(v) || !HONORED.includes(v.kind) || !g.levels[v.room] || !count(v.want, -1, blends.length - 1) || !Number.isFinite(v.until)) g.vip = null;
  const e = g.event;
  if (!record(e) || !["festival", "storm"].includes(e.kind) || !Number.isFinite(e.until) || !Array.isArray(e.spots) || !e.spots.length || !e.spots.every((s) => record(s) && count(s.id) && g.levels[s.room] && Number.isFinite(s.x))) g.event = null;
  if (!record(g.whale) || !count(g.whale.left, 1, PARTY) || !Number.isFinite(g.whale.until)) g.whale = null;
  // A clock set forward and back must not leave the bell or the whale stuck.
  if (g.bell > g.stamp + bellTime(g) * 1000) g.bell = 0;
  if (g.nextWhale > g.stamp + WHALE) g.nextWhale = 0;
  g.wonders = wonders.restore(saved?.wonders, g);
  return g;
}
module.exports = {
  DAILY, FLOORS, GOALS, MENDED, ORDER, SHELF, found, reading, unread, asks, canTravel, crowns, dayOf, display, favor, favorPrize, finish, goalsNow, granted, greet, land, levelsIn, openIn, place, post, requests, show, tasks, tipPrize, travel, within,
  SIDE_MAX, TRAIN_MAX, bellTime, fix, knows, moodOf, sideBonus, sideCost, train, trainCost, worth,
  behind, crowded, excess, falling, judged, leaving, overrun,
  AWAY, BELL, BELL_REST, HONORED, advance, affordable, answer, assign, backlog, bellWait, blend, blendCost, bonuses, boost, build, bulk, canBlend, canServe,
  claim, cost, eventPrize, fee, flow, friend, friendships, goal, goals, hasLeaf, help, helperIn, hire, hired, income, incomeOf, initial, open, pour, prize,
  rate, restore, ring, ringing, serve, served, skill, slowest, stage, upgrade, vipPrize, visitors,
};
