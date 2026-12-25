// The whole tower: stacks the floors, moves the crowd, and handles touch.
import * as T from "three";
import { Kit } from "./kit.mjs";
import { paintAll } from "./paint.mjs";
import { LAMPS, painter, shared, steam, toon } from "./ink.mjs";
import { STAFF, cast, kinds, troupe } from "./cast.mjs";
import { BUILD, HEIGHTS, boat, cliff, gondola, roof, rooms, scaffold } from "./rooms.mjs";
import { X, Z, basket, teapot } from "./parts.mjs";
import { whale } from "./wings.mjs";
import { hinge, leaf } from "./front.mjs";
import { parts, seen } from "./outside.mjs";
T.ColorManagement.enabled = false;
document.head.insertAdjacentHTML("beforeend", `<style>
html,body{margin:0;height:100%;overflow:hidden;background:#2b2440;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;touch-action:none}
#over{position:fixed;inset:0;pointer-events:none;overflow:hidden;font-family:Averia,Georgia,serif;color:#4a2420}
#over>*{position:absolute;left:0;top:0;will-change:transform}
.sign{pointer-events:auto;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}
.sign b{display:block;min-width:128px;margin:-34px 0 0 -84px;width:168px;box-sizing:border-box;padding:8px 12px 9px;text-align:center;background:#fff3d6;border:2.5px solid #4a2420;border-radius:5px;box-shadow:0 4px 0 #8f2a2a,0 8px 16px #0005;font-size:14px;line-height:1.25;font-weight:400}
.sign strong{display:block;font-size:19px;color:#a5302b}
.sign.no strong{color:#7a5a50}.sign.ok b{animation:nod 1.6s ease-in-out infinite}
.bub{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer}
.bub i{display:grid;place-items:center;margin:-56px 0 0 -26px;width:52px;height:52px;border-radius:50%;background:#fff3d6;border:2.5px solid #4a2420;box-shadow:0 4px 0 #0003;animation:nod 1.1s ease-in-out infinite}
.bub svg{width:30px;height:30px}
.coin{font-size:16px;font-weight:700;color:#ffe08a;text-shadow:0 1.5px 0 #4a2420,0 -1.5px 0 #4a2420,1.5px 0 0 #4a2420,-1.5px 0 0 #4a2420}
.coin span{display:block;transform:translate(-50%,0);animation:up 1.5s ease-out forwards}
@keyframes up{0%{opacity:0;transform:translate(-50%,8px) scale(.7)}15%{opacity:1;transform:translate(-50%,-4px) scale(1.1)}100%{opacity:0;transform:translate(-50%,-46px)}}
@keyframes nod{50%{transform:translateY(-5px)}}
.still *{animation-duration:0s!important}
</style>`);
const r = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const canvas = r.domElement;
canvas.setAttribute("role", "img");
canvas.setAttribute("aria-label", "Teahouse tower");
document.body.append(canvas);
const over = document.createElement("div");
over.id = "over";
document.body.append(over);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 1, 420);
shared.uTex.value = paintAll();
const paint = painter(r), crowd = troupe(scene), puffs = steam(520);
scene.add(puffs);
r.info.autoReset = false;
const send = (msg) => {
  const s = JSON.stringify(msg);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
  else parent.postMessage({ tea: 1, ...msg }, "*");
};
const base = [0];
HEIGHTS.forEach((h, i) => base.push(base[i] + h));
const ease = (a, b, dt, k = 6) => b + (a - b) * Math.exp(-dt * k);
let data = null, open = 0, time = 0, last = 0, built = [];
const blank = () => ({ lamps: [], steam: [], seats: [], stand: [], work: [], queue: [], pile: null });

// --- Building -------------------------------------------------------------
function make(fn, room) {
  const k = new Kit(), o = blank();
  fn(k, o);
  const m = new T.Mesh(k.geometry(), toon());
  o.lamps.sort((a, b) => b[3] - a[3]);
  m.userData = { o, h: room == null ? 4 : HEIGHTS[room], room, grow: 1, y: 0 };
  if (room != null) {
    // Room edges are used to darken corners.
    m.userData.box = 1;
  }
  scene.add(m);
  return m;
}
function place(m, y) {
  const u = m.material.uniforms, { o, h, box } = m.userData;
  m.position.y = m.userData.y = y;
  o.lamps.slice(0, LAMPS).forEach(([a, b, c, w], i) => u.uLamps.value[i].set(a, b + y, c, w));
  if (box) {
    u.uRoom0.value.set(-X, y, Z);
    u.uRoom1.value.set(X, y + h, 0);
  }
}
function toss(m) {
  if (!m) return;
  scene.remove(m);
  m.geometry.dispose();
  m.material.dispose();
}
const ground = make((k, o) => cliff(k, o));
place(ground, 0);
let crown = make((k, o) => roof(k, o, 0)), crowned = 0;
let works = make((k, o) => scaffold(k, o));
const beast = make((k) => whale(k));
beast.userData.whale = 1;
works.userData.h = BUILD;
let topY = null;
const topAt = () => base[open] + (open < 10 ? BUILD : 0);
const queue = [], skins = [];
function furnish(i, stage) {
  // The outside walls never change, so they are only made once.
  if (i && !skins[i]) for (const m of (skins[i] = parts.map((part) => make((k, o) => part(k, o, i, HEIGHTS[i]))))) place(m, base[i]);
  const old = built[i], m = make((k, o) => rooms[i](k, stage, o), i);
  m.userData.stage = stage;
  place(m, base[i]);
  if (old) {
    toss(old);
    m.userData.flash = 1;
  }
  built[i] = m;
  staffRoom(i);
  vapour();
}
function vapour() {
  const list = [];
  for (const m of [...built, ...fronts.flat().filter((m) => m?.visible), crown, ground, open < 10 ? works : null])
    if (m && Math.abs(m.userData.y + m.userData.h / 2 - look.y) < 26 / Math.min(1, look.zoom)) for (const s of m.userData.o.steam) list.push({ ...s, y: s.y + m.userData.y });
  puffs.fill(list);
  steamAt = look.y;
}
let steamAt = 0;

