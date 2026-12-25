const {layoutSites,validSpot,settle,trails,distance,EDGE,WIDE}=require('./trails.mjs')
const {
  friendship,
  gifts,
  ornaments,
  FREE,
  favorites,
  hats,
  training,
  SKILLED,
  pairs,
  NEAR,
  events,
  conditions,
  SPELL,
} = require("./delights");
const saga = require("./keepsakes");
const { cares, TIPS, ASKING, WAITING, ALONE, AWAY } = require("./care");
const { deed, friendLevel, given, unlocked, today } = saga;
let cacheKey,travel
function journey(g,from,to){
 const key=JSON.stringify([g.place,g.positions,g.levels.map(Boolean),g.decor])
 if(key!==cacheKey){
 const points=layoutSites(g).map((s,i)=>g.levels[i]?s:null)
 const {routes}=trails(g.place,points,g.decor)
 travel=new Map()
 for(const [id,path] of routes){
 let length=0
 for(let j=1;j<path.length;j++)length+=distance(path[j-1],path[j])
 travel.set(id,Math.max(6,Math.ceil(length/3.2)))
 }
 cacheKey=key
 }
 return travel.get(from*100+to)||8
}
function reroute(g){
 return {...g,walkers:g.walkers.map(w=>{
 if(!w.left)return w
 const duration=journey(g,w.from,w.to)
 return {...w,duration,left:Math.ceil(duration*w.left/(w.duration||4))}
 })}
}
function design(g,i,{spot,kind,index,action}){
 const sites=layoutSites(g),decor=g.decor||[]
 if(action==="remove"){
 if(!Number.isInteger(index)||!decor[index])return g
 return reroute({...g,decor:decor.filter((_,j)=>j!==index),cash:g.cash+Math.floor(ornamentCost({...g,decor:decor.slice(1)})/2)})
 }
 const small=action==="decorate"
 if(!spot||!validSpot(g.place,spot,sites.filter((_,j)=>g.levels[j]&&(small||j!==i)),decor.filter((_,j)=>!small||j!==index),small))return g
 const {x,z}=spot
 if(small){
 if(!Number.isInteger(kind)||!ornaments[kind]||!Number.isInteger(index)||index< -1||index>=decor.length||index===-1&&decor.length>=60)return g
 const old=decor[index]
 if((old?.kind!==kind&&!unlocked(g,kind))||(!old&&g.cash<ornamentCost(g)))return g
 const items=decor.slice()
 items[index<0?items.length:index]={x,z,kind}
 return reroute({...g,decor:items,cash:old?g.cash:g.cash-ornamentCost(g)})
 }
 const state={...g,positions:{...g.positions,[i]:{x,z}},selected:i}
 if(g.levels[i])return reroute(state)
 return g.cash>=cost(g,i)?buy(state,i):g
}
// Price, service time and base fee. The last number is no longer used.
const services = [
  ["Citrus Springs", "🍊", 0, 8, 12, 1],
  ["Cedar Sauna", "🪵", 160, 12, 32, 1],
  ["Stone Massage", "🪨", 770, 16, 78, 2],
  ["Glacier Plunge", "🧊", 3700, 10, 102, 3],
  ["Petal Bath", "🌸", 18000, 18, 330, 2],
  ["Matcha Facial", "🍵", 100000, 22, 850, 5],
  ["Bubble Bath", "🫧", 240000, 14, 1200, 1],
  ["Fish Pedicure", "🐟", 510000, 18, 1950, 0],
  ["Chocolate Wrap", "🍫", 1100000, 21, 2900, 5],
  ["Cucumber Lounge", "🥒", 2000000, 14, 3600, 5],
  ["Mud Bath", "🪷", 4100000, 18, 5200, 0],
  ["Nail Salon", "💅", 8100000, 14, 6500, 2],
  ["Yoga Garden", "🧘", 15000000, 25, 12000, 4],
  ["Hair Salon", "✂️", 29000000, 14, 13700, 3],
  ["Honey Ritual", "🍯", 61000000, 18, 21000, 5],
  ["Crystal Healing", "💎", 120000000, 23, 36000, 4],
  ["Dream Pods", "☁️", 230000000, 20, 49000, 3],
  ["Volcanic Therapy", "🌋", 490000000, 22, 79000, 1],
  ["House special", "✨", 38000, 16, 650, 2],
];
const resorts = [
  ["Bamboo Retreat", "🎋", "Bamboo Scrub", 0, 0],
  ["Tropical Island", "🌴", "Coconut Float", 1.6e8, 0],
  ["Alpine Resort", "🏔️", "Snow Sauna", 4.2e9, 1],
  ["Kyoto Gardens", "🌸", "Sakura Ritual", 9.8e10, 0],
  ["Desert Oasis", "🏜️", "Sand Hammam", 2e12, 1],
  ["Undersea Spa", "🪸", "Pearl Oxygen Bar", 3.2e13, 3],
  ["Cloud Kingdom", "🌤️", "Nimbus Nap", 4e14, 4],
  ["Galactic Spa", "🪐", "Zero-G Float", 6.4e15, 5],
];
const challenges = [
  "A peaceful introduction to spa care.",
  "Tour groups double the line every fifth arrival.",
  "The cold slows every station. Caring by hand is just as quick.",
  "Guests here are fussy. Crew keep them happy.",
  "The heat tires everyone. Stations without crew are slower.",
  "Everything drifts a little slower in the deep.",
  "Perfect care earns an extra 50% dream tip.",
  "Alien guests drop in often and pay triple.",
];
const crew = [
  ["Pip", "🐼", 0, "Double speed"],
  ["Mochi", "🐱", 520, "Double tips • naps every 6th beat"],
  ["Basil", "🐸", 1800, "Triple speed at pools"],
  ["Maple", "🐻", 6200, "Triple massage fees"],
  ["Wally", "🦥", 15500, "Slow care • perfect ratings"],
];
const guests = [
  ["Coco", "🐹", "Loves the springs"],
  ["Goldie", "✨", "10× payout"],
  ["Pipkin", "🐧", "Seeks cold plunges"],
  ["Flo", "🦩", "Brings an extra guest"],
  ["Dozer", "🦥", "Half speed"],
  ["Duchess", "🐶", "Wants level 3 care"],
  ["Ledger", "🐸", "Big tips for fast service"],
  ["Inspector", "🦉", "Wants crew on duty"],
  ["Zuzu", "👽", "Galactic guest • 3× fees"],
  ["Marlo", "🦊", "Follows the seasons"],
];
// Ordered by the most expensive station each one needs, so a cycle never stalls.
const packages = [
  [[0, 1], "Warm welcome"],
  [[1, 2], "Melt away"],
  [[1, 3], "Fire & ice"],
  [[2, 4], "Petal pillow"],
  [[18, 0], "Local favorite"],
  [[4, 5], "Garden glow"],
  [[0, 5], "Citrus tea"],
  [[0, 3, 6], "Emergency unwind", 90],
  [[7, 8, 9], "Snack break"],
  [[5, 11, 13], "Total makeover"],
  [[2, 4, 5, 14, 15], "Royal treatment"],
  [[2, 1, 16], "Stress meltdown"],
  [[10, 12, 17], "Earth & fire"],
];
// Stars to earn at each resort before the next one can open.
const starGoals = [8, 10, 11, 12, 13, 14, 15, 18];
// Each resort multiplies every price and fee, so it is a new stage of the game.
const PRICE_STEP = 10,
  FEE_STEP = 5;
