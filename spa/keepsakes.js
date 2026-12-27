// Everything that builds up over weeks: the story, treasures, teas, wishes,
// months, the bungalow and reopening resorts. Pure rules, used by game.js.
// Saves refer to these lists by index, so append only.
const { friendship, FREE, gifts, ornaments } = require("./delights");
const { chapters, tales, STEPS } = require("./story");

// Found by looking around: some only at one resort, one time of day or month.
const treasures = [
  ["River pebble", "stone", 0x8fa7a0, { place: 0 }],
  ["Bamboo flute", "leaf", 0x7fae5a, { place: 0 }],
  ["Spiral shell", "shell", 0xf3a98a, { place: 1 }],
  ["Message cork", "stone", 0xc79a63, { place: 1 }],
  ["Frost flower", "snow", 0xa8d4f2, { place: 2 }],
  ["Blue ice", "gem", 0x7db7ee, { place: 2 }],
  ["Folded crane", "leaf", 0xf08a9c, { place: 3 }],
  ["Temple coin", "coin", 0xe0b04c, { place: 3 }],
  ["Desert rose", "flower", 0xe79a70, { place: 4 }],
  ["Glass bead", "gem", 0x35b5a6, { place: 4 }],
  ["Mermaid comb", "shell", 0xb59af0, { place: 5 }],
  ["Black pearl", "stone", 0x4d4a6b, { place: 5 }],
  ["Bottled breeze", "drop", 0xbfe3f5, { place: 6 }],
  ["Angel feather", "feather", 0xfff3e0, { place: 6 }],
  ["Moon dust", "star", 0xd9d2f7, { place: 7 }],
  ["Tiny comet", "star", 0xff9d5c, { place: 7 }],
  ["Dew drop", "drop", 0x8fd8e8, { part: 0 }],
  ["Morning feather", "feather", 0xffc7a8, { part: 0 }],
  ["Sun daisy", "flower", 0xffcf4d, { part: 1 }],
  ["Lucky clover", "leaf", 0x5fae66, { part: 1 }],
  ["Amber leaf", "leaf", 0xf09a3e, { part: 2 }],
  ["Dusk opal", "gem", 0xf28fb0, { part: 2 }],
  ["Moonflower", "flower", 0xcbbcf5, { part: 3 }],
  ["Fallen star", "star", 0xffe07a, { part: 3 }],
  ["January snowdrop", "snow", 0xffffff, { month: 0 }],
  ["February ribbon", "heart", 0xf26d85, { month: 1 }],
  ["March kite tail", "feather", 0x63b7e6, { month: 2 }],
  ["April raindrop", "drop", 0x5e9fe0, { month: 3 }],
  ["May blossom", "flower", 0xf6a6c6, { month: 4 }],
  ["June firefly", "star", 0xd8ef6a, { month: 5 }],
  ["July sun coin", "coin", 0xffb52e, { month: 6 }],
  ["August shell", "shell", 0xffd2b0, { month: 7 }],
  ["September acorn", "stone", 0xa96b3c, { month: 8 }],
  ["October ember", "gem", 0xf2703a, { month: 9 }],
  ["November maple", "leaf", 0xd9492f, { month: 10 }],
  ["December bell", "heart", 0xc8372f, { month: 11 }],
];
const ingredients = ["Chamomile", "Mint", "Ginger", "Citrus", "Honey", "Blossom"];
// What a guest might say when they want each ingredient.
const cravings = [
  ["something sleepy", "something to slow my thoughts", "a quiet evening"],
  ["something cool", "fresh air", "a breeze through a window"],
  ["something warm", "a little fire", "thick wool socks"],
  ["something bright", "the first sun of the day", "a good loud laugh"],
  ["something sweet", "a kind word", "a second helping of dessert"],
  ["something gentle", "a walk in the garden", "a soft pink sky"],
];
// One tea for each pair of ingredients, in the order pairs are counted.
const teas = [
  "Moonlit Meadow",
  "Hearthside Nap",
  "Lazy Sunday",
  "Bedtime Story",
  "Lullaby Garden",
  "Snowy Chimney",
  "Morning Dip",
  "Frosted Hive",
  "April Window",
  "Dragon's Hello",
  "Grandmother's Hug",
  "Spice Market",
  "Sunny Side",
  "Orchard Picnic",
  "First Love Letter",
];
const teaOf = (a, b) => {
  if (a === b || !ingredients[a] || !ingredients[b]) return -1;
  let n = 0;
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 6; j++, n++)
      if (i === Math.min(a, b) && j === Math.max(a, b)) return n;
};
// Five of these are wished for each week.
const HELP = 0,
  EVENT = 1,
  PLAY = 2,
  BREW = 3,
  UPGRADE = 4,
  STAR = 5,
  FIND = 6,
  READ = 7;