// --- The closed front --------------------------------------------------------
const fronts = [];
let shut = false, turned = -9, lead = 0;
function hang(i) {
  fronts[i] = [-1, 1].map((s) => {
    const m = make((k, o) => leaf(k, o, s, i, HEIGHTS[i]));
    place(m, base[i]);
    Object.assign(m.userData, { s, t: 0, h: HEIGHTS[i] });
    m.position.x = hinge(s, i);
    m.visible = false;
    return m;
  });
}
// The cliff is solid rock except while you visit the cellar.
const closed = (i) => shut || (!i && !!data && (data.view?.all || data.view?.room !== 0));
function swing(dt) {
  let fresh = false, changed = false;
  for (let i = 0; i < open; i++) {
    const want = closed(i), start = !i && !fronts[0];
    // Floors follow one another, starting from the one you touched.
    const go = data.still || time - turned > Math.abs(i - lead) * 0.09;
    if (want && go && !fronts[i]) {
      if (fresh) continue;
      hang(i);
      fresh = changed = true;
    }
    for (const m of fronts[i] || []) {
      const u = m.userData, was = u.t;
      if (go) u.t = data.still || start ? +want : Math.min(1, Math.max(0, u.t + (want ? dt : -dt) * 1.15));
      if (u.t === was) continue;
      if (!u.t !== !was) changed = true;
      const e = u.t * u.t * (3 - 2 * u.t);
      m.visible = u.t > 0;
      m.rotation.y = u.s * (1 - e) * 1.9;
      m.scale.x = Math.min(1, 0.05 + u.t * 3);
    }
  }
  if (changed) vapour();
}