// Counted toward the other offer: treatments by guest, then these.
const UPGRADES = 9,
  HELPED = 10,
  HAPPY = 11,
  SERVED = 12,
  TALLY = 13;
const zeros = () => services.map(() => 0);
function fresh() {
  return {
    positions:{},decor:[],levels: zeros().map((_, i) => +(i === 0)),
    clocks: zeros(),
    visits: zeros(),
    staff: [0, -1, -1, -1, -1],
    selected: 0,
    round: 0,
    deadline: 0,
    active: zeros().map(() => null),
    walkers: [],
    serial: 0,
    stars: 0,
    ratings: 0,
    served: 0,
    // 0 is the listed package and 1 is the other offer. `tally` counts toward it.
    choice: 0,
    tally: Array(TALLY).fill(0),
    moods: zeros(),
    // Stations whose guest is asking for something.
    asks: [0],
  };
}
const initial = {
  ...fresh(),
  version: 1,
  // Guests cared for by hand, how many in a row went well, and when the next asks.
  cared: 0,
  streak: 0,
  nextAsk: 0,
  // Whether the opening, which says who everyone is, has been read.
  met: false,
  // The size of the world this layout was made for.
  land: WIDE,
  // How hard each puzzle has become, by name. Doing well makes the next harder.
  skills: {},
  sound: true,
  haptics: true,
  still: false,
  guide: true,
  reminders: false,
  cash: 60,
  place: 0,
  highest: 0,
  sites: {},
  seen: [0],
  stamp: Date.now(),
  tick: 0,
  hearts: guests.map(() => 0),
  crewXp: crew.map(() => 0),
  hired: crew.map((_, j) => !j),
  hats: crew.map(() => -1),
  visitor: null,
  nextVisitor: 45,
  event: null,
  nextEvent: 240,
  buff: null,
  daily: 0,
  music: true,
  nature: true,
  ...saga.keepsakes,
};
const priceScale = (g) => PRICE_STEP ** g.place;
const baseFee = (g, i) => services[i][4] * FEE_STEP ** g.place * 2 ** g.highest;
const fee = (g, i) =>
  Math.round(baseFee(g, i) * g.levels[i] * (1 + bonuses(g, i).total));
// Helpers are hired once and come along to every resort.
const hireCost = (g, j) => (g.hired[j] ? 0 : crew[j][2] * priceScale(g));
const income = (g) =>
  g.levels.reduce((sum, l, i) => sum + (l ? fee(g, i) / services[i][3] : 0), 0);
const earnings = (g, seconds) =>
  Math.max(20 * priceScale(g), Math.floor(income(g) * seconds));

const ornamentCost = (g) =>
  Math.floor(40 * 1.17 ** (g.decor || []).length) * priceScale(g);
const crewLevel = (g, j) => 1 + training.filter((n) => g.crewXp[j] >= n).length;
const skilled = (g, j) => j >= 0 && crewLevel(g, j) >= SKILLED;

// Three of the same decoration make a matching set.
const setsIn = (decor = []) =>
  ornaments.flatMap((_, k) =>
    decor.filter((o) => o.kind === k).length >= 3 ? [k] : [],
  );
