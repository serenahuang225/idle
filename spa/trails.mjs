// Stable, resort-specific clearings. Walkable ground is sampled only for routing;
// the rendered banks, paths and destinations are continuous world coordinates.
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const river = (p, z) =>
  3.8 * Math.sin(z * 0.146 + p * 0.87) + 1.55 * Math.sin(z * 0.26 + p * 2.6);
export const width = (p, z) =>
  2.15 + 0.54 * Math.sin(z * 0.23 + p) + 0.24 * Math.cos(z * 0.36);
export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// Signed distance to water, mirrored by the terrain shader.
export function shore(p,x,z){
 const radius=Math.hypot(x,z)
 switch(p){
 case 1:return Math.min(34-radius+2*Math.sin(z*.3),Math.hypot(x-9,z+3)-8)
 case 2:return Math.min(Math.hypot(x+12,(z-6)*.68)-6,Math.hypot(x-13,(z+12)*.67)-7)
 case 3:return Math.abs(Math.hypot(x*.83,z)-14)-1.85
 case 4:return Math.hypot(x*.65,z)-7
 case 5:return Math.abs(z+6*Math.sin(x*.21)+6)-3
 case 6:return Math.max(...[[0,0],[-23,-15],[23,-15],[0,31],[32,16],[-32,16],[0,-36]].map(([a,b])=>15.3-Math.hypot(x-a,z-b)))
 case 7:return Math.min(Math.abs(radius-10)-1.65,Math.abs(radius-26)-2)
 default:return Math.abs(x-river(p,z))-width(p,z)
 }
}
export function validSpot(p,pt,occupied,decor,small=false){
 const {x,z}=pt
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.max(Math.abs(x),Math.abs(z))>47)return false
 if(shore(p,x,z)<(small?1.6:4.7)||(!small&&shore(p,x,z+4.1)<1.2))return false
 return !occupied.some(s=>s&&Math.hypot(x-s.x,z-s.z)<(small?6:10.25))&&!decor.some(s=>Math.hypot(x-s.x,z-s.z)<(small?3.2:6))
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
 const x=rand()*92-46,z=rand()*92-46,d=Math.hypot(x,z)
 if(d<score&&validSpot(g.place,{x,z},used,g.decor||[])){best={x,z};score=d}
 }
 result[i]=best
 }
 if(result[i])used.push(result[i])
 }
 return result
}
export function clearings(place) {
 if(place){
 const rand=random(500+place),sites=[]
 for(let i=0;i<19;i++){
 let best,score=Infinity
 for(let n=0;n<12000;n++){
 const x=rand()*84-42,z=rand()*84-42
 const d=Math.hypot(x,z*(place===2?.65:place===5?1.6:1))+rand()*4
 if(d<score&&validSpot(place,{x,z},sites,[])){best={x,z};score=d}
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
    for (let k = 0; k < 560; k++) {
      const side = i < 2 ? (i === 0 ? -1 : 1) : rand() < 0.5 ? -1 : 1;
      const z = i < 2 ? (i === 0 ? -2 : 1) - rand() * 4 : (rand() - 0.5) * 80;
      const x = river(place, z) + side * (6.4 + rand() * (i < 2 ? 2.6 : 20));
      const gap = Math.min(...sites.map((s) => Math.hypot(x - s.x, z - s.z)));
      if (gap < 10.5) continue;
      let safe = true;
      for (let j = -4; j <= 4; j++)
        if (
          Math.abs(x - river(place, z + j)) - width(place, z + j) <
          Math.sqrt(21 - j * j)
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
export function trails(place, points, decor=[]) {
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
          Math.hypot(Math.max(0, Math.abs(s.x - x) - 4), s.z - v),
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
    const bank=shore(place,x,z);
    let gap = Infinity;
    for (const s of sites) gap = Math.min(gap, Math.hypot(s.x - x, s.z - z));
    const v =
      decor.some(s=>Math.hypot(x-s.x,z-s.z)<2.15)?60:bank < 0.76
        ? place?2.3:Infinity
        : gap < 3.35
          ? 40
          : 1 +
            Math.max(0, 4.48 - gap) * 2 +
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
    for (let pass = 0; pass < 4; pass++)
      pts = pts.map(([x, z], j) =>
        !j || j === pts.length - 1
          ? [x, z]
          : [
              (pts[j - 1][0] + 2 * x + pts[j + 1][0]) / 4,
              (pts[j - 1][1] + 2 * z + pts[j + 1][1]) / 4,
            ],
      );
    let last = start;
    for (let j = 1; j < pts.length; j++) {
      const wet=place!==0&&shore(place,...pts[j])<.95
 if(wet)while(j<pts.length-1&&shore(place,...pts[j])<.95)j++
 const b = j === pts.length - 1 ? goal : add(pts[j]);
 edge(last,b,wet);
      last = b;
    }
  }
  for (const s of sites) {
    const door = add([s.x, s.z + 2.47]),
      exit = node(Math.round(s.x), Math.round(s.z + 4.1));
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
  return { edges, routes, crossings: edges.filter((e) => e.bridge) };
}