// --- People ---------------------------------------------------------------
const actors = [];
let seedling = 1;
const rand = () => ((seedling = (seedling * 16807) % 2147483647) / 2147483647);
const POSES = ["walk", "sit", "sip", "work", "bow", "tray", "cheer", "play"];
function join(kind, x, y, z, more) {
  const a = { kind, x, y, z, ry: 0, size: cast[kind].big ? 0.76 : SIZE, seed: rand(), stride: rand() * 6, now: {}, want: {}, steps: [], speed: cast[kind].big ? 0.9 : 1.35 + rand() * 0.4, ...more };
  actors.push(a);
  return a;
}
const leave = (a) => {
  a.gone = true;
  if (a.seat) a.seat.by = null;
  if (a.line) a.line.by = null;
};
const guests = kinds.slice(STAFF);
const SIZE = 0.84;
function staffRoom(i) {
  for (const a of actors) if (a.crew === i) a.gone = true;
  const o = built[i].userData.o, y = base[i];
  for (const w of o.work) {
    const a = join(w.kind, w.x, y + (w.y || 0), w.z, { ry: w.ry, crew: i, act: w.act, home: w });
    if (w.act === "serve") a.want = { tray: 1 };
    else if (w.act !== "carry") a.want = { [w.act]: 1 };
  }
  o.stand.forEach((p, n) => {
    if (n % 4 === 3 && i === 3) return;
    const met = data?.kinds?.length ? data.kinds : [1, 2, 4], kind = guests[met[(n * 7 + i * 5 + 2) % met.length]];
    if (!cast[kind].big) join(kind, p.x, y + (p.y || 0), p.z, { ry: p.ry, crew: i, size: SIZE * 0.95, cup: n % 2, act: "watch" });
  });
  for (const s of o.seats) s.by = null;
  for (const a of actors) if (a.floor === i && a.seat && !o.seats.includes(a.seat)) a.gone = true;
  hands();
}
// Named helpers stand at the front of whichever room they were given.
function hands() {
  for (const a of actors) if (a.helper) a.gone = true;
  for (const { kind, room } of data?.staff || [])
    if (built[room]) join(kinds[kind], -1.45 + (kind % 4) * 0.95, base[room], -0.7 - (kind % 2) * 0.4, { helper: 1, act: "helper", ry: 0.2 });
}
const LIFT = 5.5;
function walkTo(floor, x, z, y) {
  return { go: [x, z], floor, y };
}
function toSeat(floor, s) {
  const side = Math.sign(s.x) || 1;
  const list = [walkTo(floor, 4.75, -0.55), walkTo(floor, s.z < -3 ? side * 1.3 : s.x, -0.5)];
  if (s.z < -3) list.push(walkTo(floor, side * 1.3, s.z));
  list.push(walkTo(floor, s.x, s.z));
  return list;
}
const free = (i) => built[i]?.userData.o.seats.filter((s) => !s.by) || [];
// A guest's evening: check in, climb to a room, enjoy it, maybe see another.
function plan(a) {
  const steps = [], options = [];
  for (let i = 3; i < open; i++) if (free(i).length) options.push(i);
  a.visits = (a.visits || 0) + 1;
  let to = options[Math.floor(rand() * options.length)];
  if (a.visits === 1 && options.includes(3) && rand() < 0.7) to = 3;
  if (to == null || a.visits > 2 + rand() * 2) {
    if (a.floor !== 1) steps.push(...exitSeat(a), { ride: 1 });
    else if (a.visits < 2) steps.push(walkTo(1, -3 + rand() * 2.4, -1.3 - rand() * 2), { rest: 4 + rand() * 5, pose: { sip: 0 }, tea: 1 });
    steps.push(walkTo(1, 0.4, -2.5), walkTo(1, 0, -6.5), { end: 1 });
  } else {
    const seats = free(to), s = seats[Math.floor(rand() * seats.length)];
    s.by = a;
    a.next = s;
    if (a.floor !== to) steps.push(...exitSeat(a), { ride: to });
    steps.push(...toSeat(to, s), { sit: s, rest: 9 + rand() * 14 });
  }
  a.steps = steps;
}
function exitSeat(a) {
  return [...(a.floor > 1 && a.z < -3 ? [walkTo(a.floor, (Math.sign(a.x) || 1) * 1.3, a.z), walkTo(a.floor, (Math.sign(a.x) || 1) * 1.3, -0.5)] : []), walkTo(a.floor, 4.75, -0.55)];
}
function act(a, dt) {
  const w = a.want;
  if (a.act === "helper") {
    const c = (time * 0.13 + a.seed) % 1;
    a.want = c < 0.12 ? { cheer: 1 } : c < 0.2 ? { bow: 1 } : c > 0.6 ? { work: 0.7 } : {};
    return;
  }
  if (a.act === "watch") {
    a.want = { sip: (time * 0.11 + a.seed * 3) % 1 < 0.16 ? 1 : 0, cheer: data?.event?.kind === "festival" ? 1 : 0 };
    return;
  }
  if (a.act === "serve" || a.act === "carry") {
    // Back and forth between the kettle and the tables.
    if (!a.steps.length) {
      const h = a.home, o = built[a.crew]?.userData.o;
      a.out = !a.out;
      a.load = a.out;
      let tx = h.x, tz = h.z;
      if (a.out) {
        if (h.to) [tx, tz] = h.to;
        else if (o?.seats.length) {
          const s = o.seats[Math.floor(rand() * o.seats.length)];
          tx = s.x * 0.62;
          tz = Math.max(-3.2, s.z * 0.8 - 0.2);
        }
      }
      a.steps = [walkTo(null, tx, tz), { rest: 1.2 + rand() * 2.2, pose: a.act === "serve" && a.out ? { bow: 0.8, tray: 1 } : { tray: a.act === "serve" ? 1 : 0 } }];
    }
  } else if (!a.guest) return;
  const s = a.steps[0];
  w.walk = 0;
  if (!s) return a.guest && plan(a);
  if (s.go) {
    const dx = s.go[0] - a.x, dz = s.go[1] - a.z, d = Math.hypot(dx, dz), v = a.speed * (a.act === "serve" ? 0.8 : 1);
    if (s.floor != null) a.floor = s.floor;
    if (d < 0.06) return void a.steps.shift();
    const m = Math.min(d, v * dt);
    a.x += (dx / d) * m;
    a.z += (dz / d) * m;
    a.stride += m * (cast[a.kind].small ? 7.5 : cast[a.kind].big ? 2.6 : 4.6);
    a.face = Math.atan2(dx, dz);
    a.want = { ...(a.act === "serve" ? { tray: 1 } : {}), walk: 1 };
  } else if (s.ride != null) ride(a, s, dt);
  else if (s.end) leave(a);
  else if (s.rest != null) {
    if (!s.at) {
      s.at = time;
      if (s.sit) {
        a.seat = s.sit;
        a.cup = !s.sit.soak;
        a.lift = (s.sit.y || 0.12);
      } else if (s.tea) a.cup = 1;
    }
    const p = time - s.at;
    if (s.sit) {
      a.face = s.sit.ry;
      a.x = ease(a.x, s.sit.x, dt);
      a.z = ease(a.z, s.sit.z, dt);
      const c = (p * 0.16 + a.seed) % 1;
      const fan = a.floor === 8 && c > 0.7 && c < 0.85;
      a.want = { sit: 1, sip: !s.sit.soak && c < 0.3 ? 1 : 0, cheer: fan ? 0.7 : 0 };
    } else a.want = s.pose || (s.tea ? { sip: (p * 0.2 + a.seed) % 1 < 0.4 ? 1 : 0 } : {});
    if (s.tea) a.want.sip = (p * 0.22 + a.seed) % 1 < 0.4 ? 1 : 0;
    if (p > s.rest) {
      if (a.seat) {
        a.seat.by = null;
        a.seat = null;
        if (rand() < 0.75) coin(a.x, base[a.floor] + 1.9, a.z, a.floor);
      }
      a.cup = 0;
      a.lift = 0;
      a.steps.shift();
    }
  } else if (s.line) {
    // Waiting at the front desk.
    const o = built[1].userData.o.queue, n = o.indexOf(s.line);
    const ahead = n > 0 ? o[n - 1] : null;
    if (ahead && !ahead.by) {
      s.line.by = null;
      s.line = ahead;
      ahead.by = a;
      a.line = ahead;
    }
    const dx = s.line.x - a.x, dz = s.line.z - a.z, d = Math.hypot(dx, dz);
    if (d > 0.07) {
      const m = Math.min(d, a.speed * dt);
      a.x += (dx / d) * m;
      a.z += (dz / d) * m;
      a.stride += m * 4.6;
      a.face = Math.atan2(dx, dz);
      a.want = { walk: 1 };
      s.at = time;
    } else {
      a.face = 2.4;
      a.want = { bow: n === 0 && time - s.at < 0.9 ? 1 : 0 };
      // The desk clears guests faster when the rooms upstairs keep up.
      if (n === 0 && time - s.at > 1.6 + 3.5 * (data?.queue || 0)) {
        s.line.by = null;
        a.line = null;
        a.steps.shift();
        if (rand() < 0.5) coin(a.x, base[1] + 1.9, a.z, 1);
      }
    }
  }
}
function ride(a, s, dt) {
  // Step into a teacup, float up the outside of the tower, step out.
  if (!s.cup) {
    s.cup = cups.find((c) => !c.by);
    if (!s.cup) return void (a.want = {});
    s.cup.by = a;
    s.cup.y = a.y;
    s.t = 0;
    s.from = a.y;
  }
  const c = s.cup, to = base[s.ride];
  s.t += dt;
  const lane = to > s.from ? 0 : 0.0;
  if (s.t < 0.9) {
    const k = Math.min(1, s.t / 0.7);
    a.x = 4.75 + (LIFT - 4.75) * k;
    a.z = -0.55 - lane;
    a.y = s.from + 0.2 * k + Math.sin(k * Math.PI) * 0.45;
    a.face = Math.PI / 2;
    c.y = s.from;
    a.want = { walk: k < 1 ? 0.6 : 0 };
  } else if (Math.abs(c.y - to) > 0.02) {
    const v = Math.min(4.2, 0.5 + Math.min(Math.abs(c.y - to), Math.abs(c.y - s.from) + 0.15) * 2.4);
    c.y += Math.sign(to - c.y) * Math.min(Math.abs(to - c.y), v * dt);
    a.y = c.y + 0.2;
    a.x = LIFT + 0.05 * Math.sin(time * 1.7);
    a.face = 0.2;
    a.want = {};
    s.off = 0;
  } else {
    s.off += dt;
    const k = Math.min(1, s.off / 0.6);
    a.x = LIFT + (4.7 - LIFT) * k;
    a.y = to + 0.2 * (1 - k) + Math.sin(k * Math.PI) * 0.4;
    a.face = -Math.PI / 2;
    a.want = { walk: 0.6 };
    if (k === 1) {
      a.y = to;
      a.floor = s.ride;
      c.by = null;
      a.steps.shift();
    }
  }
  a.riding = !!(a.steps[0] === s);
}
// Teacup lift.
const cupGeo = (() => { const k = new Kit(); gondola(k); return k.geometry(); })(), cupMat = toon();
cupMat.uniforms.uLamps.value[0].set(0, 0, 0, 0);
const cups = Array.from({ length: 14 }, () => {
  const mesh = new T.Mesh(cupGeo, cupMat);
  mesh.visible = false;
  scene.add(mesh);
  return { mesh, y: 0, by: null };
});
const rope = (() => { const k = new Kit(); k.cyl(0, 0, 0, 0.03, 1, 0xc99a54); k.cyl(0.5, 0, -0.5, 0.09, 1, 0x8c3b2d); return new T.Mesh(k.geometry(), toon()); })();
rope.position.set(LIFT, base[1], -0.55);
rope.frustumCulled = false;
scene.add(rope);
// Boats bring everyone in.
const boatGeo = (() => { const k = new Kit(); boat(k); return k.geometry(); })();
const boats = [0, 1, 2].map((i) => {
  const mesh = new T.Mesh(boatGeo, toon());
  mesh.material.uniforms.uLamps.value[0].set(0, 0, 0, 0);
  scene.add(mesh);
  return { mesh, t: -1 - i * 7, crew: [] };
});
const pier = [-8.6, base[1] + 0.3, 0.95];
function sail(b, dt) {
  const crowded = actors.filter((a) => a.guest).length;
  const fast = Math.min(1.6, 0.5 + (data?.flow || 0) * 0.55);
  b.t += dt * (b.t < 0 ? fast : 1);
  const t = b.t, m = b.mesh;
  m.visible = t > 0;
  if (t < 0) return;
  if (!b.loaded) {
    b.loaded = 1;
    const room = Math.max(0, limit() - crowded), n = Math.min(room, 1 + Math.floor(rand() * 2.4 + (data?.flow || 0) * 0.5), 4);
    const allowed = data?.kinds?.length ? data.kinds : [1, 2, 4];
    b.crew = Array.from({ length: n }, () => join(guests[allowed[Math.floor(rand() * allowed.length)]], 0, 0, 0, { guest: 1, floor: 1, boating: 1, outside: 1 }));
  }
  let x, y, z, a;
  if (t < 8) {
    const k = 1 - Math.pow(1 - t / 8, 2.2);
    x = -26 + (pier[0] + 26) * k; y = pier[1] + 7 * (1 - k) * (1 - k); z = 9 * (1 - k) + pier[2]; a = 0.35 * (1 - k);
  } else if (t < 11.5) [x, y, z, a] = [...pier, 0];
  else {
    const k = Math.pow((t - 11.5) / 8, 1.8);
    x = pier[0] - 20 * k; y = pier[1] + 9 * k; z = pier[2] - 16 * k; a = Math.min(2.4, k * 9);
    if (k > 1) { b.t = -2 - rand() * 5; b.loaded = 0; }
  }
  y += 0.09 * Math.sin(time * 1.3 + b.t * 0.1);
  m.position.set(x, y, z);
  m.rotation.set(0.04 * Math.sin(time * 1.1), a, 0.05 * Math.sin(time * 0.9));
  b.crew.forEach((g, i) => {
    if (!g.boating) return;
    const off = 0.95 - i * 0.58, c = Math.cos(a), s = Math.sin(a);
    g.x = x + off * c; g.z = z - off * s; g.y = y - 0.06; g.face = a + 0.5; g.ry = g.face;
    g.want = { sit: cast[g.kind].big ? 0 : 0.6 };
    if (t > 8.4 + i * 0.8) {
      g.boating = 0;
      g.floor = 1;
      g.want = {};
      const spot = built[1]?.userData.o.queue.find((q) => !q.by);
      g.steps = [walkTo(1, -7.4, -1.7), walkTo(1, -4.3, -1.7), walkTo(1, -1.2, -0.8)];
      if (spot) { spot.by = g; g.line = spot; g.steps.push({ line: spot, at: time }); }
    }
  });
}
const limit = () => Math.min(56, 6 + open * 5);
// Kettles and leaf baskets heap up when the next step can't keep pace.
const heaps = { kettle: [], leaf: [] };
{
  const a = new Kit(), b = new Kit(), mat = toon();
  teapot(a, 0, 0, 0, 0.2, 0xb8643a);
  basket(b, 0, 0, 0, 0.3, 0.26);
  mat.uniforms.uLamps.value[0].set(0, 0, 0, 0);
  const ga = a.geometry(), gb = b.geometry();
  for (let i = 0; i < 9; i++) for (const [n, g] of [["kettle", ga], ["leaf", gb]]) {
    const m = new T.Mesh(g, toon());
    m.visible = false;
    scene.add(m);
    heaps[n].push(m);
  }
}
function pile() {
  for (const [i, n, v] of [[0, "kettle", data.water], [2, "leaf", data.leaf]]) {
    const p = built[i]?.userData.o.pile, count = p ? Math.round((v || 0) * 9) : 0;
    heaps[n].forEach((m, j) => {
      m.visible = j < count;
      if (!m.visible) return;
      const row = j < 4 ? 0 : j < 7 ? 1 : 2, at = j - [0, 4, 7][row];
      m.position.set(p.x + (at - (3 - row) / 2) * 0.62, base[i] + row * 0.34, p.z);
      m.material.uniforms.uLamps.value[0].set(p.x, base[i] + 2, p.z + 1.5, 1);
    });
  }
}