// Which of a resort's five grand rating marks are earned.
function meritsAt(g, j) {
  const at = j === g.place ? g : g.sites[j];
  if (!at || j > g.highest) return [false, false, false, false, false];
  return [
    at.levels.every(Boolean),
    at.levels.every((l) => l >= 10),
    at.stars >= starGoals[j],
    at.staff.every((i) => i >= 0),
    setsIn(at.decor).length >= 3,
  ];
}
const grandRating = (g) =>
  resorts.reduce((n, _, j) => n + meritsAt(g, j).filter(Boolean).length, 0);

const condition = (g) => conditions[g.place][Math.floor(g.tick / SPELL) % 2];
// What the layout adds to fees. It only changes with these, so keep the last one.
let layoutKey = [],
  layout;
function arrangement(g) {
  const key = [g.place, g.positions, g.levels, g.decor, g.staff, g.stars, g.sites];
  if (layout && key.every((v, k) => v === layoutKey[k])) return layout;
  const sites = layoutSites(g),
    close = (a, b, d) => a && b && Math.hypot(a.x - b.x, a.z - b.z) <= d;
  const friends = pairs.filter(([a, b]) => {
    const i = g.staff[a],
      j = g.staff[b];
    return i >= 0 && j >= 0 && close(sites[i], sites[j], NEAR);
  });
  layoutKey = key;
  layout = {
    grand: grandRating(g),
    sets: setsIn(g.decor),
    pretty: sites.map((s, i) =>
      g.levels[i]
        ? Math.min(
            5,
            new Set(g.decor.filter((o) => close(s, o, 21)).map((o) => o.kind)).size,
          )
        : 0,
    ),
    pairs: friends,
  };
  return layout;
}
// Everything raising a station's fee, as shares of it.
function bonuses(g, i) {
  const { grand, sets, pretty, pairs } = arrangement(g),
    j = g.staff.indexOf(i);
  const parts = {
    decor: 0.03 * pretty[i],
    sets: 0.02 * sets.length,
    crew: j < 0 ? 0 : 0.05 * (crewLevel(g, j) - 1),
    pair: pairs.some((p) => p.includes(j)) ? 0.2 : 0,
    grand: 0.02 * grand,
    // Teas and treasures found, best friends, and resorts reopened by moonlight.
    book: 0.01 * (saga.found(g) + g.teas.filter(Boolean).length),
    friends: 0.02 * guests.filter((_, k) => friendLevel(g, k) >= 5).length,
    moon: 0.2 * g.moons.reduce((a, b) => a + b, 0),
    mood: condition(g)[2].includes(i) ? 0.5 : 0,
  };
  return { ...parts, total: Object.values(parts).reduce((a, b) => a + b, 0) };
}
const cost = (g, i) =>
  g.levels[i]
    ? Math.ceil(
        (services[i][2] || 80) *
          0.5 *
          1.32 ** (g.levels[i] - 1) *
          priceScale(g),
      )
    : services[i][2] * priceScale(g);
const names = (g, i) => (i === 18 ? resorts[g.place][2] : services[i][0]);
function spawn(g, i) {
  const id = ++g.serial;
  const kind = id % 3 === 0 ? 1 + ((Math.floor(id / 3) * 5) % 7) : 0;
  return {
    id,
    kind:
      g.place === 7 && id % 4 === 0
        ? 8
        : kind === 2 && g.levels[3] && i !== 3
          ? 0
          : kind,
    hops: 0,
    wait: 0,
  };
}
const count = (v, low = 0, high = Infinity) =>
  Number.isInteger(v) && v >= low && v <= high;
const amount = (v, fallback) => (Number.isFinite(v) && v >= 0 ? v : fallback);
const record = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const onMap = (s) =>
  record(s) &&
  [s.x, s.z].every((v) => Number.isFinite(v) && Math.abs(v) <= EDGE);
const isGuest = (a) =>
  record(a) &&
  count(a.id) &&
  count(a.kind, 0, guests.length - 1) &&
  count(a.hops) &&
  count(a.wait);