const wishes = [
  ["Help 40 guests", 40],
  ["Finish 8 resort events", 8],
  ["Play 15 mini games", 15],
  ["Blend 8 teas", 8],
  ["Buy 60 upgrades", 60],
  ["Earn 12 stars", 12],
  ["Find 8 treasures", 8],
  ["Read 5 stories", 5],
];
const months = [
  "Quiet Snow",
  "Warm Hearts",
  "High Winds",
  "Soft Rain",
  "May Flowers",
  "Honey Days",
  "Long Sun",
  "Sea Glass",
  "Harvest",
  "Lantern Nights",
  "Falling Leaves",
  "Winter Lights",
];
const SEASONAL = 12,
  MOMENTS = 300;
// Nana's bungalow has six places to furnish, each with three choices.
const rooms = [
  ["Bed", ["Straw bed", "Cloud bed", "Moon hammock"]],
  ["Rug", ["Woven rug", "Petal rug", "Star rug"]],
  ["Lamp", ["Paper lamp", "Mushroom lamp", "Lantern tree"]],
  ["Table", ["Tea crate", "Tea table", "Koi table"]],
  ["Corner", ["Fern", "Cherry bonsai", "Fish bowl"]],
  ["Shelf", ["Book stack", "Treasure shelf", "Star globe"]],
];

const DAY = 86400000;
const local = (now) => now - new Date(now).getTimezoneOffset() * 60000;
const today = (now) => Math.floor(local(now) / DAY);
// Weeks start on Monday. 1 January 1970 was a Thursday.
const weekOf = (now) => Math.floor((today(now) + 3) / 7);
const monthOf = (now) => {
  const d = new Date(now);
  return d.getFullYear() * 12 + d.getMonth();
};
// 0 dawn, 1 day, 2 sunset, 3 night.
const partOf = (now) => {
  const h = new Date(now).getHours();
  return h < 5 || h >= 21 ? 3 : h < 10 ? 0 : h < 17 ? 1 : 2;
};
const blank = (list, v = 0) => list.map(() => v);
const keepsakes = {
  pages: 0,
  tales: blank(tales),
  taleDay: 0,
  book: blank(treasures),
  teas: blank(teas),
  week: 0,
  deeds: blank(wishes),
  weekDone: false,
  month: 0,
  moments: 0,
  owned: [],
  tickets: 0,
  playDay: 0,
  plays: 0,
  moons: [0, 0, 0, 0, 0, 0, 0, 0],
  home: blank(rooms, -1),
  furniture: [],
};
const count = (v, low = 0, high = Infinity) =>
  Number.isInteger(v) && v >= low && v <= high;