// --- Signs, bubbles and coins ----------------------------------------------
const vec = new T.Vector3();
const pins = new Map();
function pin(id, cls, html, x, y, z, press) {
  let p = pins.get(id);
  if (!p) {
    const el = document.createElement(press ? "button" : "div");
    if (press) {
      el.tabIndex = -1;
      el.setAttribute("aria-hidden", "true");
    }
    over.append(el);
    p = { el };
    pins.set(id, p);
    el.onclick = () => p.press?.();
  }
  if (p.el.className !== cls) p.el.className = cls;
  if (p.html !== html) p.el.innerHTML = p.html = html;
  Object.assign(p, { x, y, z, press, live: 1 });
  return p;
}
function pins_draw() {
  for (const [id, p] of pins) {
    if (p.until && time > p.until) {
      p.el.remove();
      pins.delete(id);
      continue;
    }
    if (p.move) p.move(p);
    vec.set(p.x, p.y, p.z).project(cam);
    const x = ((vec.x + 1) / 2) * innerWidth, y = ((1 - vec.y) / 2) * innerHeight;
    p.sx = x;
    p.sy = y;
    p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    p.el.style.visibility = y < -60 || y > innerHeight + 80 || (!p.around && facing() < 0.35) ? "hidden" : "";
  }
}
let coins = 0;
function coin(x, y, z, floor) {
  const text = data?.pay?.[floor];
  if (!text || shut || facing() < 0.35 || Math.abs(y - look.y) > 13 || pins.size > 26) return;
  pin("c" + ++coins, "coin", "<span>+" + text + "</span>", x, y, z).until = time + 1.5;
}
const drop = '<svg viewBox="0 0 24 24"><path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="#5aa6c8" stroke="#4a2420" stroke-width="1.8"/></svg>',
  lamp = '<svg viewBox="0 0 24 24"><path d="M8 3h8v2H8zM6 7c-3 4-3 8 0 12h12c3-4 3-8 0-12z" fill="#ffb648" stroke="#4a2420" stroke-width="1.7"/><path d="M5 11h14M5 15h14" stroke="#a5302b" stroke-width="1.4"/></svg>',
  tea = '<svg viewBox="0 0 24 24"><path d="M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" fill="#7fb0a4" stroke="#4a2420" stroke-width="1.8"/><path d="M17 11h2a2 2 0 0 1 0 5h-2M8 7c-1-2 1-2 0-4M12 7c-1-2 1-2 0-4" fill="none" stroke="#4a2420" stroke-width="1.8"/></svg>';