// Accepts any saved object. Missing or invalid fields fall back to a safe value
// and everything else is kept.
function restore(saved) {
  const g = { ...initial, ...saved, version: initial.version };
  for (const k of ["cash", "stamp", "ratings"])
    g[k] = amount(g[k], initial[k]);
  for (const k of ["tick", "serial", "served", "round", "deadline"])
    g[k] = count(g[k]) ? g[k] : initial[k];
  for (const k of ["cared", "streak", "nextAsk"]) g[k] = count(g[k]) ? g[k] : 0;
  g.nextAsk = Math.min(g.nextAsk, g.tick + 8);
  g.skills = Object.fromEntries(
    Object.entries(record(g.skills) ? g.skills : {}).filter(([, n]) => count(n, 0, 9)),
  );
  g.met = g.met === true || g.pages > 0 || g.highest > 0;
  for (const k of ["sound", "music", "nature", "haptics", "still", "guide", "reminders"])
    if (typeof g[k] !== "boolean") g[k] = initial[k];
  g.stars = count(saved.stars) ? saved.stars : g.round;
  g.highest = count(g.highest, 0, resorts.length - 1) ? g.highest : 0;
  g.place = count(g.place, 0, resorts.length - 1) ? g.place : g.highest;
  g.highest = Math.max(g.highest, g.place);
  g.sites = Object.fromEntries(
    Object.entries(record(g.sites) ? g.sites : {}).filter(
      ([j, site]) => resorts[j] && record(site),
    ),
  );
  g.levels = initial.levels.map((v, i) =>
    count(g.levels?.[i], v, 50) ? g.levels[i] : v,
  );
  g.asks = [...new Set(Array.isArray(g.asks) ? g.asks : [])]
    .filter((i) => services[i] && g.levels[i])
    .slice(0, ASKING);
  g.clocks = initial.clocks.map((v, i) => amount(g.clocks?.[i], v));
  g.visits = initial.visits.map((v, i) =>
    count(g.visits?.[i]) ? g.visits[i] : v,
  );
  if (!g.levels[g.selected]) g.selected = 0;
  g.seen = Array.isArray(g.seen)
    ? [...new Set(g.seen)].filter((k) => count(k, 0, guests.length - 1))
    : initial.seen;
  const staff =
    saved.helper != null && !saved.staff ? [saved.helper] : g.staff;
  g.staff = [];
  for (let j = 0; j < crew.length; j++) {
    const i = staff?.[j];
    g.staff.push(g.levels[i] && !g.staff.includes(i) ? i : -1);
  }
  // Pip is free, so an invalid assignment returns to the first empty station.
  if (g.staff[0] < 0)
    g.staff[0] = g.levels.findIndex((l, i) => l && !g.staff.includes(i));
  const kept = (list, key, low = 0, high = Infinity) =>
    initial[key].map((v, j) => (count(list?.[j], low, high) ? list[j] : v));
  g.hearts = kept(g.hearts, "hearts");
  g.owned = Array.isArray(g.owned) ? g.owned : [];
  g.crewXp = kept(g.crewXp, "crewXp");
  g.hats = kept(g.hats, "hats", -1, hats.length - 1).map((h) =>
    h >= 0 && given(g, "hat", h) ? h : -1,
  );
  // Older saves hired helpers at each resort.
  g.hired = crew.map(
    (_, j) =>
      !j ||
      g.staff[j] >= 0 ||
      saved.hired?.[j] === true ||
      Object.values(g.sites).some((at) => at.staff?.[j] >= 0),
  );
  g.choice = g.choice === 1 ? 1 : 0;
  g.tally = kept(g.tally, "tally");
  g.moods = kept(g.moods, "moods", 0, 100);
  for (const k of ["nextVisitor", "nextEvent", "daily"])
    g[k] = count(g[k]) ? g[k] : initial[k];
  const v = g.visitor;
  if (
    !record(v) ||
    !count(v.kind, 0, guests.length - 1) ||
    !count(v.until) ||
    !g.levels[v.at] ||
    !(v.want === -1 || (g.levels[v.want] && v.want !== v.at))
  )
    g.visitor = null;
  if (
    !record(g.event) ||
    !count(g.event.until) ||
    !count(g.event.total, 1) ||
    !Array.isArray(g.event.spots) ||
    !g.event.spots.length ||
    !g.event.spots.every(onMap)
  )
    g.event = null;
  if (
    !record(g.buff) ||
    !["fees", "speed"].includes(g.buff.kind) ||
    !count(g.buff.until)
  )
    g.buff = null;
  Object.assign(g, saga.restoreKeepsakes(g));
  // Layouts from when the world was smaller are spread out to match.
  if (saved.land !== WIDE) {
    const by = WIDE / (amount(saved.land, 0) || 1);
    const grow = (at) => ({
      ...at,
      positions: Object.fromEntries(
        Object.entries(record(at.positions) ? at.positions : {}).map(([i, s]) => [i, record(s) ? { ...s, x: s.x * by, z: s.z * by } : s]),
      ),
      decor: (Array.isArray(at.decor) ? at.decor : []).map((s) => (record(s) ? { ...s, x: s.x * by, z: s.z * by } : s)),
    });
    Object.assign(g, grow(g), { event: null, land: WIDE });
    for (const j in g.sites) g.sites[j] = grow(g.sites[j]);
  }
  g.positions = Object.fromEntries(
    Object.entries(record(g.positions) ? g.positions : {}).filter(
      ([i, spot]) => services[i] && onMap(spot),
    ),
  );
  g.decor = (Array.isArray(g.decor) ? g.decor : [])
    .filter((o) => onMap(o) && count(o.kind, 0, ornaments.length - 1))
    .slice(0, 60);
  Object.assign(g, settle(g));
  g.active = g.levels.map((l, i) =>
    !l ? null : isGuest(g.active?.[i]) ? g.active[i] : spawn(g, i),
  );
  g.walkers = (Array.isArray(g.walkers) ? g.walkers : []).filter(
    (w) =>
      isGuest(w) &&
      count(w.left) &&
      w.from !== w.to &&
      g.levels[w.from] &&
      g.levels[w.to],
  );
  try {
    journey(g, 0, 0);
  } catch {
    // The saved layout has no walkable route, so use the default one.
    g.positions = {};
    g.decor = [];
  }
  return g.walkers.some((w) => !(w.duration > 0)) ? reroute(g) : g;
}
// The other offer: something to do instead of visiting listed stations.
function offer(g) {
  const tier = Math.min(50, 1 + Math.floor(g.round / packages.length)),
    fan = [3, 6, 4, 5, 7, 2][Math.floor(g.round / 5) % 6],
    friend = g.round % 8;
  const [title, text, counter, target] = [
    ["Fresh paint", "Buy upgrades", UPGRADES, 4 + tier],
    ["Fan club", "Treat " + guests[fan][0], fan, 1 + tier],
    ["Full house", "Treat any guests", SERVED, 25 + 15 * tier],
    ["Warm hearts", "Help special guests", HELPED, 2],
    ["Happy faces", "Give great care", HAPPY, 10 + 5 * tier],
  ][g.round % 5];
  const progress = Math.min(target, g.tally[counter]);
  return {
    alt: true,
    ids: [],
    title,
    text,
    tier,
    target,
    progress,
    friend,
    bonus: Math.floor(listed(g).bonus / 2),
    ready: progress >= target,
  };
}
const deal = (g) => (g.choice ? offer(g) : listed(g));
function choose(g, choice) {
  if (g.choice === choice || g.deadline) return g;
  return { ...g, choice, visits: zeros(), tally: Array(TALLY).fill(0) };
}
function listed(g) {
  const [ids, title, limit] = packages[g.round % packages.length],
    tier = Math.min(50, 1 + Math.floor(g.round / packages.length));
  const target = limit ? 2 : 5 + 2 * tier,
    bonus =
      Math.floor(Math.max(...ids.map((i) => services[i][2])) * 0.2 * tier) *
      priceScale(g);
  return {
    ids,
    title,
    tier,
    target,
    bonus,
    limit,
    ready: ids.every((i) => g.visits[i] >= target && g.levels[i] >= tier),
  };
}
function claim(g) {
  const d = deal(g);
  if (!d.ready) return g;
  return {
    ...deed(g, saga.STAR),
    cash: g.cash + d.bonus,
    round: g.round + 1,
    stars: g.stars + 1,
    visits: zeros(),
    deadline: 0,
    choice: 0,
    tally: Array(TALLY).fill(0),
    hearts: d.alt ? befriend(g.hearts, d.friend, 3) : g.hearts,
  };
}
const befriend = (hearts, kind, n) =>
  hearts.map((h, k) => (k === kind ? h + n : h));