function restoreKeepsakes(g) {
  const kept = (key, low = 0, high = Infinity) =>
    keepsakes[key].map((v, j) => (count(g[key]?.[j], low, high) ? g[key][j] : v));
  const some = (list, ok) =>
    Array.isArray(list) ? [...new Set(list)].filter(ok) : [];
  const furniture = some(g.furniture, (k) => count(k, 0, 17));
  return {
    pages: count(g.pages, 0, chapters.length * 4) ? g.pages : 0,
    tales: kept("tales", 0, 5),
    book: kept("book"),
    teas: kept("teas"),
    deeds: kept("deeds"),
    moons: kept("moons", 0, 4),
    owned: some(g.owned, (k) => count(k, SEASONAL, SEASONAL + 11)),
    weekDone: g.weekDone === true,
    furniture,
    home: kept("home", -1, 2).map((s, r) =>
      s >= 0 && furniture.includes(r * 3 + s) ? s : -1,
    ),
    ...Object.fromEntries(
      ["taleDay", "week", "month", "moments", "tickets", "playDay", "plays"].map(
        (k) => [k, count(g[k]) ? g[k] : 0],
      ),
    ),
  };
}

const friendLevel = (g, kind) =>
  friendship.filter((n) => g.hearts[kind] >= n).length;
const given = (g, what, k) =>
  gifts.some((gift, kind) => gift[what] === k && friendLevel(g, kind) >= 2);
const unlocked = (g, kind) =>
  kind < FREE || given(g, "ornament", kind) || g.owned.includes(kind);

// Counts something the player did toward this week's wishes and this month.
function deed(g, k, n = 1) {
  const week = weekOf(g.stamp),
    month = monthOf(g.stamp),
    same = g.week === week;
  const deeds = same ? g.deeds.slice() : blank(wishes);
  deeds[k] += n;
  const moments = (g.month === month ? g.moments : 0) + (k === UPGRADE ? 0 : n),
    prize = SEASONAL + (month % 12);
  return {
    ...g,
    week,
    deeds,
    weekDone: same && g.weekDone,
    month,
    moments,
    owned:
      moments >= MOMENTS && !g.owned.includes(prize)
        ? [...g.owned, prize]
        : g.owned,
  };
}
// This week's five wishes and how far along they are.
function weekly(g, now = g.stamp) {
  const week = weekOf(now),
    same = g.week === week;
  const list = [0, 1, 2, 3, 4].map((n) => {
    const k = (week + n * 3) % 8,
      [title, target] = wishes[k];
    return { k, title, target, done: Math.min(target, same ? g.deeds[k] : 0) };
  });
  return {
    list,
    claimed: same && g.weekDone,
    ready: !(same && g.weekDone) && list.every((w) => w.done >= w.target),
  };
}
function claimWeek(g) {
  return weekly(g).ready
    ? { ...g, weekDone: true, tickets: g.tickets + 1 }
    : g;
}
// A ticket buys any month's decoration, so nothing missed is gone for good.
function spendTicket(g, kind) {
  if (!g.tickets || !count(kind, SEASONAL, SEASONAL + 11) || g.owned.includes(kind))
    return g;
  return { ...g, tickets: g.tickets - 1, owned: [...g.owned, kind] };
}

// The next unread scene, once the player has got far enough to see it.
function nextScene(g, starGoals) {
  const chapter = Math.floor(g.pages / 4),
    part = g.pages % 4;
  if (!chapters[chapter] || chapter > g.highest) return null;
  const home = g.place === chapter ? g : g.sites[chapter];
  if (
    chapter === g.highest &&
    (home?.stars || 0) < Math.ceil(starGoals[chapter] * STEPS[part])
  )
    return null;
  return { chapter, part, title: chapters[chapter][0], lines: chapters[chapter][1][part] };
}
// Stars still to earn before the story goes on, or null when it's waiting for
// something else.
function nextStars(g, starGoals) {
  const chapter = Math.floor(g.pages / 4),
    part = g.pages % 4;
  if (!chapters[chapter] || chapter > g.highest) return null;
  const home = g.place === chapter ? g : g.sites[chapter],
    stars = Math.ceil(starGoals[chapter] * STEPS[part]) - (home?.stars || 0);
  return stars > 0 ? { stars, part } : null;
}
const turnPage = (g, starGoals) =>
  nextScene(g, starGoals) ? deed({ ...g, pages: g.pages + 1 }, READ) : g;