function overlay() {
  for (const [id, p] of pins) if (!p.until) p.live = 0;
  if (open < 10 && data.next) {
    const n = data.next;
    pin("next", "sign " + (n.ready ? "ok" : "no"), `<b>${n.name}<strong>${n.price}</strong></b>`, 0, topY == null ? base[open] : works.userData.y, 0.4, () => send({ type: "build" })).move = (p) => { p.around = 1; p.y = works.userData.y + 1.15; [p.x, p.z] = beside(0, 0.4); };
  }
  const e = data.event;
  if (e) for (const s of e.spots) {
    if (e.kind === "storm") pin("e" + s.id, "bub", `<i>${drop}</i>`, s.x, base[s.room] + 2.6, -0.4, () => send({ type: "event", id: s.id }));
    else pin("e" + s.id, "bub", `<i>${lamp}</i>`, 0, 0, 0, () => send({ type: "event", id: s.id })).move = (p) => {
      const k = (time * 0.045 + s.x * 0.31) % 1;
      p.around = 1; [p.x, p.z] = beside(s.x + Math.sin(time * 0.7 + s.id) * 0.5, 1.2); p.y = look.y - 9 / look.zoom + 17 * k / look.zoom;
    };
  }
  if (data.vip && star) pin("vip", "bub", `<i>${tea}</i>`, 0, 0, 0, () => send({ type: "vip" })).move = (p) => { p.x = star.x; p.y = star.y + 2.7; p.z = star.z; };
  for (const [id, p] of pins) if (!p.live && !p.until) {
    p.el.remove();
    pins.delete(id);
  }
}
let star = null;
function special() {
  const v = data.vip, key = v ? v.kind + ":" + v.room : "";
  if (star && star.key !== key) {
    star.gone = true;
    star = null;
  }
  if (v && !star && built[v.room]) star = join(guests[v.kind], -0.2, base[v.room], -1.5, { key, act: "helper", size: 1, ry: 0.15 });
}

