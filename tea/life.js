// Player-owned details are stored separately from a tower's cash and floors.
const { guests, helpers, places, blends, pairs, leaves, keepsakes } = require("./content");
const themes = [
  {
    palette: ["Vermilion", "Jade", "Plum"],
    objects: ["Tea bench", "Cherry blossom", "Paper lantern", "Lucky cat", "Ginkgo screen", "Lantern arch"],
    signature: "Lantern honey",
    local: "Plum sugar",
    event: "Lantern fair",
    weather: ["Petal rain", "Warm breeze", "Maple wind", "Frost"],
  },
  {
    palette: ["Spruce", "Ice blue", "Ember"],
    objects: ["Quilt stool", "Camellia", "Ice lantern", "Snow hare", "Pine screen", "Snow arch"],
    signature: "Fireside spice",
    local: "Pine honey",
    event: "Hearth night",
    weather: ["Thaw", "Mist", "First snow", "Blizzard"],
  },
  {
    palette: ["Coral", "Lagoon", "Mango"],
    objects: ["Shell chair", "Hibiscus", "Buoy lamp", "Sea turtle", "Sail screen", "Reef arch"],
    signature: "Island pearl",
    local: "Sea salt",
    event: "Harbor market",
    weather: ["Sea mist", "Sun shower", "Trade winds", "Moon tide"],
  },
  {
    palette: ["Iris", "Starlight", "Aurora"],
    objects: ["Cloud cushion", "Star lilies", "Wish light", "Lunar fox", "Comet screen", "Moon gate"],
    signature: "Midnight lotus",
    local: "Stardust",
    event: "Shooting stars",
    weather: ["Star shower", "Halo", "Aurora", "Long night"],
  },
];
const seasons = ["Spring", "Summer", "Autumn", "Winter"],
  ingredients = ["Cherry dew", "Peach", "Chestnut", "Ginger"];
const capacity = 16;
const collections = [
  [
    "Moon gate",
    "Bamboo grove",
    "Tea trolley",
    "Silk parasol",
    "Lacquer chest",
    "Plum bonsai",
    "Drum stool",
    "Pagoda shrine",
    "Scroll rack",
    "Koi pool",
    "Dim sum tower",
    "Paper fan",
  ],
  [
    "Stone hearth",
    "Snow pine",
    "Cocoa cart",
    "Pair of skis",
    "Log pile",
    "Ice spires",
    "Fleece bench",
    "Cuckoo clock",
    "Snowman",
    "Copper bath",
    "Sled",
    "Cabin lantern",
  ],
  [
    "Ship wheel",
    "Reef coral",
    "Pearl oyster",
    "Surfboard",
    "Pirate chest",
    "Coconut palm",
    "Deck chair",
    "Lighthouse",
    "Sailboat",
    "Tide pool",
    "Buoy stack",
    "Anchor",
  ],
  [
    "Eclipse gate",
    "Star crystals",
    "Potion desk",
    "Comet harp",
    "Spell library",
    "Dream tree",
    "Cloud throne",
    "Star telescope",
    "Floating books",
    "Scrying pool",
    "Planet mobile",
    "Spirit mirror",
  ],
];
const legacy = [
  [-3.55, 0.25, -0.59],
  [3.55, 0.25, -0.59],
  [-2.38, 4.1, -0.2],
  [2.38, 4.1, -0.2],
  [-2.2, 1.5, -3.6],
  [2.2, 1.5, -3.6],
];
function pose(v, n, side) {
  const [x, y, z] = legacy[n] || [0, 0.07, -1];
  const clamp = (a, l, h, d) => (Number.isFinite(a) ? Math.min(h, Math.max(l, a)) : d);
  return {
    x: clamp(v?.x, -3.9, 3.9, x),
    y: clamp(v?.y, -0.5, 15, y),
    z: clamp(v?.z, side ? -4 : -6, -0.2, z),
    angle: clamp(v?.angle, -360, 360, x < 0 ? 17 : -17),
    rank: Number.isInteger(v?.rank) ? integer(v.rank, capacity) : n,
    mount: v ? integer(v.mount, 2) : n < 2 || n >= 6 ? 0 : n < 4 ? 1 : 2,
  };
}
function layout(r, side) {
  const length = Math.min(capacity, Math.max(6, Array.isArray(r.items) ? r.items.length : 0));
  const items = Array.from({ length }, (_, n) => {
    const id = integer(r.items?.[n], 111);
    return id >= 100 || id <= 6 + keepsakes.length ? id : 0;
  });
  return {
    items,
    poses: items.map((id, n) => (id ? pose(r.poses?.[n], n, side) : null)),
  };
}
// Two pieces trade places. Each keeps the way it faces.
function trade(r, a, b) {
  const poses = r.poses.slice(),
    { x, z } = poses[a];
  poses[a] = { ...poses[a], x: poses[b].x, z: poses[b].z, rank: capacity };
  poses[b] = { ...poses[b], x, z, rank: capacity };
  return { ...r, poses };
}
function arrange(g, i, r) {
  const h = local(g),
    old = h.rooms[i];
  if (!old || !(i >= 10 ? g.sides[i - 10] : g.levels[i])) return g;
  const next = layout(r, i >= 10);
  if (next.items.some((id, n) => id !== old.items[n] && !unlocked(g, id))) return g;
  return update(g, { rooms: put(h.rooms, i, { ...old, ...next }) });
}