function startRace(g) {
  return deal(g).limit && !g.deadline
    ? { ...g, visits: zeros(), deadline: g.tick + 90 }
    : g;
}
function buy(g, i) {
  const price = cost(g, i);
  if (g.cash < price || g.levels[i] >= 50) return g;
  const x = {
    ...(g.levels[i] ? deed(g, saga.UPGRADE) : g),
    levels: g.levels.slice(),
    active: g.active.slice(),
    cash: g.cash - price,
    selected: i,
  };
  if (x.levels[i]++) {
    x.tally = g.tally.slice();
    x.tally[UPGRADES]++;
  }
  if (!x.active[i]) x.active[i] = spawn(x, i);
  return reroute(x);
}
// How many levels a purchase covers and its price. `size` is a number, or
// Infinity for as many as the player can afford (at least one).
function bulk(g, i, size) {
  let n = 0,
    price = 0;
  const x = { ...g, levels: g.levels.slice() };
  while (n < size && x.levels[i] < 50) {
    const step = cost(x, i);
    if (size === Infinity && n && price + step > g.cash) break;
    price += step;
    x.levels[i]++;
    n++;
  }
  return { n, price };
}
function buyMany(g, i, size) {
  const { n, price } = bulk(g, i, size);
  if (!g.levels[i] || !n || g.cash < price) return g;
  for (let k = 0; k < n; k++) g = buy(g, i);
  return g;
}
// Stations from cheapest to most expensive.
const order = services.map((_, i) => i).sort((a, b) => services[a][2] - services[b][2]);
// Map editing without the map: move a station to the next free spot in a
// direction, or put an ornament on the closest free spot to a station.
function nudge(g, i, dx, dz) {
  const from = layoutSites(g)[i];
  if (!g.levels[i] || !from) return g;
  for (let k = 1; k <= 180; k++) {
    const next = design(g, i, {
      action: "place",
      spot: { x: from.x + dx * k, z: from.z + dz * k },
    });
    if (next !== g) return next;
  }
  return g;
}
function addOrnament(g, kind) {
  const home = layoutSites(g)[g.selected];
  for (let r = 15; r < 180; r += 1.5)
    for (let a = 0; a < 16; a++) {
      const spot = {
        x: Math.round((home.x + r * Math.cos((a * Math.PI) / 8)) * 2) / 2 || 0,
        z: Math.round((home.z + r * Math.sin((a * Math.PI) / 8)) * 2) / 2 || 0,
      };
      const next = design(g, 0, { action: "decorate", spot, kind, index: -1 });
      if (next !== g) return next;
    }
  return g;
}
function assign(g, j, i) {
  const price = g.staff[j] < 0 ? hireCost(g, j) : 0;
  if (!g.levels[i] || g.cash < price) return g;
  const staff = g.staff.slice(),
    old = staff.indexOf(i);
  if (old >= 0 && old !== j) {
    if (staff[j] < 0) return g;
    staff[old] = staff[j];
  }
  staff[j] = i;
  const hired = g.hired.map((v, k) => v || k === j);
  return { ...g, staff, hired, cash: g.cash - price };
}
// What opening the next resort needs. Stars count at the newest resort only.
function nextResort(g) {
  const j = g.highest + 1;
  if (!resorts[j]) return null;
  const home = g.place === g.highest ? g : g.sites[g.highest];
  const stars = home?.stars || 0,
    goal = starGoals[g.highest];
  return { j, stars, goal, price: resorts[j][3], earned: stars >= goal };
}
function visit(g, j) {
  if (j === g.place || !resorts[j] || j > g.highest + 1) return g;
  if (j > g.highest && !nextResort(g).earned) return g;
  const price = j > g.highest ? resorts[j][3] : 0;
  if (g.cash < price) return g;
  const local = {};
  for (const k of Object.keys(fresh())) local[k] = g[k];
  local.deadline = g.deadline ? g.deadline - g.tick : 0;
  const sites = { ...g.sites, [g.place]: local },
    next = {...fresh(),...sites[j]};
  delete sites[j];
  return restore({
    ...g,
    ...next,
    sites,
    deadline: next.deadline ? next.deadline + g.tick : 0,
    visitor: null,
    nextVisitor: g.tick + 30,
    event: null,
    nextEvent: g.tick + 120,
    buff: null,
    place: j,
    highest: Math.max(g.highest, j),
    cash: g.cash - price,
  });
}
const pools = [0, 3, 4, 6, 7, 10, 18];
function speed(g, i) {
  const j = g.staff.indexOf(i);
  const able = skilled(g, j);
  let value = [able ? 2.5 : 2, 1, pools.includes(i) ? 3 : 1, 1, able ? 1 : 0.75][j] || 1;
  if (j === 1 && g.tick % 6 === 0 && !able) value = 0;
  if (g.event && events[g.place].slow) value *= 0.7;
  if (g.buff?.kind === "speed") value *= 1.5;
  if (g.place === 2 || g.place === 5) value *= 0.85;
  if (g.place === 4 && j < 0) value *= 0.75;
  if (g.active[i]?.kind === 4) value *= 0.5;
  return value;
}
function route(g, guest, from, to, open) {
  if (guest.hops >= 4 || open.length < 2) return;
  if (guest.kind === 2 && g.levels[3] && to !== 3) return;
  if (g.walkers.filter((w) => w.to === to).length >= 2) return;
  const duration=journey(g,from,to);g.walkers.push({
    ...guest,
    from,
    to,
    hops: guest.hops + 1,
    wait: 0,
    duration,left:duration,
  });
}
function finish(g, i, open, watching) {
  const guest = g.active[i],
    staff = g.staff.indexOf(i),
    kind = guest.kind,
    able = skilled(g, staff);
  const happy =
    staff === 4
      ? 100
      : Math.max(
          20,
          Math.min(
            100,
            80 +
              Math.min(12, g.levels[i] * 2) +
              (staff >= 0 ? 10 : 0) -
              guest.wait * 3 -
              (g.place === 3 && staff < 0 ? 20 : 0) -
              (kind === 5 && g.levels[i] < 3 ? 25 : 0) -
              (kind === 7 && staff < 0 ? 30 : 0) +
              (kind === 0 && i === 0 ? 5 : 0),
          ),
        );
  g.ratings += happy;
  g.served++;
  if (!g.seen.includes(kind)) g.seen.push(kind);
  g.moods[i] = happy;
  g.tally[kind]++;
  g.tally[SERVED]++;
  if (happy >= 85) g.tally[HAPPY]++;
  if (staff >= 0 && watching) g.crewXp[staff]++;
  const tip =
    (happy >= 85 ? 0.25 : 0) *
      (staff === 1 || (staff === 2 && able && pools.includes(i)) ? 2 : 1) +
    (friendLevel(g, kind) >= 3 ? 0.25 : 0) +
    (kind === 6 && guest.wait < 3 ? 0.65 : 0) +
    (staff === 4 ? 0.6 : 0) +
    (staff === 3 && able ? 0.25 : 0) +
    (g.place === 6 && happy >= 95 ? 0.5 : 0);
  g.cash += Math.floor(
    fee(g, i) *
      (1 + tip) *
      (kind === 1 ? 10 : kind === 8 ? 3 : 1) *
      (staff === 3 && i === 2 ? 3 : 1) *
      (g.buff?.kind === "fees" ? 2 : 1) *
      (watching ? ALONE : AWAY),
  );
  if (!dealIsTimed(g) || g.deadline) g.visits[i]++;
  // Route clients through the advertised package as stations become available.
  const itinerary = packages[g.round % packages.length][0];
  const next =
    itinerary[!itinerary.includes(i) ? -1 : itinerary.indexOf(i) + 1];
  const dest = g.levels[next]
    ? next
    : open[(open.indexOf(i) + 1) % open.length];
  route(g, guest, i, dest, open);
  if (kind === 3 || (g.place === 1 && guest.id % 5 === 0))
    route(g, spawn(g, dest), i, dest, open);
  const q = g.walkers.findIndex((w) => w.to === i && !w.left);
  g.active[i] = q < 0 ? spawn(g, i) : g.walkers.splice(q, 1)[0];
}
function dealIsTimed(g) {
  return !!packages[g.round % packages.length][2];
}
// A repeatable random number from 0 to 1.
const roll = (g, n) => {
  const v = Math.sin((g.tick + 1) * 12.9898 + (g.serial + 1) * 4.1414 + n * 78.233);
  return Math.abs(v * 43758.5453) % 1;
};
const choice = (g, n, list) => list[Math.floor(roll(g, n) * list.length)];
// A guest who would like something. `want` is a station, or -1 for a hello.
function invite(g, open) {
  const kind = g.stars && roll(g, 6) < 0.12
    ? 9
    : roll(g, 1) < 0.3
        ? 1
        : choice(g, 2, [0, 2, 3, 4, 5, 6, 7, ...(g.place === 7 ? [8] : [])]),
    favorite = favorites[kind],
    at = choice(g, 3, open.length > 1 ? open.filter((i) => i !== favorite) : open),
    others = open.filter((i) => i !== at);
  return {
    kind,
    at,
    want:
      kind === 1 || !others.length
        ? -1
        : others.includes(favorite) && roll(g, 4) < 0.6
          ? favorite
          : choice(g, 5, others),
    until: g.tick + 40,
  };
}
function scatter(g, open) {
  const sites = layoutSites(g),
    taken = open.map((i) => sites[i]),
    spots = [];
  for (let n = 0; n < 90 && spots.length < 5; n++) {
    const home = taken[Math.floor(roll(g, n + 10) * taken.length)],
      a = roll(g, n + 200) * Math.PI * 2,
      far = 15.2 + roll(g, n + 400) * 4;
    const spot = {
      x: Math.round((home.x + far * Math.cos(a)) * 2) / 2 || 0,
      z: Math.round((home.z + far * Math.sin(a)) * 2) / 2 || 0,
    };
    if (validSpot(g.place, spot, taken, [...g.decor, ...spots], true))
      spots.push(spot);
  }
  return spots;
}
// Starts and ends visitors, resort events and their rewards.
function surprise(g, open, watching) {
  if (g.buff && g.tick >= g.buff.until) g.buff = null;
  if (g.visitor && g.tick >= g.visitor.until) {
    g.visitor = null;
    g.nextVisitor = g.tick + 40;
  }
  if (g.event && g.tick >= g.event.until) {
    g.event = null;
    g.nextEvent = g.tick + 150;
  }
  if (!watching) return;
  if (g.asks.length < ASKING && g.tick >= g.nextAsk) {
    const quiet = open.filter((i) => !g.asks.includes(i));
    if (quiet.length) g.asks = [...g.asks, choice(g, 11, quiet)];
    g.nextAsk = g.tick + 4;
  }
  if (!g.event && !g.visitor && g.tick >= g.nextEvent && open.length > 3 && (g.stars > 3 || g.highest)) {
    const spots = scatter(g, open);
    g.nextEvent = g.tick + 60;
    if (spots.length > 2)
      g.event = { spots, total: spots.length, until: g.tick + 60 };
  }
  if (!g.visitor && !g.event && g.tick >= g.nextVisitor && (g.stars > 1 || g.highest))
    g.visitor = invite(g, open);
}
// Welcome the visitor at their station, or show them to the one they asked for.
function greet(g, i) {
  const v = g.visitor;
  if (!v || i !== (v.want < 0 ? v.at : v.want)) return g;
  const goal = nextResort(g),
    // Saving up for a resort is the slowest part, so guests drop by more often.
    saving = goal?.earned && g.cash < goal.price,
    tally = g.tally.slice();
  tally[HELPED]++;
  return {
    ...deed(g, saga.HELP),
    cash: g.cash + earnings(g, v.kind === 1 ? 30 : 15),
    hearts: befriend(g.hearts, v.kind, 3),
    seen: g.seen.includes(v.kind) ? g.seen : [...g.seen, v.kind],
    tally,
    visitor: null,
    nextVisitor: g.tick + (saving ? 35 : 70),
  };
}
// Tap one of the things an event left on the map. The last one pays out.
function collect(g, index) {
  if (!g.event?.spots[index]) return g;
  const spots = g.event.spots.filter((_, j) => j !== index);
  if (spots.length) return { ...g, event: { ...g.event, spots } };
  const { reward } = events[g.place];
  let next = deed({ ...g, event: null, nextEvent: g.tick + 180 }, saga.EVENT);
  // Something is sometimes left behind.
  if (roll(g, 7) < 0.5) next = saga.discover(next, roll(g, 8));
  if (reward === "coins") next.cash += earnings(g, 40);
  else next.buff = { kind: reward, until: g.tick + 30 };
  return next;
}
// One guest brings a present each day. Days missed cost nothing.
function present(g, now) {
  if (g.daily === today(now) || (!g.stars && !g.highest)) return null;
  return { kind: today(now) % 8, cash: earnings(g, 600) };
}
function unwrap(g, now) {
  const p = present(g, now);
  if (!p) return g;
  return {
    ...g,
    cash: g.cash + p.cash,
    hearts: befriend(g.hearts, p.kind, 3),
    daily: today(now),
  };
}
function wear(g, j, hat) {
  if (!crew[j] || (hat >= 0 && !given(g, "hat", hat))) return g;
  return { ...g, hats: g.hats.map((h, k) => (k === j ? hat : h)) };
}
// Close a finished resort and start it again by moonlight. Everything in the
// game earns more from then on. Each time asks for higher levels first.
const moonLevel = (g) => 10 * (g.moons[g.place] + 1);
function canReopen(g) {
  return (
    g.moons[g.place] < 4 &&
    (g.place < g.highest || g.highest === resorts.length - 1) &&
    g.stars >= starGoals[g.place] &&
    g.levels.every((l) => l >= moonLevel(g))
  );
}
function reopen(g) {
  if (!canReopen(g)) return g;
  const { levels, clocks, visits, staff, active, walkers, moods, tally } =
    fresh();
  return restore({
    ...g,
    ...{ levels, clocks, visits, staff, active, walkers, moods, tally },
    selected: 0,
    deadline: 0,
    choice: 0,
    visitor: null,
    event: null,
    buff: null,
    moons: g.moons.map((n, j) => (j === g.place ? n + 1 : n)),
  });
}
// Parts of the game appear as the story needs them.
function features(g) {
  const open = g.levels.filter(Boolean).length,
    old = g.highest > 0;
  return {
    crew: old || open > 1,
    games: old || open > 1,
    decorate: old || g.stars > 1,
    journal: old || g.pages > 0,
    home: old || g.pages > 2,
    travel: old || g.stars > 3,
  };
}
// Give a guest what they asked for. `score` is how well it went, from 1 to 3.
// This is the main way to earn, and it moves the goal along too.
const carePay = (g, i, score) =>
  Math.floor(
    Math.max(fee(g, i) * (1 + score), income(g) * TIPS[score]) *
      (1 + 0.1 * Math.min(5, g.streak)) *
      (g.buff?.kind === "fees" ? 2 : 1),
  );
