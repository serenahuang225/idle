const {layoutSites,validSpot,trails,distance}=require('./trails.mjs')
const ornaments=["Fountain","Blossom","Lantern","Flower bed","Parasol","Crystal"]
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
 travel.set(id,Math.max(6,Math.ceil(length/1.55)))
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
 return reroute({...g,decor:decor.filter((_,j)=>j!==index)})
 }
 const small=action==="decorate"
 if(!spot||!validSpot(g.place,spot,sites.filter((_,j)=>g.levels[j]&&(small||j!==i)),decor.filter((_,j)=>!small||j!==index),small))return g
 const {x,z}=spot
 if(small){
 if(!Number.isInteger(kind)||!ornaments[kind]||!Number.isInteger(index)||index< -1||index>=decor.length||index===-1&&decor.length>=60)return g
 const items=decor.slice()
 items[index<0?items.length:index]={x,z,kind}
 return reroute({...g,decor:items})
 }
 const state={...g,positions:{...g.positions,[i]:{x,z}},selected:i}
 if(g.levels[i])return reroute(state)
 return g.cash>=cost(g,i)?buy(state,i):g
}
// Price, service time, base fee and supply used
const services = [
  ["Citrus Springs", "🍊", 0, 8, 12, 1],
  ["Cedar Sauna", "🪵", 120, 12, 32, 1],
  ["Stone Massage", "🪨", 420, 16, 78, 2],
  ["Glacier Plunge", "🧊", 1500, 10, 102, 3],
  ["Petal Bath", "🌸", 5400, 18, 330, 2],
  ["Matcha Facial", "🍵", 17000, 22, 850, 5],
  ["Bubble Bath", "🫧", 29000, 14, 1200, 1],
  ["Fish Pedicure", "🐟", 46000, 18, 1950, 0],
  ["Chocolate Wrap", "🍫", 72000, 21, 2900, 5],
  ["Cucumber Lounge", "🥒", 100000, 14, 3600, 5],
  ["Mud Bath", "🪷", 150000, 18, 5200, 0],
  ["Nail Salon", "💅", 220000, 14, 6500, 2],
  ["Yoga Garden", "🧘", 310000, 25, 12000, 4],
  ["Hair Salon", "✂️", 440000, 14, 13700, 3],
  ["Honey Ritual", "🍯", 680000, 18, 21000, 5],
  ["Crystal Healing", "💎", 950000, 23, 36000, 4],
  ["Dream Pods", "☁️", 1400000, 20, 49000, 3],
  ["Volcanic Therapy", "🌋", 2200000, 22, 79000, 1],
  ["House special", "✨", 8500, 16, 650, 2],
];
const resorts = [
  ["Bamboo Retreat", "🎋", "Bamboo Scrub", 0, 0],
  ["Tropical Island", "🌴", "Coconut Float", 35000, 0],
  ["Alpine Resort", "🏔️", "Snow Sauna", 125000, 1],
  ["Kyoto Gardens", "🌸", "Sakura Ritual", 450000, 0],
  ["Desert Oasis", "🏜️", "Sand Hammam", 1200000, 1],
  ["Undersea Spa", "🪸", "Pearl Oxygen Bar", 3800000, 3],
  ["Cloud Kingdom", "🌤️", "Nimbus Nap", 10000000, 4],
  ["Galactic Spa", "🪐", "Zero-G Float", 28000000, 5],
];
const challenges = [
  "A peaceful introduction to spa care.",
  "Tour groups double the line every fifth arrival.",
  "Cold nights drain the boiler and slow treatments.",
  "A spotless spa is essential. Empty towel racks cost extra hearts.",
  "Water scarcity doubles hot water use.",
  "Oxygen pumps consume power at every treatment.",
  "Perfect care earns an extra 50% dream tip.",
  "Alien guests need ingredients but pay triple.",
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
  ["Inspector", "🦉", "Checks every supply"],
  ["Zuzu", "👽", "Galactic guest • 3× fees"],
];
const supplies = [
  "Clean towels",
  "Hot water",
  "Aroma oils",
  "Power",
  "Staff energy",
  "Ingredients",
];
const packages = [
  [[0, 1], "Warm welcome"],
  [[1, 2], "Melt away"],
  [[1, 3], "Fire & ice"],
  [[2, 4], "Petal pillow"],
  [[4, 5], "Garden glow"],
  [[0, 5], "Citrus tea"],
  [[2, 1, 16], "Stress meltdown"],
  [[5, 11, 13], "Total makeover"],
  [[0, 3, 6], "Emergency unwind", 90],
  [[2, 4, 5, 14, 15], "Royal treatment"],
  [[7, 8, 9], "Snack break"],
  [[10, 12, 17], "Earth & fire"],
  [[18, 0], "Local favorite"],
];
const zeros = () => services.map(() => 0);
function fresh() {
  return {
    positions:{},decor:[],levels: zeros().map((_, i) => +(i === 0)),
    clocks: zeros(),
    visits: zeros(),
    staff: [0, -1, -1, -1, -1],
    stock: supplies.map(() => 12),
    capacity: supplies.map(() => 1),
    selected: 0,
    round: 0,
    deadline: 0,
    active: zeros().map(() => null),
    walkers: [],
    serial: 0,
    stars: 0,
    ratings: 0,
    served: 0,
  };
}
const initial = {
  ...fresh(),
  cash: 60,
  place: 0,
  highest: 0,
  sites: {},
  seen: [0],
  stamp: Date.now(),
  tick: 0,
};
const fee = (g, i) => services[i][4] * g.levels[i] * 2 ** g.highest;
const cost = (g, i) =>
  g.levels[i]
    ? Math.ceil((services[i][2] || 80) * 0.5 * 1.32 ** (g.levels[i] - 1))
    : services[i][2];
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
function restore(saved) {
  const g = { ...initial, ...saved };
  for (const k of ["levels", "visits", "clocks", "active"])
    g[k] = initial[k].map((v, i) => g[k]?.[i] ?? v);
  if (saved.stars == null) g.stars = g.round;
  if (saved.helper != null && !saved.staff)
    g.staff = [saved.helper, -1, -1, -1, -1];
  g.levels.forEach((lv, i) => {
    if (lv && !g.active[i]) g.active[i] = spawn(g, i);
  });
  return g.walkers.some(w=>!w.duration)?reroute(g):g;
}
function deal(g) {
  const [ids, title, limit] = packages[g.round % packages.length],
    tier = Math.min(50, 1 + Math.floor(g.round / packages.length));
  const target = limit ? 2 : 4 + tier,
    bonus =
      Math.floor(Math.max(...ids.map((i) => services[i][2])) * 0.75 * tier) *
      2 ** g.highest;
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
    ...g,
    cash: g.cash + d.bonus,
    round: g.round + 1,
    stars: g.stars + 1,
    visits: zeros(),
    deadline: 0,
  };
}
function startRace(g) {
  return deal(g).limit && !g.deadline
    ? { ...g, visits: zeros(), deadline: g.tick + 90 }
    : g;
}
function buy(g, i) {
  const price = cost(g, i);
  if (g.cash < price || g.levels[i] >= 50) return g;
  const x = {
    ...g,
    levels: g.levels.slice(),
    active: g.active.slice(),
    cash: g.cash - price,
    selected: i,
  };
  x.levels[i]++;
  if (!x.active[i]) x.active[i] = spawn(x, i);
  return reroute(x);
}
function assign(g, j, i) {
  const price = g.staff[j] < 0 ? crew[j][2] : 0;
  if (!g.levels[i] || g.cash < price) return g;
  const staff = g.staff.slice(),
    old = staff.indexOf(i);
  if (old >= 0 && old !== j) {
    if (staff[j] < 0) return g;
    staff[old] = staff[j];
  }
  staff[j] = i;
  return { ...g, staff, cash: g.cash - price };
}
function supplyCost(g, j) {
  return 200 * g.capacity[j] ** 2;
}
function expand(g, j) {
  const price = supplyCost(g, j);
  if (g.cash < price) return g;
  const stock = g.stock.slice(),
    capacity = g.capacity.slice();
  stock[j] = 12 * ++capacity[j];
  return { ...g, stock, capacity, cash: g.cash - price };
}
function visit(g, j) {
  if (j === g.place || j > g.highest + 1) return g;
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
    place: j,
    highest: Math.max(g.highest, j),
    cash: g.cash - price,
  });
}
const pools = [0, 3, 4, 6, 7, 10, 18];
function speed(g, i) {
  const j = g.staff.indexOf(i);
  let value = [2, 1, pools.includes(i) ? 3 : 1, 1, 0.75][j] || 1;
  if (j === 1 && g.tick % 6 === 0) value = 0;
  if ((g.place === 2 && !g.stock[1]) || (g.place === 5 && !g.stock[3]))
    value *= 0.6;
  if (g.active[i]?.kind === 4) value *= 0.5;
  if (!g.stock[services[i][5]] || !g.stock[0] || (j >= 0 && !g.stock[4]))
    value *= 0.5;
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
function finish(g, i, open) {
  const guest = g.active[i],
    staff = g.staff.indexOf(i),
    kind = guest.kind,
    resource = services[i][5];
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
              (g.place === 3 && !g.stock[0] ? 20 : 0) -
              (!g.stock[0] ? 18 : 0) -
              (!g.stock[resource] ? 18 : 0) -
              (kind === 5 && g.levels[i] < 3 ? 25 : 0) -
              (kind === 7 && g.stock.includes(0) ? 30 : 0) +
              (kind === 0 && i === 0 ? 5 : 0),
          ),
        );
  g.ratings += happy;
  g.served++;
  if (!g.seen.includes(kind)) g.seen.push(kind);
  const tip =
    (happy >= 85 ? 0.25 : 0) * (staff === 1 ? 2 : 1) +
    (kind === 6 && guest.wait < 3 ? 0.65 : 0) +
    (staff === 4 ? 0.6 : 0) +
    (g.place === 6 && happy >= 95 ? 0.5 : 0);
  g.cash += Math.floor(
    fee(g, i) *
      (1 + tip) *
      (kind === 1 ? 10 : kind === 8 ? 3 : 1) *
      (staff === 3 && i === 2 ? 3 : 1),
  );
  for (const j of new Set([0, resource, ...(staff >= 0 ? [4] : [])]))
    g.stock[j] = Math.max(0, g.stock[j] - 1);
  if (g.place === 4 && resource === 1) g.stock[1] = Math.max(0, g.stock[1] - 1);
  if (g.place === 5) g.stock[3] = Math.max(0, g.stock[3] - 1);
  if (kind === 8) g.stock[5] = Math.max(0, g.stock[5] - 1);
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
function advance(g, now, tap = false) {
  const elapsed = Math.max(0, Math.floor((now - g.stamp) / 1000));
  if (!elapsed && !tap) return g;
  const x = {
    ...g,
    stamp: g.stamp + elapsed * 1000,
    active: g.active.slice(),
    walkers: g.walkers.map((w) => ({ ...w })),
    stock: g.stock.slice(),
    clocks: g.clocks.slice(),
    visits: g.visits.slice(),
    seen: g.seen.slice(),
  };
  const open = x.levels.flatMap((l, i) => (l ? [i] : []));
  for (let k = 0; k < Math.min(28800, elapsed); k++) {
    x.tick++;
    for (let j = 0; j < x.stock.length; j++) {
      const unlocked = [1, 2, 3, 4, 5, 6][j];
      if (open.length < unlocked) x.stock[j] = 12 * x.capacity[j];
      else if (x.tick % 4 === 0)
        x.stock[j] = Math.min(x.capacity[j] * 12, x.stock[j] + x.capacity[j]);
      if (x.place && resorts[x.place][4] === j && x.tick % 6 === 0)
        x.stock[j] = Math.max(0, x.stock[j] - 1);
    }
    for (const w of x.walkers) {
      if (w.left) w.left--;
      else w.wait++;
    }
    for (const i of open) {
      x.clocks[i] += speed(x, i);
      if (x.clocks[i] >= services[i][3]) {
        x.clocks[i] -= services[i][3];
        finish(x, i, open);
      }
    }
    if (x.deadline && x.tick >= x.deadline) {
      if (!deal(x).ready) x.visits = zeros();
      x.deadline = 0;
    }
  }
  if (tap) {
    const i = x.selected;
    x.clocks[i] += 2;
    if (x.clocks[i] >= services[i][3]) {
      x.clocks[i] -= services[i][3];
      finish(x, i, open);
    }
  }
  return x;
}
module.exports = {design,ornaments,
  services,
  challenges,
  resorts,
  crew,
  guests,
  supplies,
  initial,
  restore,
  cost,
  fee,
  names,
  speed,
  advance,
  deal,
  buy,
  claim,
  startRace,
  assign,
  expand,
  supplyCost,
  visit,
};
