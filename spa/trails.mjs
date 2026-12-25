// Stable, resort-specific clearings. Walkable ground is sampled only for routing;
// the rendered banks, paths and destinations are continuous world coordinates.
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
// The map is worked out in small units, and everything exported is this much
// larger. Change it to spread the whole world out or pull it together.
export const WIDE = 1.85;
// How much larger a finished station is than its model. Newer ones are smaller.
export const GRAND = 2;
const GAP = 13.6,
  BANK = 6.2,
  CLEAR = 8;
// Nothing is placed farther out than this.
const FARTHEST = 50;
export const EDGE = FARTHEST * WIDE;
// Guests wait at the door, and paths start from the gate.
const STEP = 3.9,
  EXIT = 6.6;
export const DOOR = STEP * WIDE,
  GATE = EXIT * WIDE;
const river = (p, z) =>
  3.8 * Math.sin(z * 0.146 + p * 0.87) + 1.55 * Math.sin(z * 0.26 + p * 2.6);
const width = (p, z) =>
  2.15 + 0.54 * Math.sin(z * 0.23 + p) + 0.24 * Math.cos(z * 0.36);
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Signed distance to water, mirrored by the terrain shader.
export const shore = (p, x, z) => WIDE * coast(p, x / WIDE, z / WIDE);
function coast(p,x,z){
 const radius=Math.hypot(x,z)
 switch(p){
 case 1:return Math.min(50-radius+2*Math.sin(z*.3),Math.hypot(x-9,z+3)-8)
 case 2:return Math.min(Math.hypot(x+12,(z-6)*.68)-6,Math.hypot(x-13,(z+12)*.67)-7)
 case 3:return Math.abs(Math.hypot(x*.83,z)-14)-1.85
 case 4:return Math.hypot(x*.65,z)-7
 case 5:return Math.abs(z+6*Math.sin(x*.21)+6)-3
 case 6:return Math.max(...[[0,0],[-23,-15],[23,-15],[0,31],[32,16],[-32,16],[0,-36]].map(([a,b])=>18-Math.hypot(x-a,z-b)))
 case 7:return Math.min(Math.abs(radius-10)-1.65,Math.abs(radius-26)-2)
 default:return Math.abs(x-river(p,z))-width(p,z)
 }
}
const down = (s) => s && { x: s.x / WIDE, z: s.z / WIDE };
const up = (s) => s && { x: s.x * WIDE, z: s.z * WIDE };
export const validSpot = (p, pt, occupied, decor, small = false) =>
  fits(p, down(pt), occupied.map(down), decor.map(down), small);
