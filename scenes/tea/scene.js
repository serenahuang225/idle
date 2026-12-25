// The whole tower: stacks the floors, moves the crowd, and handles touch.
import * as T from "three";
import { Kit } from "./kit.mjs";
import { paintAll } from "./paint.mjs";
import { LAMPS, painter, shared, steam, toon } from "./ink.mjs";
import { STAFF, cast, kinds, troupe } from "./cast.mjs";
import { BUILD, HEIGHTS, boat, cliff, gondola, roof, rooms, scaffold } from "./rooms.mjs";
import { X, Z, basket, teapot } from "./parts.mjs";
import { whale } from "./wings.mjs";
import { clear, space, steer, taken, settled, touching } from "./crowd.mjs";
import { hinge, leaf } from "./front.mjs";
import { age, patch, wear } from "./worn.mjs";
import { foot, parts, seen } from "./outside.mjs";
T.ColorManagement.enabled = false;
document.head.insertAdjacentHTML("beforeend", `<style>
html,body{margin:0;height:100%;overflow:hidden;background:#2b2440;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;touch-action:none}
#over{position:fixed;inset:0;pointer-events:none;overflow:hidden;font-family:Averia,Georgia,serif;color:#4a2420}
#over>*{position:absolute;left:0;top:0;will-change:transform}
.sign{pointer-events:auto;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}
.sign b{display:block;min-width:128px;margin:-34px 0 0 -84px;width:168px;box-sizing:border-box;padding:8px 12px 9px;text-align:center;background:#fff3d6;border:2.5px solid #4a2420;border-radius:5px;box-shadow:0 4px 0 #8f2a2a,0 8px 16px #0005;font-size:14px;line-height:1.25;font-weight:400}
.sign strong{display:block;font-size:19px;color:#a5302b}
.sign.far b{width:auto;min-width:0;margin:-46px 0 0 0;transform:translateX(-50%);padding:3px 9px 4px;font-size:12px;display:inline-block;white-space:nowrap}.sign.far strong{font-size:14px}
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
// What a floor looks like depends on its stage and its two side rooms.
const sidesOf = (i) => data.sides?.[i] || [];
const lookOf = (i) => data.stages[i] + ":" + sidesOf(i).map((s) => s?.level).join();
function furnish(i) {
  const stage = data.stages[i];
  // The outside walls keep their shape, so they are only made once.
  if (i && !skins[i]) for (const m of (skins[i] = parts.map((part) => make((k, o) => part(k, o, i, HEIGHTS[i]))))) place(m, base[i]);
  const old = built[i], m = make((k, o) => rooms[i](k, stage, o, sidesOf(i)), i);
  m.userData.look = lookOf(i);
  for (const s of skins[i] || []) s.material.uniforms.uFade.value = 1 - 0.09 * wear(stage);
  place(m, base[i]);
  if (old) {
    toss(old);
    m.userData.flash = 1;
  }
  built[i] = m;
  // A mended floor needs a mended front.
  if (fronts[i] && fronts[i][0].userData.worn !== wear(stage)) {
    const was = fronts[i];
    hang(i);
    fronts[i].forEach((f, n) => { f.userData.t = was[n].userData.t; f.rotation.copy(was[n].rotation); f.scale.copy(was[n].scale); f.visible = was[n].visible; toss(was[n]); });
  }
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
  const w = i ? wear(data.stages[i]) : 0;
  fronts[i] = [-1, 1].map((s) => {
    const m = make((k, o) => {
      leaf(k, o, s, i, HEIGHTS[i]);
      if (w) k.at(-hinge(s, i), 0, 0, 0, 1, () => patch(k, w, HEIGHTS[i], s * 2.3, i * 2 + s));
      age(k, o, 0, 0, w);
    });
    place(m, base[i]);
    Object.assign(m.userData, { s, t: 0, h: HEIGHTS[i], worn: w });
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
    if (cast[kind].big) return;
    const a = join(kind, p.x, y + (p.y || 0), p.z, { ry: p.ry, crew: i, size: SIZE * 0.95, cup: n % 2, act: "watch" });
    if (actors.some((b) => b !== a && !b.gone && !b.helper && settled(b) && touching(a, b))) actors.pop();
  });
  for (const s of o.seats) s.by = null;
  for (const a of actors) if (a.floor === i && a.seat && !o.seats.includes(a.seat)) a.gone = true;
  hands();
}
// Named helpers stand at the front of whichever room they were given.
function hands() {
  for (const a of actors) if (a.helper) a.gone = true;
  for (const { kind, room, rank } of data?.staff || [])
    if (built[room]) clear(actors, join(kinds[kind], -1.45 + (kind % 4) * 0.95, base[room], -0.7 - (kind % 2) * 0.4, { helper: 1, rank, act: "helper", ry: 0.2 }), built[room].userData.o.seats);
}
const LIFT = 5.5;
function walkTo(floor, x, z, y) {
  return { go: [x, z], floor, y };
}
function toSeat(floor, s) {
  const side = Math.sign(s.x) || 1;
  // People coming in keep to the back of the path and people leaving to the front.
  const list = [walkTo(floor, 4.2, -1), walkTo(floor, s.z < -3 ? side * 1.3 : s.x, -1)];
  if (s.z < -3) list.push(walkTo(floor, side * 1.3, s.z));
  list.push(walkTo(floor, s.x, s.z));
  return list;
}
// Big guests need the places beside them empty.
const free = (i, big) => {
  const all = built[i]?.userData.o.seats || [];
  return all.filter((s) => !s.by && !all.some((n) => n.by && (big || cast[n.by.kind].big) && Math.hypot(n.x - s.x, n.z - s.z) < (big && cast[n.by.kind].big ? 1.35 : 1.12)));
};
// A guest's evening: check in, climb to a room, enjoy it, maybe see another.
function plan(a) {
  const steps = [], options = [], big = cast[a.kind].big;
  for (let i = 3; i < open; i++) if (free(i, big).length) options.push(i);
  a.visits = (a.visits || 0) + 1;
  let to = options[Math.floor(rand() * options.length)];
  if (a.visits === 1 && options.includes(3) && rand() < 0.7) to = 3;
  if (to == null || a.visits > 2 + rand() * 2) {
    if (a.floor !== 1) steps.push(...exitSeat(a), { ride: 1 });
    else if (a.visits < 2) steps.push(walkTo(1, -3 + rand() * 2.4, -1.3 - rand() * 2), { rest: 4 + rand() * 5, pose: { sip: 0 }, tea: 1 });
    steps.push(walkTo(1, -1.7, -2.6), walkTo(1, -1.5, -5.4), walkTo(1, 0, -6.5), { end: 1 });
  } else {
    const seats = free(to, big), s = seats[Math.floor(rand() * seats.length)];
    s.by = a;
    a.next = s;
    if (a.floor !== to) steps.push(...exitSeat(a), { ride: to });
    steps.push(...toSeat(to, s), { sit: s, rest: 9 + rand() * 14 });
  }
  a.steps = steps;
}
function exitSeat(a) {
  return [...(a.floor > 1 && a.z < -3 ? [walkTo(a.floor, (Math.sign(a.x) || 1) * 1.3, a.z), walkTo(a.floor, (Math.sign(a.x) || 1) * 1.3, -0.5)] : []), walkTo(a.floor, 3.3, -0.5)];
}
// One stride towards a spot. Returns how long it has been since they got closer.
function stroll(a, s, x, z, v, dt) {
  const d = Math.hypot(x - a.x, z - a.z);
  if (!(d > (s.best ?? 99) - 0.05)) Object.assign(s, { best: d, since: time });
  const late = time - s.since;
  // Held up: try the other side, and squeeze past if that doesn't help.
  if (late > 0.9 && time - Math.max(s.since, s.tried || 0) > 0.9) {
    s.tried = time;
    a.side = -(a.side || 1);
    a.turnaway = -(a.turnaway || 1);
  }
  a.tight = Math.min(a.tight || 1, 1 - 0.16 * Math.min(1, Math.max(0, (late - 1.5) / 2)));
  const way = steer(actors, a, x, z, dt), m = Math.min(d, v * dt);
  a.x += Math.sin(way) * m;
  a.z += Math.cos(way) * m;
  if (a.pace > 0.3 || late < 0.3) a.face = way;
  return late;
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
    const d = Math.hypot(s.go[0] - a.x, s.go[1] - a.z), v = a.speed * (a.act === "serve" ? 0.8 : 1);
    if (s.floor != null) a.floor = s.floor;
    // Corners can be cut, and close enough counts when somebody else is there.
    const corner = a.steps[1]?.go || a.steps[1]?.ride != null;
    if (d < (corner ? (a.bumped ? 0.8 : 0.25) : a.bumped ? 0.55 : 0.06) || taken(actors, a, ...s.go)) return void a.steps.shift();
    if (stroll(a, s, ...s.go, v, dt) > 6) return void a.steps.shift();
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
      a.hold = false;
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
    const d = Math.hypot(s.line.x - a.x, s.line.z - a.z);
    a.hold = d <= 0.07;
    if (!a.hold) {
      if (s.to !== s.line) Object.assign(s, { to: s.line, best: 99 });
      stroll(a, s, s.line.x, s.line.z, a.speed, dt);
      a.want = { walk: 1 };
      s.at = time;
    } else {
      a.face = 2.4;
      a.want = { bow: n === 0 && time - s.at < 0.9 ? 1 : 0 };
      // The desk clears guests faster when the rooms upstairs keep up.
      if (n === 0 && time - s.at > 1.6 + 3.5 * (data?.queue || 0)) {
        s.line.by = null;
        a.line = null;
        a.hold = false;
        a.steps.shift();
        if (rand() < 0.5) coin(a.x, base[1] + 1.9, a.z, 1);
      }
    }
  }
}
function ride(a, s, dt) {
  // Step into a teacup, float up the outside of the tower, step out.
  if (!s.cup) {
    // Cups going up and coming down hang on separate ropes, with room between.
    // The person nearest the lift goes first, once the landing is clear.
    const same = (o) => o !== a && !o.gone && !o.boating && Math.abs(o.y - a.y) < 1;
    if (actors.some((o) => same(o) && ((o.steps[0]?.ride != null && !o.riding && o.x > a.x) || (o.riding && o.x < LIFT - 0.05)))) return void (a.want = {});
    const up = base[s.ride] > a.y, cup = cups.find((c) => !c.by);
    if (!cup || cups.some((c) => c.by && c.up === up && Math.abs(c.y - a.y) < GAP)) return void (a.want = {});
    s.cup = Object.assign(cup, { by: a, y: a.y, up });
    Object.assign(s, { t: 0, from: a.y, x: a.x, z: a.z });
    a.hold = false;
  }
  const c = s.cup, to = base[s.ride];
  s.t += dt;
  const lane = c.up ? -0.55 : DOWN;
  if (s.t < 0.9) {
    const k = Math.min(1, s.t / 0.7);
    a.x = s.x + (LIFT - s.x) * k;
    a.z = s.z + (lane - s.z) * k;
    a.y = s.from + 0.2 * k + Math.sin(k * Math.PI) * 0.45;
    a.face = Math.PI / 2;
    c.y = s.from;
    a.want = { walk: k < 1 ? 0.6 : 0 };
  } else if (Math.abs(c.y - to) > 0.02) {
    const v = Math.min(4.2, 0.5 + Math.min(Math.abs(c.y - to), Math.abs(c.y - s.from) + 0.15) * 2.4);
    const way = Math.sign(to - c.y);
    let step = Math.min(Math.abs(to - c.y), v * dt);
    for (const o of cups) if (o !== c && o.by && o.up === c.up && (o.y - c.y) * way > 0) step = Math.max(0, Math.min(step, Math.abs(o.y - c.y) - GAP + 0.1));
    c.y += way * step;
    a.y = c.y + 0.2;
    a.x = LIFT + 0.05 * Math.sin(time * 1.7);
    a.face = 0.2;
    a.want = {};
    s.off = 0;
  } else if (!s.off && (s.held = (s.held || 0) + dt) < 4 && actors.some((o) => o !== a && !o.gone && !o.boating && (!o.riding || o.x < LIFT - 0.1) && Math.abs(o.y - to) < 1 && Math.hypot(o.x - 4.6, o.z + 0.6) < 0.95)) {
    // Stay in the cup until there is room to step out.
    a.want = {};
  } else {
    s.off += dt;
    const k = Math.min(1, s.off / 0.6);
    a.x = LIFT + (4.6 - LIFT) * k;
    a.z = lane + ((c.up ? -0.8 : -0.4) - lane) * k;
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
const GAP = 2.8, DOWN = 0.95;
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
const second = rope.clone();
second.position.z = DOWN;
scene.add(second);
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
  // One boat at the landing at a time.
  if (b.t < 0 && b.t + dt * fast >= 0 && (visit?.t < COME + STAY || boats.some((o) => o !== b && o.t >= 0 && o.t < 8.5))) return;
  b.t += dt * (b.t < 0 ? fast : 1);
  const t = b.t, m = b.mesh;
  m.visible = t > 0;
  if (t < 0) return;
  if (!b.loaded) {
    b.loaded = 1;
    const room = Math.max(0, limit() - crowded), n = Math.min(room, 1 + Math.floor(rand() * 2.4 + (data?.flow || 0) * 0.5), 3);
    const allowed = data?.kinds?.length ? data.kinds : [1, 2, 4];
    const who = Array.from({ length: n }, () => guests[allowed[Math.floor(rand() * allowed.length)]]), big = who.find((k) => cast[k].big);
    // Big guests need the boat to themselves.
    b.crew = (big ? [big] : who).map((k) => join(k, 0, 0, 0, { guest: 1, floor: 1, boating: 1, outside: 1 }));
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
    const off = 0.95 - i * 0.9, c = Math.cos(a), s = Math.sin(a);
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
// Now and then the whale comes down to the landing with a crowd on board.
const COME = 9, STAY = 12, PARTY = 18, HOVER = [-20.5, 5.6, 3.5];
let visit = null, due = 22;
function crowdIn(dt) {
  if (!visit) {
    due -= dt;
    if (due > 0 || open < 2 || data.still || queue.length) return;
    visit = { t: 0, crew: [], n: Math.max(8, Math.min(PARTY, 76 - actors.filter((a) => a.guest).length)) };
    send({ type: "whale" });
  }
  const v = visit;
  v.t += dt;
  const allowed = (data.kinds?.length ? data.kinds : [1, 2, 4]).filter((k) => !cast[guests[k]].big), party = allowed.length ? allowed : [1, 2, 4];
  while (v.crew.length < v.n && v.t > COME + 0.3 + v.crew.length * 0.45) {
    const i = v.crew.length, from = [beast.position.x + 5 - (i % 6) * 1.9, beast.position.y - 3.4, beast.position.z + (i % 2 ? 0.6 : -0.6)];
    // Each one floats down to a spot of their own on the landing.
    const to = [-5.6 - (i % 6) * 0.96, -0.95 - (2 - (Math.floor(i / 6) % 3)) * 0.95];
    v.crew.push(join(guests[party[Math.floor(rand() * party.length)]], ...from, { guest: 1, floor: 1, boating: 1, outside: 1, fall: { t: 0, from, to, nth: (i % 6) * 3 + 2 - Math.floor(i / 6), last: time + (v.n - i) * 0.45 + 3.4 }, visits: 0 }));
  }
  if (v.t > COME * 2 + STAY) {
    visit = null;
    due = 80 + rand() * 25;
  }
}
function drift(a, dt) {
  const f = a.fall;
  f.t = Math.min(1, f.t + dt / 3.4);
  const k = f.t * f.t * (3 - 2 * f.t);
  a.x = f.from[0] + (f.to[0] - f.from[0]) * k;
  a.z = f.from[2] + (f.to[1] - f.from[2]) * k;
  a.y = f.from[1] + (base[1] - f.from[1]) * f.t + 0.5 * Math.sin(f.t * Math.PI);
  a.face = Math.PI / 2 + 0.5 * Math.sin(time * 2 + a.seed * 6);
  a.want = { cheer: f.t < 0.92 ? 1 : 0 };
  if (f.t < 1) return;
  a.fall = null;
  a.boating = 0;
  // Everyone waits for the last one down, then the front of the crowd goes in first.
  a.hold = true;
  a.steps = [{ rest: Math.max(0.3, f.last - time) + f.nth * 0.35, pose: { cheer: 0.5 } }, walkTo(1, -4.4, -1 - rand() * 1.8), walkTo(1, -2.6 + rand() * 5, -1 - rand() * 0.8)];
}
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
  if (p.cls !== cls) p.el.className = p.cls = cls;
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
    pin("next", "sign " + (n.ready ? "ok" : "no"), `<b>${n.name}<strong>${n.price}</strong></b>`, 0, topY == null ? base[open] : works.userData.y, 0.4, () => send({ type: "build" })).move = (p) => { 
      p.around = 1;
      // From far away the sign is bigger than the floor it names, so it moves above the roof.
      const far = look.zoom < 0.6;
      p.el.classList.toggle("far", far);
      p.y = works.userData.y + (far ? 10 : 1.15);
      [p.x, p.z] = far ? [0, -6] : beside(0, 0.4);
    };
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
  if (v && star && !star.set) clear(actors, star).set = 1;
}

// --- Camera and touch --------------------------------------------------------
const look = { y: 6, x: 0, zoom: 1, yaw: 0.17 }, goal = { ...look };
const FRONT = 0.17, lap = Math.PI * 2;
let spin = 0, turns = 0, zooms = 0, flick = 0, command = -1, held = null, moved = 0;
const fingers = new Map();
const free0 = () => Math.max(260, innerHeight - (data?.inset?.top || 0) - (data?.inset?.bottom || 0));
function distance() {
  const half = Math.tan((cam.fov * Math.PI) / 360), wide = 7 / (half * ((innerWidth - across) / innerHeight)), tall = (free0() < innerHeight ? innerHeight / free0() : 1) * (8.5 / half);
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
// Opens a cutaway through whatever stands before the room you are looking at.
function peek(dt) {
  let i = 0;
  while (i < open - 1 && look.y > base[i + 1]) i++;
  const { l, r } = foot(i), right = i && look.x > X + 1, left = i > 1 && look.x < -X - 1;
  const box = [right ? X + 1.85 : left ? l : -X, right ? r : left ? -X : X], busy = fronts[i]?.some((m) => m.userData.t > 0);
  const view = Math.min(1, Math.max(0, (facing() - 0.42) / 0.2)), want = data.view?.all || busy || look.zoom < 0.7 ? 0 : view, p0 = shared.uPeek0.value, p1 = shared.uPeek1.value, k = data.still || shared.uPeek.value < 0.02 ? 1 : 1 - Math.exp(-dt * 7);
  p0.lerp(vec.set(box[0] + 0.12, base[i] + 0.04, Z + 0.1), k);
  p1.lerp(vec.set(box[1] - 0.12, base[i + 1] - 0.46, -0.03), k);
  shared.uPeek.value = data.still ? want : ease(shared.uPeek.value, want, dt, 5);
}
const lowest = () => 3.2, highest = () => (topY ?? 10) + 1.2;
// How much of the left side a tablet panel covers.
let across = 0;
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
  across = data?.still ? i?.left || 0 : ease(across, i?.left || 0, dt, 7);
  if (i) cam.setViewOffset(w, h, -across / 2, ((i.bottom || 0) - (i.top || 0)) / 2, w, h);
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
  // Front rooms and side rooms sit next to each other, with the lift between.
  const side = !front || shut ? 0 : hit.x > X + 1.5 ? 1 : hit.x < -X - 0.1 && i > 1 ? -1 : 0;
  if (i >= 0) send({ type: "room", room: i, side, guest: near ? kinds.indexOf(near.kind) : -1 });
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
  over.style.display = d.photo ? "none" : "";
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
    const now = lookOf(i);
    if (s >= 0 && built[i]?.userData.look !== now && !queue.some((q) => q[0] === i && q[1] === now)) queue.push([i, now, !first]);
  });
  if (d.view && (d.view.turns || 0) !== turns) {
    if (!first) goal.yaw += (((d.view.turns || 0) - turns) * lap) / 4;
    turns = d.view.turns || 0;
    goal.zoom = Math.min(1, goal.zoom);
    goal.x = spin = 0;
  }
  if (d.view && (d.view.zooms || 0) !== zooms) {
    if (!first) goal.zoom *= 1.35 ** ((d.view.zooms || 0) - zooms);
    zooms = d.view.zooms || 0;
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
      // A side room slides into the middle of the view.
      const f = foot(i);
      goal.x = d.view.side > 0 ? (X + 1.85 + f.r) / 2 : d.view.side < 0 ? (f.l - X) / 2 : 0;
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
// Takes a sharp picture of what is on screen, without the signs.
window.snap = () => {
  const was = density;
  let photo = null;
  try {
    density = Math.min(2, 1800 / Math.max(innerWidth, innerHeight));
    resize();
    paint.render(scene, cam);
    // The picture has to be read before the browser clears the canvas.
    photo = canvas.toDataURL("image/jpeg", 0.92);
  } catch {}
  const [width, height] = [canvas.width, canvas.height];
  density = was;
  resize();
  paint.render(scene, cam);
  send({ type: "photo", uri: photo, width, height });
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
    if (lookOf(i) === s) {
      furnish(i);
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
  if (built[1]) crowdIn(dt);
  for (let i = actors.length - 1; i >= 0; i--) {
    const a = actors[i];
    if (a.gone) {
      leave(a);
      for (const c of cups) if (c.by === a) c.by = null;
      actors.splice(i, 1);
      continue;
    }
    a.was = [a.x, a.z];
    a.tight = Math.min(1, (a.tight || 1) + dt * 0.3);
    if (a.fall) drift(a, dt);
    else if (!a.boating) act(a, data.still ? dt * 0.6 : dt);
    if (a.guest && !a.boating && !(a.steps[0]?.ride != null)) a.y = ease(a.y, base[a.floor] + (a.lift || 0), dt, 9);
    a.outside = a.boating || (a.floor === 1 && a.x < -4.7) ? 1 : 0;
    a.light = a.act === "watch" ? 0.86 : 1;
    const joy = a.joy > time;
    for (const p of POSES) a.now[p] = ease(a.now[p] || 0, joy ? +(p === "cheer") : (a.want[p] || 0) * (p === "walk" && !a.riding ? Math.min(1, Math.max(0, (a.pace ?? 0) - 0.15) * 3) : 1), dt, p === "sip" ? 4 : 8);
    if (a.face != null) {
      let turn = a.face - a.ry;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      a.ry += turn * (1 - Math.exp(-dt * 8));
    }
    a.hidden = Math.abs(a.y - look.y) > 16 / look.zoom + 3;
  }
  space(actors, dt);
  // Legs move only as far as the body really went.
  for (const a of actors) {
    if (a.riding || a.boating || a.fall || !a.was) continue;
    const m = Math.min(Math.hypot(a.x - a.was[0], a.z - a.was[1]), a.speed * dt * 1.5);
    if (a.want.walk) a.stride += m * (cast[a.kind].small ? 7.5 : cast[a.kind].big ? 2.6 : 4.6);
    // Shuffling back and forth cancels out, so it does not count as walking.
    const per = a.want.walk ? 1 / Math.max(1e-4, a.speed * dt) : 0;
    a.vx = ease(a.vx || 0, (a.x - a.was[0]) * per, dt, 5);
    a.vz = ease(a.vz || 0, (a.z - a.was[1]) * per, dt, 5);
    a.pace = Math.min(1.5, Math.hypot(a.vx, a.vz));
  }
  for (const [i, c] of cups.entries()) {
    // Empty cups idle down by the dock.
    if (!c.by) c.y = ease(c.y, base[1] + 0.05, dt, 1);
    if (!c.by) c.up = true;
    c.mesh.visible = !!c.by || (i === 0 && open > 3 && !cups.some((o) => o.by && o.up && Math.abs(o.y - c.y) < GAP));
    c.mesh.position.set(LIFT + (c.by ? 0.05 * Math.sin(time * 1.7) : 0), c.y, c.up ? -0.55 : DOWN);
    c.mesh.rotation.z = 0.04 * Math.sin(time * 1.9 + i);
  }
  rope.visible = second.visible = open > 3;
  rope.scale.y = second.scale.y = Math.max(1, topY - base[1] + 0.2);
  // The whale circles the tower, slower and higher than you expect.
  const w = time * 0.035 + 2.2;
  // It keeps to the far side of the tower, whichever way you look.
  const far = -26 + Math.sin(w) * 12, across = Math.cos(w) * 34, yc = Math.cos(look.yaw - FRONT), ys = Math.sin(look.yaw - FRONT);
  beast.position.set(across * yc + far * ys, 15 + (topY - 8) * 0.55 + Math.sin(time * 0.23) * 1.6, -8 + far * yc - across * ys);
  beast.rotation.set(0.05 * Math.sin(time * 0.3), look.yaw - FRONT - w - Math.PI / 2 - 0.25, 0.06 * Math.sin(time * 0.37));
  if (visit) {
    // Swing round the left side of the tower to the landing, and back again.
    const t = visit.t, u = t < COME ? t / COME : t < COME + STAY ? 1 : Math.max(0, 1 - (t - COME - STAY) / COME), k = u * u * (3 - 2 * u), p = beast.position;
    const bend = (a, b, c) => a * (1 - k) * (1 - k) + 2 * b * k * (1 - k) + c * k * k, bob = 0.25 * Math.sin(time * 0.9);
    p.set(bend(p.x, -34, HOVER[0]), bend(p.y, Math.max(p.y, base[1] + 12), base[1] + HOVER[1] + bob), bend(p.z, -20, HOVER[2]));
    beast.rotation.y = Math.atan2(Math.sin(beast.rotation.y), Math.cos(beast.rotation.y)) * (1 - k);
  }
  swing(dt);
  sky(dt);
  aim(dt);
  if (Math.abs(look.y - steamAt) > 6) vapour();
  peek(dt);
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
window.tower = { crowded(part) { let n = 0; for (const a of actors) for (const b of actors) if (a.seed < b.seed && !a.gone && !b.gone && touching(a, b, part)) n++; return n; }, whale() { if (!visit) due = 0; }, get visit() { return visit && { t: visit.t, crew: visit.crew.length }; }, get peek() { return shared.uPeek.value; }, get shapes() { return triangles; }, point(x, y) { vec.set(x, y, 1.2).project(cam); return [((vec.x + 1) / 2) * innerWidth, ((1 - vec.y) / 2) * innerHeight]; }, get shut() { return fronts.slice(0, open).filter((f) => f?.every((m) => m.userData.t === 1)).length; }, actors, look, goal, base, get open() { return open; }, get density() { return density; }, get frame() { return slow; } };
requestAnimationFrame(loop);
send({ type: "ready" });