// --- Camera and touch --------------------------------------------------------
const look = { y: 6, x: 0, zoom: 1, yaw: 0.17 }, goal = { ...look };
const FRONT = 0.17, lap = Math.PI * 2;
let spin = 0, turns = 0, flick = 0, command = -1, held = null, moved = 0;
const fingers = new Map();
const free0 = () => Math.max(260, innerHeight - (data?.inset?.top || 0) - (data?.inset?.bottom || 0));
function distance() {
  const half = Math.tan((cam.fov * Math.PI) / 360), wide = 7 / (half * (innerWidth / innerHeight)), tall = (free0() < innerHeight ? innerHeight / free0() : 1) * (8.5 / half);
  return Math.min(70, Math.max(wide, tall * 0.8)) + 1.5;
}
// 1 from the front, -1 from the back.
const facing = () => Math.cos(look.yaw);
// How far the walls stand out from the middle on the side you are looking at.
function girth(yaw) {
  const c = Math.cos(yaw), s = Math.abs(Math.sin(yaw)), k = Math.min(1, Math.max(0, (s - 0.25) / 0.6));
  return (c > 0 ? 2.4 * c : -7.2 * c) + 12.4 * s * k * k * (3 - 2 * k);
}
// The middle moves back as you go around, from the rooms to the whole tower.
const middle = (yaw) => -2.4 - 4.8 * (0.5 - 0.5 * Math.cos(yaw));
// A point just off whichever wall faces you, `x` to the right.
function beside(x, off) {
  const c = Math.cos(look.yaw), s = Math.sin(look.yaw), out = girth(look.yaw) + off;
  return [s * out + c * x, middle(look.yaw) + c * out - s * x];
}
const lowest = () => 3.2, highest = () => (topY ?? 10) + 1.2;
function aim(dt) {
  if (!held) {
    goal.y += flick * dt;
    flick *= Math.exp(-dt * 3.4);
    goal.yaw += spin * dt;
    spin *= Math.exp(-dt * 2.6);
    // Near the front it settles back to its usual angle.
    const home = FRONT + lap * Math.round((goal.yaw - FRONT) / lap);
    if (Math.abs(goal.yaw - home) < 0.3) goal.yaw = ease(goal.yaw, home, dt, 1.1);
  }
  const lo = lowest(), hi = Math.max(lo, highest());
  if (goal.y < lo) goal.y = ease(goal.y, lo, dt, 9);
  if (goal.y > hi) goal.y = ease(goal.y, hi, dt, 9);
  goal.zoom = Math.min(4.5, Math.max(0.15, goal.zoom));
  const wide = goal.zoom < 0.7 ? 1 : 11;
  goal.x = Math.min(wide, Math.max(-wide, goal.x));
  const k = data?.still ? 40 : held ? 22 : 6;
  for (const n in goal) look[n] = ease(look[n], goal[n], dt, k);
  const d = distance() / look.zoom + Math.max(0, girth(look.yaw) - 2.4), c = Math.cos(look.yaw), n = Math.sin(look.yaw), z0 = middle(look.yaw), px = look.x * c, pz = z0 - look.x * n;
  cam.position.set(px + n * d, look.y + d * 0.155 + 0.8, c * d + pz);
  cam.lookAt(px, look.y, pz);
  const w = innerWidth, h = innerHeight, i = data?.inset;
  if (i) cam.setViewOffset(w, h, 0, ((i.bottom || 0) - (i.top || 0)) / 2, w, h);
  cam.updateMatrixWorld();
  const s = paint.sky;
  s.uSpan.value = 30;
  s.uTurn.value = look.yaw + look.x * 0.02;
  // The sea sinks away as you climb.
  s.uHorizon.value = 12.5 - 9 * Math.min(1, Math.max(0, (look.y - 3) / 50)) - (1 - look.zoom) * 2;
}
canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture?.(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  held = { t: performance.now() };
  spin = 0;
  if (fingers.size === 1) moved = 0;
  flick = 0;
});
canvas.addEventListener("pointermove", (e) => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  const per = (2 * Math.tan((cam.fov * Math.PI) / 360) * (distance() / look.zoom)) / innerHeight;
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], before = Math.hypot(a.x - b.x, a.y - b.y);
    f.x = e.clientX;
    f.y = e.clientY;
    goal.zoom *= Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, before);
    goal.y += (dy * per) / 2;
    goal.x -= (dx * per) / 2;
    moved = 99;
    return;
  }
  f.x = e.clientX;
  f.y = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  if (moved < 7) return;
  goal.y += dy * per;
  // Sideways drags spin the tower, or slide along it when you are close.
  const near = goal.zoom > 1.5, round = near ? 0 : (-dx * 3.2) / Math.max(360, Math.min(innerWidth, 900));
  if (near) goal.x -= dx * per;
  goal.yaw += round;
  const now = performance.now(), dt = Math.max(8, now - (f.t || now - 16)) / 1000;
  f.t = now;
  flick = flick * 0.6 + ((dy * per) / dt) * 0.4;
  spin = spin * 0.6 + (round / dt) * 0.4;
});
function release(e) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  if (fingers.size) return;
  const quick = moved < 9;
  if (performance.now() - (f.t || 0) > 90) flick = spin = 0;
  held = null;
  if (quick && e.type === "pointerup") tap(e.clientX, e.clientY);
}
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (e.ctrlKey) goal.zoom *= Math.exp(-e.deltaY * 0.01);
  else {
    goal.y -= e.deltaY * 0.02;
    goal.yaw += e.deltaX * 0.004;
  }
}, { passive: false });
const ray = new T.Raycaster(), plane = new T.Plane();
function tap(x, y) {
  send({ type: "touch" });
  ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam);
  const front = facing() > 0.75, c = front ? 1 : Math.cos(look.yaw), n = front ? 0 : Math.sin(look.yaw), [px, pz] = front ? [0, -1.2] : beside(0, -1);
  plane.setFromNormalAndCoplanarPoint(new T.Vector3(n, 0, c), new T.Vector3(px, 0, pz));
  const hit = ray.ray.intersectPlane(plane, vec);
  if (!hit) return;
  if (Math.abs((hit.x - px) * c - (hit.z - pz) * n) > 13) return send({ type: "sky" });
  // Whoever is nearest the finger gives a little cheer.
  let near = null, best = 0.9;
  for (const a of actors) {
    const d = Math.hypot(a.x - hit.x, a.y + 0.8 - hit.y);
    if (front && d < best && !a.gone && (a.outside || !closed(a.y < base[1] - 0.3 ? 0 : 1))) [best, near] = [d, a];
  }
  if (near) near.joy = time + 1.1;
  const i = base.findIndex((b, j) => j < open && hit.y >= b - 0.3 && hit.y < base[j + 1] - 0.3);
  if (i >= 0) send({ type: "room", room: i, guest: near ? kinds.indexOf(near.kind) : -1 });
  else send({ type: hit.y > base[open] && hit.y < base[open] + BUILD && open < 10 ? "build" : "sky" });
}