function fits(p,pt,occupied,decor,small=false){
 const {x,z}=pt
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.max(Math.abs(x),Math.abs(z))>FARTHEST)return false
 if(coast(p,x,z)<(small?1.6:BANK)||(!small&&coast(p,x,z+EXIT)<1.2))return false
 return !occupied.some(s=>s&&Math.hypot(x-s.x,z-s.z)<(small?CLEAR:GAP))&&!decor.some(s=>Math.hypot(x-s.x,z-s.z)<(small?3.2:CLEAR))
}
const defaults=new Map()
export function layoutSites(g){
 if(!defaults.has(g.place))defaults.set(g.place,clearings(g.place))
 const base=defaults.get(g.place),result=base.map((s,i)=>g.positions?.[i]||s)
 const used=result.filter((s,i)=>g.levels[i])
 for(let i=0;i<result.length;i++){
 if(g.levels[i])continue
 if(!validSpot(g.place,result[i],used,g.decor||[])){
 const rand=random(i+g.place*123)
 let best,score=Infinity
 for(let n=0;n<4500;n++){
 const x=(rand()*2-1)*EDGE,z=(rand()*2-1)*EDGE,d=Math.hypot(x,z)
 if(d<score&&validSpot(g.place,{x,z},used,g.decor||[])){best={x,z};score=d}
 }
 result[i]=best
 }
 if(result[i])used.push(result[i])
 }
 return result
}
// Saved layouts from before stations grew can be too tight. Moves whatever no
// longer fits to the closest free spot, and leaves everything else alone.
export function settle(g){
 const base=clearings(g.place),taken=[],positions={...g.positions},decor=[]
 const near=(home,used,items,small)=>{
 if(validSpot(g.place,home,used,items,small))return home
 for(let r=.5;r<EDGE*2;r+=r<12?.5:1.5)for(let k=0;k<32;k++){
 const a=k*Math.PI/16,spot={x:Math.round((home.x+r*Math.cos(a))*2)/2||0,z:Math.round((home.z+r*Math.sin(a))*2)/2||0}
 if(validSpot(g.place,spot,used,items,small))return spot
 }
 }
 for(let i=0;i<base.length;i++){
 if(!g.levels[i])continue
 const home=positions[i]||base[i],spot=near(home,taken,[],false)
 // Too crowded to fix one by one, so every station goes to its own clearing.
 if(!spot)return settle({...g,positions:{}})
 if(spot!==home)positions[i]=spot
 taken.push(spot)
 }
 for(const o of g.decor||[]){
 const spot=near(o,taken,decor,true)
 decor.push(spot?{...o,x:spot.x,z:spot.z}:o)
 }
 return {positions,decor}
}
export const clearings = (place) => sketch(place).map(up);
function sketch(place) {
 if(place){
 const rand=random(500+place),sites=[]
 for(let i=0;i<19;i++){
 let best,score=Infinity
 for(let n=0;n<12000;n++){
 const x=(rand()*2-1)*FARTHEST,z=(rand()*2-1)*FARTHEST
 const d=Math.hypot(x,z*(place===2?.65:place===5?1.6:1))+rand()*4
 if(d<score&&fits(place,{x,z},sites,[])){best={x,z};score=d}
 }
 if(!best)throw Error("No site "+place+" "+i)
 sites.push(best)
 }
 return sites
 }
 const rand = random(554 + place * 99),
    sites = [];
  // Use the maximum intrusion of the curved shoreline, not just its center.
  for (let i = 0; i < 19; i++) {
    let best,
      score = Infinity;
    for (let k = 0; k < 2600; k++) {
      const side = i < 2 ? (i === 0 ? -1 : 1) : rand() < 0.5 ? -1 : 1;
      const z = i < 2 ? (i === 0 ? -2 : 1) - rand() * 4 : (rand() - 0.5) * 80;
      const x = river(place, z) + side * (8.6 + rand() * (i < 2 ? 2.6 : 26));
      const gap = Math.min(...sites.map((s) => Math.hypot(x - s.x, z - s.z)));
      if (gap < GAP || Math.abs(x) > FARTHEST) continue;
      let safe = true;
      for (let j = -7; j <= 7; j++)
        if (
          Math.abs(x - river(place, z + j)) - width(place, z + j) <
          (j > 6 ? 1.2 : j < -6 ? 0 : Math.sqrt(BANK ** 2 - j * j))
        )
          safe = false;
      if (!safe) continue;
      const cost = Math.hypot(x * 1.34, z) + (i < 2 ? 0 : rand() * 7);
      if (cost < score) {
        score = cost;
        best = { x, z };
      }
    }
    if (!best) throw Error("Missing clearing " + place + "/" + i);
    sites.push(best);
  }
  return sites;
}
export function trails(place, points, decor = []) {
  const plan = survey(place, points.map(down), decor.map(down)),
    at = ([x, z]) => [x * WIDE, z * WIDE],
    edges = plan.edges.map((e) => ({ a: at(e.a), b: at(e.b), bridge: e.bridge })),
    routes = new Map();
  for (const [key, path] of plan.routes) routes.set(key, path.map(at));
  return { edges, routes, crossings: edges.filter((e) => e.bridge) };
}
function survey(place, points, decor) {
  const sites = points.flatMap((p, i) => (p ? [{ ...p, i }] : []));
  const edges = [],
    nodes = [],
    doors = new Map();
  const add = (pt) => {
    nodes.push({ pt, adj: [] });
    return nodes.length - 1;
  };
  function edge(a, b, bridge = false) {
    const len = distance(nodes[a].pt, nodes[b].pt);
    nodes[a].adj.push([b, len]);
    nodes[b].adj.push([a, len]);
    edges.push({ a: nodes[a].pt, b: nodes[b].pt, bridge });
  }
  const graph = new Map(),
    key = (x, z) => x * 1000 + z;
  function node(x, z) {
    const k = key(x, z);
    if (!graph.has(k)) graph.set(k, add([x, z]));
    return graph.get(k);
  }
  const minZ = Math.min(...sites.map((s) => s.z)),
    maxZ = Math.max(...sites.map((s) => s.z));
  const crossings = [3];
  for (let z = -14; z > minZ - 3; z -= 18) crossings.push(z);
  for (let z = 21; z < maxZ + 2; z += 18) crossings.push(z);
  const banks = [[], []];
  // Shift bridges away from station entrances and steep bends.
  for (const desired of place?[]:crossings) {
    let z = desired,
      best = -Infinity;
    for (let v = desired - 5; v <= desired + 5; v++) {
      const x = river(place, v);
      const safe = Math.min(
        ...sites.map((s) =>
          Math.hypot(Math.max(0, Math.abs(s.x - x) - 6), s.z - v),
        ),
      );
      const score =
        Math.min(6, safe) -
        Math.abs(desired - v) * 0.15 -
        Math.abs(river(place, v + 1) - river(place, v - 1)) * 0.32;
      if (score > best) {
        z = v;
        best = score;
      }
    }
    const a = node(Math.floor(river(place, z) - width(place, z) - 1.05), z);
    const b = node(Math.ceil(river(place, z) + width(place, z) + 1.05), z);
    banks[0].push(a);
    banks[1].push(b);
    edge(a, b, true);
  }
  const blocked = new Map();
  function penalty(x, z) {
    const k = key(x, z);
    if (blocked.has(k)) return blocked.get(k);
    const bank=coast(place,x,z);
    let gap = Infinity;
    for (const s of sites) gap = Math.min(gap, Math.hypot(s.x - x, s.z - z));
    const v =
      decor.some(s=>Math.hypot(x-s.x,z-s.z)<2.15)?60:bank < 0.76
        ? place?2.3:Infinity
        : gap < 5.6
          ? 40
          : 1 +
            Math.max(0, 7 - gap) * 2 +
            0.22 * Math.sin(0.66 * x + 0.35 * z) +
            0.18 * Math.cos(0.52 * z - x * 0.35);
    blocked.set(k, v);
    return v;
  }
  function connect(start, goal) {
    const [gx, gz] = nodes[goal].pt;
    const prev = new Map(),
      dist = new Map([[start, 0]]),
      todo = new Set([start]);
    while (todo.size) {
      let a,
        score = Infinity;
      for (const j of todo) {
        const h = dist.get(j) + distance(nodes[j].pt, [gx, gz]) * 0.84;
        if (h < score) {
          score = h;
          a = j;
        }
      }
      todo.delete(a);
      if (a === goal) break;
      const [x, z] = nodes[a].pt;
      for (let dx = -1; dx <= 1; dx++)
        for (let dz = -1; dz <= 1; dz++) {
          if (!dx && !dz) continue;
          const X = x + dx,
            Z = z + dz;
          if (Math.abs(X) > 60 || Math.abs(Z) > 60) continue;
          const d =
            dist.get(a) +
            (X === gx && Z === gz ? 1 : penalty(X, Z)) * Math.hypot(dx, dz);
          if (!Number.isFinite(d)) continue;
          const b = node(X, Z);
          if (d < (dist.get(b) ?? Infinity)) {
            dist.set(b, d);
            todo.add(b);
            prev.set(b, a);
          }
        }
    }
    if (!dist.has(goal)) throw Error("Unreachable");
    const path = [goal];
    while (path[0] !== start) path.unshift(prev.get(path[0]));
    // Round bends by corner cutting. Keep endpoints fixed for shared junctions.
    let pts = path.map((i) => nodes[i].pt);
    // A point stays put rather than drift into water, a station or a decoration.
    const room = (x, z) =>
      Math.min(
        coast(place, x, z) - 0.95,
        ...sites.map((s) => Math.hypot(s.x - x, s.z - z) - 5.9),
        ...decor.map((s) => Math.hypot(s.x - x, s.z - z) - 2.3),
      );
    for (let pass = 0; pass < 24; pass++)
      pts = pts.map(([x, z], j) => {
        if (!j || j === pts.length - 1) return [x, z];
        const X = (pts[j - 1][0] + 2 * x + pts[j + 1][0]) / 4,
          Z = (pts[j - 1][1] + 2 * z + pts[j + 1][1]) / 4,
          left = room(X, Z);
        return pass < 4 || left > 0 || left >= room(x, z) ? [X, Z] : [x, z];
      });
    let last = start;
    for (let j = 1; j < pts.length; j++) {
      const wet=place!==0&&coast(place,...pts[j])<.95
 if(wet)while(j<pts.length-1&&coast(place,...pts[j])<.95)j++
 const b = j === pts.length - 1 ? goal : add(pts[j]);
 edge(last,b,wet);
      last = b;
    }
  }
  for (const s of sites) {
    const door = add([s.x, s.z + STEP]),
      exit = node(Math.round(s.x), Math.round(s.z + EXIT));
    doors.set(s.i, door);
    edge(door, exit);
    banks[Number(!place&&s.x > river(place, s.z))].push(exit);
  }
  // Connect each shore separately so all crossings must use a bridge.
  for (const bank of banks) {
    const joined = [bank[0]],
      rest = new Set(bank.slice(1));
    while (rest.size) {
      let a,
        b,
        d = Infinity;
      for (const u of joined)
        for (const v of rest) {
          const len = distance(nodes[u].pt, nodes[v].pt);
          if (len < d) {
            a = u;
            b = v;
            d = len;
          }
        }
      connect(a, b);
      joined.push(b);
      rest.delete(b);
    }
  }
  const routes = new Map();
  for (const [from, start] of doors) {
    const dist = new Map([[start, 0]]),
      prev = new Map(),
      todo = [start];
    for (const a of todo)
      for (const [b, len] of nodes[a].adj) {
        const d = dist.get(a) + len;
        if (d < (dist.get(b) ?? Infinity)) {
          prev.set(b, a);
          dist.set(b, d);
          todo.push(b);
        }
      }
    for (const [to, end] of doors)
      if (from !== to) {
        const path = [];
        for (let a = end; a != null; a = prev.get(a)) path.unshift(nodes[a].pt);
        if (path[0] !== nodes[start].pt) throw Error("Disconnected spa");
        routes.set(from * 100 + to, path);
      }
  }
  return { edges, routes };
}