function care(g, i, score) {
  if (!g.asks.includes(i) || !TIPS[score]) return g;
  const { kind } = g.active[i],
    cared = g.cared + 1,
    moods = g.moods.slice(),
    visits = g.visits.slice(),
    tally = g.tally.slice();
  moods[i] = 100;
  if (!dealIsTimed(g) || g.deadline) visits[i]++;
  tally[kind]++;
  tally[SERVED]++;
  tally[HAPPY]++;
  return {
    ...g,
    asks: g.asks.filter((j) => j !== i),
    cash: g.cash + carePay(g, i, score),
    cared,
    streak: score > 1 ? g.streak + 1 : 0,
    moods,
    visits,
    tally,
    served: g.served + 1,
    ratings: g.ratings + 100,
    seen: g.seen.includes(kind) ? g.seen : [...g.seen, kind],
    hearts: score > 2 && cared % 3 === 0 ? befriend(g.hearts, kind, 1) : g.hearts,
    nextAsk: Math.max(g.nextAsk, g.tick + 2),
  };
}
function advance(g, now) {
  // The device clock moved back. Restart from now instead of waiting to catch up.
  if (now < g.stamp) g = { ...g, stamp: now };
  const elapsed = Math.max(0, Math.floor((now - g.stamp) / 1000));
  if (!elapsed) return g;
  const x = {
    ...g,
    stamp: g.stamp + elapsed * 1000,
    active: g.active.slice(),
    walkers: g.walkers.map((w) => ({ ...w })),
    clocks: g.clocks.slice(),
    visits: g.visits.slice(),
    seen: g.seen.slice(),
    tally: g.tally.slice(),
    moods: g.moods.slice(),
    crewXp: g.crewXp.slice(),
  };
  // Surprises need someone watching, so they skip time spent away.
  const watching = elapsed <= 5;
  const open = x.levels.flatMap((l, i) => (l ? [i] : []));
  for (let k = 0; k < Math.min(28800, elapsed); k++) {
    x.tick++;
    surprise(x, open, watching);
    for (const w of x.walkers) {
      if (w.left) w.left--;
      else w.wait++;
    }
    for (const i of open) {
      // A guest who is asking waits much longer for the player to come. After
      // that the station serves them alone, for less.
      x.clocks[i] += speed(x, i) * (watching && x.asks.includes(i) ? WAITING : 1);
      if (x.clocks[i] >= services[i][3]) {
        x.clocks[i] -= services[i][3];
        finish(x, i, open, watching);
      }
    }
    if (x.deadline && x.tick >= x.deadline) {
      if (!deal(x).ready) x.visits = zeros();
      x.deadline = 0;
    }
  }
  return x;
}
module.exports = {
  design,
  ornaments,
  starGoals,
  ...saga,
  nextScene: (g) => saga.nextScene(g, starGoals),
  nextStars: (g) => saga.nextStars(g, starGoals),
  turnPage: (g) => saga.turnPage(g, starGoals),
  // A puzzle takes longer, so it pays coins too and gets harder each time.
  reward: (g, kind, score, puzzle) => {
    const x = saga.reward(g, kind, score, roll(g, 9));
    if (!puzzle) return x;
    return {
      ...x,
      cash: x.cash + (saga.playsLeft(g) ? earnings(g, 60 * score) : 0),
      skills: score > 1 ? { ...g.skills, [puzzle]: Math.min(9, (g.skills[puzzle] || 0) + 1) } : g.skills,
    };
  },
  condition,
  moonLevel,
  canReopen,
  reopen,
  features,
  income,
  bonuses,
  arrangement,
  ornamentCost,
  crewLevel,
  meritsAt,
  grandRating,
  offer,
  listed,
  choose,
  greet,
  collect,
  present,
  unwrap,
  wear,
  services,
  challenges,
  resorts,
  crew,
  guests,
  initial,
  restore,
  cost,
  fee,
  baseFee,
  hireCost,
  nextResort,
  bulk,
  buyMany,
  order,
  nudge,
  addOrnament,
  care,
  carePay,
  cares,
  names,
  speed,
  advance,
  deal,
  buy,
  claim,
  startRace,
  assign,
  visit,
};