const surprises = [
  "Wake a sleepy helper",
  "Catch the pastry thief",
  "Wipe a tea spill",
  "Find the golden cup",
  "Light the lantern",
  "Guide a lost guest",
  "Meet a rare visitor",
];
const rarities = ["Cloud deer", "Snow owl", "Pearl otter", "Comet hare"];
const day = (g) => Math.floor(g.stamp / 86400000);
const season = (g) => Math.floor(day(g) / 3) % 4;
const night = (g) => g.stamp % 420000 >= 105000 && g.stamp % 420000 < 315000;
const epoch = (g) => Math.floor(g.stamp / 90000);
const theme = (g) => themes[g.house];
function surprise(g) {
  const t = epoch(g),
    n = g.levels.filter(Boolean).length;
  let kind = (t + g.house) % 7;
  if (
    kind === 6 &&
    !(g.house === 0 ? season(g) === 0 : g.house === 1 ? season(g) === 3 : g.house === 2 ? high(g) : night(g))
  )
    kind = 3;
  if (kind === 0 && !g.helpers.some((at) => at != null && at >= 0 && Math.floor(at / 10) === g.house)) kind = 2;
  if (kind === 4 && !night(g)) kind = 3;
  const i =
    kind === 0
      ? g.helpers.find((at) => at != null && at >= 0 && Math.floor(at / 10) === g.house) % 10
      : 1 + (t % (n - 1));
  return {
    kind,
    i,
    t,
    title: kind === 6 ? "Meet the " + rarities[g.house] : surprises[kind],
    done: local(g).last === t,
  };
}
const local = (g) => g.life.homes[g.house];
const actions = [
  ["Hang lanterns", "Trade with a merchant", "Host a tea ceremony"],
  ["Stack firewood", "Stoke the hearth", "Serve warming tea"],
  ["Gather shells at low tide", "Welcome a ship at high tide", "Serve beach picnic"],
  ["Feed the koi", "Catch a spirit wish", "Open the observatory"],
];
const high = (g) => Math.floor(g.stamp / 45000) % 2 === 1;
const untilTide = (g) => 45 - (Math.floor(g.stamp / 1000) % 45);
const heat = (g) => Math.max(0, Math.ceil((local(g).warm - g.stamp) / 1000));
function reason(g) {
  const h = local(g),
    step = h.step;
  if (h.cool > g.stamp) return "Next round in " + Math.ceil((h.cool - g.stamp) / 1000) + "s";
  if (g.house === 1 && step === 2 && !heat(g)) return "The fire went out. Stoke it again.";
  if (g.house === 2 && step !== 2 && high(g) !== !!step) return "Tide turns in " + untilTide(g) + "s";
  if (g.house === 3 && step === 1 && !night(g)) return "Wait for nightfall";
  return "";
}
const integer = (x, max = 1e14) => (Number.isInteger(x) && x >= 0 && x <= max ? x : 0);
const types = ["wall", "floor", "lights", "roof"];
function restore(raw = {}) {
  const l = raw || {};
  const homes = places.map((_, j) => {
    const h = l.homes?.[j] || {};
    const rooms = Array.from({ length: 10 + places[j].sides.length }, (_, i) => {
      const r = h.rooms?.[i] || {};
      return {
        ...Object.fromEntries(types.map((k) => [k, integer(r[k], 3)])),
        ...layout(r, i >= 10),
      };
    });
    return {
      rooms,
      step: integer(h.step, 2),
      warm: integer(h.warm),
      cool: integer(h.cool),
      rounds: integer(h.rounds),
      last: integer(h.last),
      rare: integer(h.rare),
      bonus: integer(h.bonus),
      holiday: integer(h.holiday),
      brew: integer(h.brew),
      recipe: integer(h.recipe, blends.length),
      perfect: integer(h.perfect),
      name: typeof h.name === "string" ? h.name.slice(0, 22) : "",
    };
  });
  const series = (key, list, max) => list.map((_, k) => integer(l[key]?.[k], max));
  return {
    homes,
    visits: series("visits", guests),
    met: series("met", guests),
    birthdays: series("birthdays", guests),
    outfits: series("outfits", helpers, 3),
    breaks: series("breaks", helpers),
    tokens: integer(l.tokens),
    purchases: series("purchases", places, 7),
  };
}
const put = (a, i, v) => a.map((old, k) => (i === k ? v : old));
const write = (g, delta) => ({ ...g, life: { ...g.life, ...delta } });
const update = (g, delta) => write(g, { homes: put(g.life.homes, g.house, { ...local(g), ...delta }) });
function unlocked(g, id) {
  if (id <= 3 || (id >= 100 && id < 112)) return true;
  if (id > 6) return g.shown.includes(id - 7);
  return (
    !!(g.life.purchases[g.house] & (1 << (id - 4))) ||
    (id === 4 && g.life.visits.some((n) => n >= 3)) ||
    (id === 5 && g.days > 0) ||
    (id === 6 && (g.events > 0 || local(g).rounds > 0))
  );
}
function decorate(g, i, key, value) {
  if (!(i >= 10 ? g.sides[i - 10] : g.levels[i]) || !Number.isInteger(value) || value < 0) return g;
  const h = local(g),
    r = h.rooms[i];
  let changed;
  if (types.includes(key) && value <= 3) changed = { ...r, [key]: value };
  else if (Number.isInteger(key) && key >= 0 && key < capacity && unlocked(g, value))
    changed = { ...r, items: put(r.items, key, value) };
  else return g;
  return update(g, { rooms: put(h.rooms, i, changed) });
}
function purchase(g, id) {
  if (![4, 5, 6].includes(id) || unlocked(g, id) || g.life.tokens < 3) return g;
  return write(g, {
    tokens: g.life.tokens - 3,
    purchases: put(g.life.purchases, g.house, g.life.purchases[g.house] | (1 << (id - 4))),
  });
}
function outfit(g, j, v) {
  return helpers[j] && g.helpers[j] != null && [0, 1, 2, 3].includes(v)
    ? write(g, { outfits: put(g.life.outfits, j, v) })
    : g;
}
const birthday = (g, k) => (day(g) + k) % 7 === 0;
const chapter = (g, k) =>
  ["A first hello", "A familiar face", "A friend comes along", "A gift for the house", "A seat of their own"][
    Math.min(4, g.life.visits[k])
  ];