// Each stage of friendship opens a tale. One new tale can be heard each day.
const taleReady = (g, kind) =>
  g.tales[kind] < Math.min(5, friendLevel(g, kind));
const canTell = (g, kind, now = g.stamp) =>
  taleReady(g, kind) && g.taleDay !== today(now);
function tell(g, kind) {
  if (!canTell(g, kind)) return g;
  return deed(
    {
      ...g,
      tales: g.tales.map((n, k) => (k === kind ? n + 1 : n)),
      taleDay: today(g.stamp),
    },
    READ,
  );
}

// `luck` is a number from 0 to 1. New treasures turn up before repeats.
function discover(g, luck) {
  const month = monthOf(g.stamp) % 12,
    part = partOf(g.stamp);
  const here = treasures.flatMap(([, , , at], k) =>
    at.place === g.place || at.part === part || at.month === month ? [k] : [],
  );
  const fresh = here.filter((k) => !g.book[k]),
    list = fresh.length ? fresh : here,
    found = list[Math.min(list.length - 1, Math.floor(luck * list.length))];
  return deed(
    { ...g, book: g.book.map((n, k) => (k === found ? n + 1 : n)) },
    FIND,
  );
}
const PLAYS = 5;
const playsLeft = (g, now = g.stamp) =>
  g.playDay === today(now) ? Math.max(0, PLAYS - g.plays) : PLAYS;
// After a mini game. The first few each day earn hearts, and doing well also
// finds a treasure. Later games are just for fun.
function reward(g, kind, score, luck) {
  const left = playsLeft(g),
    day = today(g.stamp);
  let x = deed(
    { ...g, playDay: day, plays: (g.playDay === day ? g.plays : 0) + 1 },
    PLAY,
  );
  if (!left || score < 1) return x;
  x.hearts = x.hearts.map((h, k) => (k === kind ? h + Math.min(3, score) : h));
  return score >= 2 ? discover(x, luck) : x;
}
function brew(g, a, b) {
  const tea = teaOf(a, b);
  if (tea < 0) return g;
  return deed({ ...g, teas: g.teas.map((n, k) => (k === tea ? n + 1 : n)) }, BREW);
}
// The second choice for each place costs coins, and the third takes treasures.
const found = (g) => g.book.filter(Boolean).length;
const needs = (room) => 4 + room * 5;
const furniturePrice = (g, k) =>
  k % 3 === 0 ? 0 : 3000 * (1 + Math.floor(k / 3)) * (k % 3) * 15 ** g.highest;
function furnish(g, room, style) {
  if (!rooms[room] || !count(style, -1, 2)) return g;
  const k = room * 3 + style;
  const home = g.home.map((s, r) => (r === room ? style : s));
  if (style < 0 || g.furniture.includes(k)) return { ...g, home };
  const price = furniturePrice(g, k);
  if (g.cash < price || (style === 2 && found(g) < needs(room))) return g;
  return { ...g, home, cash: g.cash - price, furniture: [...g.furniture, k] };
}
module.exports = {
  treasures,
  ingredients,
  cravings,
  teas,
  teaOf,
  wishes,
  months,
  rooms,
  SEASONAL,
  MOMENTS,
  PLAYS,
  EVENT,
  HELP,
  UPGRADE,
  STAR,
  keepsakes,
  restoreKeepsakes,
  friendLevel,
  given,
  unlocked,
  today,
  weekOf,
  monthOf,
  partOf,
  deed,
  weekly,
  claimWeek,
  spendTicket,
  nextScene,
  nextStars,
  turnPage,
  taleReady,
  canTell,
  tell,
  discover,
  playsLeft,
  reward,
  brew,
  found,
  needs,
  furniturePrice,
  furnish,
};