// --- Time ---------------------------------------------------------------------
const SUNS = [[1.06, 0.76, 0.62], [0.52, 0.58, 0.92], [1.08, 0.94, 0.84]], SHADES = [[0.46, 0.31, 0.5], [0.2, 0.21, 0.44], [0.54, 0.5, 0.68]];
function sky(dt) {
  // Dusk, a long night, then dawn, about seven minutes around.
  const h = ((data?.hour ?? time / 420) % 1) * 4, w = [0, 0, 0];
  const f = Math.min(1, Math.max(0, ((h % 1) - 0.6) / 0.4)), part = Math.floor(h), order = [0, 1, 1, 2, 0];
  w[order[part]] += 1 - f;
  w[order[part + 1]] += f;
  paint.sky.uPhase.value.set(...w);
  for (const [u, set] of [[shared.uSun, SUNS], [shared.uShade, SHADES]]) u.value.set(0, 0, 0), set.forEach((c, i) => u.value.addScaledVector(vec.set(...c), w[i]));
  shared.uNight.value = 0.35 + 0.65 * w[1];
  const storm = data?.event?.kind === "storm" ? 1 : 0;
  shared.uStorm.value = ease(shared.uStorm.value, storm, dt, 1.2);
  shared.uSun.value.multiplyScalar(1 - 0.4 * shared.uStorm.value);
  const bolt = storm && !data.still && Math.sin(time * 0.83) > 0.985 ? 0.16 * Math.abs(Math.sin(time * 40)) : 0;
  paint.ink.uFlash.value = bolt;
}
let triangles = 0;
let density = Math.min(devicePixelRatio || 1, 2), slow = 0, calm = 0;
function resize() {
  const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
  r.setPixelRatio(1);
  const pw = Math.round(w * density), ph = Math.round(h * density);
  r.setSize(pw, ph, false);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  paint.resize(pw, ph);
  paint.ink.uWidth.value = Math.max(0.8, density * 0.6);
}
onresize = resize;
resize();
window.pulse = (d) => {
  const first = !data, was = data;
  data = d;
  shared.uCalm.value = d.still ? 1 : 0;
  over.classList.toggle("still", !!d.still);
  const n = d.stages.filter((s) => s >= 0).length;
  if (n !== open) {
    open = n;
    if (crowned !== n - 1) {
      toss(crown);
      crowned = n - 1;
      crown = make((k, o) => roof(k, o, crowned));
      toss(works);
      works = make((k, o) => scaffold(k, o, crowned));
      works.userData.h = BUILD;
    }
    if (first || topY == null) topY = topAt();
  }
  // Furnish what the player can see first.
  d.stages.forEach((s, i) => {
    if (s >= 0 && built[i]?.userData.stage !== s && !queue.some((q) => q[0] === i && q[1] === s)) queue.push([i, s, !first]);
  });
  if (d.view && (d.view.turns || 0) !== turns) {
    if (!first) goal.yaw += (((d.view.turns || 0) - turns) * lap) / 4;
    turns = d.view.turns || 0;
    goal.zoom = Math.min(1, goal.zoom);
    goal.x = spin = 0;
  }
  if (d.view && d.view.command !== command) {
    command = d.view.command;
    // Come back around to the front, the short way.
    goal.yaw = FRONT + lap * Math.round((goal.yaw - FRONT) / lap);
    spin = 0;
    if (shut !== !!d.view.shut) {
      shut = !!d.view.shut;
      turned = time;
      lead = shut ? 0 : d.view.room ?? 0;
    }
    if (d.view.all) {
      // Step back until the whole tower fits.
      const tall = topAt() + 13, half = Math.tan((cam.fov * Math.PI) / 360);
      goal.zoom = (distance() * 2 * half * (free0() / innerHeight)) / tall;
      goal.y = tall / 2 - 5;
      goal.x = 0.8;
      flick = 0;
    } else if (d.view.room != null) {
      const i = d.view.room;
      goal.y = i >= open ? base[open] + 1 : base[i] + Math.min(HEIGHTS[i] / 2, 4.6);
      goal.zoom = d.view.zoom || 1;
      goal.x = 0;
      flick = 0;
      if (first) Object.assign(look, goal);
    }
  }
  if (JSON.stringify(was?.staff) !== JSON.stringify(d.staff)) hands();
  if (d.cheer && was && d.cheer !== was.cheer) for (const a of actors) a.joy = time + 1.6;
  special();
  pile();
  overlay();
};
function loop(now) {
  requestAnimationFrame(loop);
  const raw = Math.min(0.25, (now - last) / 1000 || 0);
  last = now;
  if (!data || document.hidden) return;
  const dt = Math.min(0.05, raw);
  time += dt;
  shared.uTime.value = time;
  if (queue.length) {
    queue.sort((a, b) => Math.abs(base[a[0]] - goal.y) - Math.abs(base[b[0]] - goal.y));
    const [i, s, fresh] = queue.shift(), isNew = !built[i];
    if (data.stages[i] === s) {
      furnish(i, s);
      if (fresh && isNew) built[i].userData.grow = 0;
    }
    if (!queue.length) {
      pile();
      special();
      overlay();
      window.settled = true;
    }
  }
  // The roof rises to make way for a new floor.
  topY = data.still ? topAt() : ease(topY, topAt(), dt, 2.6);
  if (Math.abs(topY - topAt()) < 0.01) topY = topAt();
  if (crown.userData.y !== topY || !crown.userData.set) {
    place(crown, topY);
    place(works, open < 10 ? topY - BUILD : topY);
    crown.userData.set = 1;
  }
  works.visible = open < 10;
  for (const m of built) {
    if (!m) continue;
    const u = m.userData;
    if (u.grow < 1) {
      u.grow = Math.min(1, u.grow + dt * (data.still ? 9 : 0.9));
      const k = u.grow - 1;
      m.scale.y = Math.max(0.02, 1 + 2.4 * k * k * k + 1.4 * k * k);
      for (const s of skins[u.room] || []) s.scale.y = m.scale.y;
    }
    if (u.flash) {
      u.flash = Math.max(0, u.flash - dt * 1.4);
      m.material.uniforms.uFade.value = 1 + 0.7 * u.flash;
    }
  }
  if (!data.still || !actors.some((a) => a.guest)) for (const b of boats) if (built[1]) sail(b, dt);
  for (let i = actors.length - 1; i >= 0; i--) {
    const a = actors[i];
    if (a.gone) {
      leave(a);
      for (const c of cups) if (c.by === a) c.by = null;
      actors.splice(i, 1);
      continue;
    }
    if (!a.boating) act(a, data.still ? dt * 0.6 : dt);
    if (a.guest && !a.boating && !(a.steps[0]?.ride != null)) a.y = ease(a.y, base[a.floor] + (a.lift || 0), dt, 9);
    a.outside = a.boating || (a.floor === 1 && a.x < -4.7) ? 1 : 0;
    a.light = a.act === "watch" ? 0.86 : 1;
    const joy = a.joy > time;
    for (const p of POSES) a.now[p] = ease(a.now[p] || 0, joy ? +(p === "cheer") : a.want[p] || 0, dt, p === "sip" ? 4 : 8);
    if (a.face != null) {
      let turn = a.face - a.ry;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      a.ry += turn * (1 - Math.exp(-dt * 8));
    }
    a.hidden = Math.abs(a.y - look.y) > 16 / look.zoom + 3;
  }
  for (const [i, c] of cups.entries()) {
    // Empty cups idle down by the dock.
    if (!c.by) c.y = ease(c.y, base[1] + 0.05, dt, 1);
    c.mesh.visible = !!c.by || (i === 0 && open > 3);
    c.mesh.position.set(LIFT + (c.by ? 0.05 * Math.sin(time * 1.7) : 0), c.y, -0.55);
    c.mesh.rotation.z = 0.04 * Math.sin(time * 1.9 + i);
  }
  rope.visible = open > 3;
  rope.scale.y = Math.max(1, topY - base[1] + 0.2);
  // The whale circles the tower, slower and higher than you expect.
  const w = time * 0.035 + 2.2;
  // It keeps to the far side of the tower, whichever way you look.
  const far = -26 + Math.sin(w) * 12, across = Math.cos(w) * 34, yc = Math.cos(look.yaw - FRONT), ys = Math.sin(look.yaw - FRONT);
  beast.position.set(across * yc + far * ys, 15 + (topY - 8) * 0.55 + Math.sin(time * 0.23) * 1.6, -8 + far * yc - across * ys);
  beast.rotation.set(0.05 * Math.sin(time * 0.3), look.yaw - FRONT - w - Math.PI / 2 - 0.25, 0.06 * Math.sin(time * 0.37));
  swing(dt);
  sky(dt);
  aim(dt);
  if (Math.abs(look.y - steamAt) > 6) vapour();
  let inside = true;
  for (let i = 0; i < open; i++) {
    const can = seen(i || 1, cam.position);
    if (i) skins[i]?.forEach((m, j) => (m.visible = can.parts[j]));
    if (built[i]) built[i].visible = can.rooms;
    for (const m of fronts[i] || []) m.visible = can.rooms && m.userData.t > 0;
    inside &&= can.rooms;
  }
  if (!inside) for (const a of actors) if (!a.outside) a.hidden = true;
  crowd.draw(actors, time);
  r.info.reset();
  paint.render(scene, cam);
  triangles = r.info.render.triangles;
  pins_draw();
  // Slower phones get a slightly softer picture instead of a choppy one.
  if (time > 4 && !queue.length) {
    slow = slow * 0.96 + raw * 0.04;
    calm += raw;
    if (calm > 3) {
      calm = 0;
      if (slow > 0.027 && density > 1) {
        density = Math.max(1, density * 0.82);
        resize();
      }
    }
  }
}
window.tower = { get shapes() { return triangles; }, point(x, y) { vec.set(x, y, 1.2).project(cam); return [((vec.x + 1) / 2) * innerWidth, ((1 - vec.y) / 2) * innerHeight]; }, get shut() { return fronts.slice(0, open).filter((f) => f?.every((m) => m.userData.t === 1)).length; }, actors, look, goal, base, get open() { return open; }, get density() { return density; }, get frame() { return slow; } };
requestAnimationFrame(loop);
send({ type: "ready" });