function reward(g, seconds, tokens = 1) {
  const game = require("./game"),
    cash = Math.max(8, Math.floor(game.income(g) * seconds));
  return write({ ...g, cash: g.cash + cash, earned: g.earned + cash }, { tokens: g.life.tokens + tokens });
}
function meet(g, k) {
  const game = require("./game"),
    l = g.life;
  if (!game.visitors(g).includes(k) || l.met[k] > g.stamp) return g;
  const b = birthday(g, k) && l.birthdays[k] !== day(g),
    favorite = g.tea === guests[k][3];
  const next = write(
    {
      ...g,
      hearts: put(g.hearts, k, g.hearts[k] + (b ? 25 : favorite ? 12 : 4)),
    },
    {
      visits: put(l.visits, k, l.visits[k] + 1),
      met: put(l.met, k, g.stamp + 60000),
      birthdays: b ? put(l.birthdays, k, day(g)) : l.birthdays,
    },
  );
  return reward(next, b ? 40 : favorite ? 18 : 6, b ? 3 : 1);
}
function help(g, k) {
  const at = require("./game").post(g, k);
  if (at?.house !== g.house || g.life.breaks[k] > g.stamp) return g;
  return reward(
    write({ ...g, work: put(g.work, k, g.work[k] + 60) }, { breaks: put(g.life.breaks, k, g.stamp + 90000) }),
    10,
  );
}
function discover(g, t) {
  const a = surprise(g);
  if (a.done || t !== a.t) return g;
  return reward(
    update(g, {
      last: t,
      rare: local(g).rare + +(a.kind === 6),
      bonus: Math.max(g.stamp + 30000, local(g).bonus),
    }),
    a.kind === 6 ? 45 : 12,
    a.kind === 6 ? 3 : 1,
  );
}
function activity(g) {
  const h = local(g),
    why = reason(g);
  if (why) return g.house === 1 && h.step === 2 && !heat(g) ? update(g, { step: 1 }) : g;
  if (h.step === 2)
    return reward(
      update(g, {
        step: 0,
        cool: g.stamp + 120000,
        rounds: h.rounds + 1,
        bonus: Math.max(g.stamp + 60000, h.bonus),
      }),
      45,
      3,
    );
  return reward(
    update(g, {
      step: h.step + 1,
      warm: g.house === 1 && h.step === 1 ? g.stamp + (season(g) === 3 ? 30000 : 90000) : h.warm,
    }),
    4,
  );
}
const target = (g, id) => 1 + ((id + season(g) + g.house) % 3);
function brew(g, id, temp, ingredient, name) {
  if (!g.known.includes(id) || ![1, 2, 3].includes(temp) || ![0, 1].includes(ingredient) || local(g).brew > g.stamp)
    return g;
  const perfect = temp === target(g, id),
    rare = perfect && ingredient === 1 && pairs[id].includes((season(g) + g.house) % leaves.length);
  const h = local(g),
    title = typeof name === "string" ? name.trim().slice(0, 22) : "";
  return reward(
    update(
      {
        ...g,
        tea: id,
        counts: { ...g.counts, poured: g.counts.poured + +(g.tea !== id) },
      },
      {
        name: title || theme(g).signature,
        recipe: id + 1,
        brew: g.stamp + 45000,
        perfect: h.perfect + +perfect,
        bonus: perfect ? Math.max(g.stamp + 60000, h.bonus) : h.bonus,
      },
    ),
    rare ? 90 : perfect ? 30 : 6,
    rare ? 5 : perfect ? 2 : 1,
  );
}
const holiday = (g) => day(g) % 3 === 2;
function feast(g) {
  if (!holiday(g) || local(g).holiday === day(g)) return g;
  return reward(update(g, { holiday: day(g), bonus: g.stamp + 90000 }), 90, 5);
}
module.exports = {
  arrange,
  collections,
  capacity,
  pose,
  themes,
  theme,

  types,
  season,
  seasons,
  ingredients,
  night,
  local,
  restore,
  decorate,
  trade,
  unlocked,
  outfit,
  meet,
  help,
  day,
  birthday,
  chapter,
  surprise,
  discover,
  activity,
  actions,
  high,
  heat,
  reason,
  target,
  brew,
  holiday,
  feast,
  purchase,
};
