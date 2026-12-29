import {plans,resolve} from "./layout.mjs";
import {furnishRoom,piece,curio,drawPiece} from "./atelier.mjs";
// The whole tower: stacks the floors, moves the crowd, and handles touch.
import * as T from "three";
import { Kit } from "./kit.mjs";
import { paintAll } from "./paint.mjs";
import { LAMPS, flurry, halo, painter, shared, steam, toon } from "./ink.mjs";
import { RARE, STAFF, cast, kinds, troupe } from "./cast.mjs";
import { wonders } from "./wonders.mjs";
import { BUILD, HEIGHTS, arm, boat, cliff, gondola, roof, rooms, scaffold } from "./rooms.mjs";
import { X, Z, basket, teapot } from "./parts.mjs";
import { whale } from "./wings.mjs";
import { ROOF } from "./houses.mjs";
import { END, LAGOON } from "./lands.mjs";
import { DEEP, LIGHT, REACH, SPREAD, house, spans, start } from "./style.mjs";
import { apart, clear, girth as wide, halt, space, steer, taken, settled, touching } from "./crowd.mjs";
import { hinge, leaf } from "./front.mjs";
import { age, patch, wear } from "./worn.mjs";
import { foot, parts, seen } from "./outside.mjs";
import { ROOM, bump, ground as chart, nearby, picture, room as space_at, route } from "./path.mjs";
T.ColorManagement.enabled = false;
document.head.insertAdjacentHTML("beforeend", `<style>
html,body{margin:0;height:100%;overflow:hidden;background:#2b2440;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
canvas{display:block;touch-action:none}
#over{position:fixed;inset:0;pointer-events:none;overflow:hidden;font-family:Averia,Georgia,serif;color:#4a2420}
#over>*{position:absolute;left:0;top:0;will-change:transform}
.selection{width:54px;height:54px;border:2px dashed #ffe7a4;border-radius:50%;box-shadow:0 0 0 1px #743e29,0 0 9px #ffc35b;margin:-28px 0 0 -28px;pointer-events:none}
.plots{width:100%;height:100%;pointer-events:none}.plots polygon{fill:#fff3d61f;stroke:#ffe7a499;stroke-width:1.5;stroke-dasharray:4 4;stroke-linejoin:round}.plots .land{fill:#7fe0a866;stroke:#d9ffe6;stroke-width:3;stroke-dasharray:none}.plots .trade{fill:#ffc85777;stroke:#fff0b8;stroke-width:3;stroke-dasharray:none}
.swap b{position:absolute;transform:translate(-50%,-64px);white-space:nowrap;padding:3px 10px 4px;background:#fff3d6;border:2px solid #4a2420;border-radius:6px;font-size:14px;color:#a5302b}
.marker{border:2px solid #572c22;background:#fff1cc;color:#8c2c25;border-radius:24px;pointer-events:auto;cursor:pointer;font: bold 17px Averia,serif;min-width:40px;height:40px;margin:-20px 0 0 -20px;box-shadow:0 3px #602f26}.marker.hot{background:#ffc857}.marker.find{font-size:19px;background:#ffdf96}
.sign,.coin{transition:opacity .2s}.sign{pointer-events:auto;border:0;background:none;padding:0;font:inherit;color:inherit;cursor:pointer}
.sign b{display:block;min-width:128px;margin:-34px 0 0 -84px;width:168px;box-sizing:border-box;padding:8px 12px 9px;text-align:center;background:#fff3d6;border:2.5px solid #4a2420;border-radius:5px;box-shadow:0 4px 0 #8f2a2a,0 8px 16px #0005;font-size:14px;line-height:1.25;font-weight:400}
.sign strong{display:block;font-size:19px;color:#a5302b}
.sign.far b{width:auto;min-width:0;margin:-46px 0 0 0;transform:translateX(-50%);padding:3px 9px 4px;font-size:12px;display:inline-block;white-space:nowrap}.sign.far strong{font-size:14px}
.sign.no strong{color:#7a5a50}.sign.ok b{animation:nod 1.6s ease-in-out infinite}
.bub.far i,.tip.far i{animation:none;opacity:.62;transform:scale(.6);transform-origin:50% 100%}
.bub{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer}
.bub i{display:grid;place-items:center;margin:-56px 0 0 -26px;width:52px;height:52px;border-radius:50%;background:#fff3d6;border:2.5px solid #4a2420;box-shadow:0 4px 0 #0003;animation:nod 1.1s ease-in-out infinite}
.bub svg{width:30px;height:30px}
.tip{pointer-events:auto;border:0;background:none;padding:0;cursor:pointer}
.tip i{display:block;box-sizing:border-box;margin:-46px 0 0 -23px;width:46px;height:46px;border:11px solid transparent;border-radius:50%;background:radial-gradient(circle at 38% 34%,#ffe9a8 0 18%,#f3c24f 45%,#c98a2c) padding-box;animation:nod 1s ease-in-out infinite;filter:drop-shadow(0 0 0 #4a2420) drop-shadow(0 0 5px #ffd672)}
.coin{font-size:16px;font-weight:700;color:#ffe08a;text-shadow:0 1.5px 0 #4a2420,0 -1.5px 0 #4a2420,1.5px 0 0 #4a2420,-1.5px 0 0 #4a2420}
.coin span{display:block;transform:translate(-50%,0);animation:up 1.5s ease-out forwards}
@keyframes up{0%{opacity:0;transform:translate(-50%,8px) scale(.7)}15%{opacity:1;transform:translate(-50%,-4px) scale(1.1)}100%{opacity:0;transform:translate(-50%,-46px)}}
@keyframes nod{50%{transform:translateY(-5px)}}
.huff i{display:grid;place-items:center;box-sizing:border-box;margin:-46px 0 0 6px;width:38px;height:34px;border-radius:50% 50% 50% 12%;background:#fff3d6;border:2.5px solid #4a2420;animation:huff .5s ease-out,shake .22s .5s 5 linear}
.huff svg{width:23px;height:23px}.huff.far i{animation:none;transform:scale(.6);transform-origin:0 100%}
@keyframes huff{0%{transform:scale(0)}65%{transform:scale(1.25)}}
@keyframes shake{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
.still *{animation-duration:0s!important}
.mood i{display:grid;place-items:center;box-sizing:border-box;margin:-38px 0 0 4px;width:31px;height:29px;border-radius:50% 50% 50% 14%;background:#fff3d6;border:2px solid #4a2420;font:bold 14px Averia,serif;color:#4a2420;animation:huff .4s ease-out}
.mood svg{width:18px;height:18px}
#mist{position:fixed;inset:0;pointer-events:none;opacity:0;background:linear-gradient(#5b5b78,#75738f 60%,#4c4a67)}
</style>`);
const r = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const canvas = r.domElement;
canvas.setAttribute("role", "img");
canvas.setAttribute("aria-label", "Teahouse tower");
document.body.append(canvas);
const over = document.createElement("div");
over.id = "over";
// Fog that rolls past once, at the end of the opening.
const mist = document.createElement("div");
mist.id = "mist";
document.body.append(mist, over);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 1, 420);
shared.uTex.value = paintAll();
const paint = painter(r), crowd = troupe(scene), puffs = steam(house ? 900 : 520), falling = flurry(house,700);
scene.add(puffs);
if (falling) scene.add(falling);
shared.uSnow.value = house === 1 ? 1 : 0;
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
  m.userData = { o, kit: k, h: room == null ? 4 : HEIGHTS[room], room, grow: 1, y: 0 };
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
    const [a, b, c] = m.userData.span || [-X, X, Z];
    u.uRoom0.value.set(a, y, c);
    u.uRoom1.value.set(b, y + h, 0);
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
const land = ground.userData.kit, maps = [], waits = [];
let crown = make((k, o) => roof(k, o, 0)), crowned = 0;
let works = make((k, o) => scaffold(k, o));
const beast = make((k) => whale(k));
beast.userData.whale = 1;
works.userData.h = BUILD;
let topY = null;
const topAt = () => base[open] + (open < 10 ? BUILD : 0);
const queue = [], skins = [], arms = [];
// What a floor looks like depends on its stage and its side rooms.
const sidesOf = (i) => data.sides?.[i] || [];
const armLook = (i, s) => sidesOf(i).filter((a) => a.place * s > 0).map((a) => a.place + "=" + a.level+JSON.stringify(a.decor)).join();
const custom=i=>JSON.stringify([data.interiors?.[i],house===3&&data.night,data.season,data.festive]);
// How far out the camera may go. A sideways tablet needs more to fit the whole house.
let farthest = 0.15;
const lookOf = (i) => custom(i)+data.stages[i] + ":" + armLook(i, -1) + ":" + armLook(i, 1);
// The bigger houses keep each wing apart, so only the one that changed is redrawn.
function wing(i, s) {
  const look = armLook(i, s), old = (arms[i] ||= {})[s];
  if (old?.userData.look === look || !spans(i, s).length) return;
  const m = make((k, o) => arm(k, o, i, s, sidesOf(i)), i), row = spans(i, s), ends = [row[0].near, row[row.length - 1].far];
  Object.assign(m.userData, { look, kit: null, span: [Math.min(...ends), Math.max(...ends), -5.2], flash: old ? 1 : 0 });
  place(m, base[i]);
  toss(old);
  arms[i][s] = m;
}
const whole = () => [...built, ...arms.flatMap((a) => (a ? Object.values(a) : []))];
function furnish(i) {
  const stage = data.stages[i], mended = !!built[i] && !data.editor && wear(stage) < wear(built[i].userData.stage);
  // The very first repair is kept as a before-and-after picture.
  const before = mended && data.picture && !shots ? portrait(i) : null;
  // The outside walls keep their shape, so they are only made once.
  if (i && !skins[i]) for (const m of (skins[i] = parts.map((part) => make((k, o) => part(k, o, i, HEIGHTS[i]))))) place(m, base[i]);
  if (house) {
    wing(i, -1);
    wing(i, 1);
    if (built[i]?.userData.stage === stage && built[i].userData.custom===custom(i)) {
      built[i].userData.look = lookOf(i);
      staffRoom(i);
      return vapour();
    }
  }
  const old = built[i], m = make((k,o)=>{rooms[i](k,stage,o,sidesOf(i),house,data.interiors?.[i]?.editing||data.interiors?.[i]?.items?.some(Boolean));furnishRoom(k,i,data.interiors?.[i],data.night,data.season||0,false,data.festive,o)},i);
  m.userData.custom=custom(i);
  m.userData.look = lookOf(i);
  m.userData.stage = stage;
  // Where the furniture is, and on the dock, the landing outside as well.
  maps[i] = chart(i === 1 ? [[m.userData.kit, 0], [land, 6.78]] : [[m.userData.kit, 0]], i === 1 ? -10.9 : -4.45, i === 1,m.userData.o.objects);
  waits[i] = null;
  m.userData.kit = null;
  for (const s of skins[i] || []) s.material.uniforms.uFade.value = 1 - 0.09 * wear(stage);
  place(m, base[i]);
  // Lamps burn low until a room is looked after.
  for (const l of m.material.uniforms.uLamps.value) l.w *= [1, 1, 0.82, 0.5][wear(stage)];
  if (old) {
    magic.forget(old.material);
    toss(old);
    m.userData.flash = mended && !data.still ? 0 : 1;
  }
  built[i] = m;
  if (mended) {
    magic.mend(i, m.material, data.still);
    for (const a of actors) if ((a.floor ?? a.crew) === i) a.joy = time + (data.still ? 1.2 : 4);
    if (before) shots = { room: i, before, at: time + (data.still ? 0.2 : 3.3) };
  }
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
  for (const m of [...whole(), ...fronts.flat().filter((m) => m?.visible), crown, ground, open < 10 ? works : null])
    if (m && Math.abs(m.userData.y + m.userData.h / 2 - look.y) < 26 / Math.min(1, look.zoom)) for (const s of m.userData.o.steam) list.push({ ...s, y: s.y + m.userData.y });
  puffs.fill(list);
  steamAt = look.y;
}
let steamAt = 0;
// A straight-on picture of one room, whatever the camera is doing.
let shots = null;
function portrait(i) {
  const h = Math.min(HEIGHTS[i], 8.4), w = 10, half = Math.tan((cam.fov * Math.PI) / 360), far = Math.max(w / 2 / (half * cam.aspect), h / 2 / half) + 0.6;
  const at = cam.position.clone(), turn = cam.quaternion.clone(), peek = shared.uPeek.value, a = shared.uPeek0.value.clone(), b = shared.uPeek1.value.clone(), seen = built[i].visible;
  cam.clearViewOffset();
  cam.position.set(1, base[i] + h * 0.5 + far * 0.07, far);
  cam.lookAt(0, base[i] + h * 0.5, 0);
  cam.updateMatrixWorld();
  shared.uPeek.value = 1;
  shared.uPeek0.value.set(-X + 0.12, base[i] + 0.04, Z + 0.1);
  shared.uPeek1.value.set(X - 0.12, base[i + 1] - 0.46, -0.03);
  built[i].visible = true;
  const c = document.createElement("canvas"), corner = (x, y) => { const v = new T.Vector3(x, y, 0).project(cam); return [((v.x + 1) / 2) * canvas.width, ((1 - v.y) / 2) * canvas.height]; };
  const [l, t] = corner(-w / 2, base[i] + h), [r1, d] = corner(w / 2, base[i]);
  c.width = 860;
  c.height = Math.round((860 * (d - t)) / (r1 - l));
  paint.render(scene, cam);
  c.getContext("2d").drawImage(canvas, l, t, r1 - l, d - t, 0, 0, c.width, c.height);
  cam.position.copy(at);
  cam.quaternion.copy(turn);
  shared.uPeek.value = peek;
  shared.uPeek0.value.copy(a);
  shared.uPeek1.value.copy(b);
  built[i].visible = seen;
  cam.updateMatrixWorld();
  return c;
}
function develop() {
  const { room, before } = shots, after = portrait(room), c = document.createElement("canvas"), g = c.getContext("2d"), m = 20;
  shots = null;
  c.width = before.width + m * 2;
  c.height = before.height * 2 + m * 3;
  g.fillStyle = "#fff3d6";
  g.fillRect(0, 0, c.width, c.height);
  [[before, m, "Before"], [after, before.height + m * 2, "After"]].forEach(([shot, y, name]) => {
    g.drawImage(shot, m, y);
    g.strokeStyle = "#4a2420";
    g.lineWidth = 5;
    g.strokeRect(m, y, shot.width, shot.height);
    g.font = "bold 34px Averia, Georgia, serif";
    const w = g.measureText(name).width + 36;
    g.fillStyle = "#a5302b";
    g.fillRect(m, y, w, 54);
    g.strokeRect(m, y, w, 54);
    g.fillStyle = "#fff6de";
    g.fillText(name, m + 18, y + 38);
  });
  send({ type: "repair", room, uri: c.toDataURL("image/jpeg", 0.9), width: c.width, height: c.height });
}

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
const magic = wonders({ scene, base, heights: HEIGHTS, rand, send });
const POSES = ["walk", "sit", "sip", "work", "bow", "tray", "cheer", "play", "doze", "spill"];
function join(kind, x, y, z, more) {
  const a = { kind, x, y, z, ry: 0, size: cast[kind].big ? 0.76 : SIZE, seed: rand(), stride: rand() * 6, now: {}, want: {}, steps: [], speed: cast[kind].big ? 0.9 : 1.35 + rand() * 0.4, ...more };
  actors.push(a);
  return a;
}
const leave = (a) => {
  a.gone = true;
  if(a.next?.by===a)a.next.by=null;
  if (a.seat?.by===a) a.seat.by = null;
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
  [...o.stand, ...Object.values(arms[i] || {}).flatMap((m) => m.userData.o.stand)].forEach((p, n) => {
    if (n % 4 === 3 && i === 3) return;
    const met = data?.kinds?.length ? data.kinds : [1, 2, 4], kind = guests[met[(n * 7 + i * 5 + 2) % met.length]];
    if (cast[kind].big) return;
    const a = join(kind, p.x, y + (p.y || 0), p.z, { ry: p.ry, crew: i, size: SIZE * 0.95, cup: n % 2, act: "watch" });
    if (actors.some((b) => b !== a && !b.gone && !b.helper && settled(b) && touching(a, b))) actors.pop();
  });
  for(const a of actors){
    if(a.gone)continue;
    if(a.next?.custom && a.next.room===i && !o.objects?.includes(a.next)){
      // An edit can remove a reserved chair while its guest is still in the lift.
      a.steps=a.steps.filter(s=>s.target!==a.next&&s.sit!==a.next);
      a.next=null;a.seat=null;a.cup=a.lift=0;
    }
    if(a.floor===i && a.steps[0]?.way)a.steps[0].key=null;
  }
  for(const s of o.seats)if(s.by?.gone)s.by=null;
  for(const item of o.objects||[])item.room=i;
  for(const segment of [built[i],...Object.values(arms[i]||{})]){
    const groups=new Map();
    for(const item of segment.userData.o.wingObjects||[]){
      if(!groups.has(item.plan))groups.set(item.plan,[]);
      groups.get(item.plan).push(item);
    }
    for(const [plan,items] of groups){
      const {mid,scale}=plan;
      const [x,z]=items[0].approach;
      join(guests[data.kinds?.[0]??1],mid+x*scale,y,z*scale,
        {crew:i,act:"watch",size:SIZE*scale,wing:{plan,items,at:0,until:time+1}});
    }
  }
  for (const a of actors) if (a.floor === i && a.seat && !o.seats.includes(a.seat) && !o.objects?.includes(a.seat)) a.gone = true;
  hands();
}
// Helpers return to their station between visits.
function hands() {
  for (const a of actors) if (a.helper) leave(a);
  for (const { kind, room, rank, costume } of data?.staff || [])
    if (built[room]){
      const a=clear(actors, join(kinds[kind], -1.45 + (kind % 4) * 0.95, base[room], -0.7 - (kind % 2) * 0.4, { helper: 1, rank,costume, floor:room,act: "helper", ry: 0.2 }), built[room].userData.o.seats, (x, z) => space_at(maps[room], x, z) >= ROOM);
      [a.x,a.z]=nearby(maps[room],a.x,a.z);
      a.station=[a.x,a.z];
      a.visitAt=time+1+a.seed*2;
    }
}
const LIFT = 5.95;
function walkTo(floor, x, z, y) {
  return { go: [x, z], floor, y };
}
// Baths are climbed into from the closest edge.
function toSeat(floor, s) {
  if(s.custom)return [{...walkTo(floor,...s.approach),target:s}];
  const deep = s.soak && maps[floor] && space_at(maps[floor], s.x, s.z) < 0.2;
  return [walkTo(floor, ...(deep ? nearby(maps[floor], s.x, s.z) : [s.x, s.z]))];
}
// Standing places on a floor, a body apart and clear of the furniture. Whoever
// has nowhere to go yet takes one and stays there.
function waitAt(a, floor) {
  const map = maps[floor], o = built[floor].userData.o;
  if (!waits[floor]) {
    waits[floor] = [];
    for (let z = -5.8; z < -1.4; z += 1) for (let x = -3.7; x < 3; x += 1) {
      const [px, pz] = nearby(map, x, z);
      if (Math.hypot(px - x, pz - z) < 0.35 && ![...waits[floor], ...o.seats, ...o.queue].some((s) => Math.hypot(s.x - px, s.z - pz) < 0.95)) waits[floor].push({ x: px, z: pz });
    }
  }
  const list = waits[floor].filter((s) => (!s.by || s.by.gone || s.by.wait !== s) && !actors.some((b) => b !== a && !b.gone && settled(b) && Math.abs(b.y - base[floor]) < 1 && Math.hypot(b.x - s.x, b.z - s.z) < 0.85));
  const s = list.sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0];
  if (s) { s.by = a; a.wait = s; }
  return s;
}
// Where people wait for the lift, closest first.
function lineSpot(floor, n) {
  const list = (maps[floor].line ||= (() => {
    const map = maps[floor], { seats, queue } = built[floor].userData.o, spots = [], out = [];
    for (let x = 4.3; x > -3.8; x -= 0.45) for (let z = -0.72; z > -5.4; z -= 0.45) if (space_at(map, x, z) >= 0.26 && Math.hypot(x - 4.6, z + 0.6) > 1.95 && ![...seats, ...queue].some((s) => Math.hypot(s.x - x, s.z - z) < 0.85)) spots.push([x, z]);
    // Where everyone walks after stepping off the lift. The line keeps out of the way.
    const ends = floor === 1 ? [[0, -6.4], ...queue.slice(0, 1).map((s) => [s.x, s.z])] : seats.map((s) => [s.x, s.z]);
    const paths = ends.map(([x, z]) => { const way = [[4.6, -0.6], ...route(map, 4.6, -0.6, x, z)], dots = []; for (let i = 1; i < way.length; i++) for (let k = 0; k <= 12; k++) dots.push([way[i - 1][0] + ((way[i][0] - way[i - 1][0]) * k) / 12, way[i - 1][1] + ((way[i][1] - way[i - 1][1]) * k) / 12]); return dots; });
    const near = ([x, z], [a, b]) => Math.hypot(x - a, z - b);
    const cost = (s) => near(s, [3.4, -0.72]) + (out.length ? (3 * paths.filter((p) => p.some((q) => near(s, q) < 0.75)).length) / Math.max(1, paths.length) : 0);
    while (out.length < 8) {
      const best = spots.filter((s) => out.every((q) => near(s, q) >= 0.92)).sort((a, b) => cost(a) - cost(b))[0];
      if (!best) break;
      out.push(best);
    }
    return out.length ? out.sort((a, b) => near(a, [4.6, -0.6]) - near(b, [4.6, -0.6])) : [[3.4, -0.72]];
  })());
  return list[Math.min(n, list.length - 1)];
}
// Join in arrival order at the landing, not when starting across the room.
const lines = [], LINE = 4;
// Everyone waiting on a floor counts, even those the crowd keeps from the line.
const waiters = [];
const long = (i) => (waiters[i] || 0) >= (i === 1 ? LINE + 2 : LINE);
const atLift = a => Math.hypot(a.x-4.45, a.z+.85);
function lineUp() {
  for (let i = 0; i < open; i++) {
    const waiting = a => a.guest && !a.gone && a.floor === i && a.steps[0]?.ride != null && !a.steps[0].cup;
    const list = (lines[i] = (lines[i] || []).filter(waiting));
    waiters[i] = actors.filter(waiting).length;
    for (const a of actors) if (waiting(a) && atLift(a)<1.55+Math.min(.65,(time-(a.steps[0].born??time))*.05) && !list.includes(a)) list.push(a);
    // Someone the crowd pushed back lets whoever is now clearly closer go first.
    for (let n = list.length - 1; n > 0; n--) if (atLift(list[n]) + 0.5 < atLift(list[n - 1])) [list[n], list[n - 1]] = [list[n - 1], list[n]];
  }
}
const landingBusy = (floor,except) => cups.some(c=>{
  if(!c.by||c.by===except)return false;
  const s=c.by.steps[0];
  return (c.by.floor===floor && s.t<s.last+.2) || (s.ride===floor && s.out);
});
const incoming = floor => cups.find(c=>c.by && c.by.steps[0]?.ride===floor && Math.abs(c.y-base[floor])<1.6);
// Boarding and stepping out take turns, so a busy floor can't hold either up.
const landed = [], ready = [];
// When each floor last asked passing cups to leave a gap, going up and down.
const hails = { true: [], false: [] };
// How far a person or a seat is from where people step into a cup. Seats this
// close narrow the way to the lift, so big guests sit elsewhere.
const reach = (a) => Math.hypot(4.42-a.x,-.68-a.z), BESIDE = 1.3;
// Seconds someone waits first in line before asking for a gap.
const HAIL = 4;
// Big guests need the places beside them empty.
const free = (i, big) => {
  const o=built[i]?.userData.o;
  const all=i>=3?(o?.seats||[]):[];
  const choices=o?.objects?.length?[...all.filter(s=>!s.custom),...o.objects]:all;
  const staffed=o?.objects?.length&&data.staff?.some(h=>h.room===i);
  return choices.filter((s) => !s.by && !(big && reach(s) < BESIDE) && !actors.some(a=>!a.gone && a.helper && a.floor===i && Math.hypot(a.x-s.x,a.z-s.z)<.9) && (!staffed||!s.custom||s.chair||s.serviced) && !choices.some((n) => n.by && (big || cast[n.by.kind].big) && Math.hypot(n.x - s.x, n.z - s.z) < (big && cast[n.by.kind].big ? 1.35 : 1.12)));
};
// How many guests are on their feet in the entry hall.
const DOCK = 13;
const busyDock = () => actors.filter((a) => a.guest && !a.gone && !a.off && a.floor === 1 && !a.riding && (a.boating ? !a.fall : a.x > -4.7 || a.steps[0]?.go || a.steps[0]?.ride != null)).length;
// A guest nobody has room for says what they think of that.
const CROSS = '<i><svg viewBox="0 0 24 24" fill="none" stroke="#c2352b" stroke-width="3.2" stroke-linecap="round"><path d="M9 3c0 4-2 6-6 6M15 3c0 4 2 6 6 6M9 21c0-4-2-6-6-6M15 21c0-4 2-6 6-6"/></svg></i>';
function huff(a) {
  if (a.huffed || data.photo) return;
  a.huffed = true;
  Object.assign(pin("h" + ++coins, "huff", CROSS, a.x, a.y + 1.5, a.z), { until: time + 2.8, at: a, move: fade() });
}
// A small thought beside someone's head. Three at once is plenty.
const MOODS = {
  z: "<i>z</i>", note: "<i>♪</i>", star: "<i>✦</i>",
  drop: '<i><svg viewBox="0 0 24 24"><path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="#b8743a" stroke="#4a2420" stroke-width="2"/></svg></i>',
  heart: '<i><svg viewBox="0 0 24 24"><path d="M12 20C3 14 3 6 8 5c2 0 3 1 4 3 1-2 2-3 4-3 5 1 5 9-4 15z" fill="#d2504a" stroke="#4a2420" stroke-width="2"/></svg></i>',
};
function mood(a, what, long = 1.8) {
  if (data.photo || shut || facing() < 0.35 || look.zoom < 0.6 || Math.abs(a.y - look.y) > 9 || [...pins.values()].filter((p) => p.cls === "mood").length > 2) return;
  Object.assign(pin("m" + ++coins, "mood", MOODS[what], a.x, a.y + 1.5, a.z), { until: time + long, at: a });
}
// Some guests nod off, some spill their tea, and anyone near the cat gives in.
// Returns a pose, or nothing when they are just enjoying themselves.
function habit(a, s, p) {
  const kind = (a.seed * 37) % 1;
  if (kind < 0.17 && p > 3.5 && p < s.rest - 1) {
    a.cup = 0;
    if (time - (a.snored || 0) > 3.2) { a.snored = time; mood(a, "z", 2); }
    return { sit: 1, doze: 1 };
  }
  if (kind > 0.17 && kind < 0.32 && p > 5 && p < 6.4) {
    if (a.spilled !== s) { a.spilled = s; mood(a, "drop"); }
    return { sit: 1, spill: 1 };
  }
  // Mikan accepts all of this as their due.
  if ((p * 0.09 + a.seed) % 1 < 0.35) {
    if (a.petting !== s) {
      a.petting = s;
      a.cat = actors.find((b) => b.kind === "cat" && b.floor === a.floor && !b.gone && Math.hypot(b.x - a.x, b.z - a.z) < 2.8) || null;
      if (a.cat) { a.cat.fuss = time + 3.5; mood(a.cat, "heart", 2.4); }
    }
    if (a.cat && !a.cat.gone && a.cat.fuss > time) {
      a.face = Math.atan2(a.cat.x - a.x, a.cat.z - a.z);
      return { sit: 1, play: 0.7 };
    }
  }
}
// A guest's evening: check in, climb to a room, enjoy it, maybe see another.
function plan(a) {
  const steps = [], options = [], big = cast[a.kind].big;
  // A floor whose lift line is long gets no more guests until it clears.
  if (a.floor !== 1 || !long(1)) for (let i = 0; i < open; i++) if (!long(i) && free(i, big).length) options.push(i);
  const outside = a.floor === 1 && a.x < -4.7;
  a.wait = null;
  // The whale's guests wait on the landing until there is room inside, and
  // float home if it takes too long.
  if (a.sour) return void depart(a, true);
  if (outside && (!options.length || busyDock() >= DOCK)) {
    if ((a.asked = (a.asked || 0) + 1) > 6) return void depart(a);
    return void (a.steps = [{ rest: 2.5 + rand() * 2, stand: 1, tea: 0 }]);
  }
  a.visits = (a.visits || 0) + 1;
  let to = options[Math.floor(rand() * options.length)];
  if (a.visits === 1 && options.includes(3) && rand() < 0.7) to = 3;
  if (to == null || a.visits > 2 + rand() * 2) {
    if (a.floor !== 1) steps.push(...exitSeat(a), { ride: 1 });
    else if (a.visits < 3) {
      // Every seat is taken, so they have a cup down here and try again.
      const s = waitAt(a, 1);
      if (s) return void (a.steps = [walkTo(1, s.x, s.z), { rest: 6 + rand() * 6, tea: 1, stand: 1 }]);
    }
    // Two return tickets per sailing. Other guests use the street exit.
    if(!cast[a.kind].big && actors.filter(g=>!g.gone&&g.steps.some(t=>t.ferry)).length<2)
      steps.push({ferry:true});
    else steps.push(walkTo(1, 0, -6.4), { end: 1 });
  } else {
    const seats = free(to, big), s = seats.find(t=>t.custom&&t.chair)||seats.find(t=>t.custom)||seats[Math.floor(rand() * seats.length)];
    s.by = a;
    a.next = s;
    if (a.floor !== to) steps.push(...exitSeat(a), { ride: to });
    steps.push(...toSeat(to, s), { sit: s, rest: s.custom ? (s.chair?6:3)+rand()*3 : 9 + rand() * 14 });
  }
  a.steps = steps;
}
function exitSeat(a) {
  return [];
}
// Everyone standing still on this floor, and how close this walker can pass.
const standing = (a, blocked) => actors.flatMap((b) => (b !== a && !b.gone && !b.riding && !b.boating && (settled(b) || (blocked && b.pace<.25)) && Math.abs(b.y - a.y) < 1 ? [{ x: b.x, z: b.z, r: apart(a, b) - 0.06 }] : []));
// One stride towards a spot. Returns how long it has been since they got closer.
function stroll(a, s, x, z, v, dt) {
  // Plan a way around the furniture, and again if the crowd pushed them off it.
  const map = maps[a.floor ?? a.crew], key = x + "," + z, lost = s.way?.length && Math.hypot(s.way[0][0] - a.x, s.way[0][1] - a.z) > (s.leg || 0) + 0.7;
  // Held up for a while: look again, because the people in the way have changed.
  const again = s.key === key && time - (s.since ?? time) > 1.1 && time - (s.routed || 0) > 1.65;
  if (map && (s.key !== key || lost || again)) {
    s.late = again ? time - s.since + (s.late || 0) : 0;
    Object.assign(s, { key, way: route(map, a.x, a.z, x, z, standing(a,again), -0.05 - wide(a.kind)), best: 99, leg: null, routed: time });
  }
  while (s.way?.length > 1 && Math.hypot(s.way[0][0] - a.x, s.way[0][1] - a.z) < 0.3) { s.way.shift(); s.best = 99; s.leg = null; }
  const last = !s.way || s.way.length < 2;
  if (!last) [x, z] = s.way[0];
  const d = Math.hypot(x - a.x, z - a.z);
  s.leg ??= d;
  if (!(d > (s.best ?? 99) - 0.05)) { if (s.best !== 99) s.late = 0; Object.assign(s, { best: d, since: time }); }
  const late = time - s.since + (s.late || 0);
  // Held up: try approaching on the other side.
  if (late > 0.9 && time - Math.max(s.since, s.tried || 0) > 0.9) {
    s.tried = time;
    a.side = -(a.side || 1);
    a.turnaway = -(a.turnaway || 1);
  }
  a.detour=late>.45;
  // Behind somebody going the same way, match their pace instead of weaving.
  const way = steer(actors, a, x, z, dt, (px,pz)=>!map || space_at(map,px,pz)>=.2), m = Math.min(d, v * dt * a.throttle);
  a.x += Math.sin(way) * m;
  a.z += Math.cos(way) * m;
  if (a.pace > 0.3 || late < 0.3) a.face = way;
  return late;
}
const PATIENCE = 40;
// Goes home at once, in a puff. `cross` guests let you know why.
function depart(a, cross) {
  if (a.off) return;
  if (a.line) a.line.by = null;
  if (a.next?.by === a) a.next.by = null;
  if (a.seat) a.seat.by = null;
  Object.assign(a, { off: { t: 0, y: a.y, size: a.size }, line: null, next: null, seat: null, hold: false, cup: 0, steps: [], cross });
  if (cross) huff(a);
}
// They shake their head at you.
const huffy = (t) => (data.still ? 0 : 7 * Math.cos(t * 14));
function vanish(a, dt) {
  const o = a.off;
  o.t += dt;
  a.boating = 1;
  // Outside they float away. Indoors they are gone before they reach the ceiling.
  const up = a.floor === 1 && a.x < -4.7, wait = a.cross ? 1.3 : 0, k = Math.min(1, Math.max(0, o.t - wait) / (up ? 2.6 : 0.6));
  a.want = o.t < wait ? { bow: 0.35 } : { cheer: up && !a.cross ? 1 : 0 };
  if (o.t < wait) a.face += huffy(o.t) * dt;
  if (o.t >= wait) { a.face = up ? -Math.PI / 2 : a.face; a.y = o.y + k * k * (up ? 7 : 0.5); if (up) a.x -= dt * 2.2 * k; }
  a.size = o.size * (1 - k ** (up ? 4 : 2));
  if (k === 1) a.gone = true;
}
// Side chambers are separate from the lift. A resident visits the reachable
// pieces in their chamber, using local coordinates at the wing's scale.
function visitWing(a,dt){
 const w=a.wing,{items,plan}=w,{scale,mid}=plan,t=items[w.at];
 const x=(a.x-mid)/scale,z=a.z/scale;
 if(w.way?.length){
   const [tx,tz]=w.way[0],d=Math.hypot(tx-x,tz-z);
   a.face=Math.atan2(tx-x,tz-z);
   const f=Math.min(1,dt*1.3/Math.max(d,.001));
   a.x+=(tx-x)*f*scale;a.z+=(tz-z)*f*scale;a.want={walk:1};
   if(d<.06)w.way.shift();
   w.until=time+1;
   return;
 }
 if(!w.rest&&time>=w.until){
   w.rest=true;w.until=time+6;
   a.seat=t;t.by=a;
 }
 const sit=w.rest&&t.chair;
 a.face=sit?t.ry:Math.atan2(t.x-x,t.z-z);
 a.want=sit?{sit:1,sip:Math.sin(time)>0?1:0}:w.rest?{cheer:.6}:{};
 a.cup=!!sit;
 a.x=ease(a.x,mid+(sit?t.x:t.approach[0])*scale,dt);
 a.z=ease(a.z,(sit?t.z:t.approach[1])*scale,dt);
 a.y=ease(a.y,base[a.crew]+(sit?t.lift*scale:0),dt);
 if(w.rest&&time>=w.until){
   t.by=null;a.seat=null;w.rest=false;w.until=time+2;
   const next=(w.at+1)%items.length;
   if(next!==w.at){
     const way=route(plan.walk,...t.approach,...items[next].approach);
     let [u,v]=t.approach;
     const clear=way.every(([x,z])=>{
       const n=Math.ceil(Math.hypot(x-u,z-v)/.08);
       for(let i=1;i<=n;i++)if(space_at(plan.walk,u+(x-u)*i/n,v+(z-v)*i/n)<.12)return false;
       u=x;v=z;return true;
     });
     if(clear){w.at=next;w.way=[t.approach,...way]}
   }
 }
}
function act(a, dt) {
  const w = a.want;
  if (a.act === "rare") {
    const c = (time * 0.1 + a.seed) % 1;
    a.cup = 1;
    a.want = c < 0.14 ? { cheer: 1 } : c < 0.26 ? { bow: 1 } : c > 0.5 && c < 0.75 ? { sip: 1 } : {};
    return;
  }
  if (a.fuss > time && !a.steps.length) return void (a.want = { sit: 0.6, bow: 0.25 });
  if (a.act === "helper" && !a.steps.length) {
    if(a.helper && time>=a.visitAt){
      const options=(built[a.floor]?.userData.o.objects||[]).filter(t=>!t.by);
      a.visitAt=time+3;
      if(options.length){
        const target=options.find(t=>t.chair&&!t.serviced)||options.find(t=>!t.chair&&!t.serviced)||options[(a.rounds||0)%options.length];
        a.rounds=(a.rounds||0)+1;
        target.by=a;a.next=target;
        a.steps=[...toSeat(a.floor,target),{sit:target,rest:3.5},{...walkTo(a.floor,...a.station),back:true},{rest:4,pose:{work:1}}];
        return;
      }
    }
    // A busy crowd can push a helper away from their place.
    if (a.station && time > (a.homeAt || 0) && Math.hypot(a.station[0] - a.x, a.station[1] - a.z) > 0.7) {
      a.homeAt = time + 4;
      a.steps = [{ ...walkTo(a.floor, ...a.station), back: true }];
      return;
    }
    const c = (time * 0.13 + a.seed) % 1;
    a.want = c < 0.12 ? { cheer: 1 } : c < 0.2 ? { bow: 1 } : c > 0.6 ? { work: 0.7 } : {};
    return;
  }
  if(a.wing)return visitWing(a,dt);
  if (a.act === "watch") {
    a.want = { sit:a.seat?1:0,sip: (time * 0.11 + a.seed * 3) % 1 < 0.16 ? 1 : 0, cheer: data?.event?.kind === "festival" ? 1 : 0 };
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
        if (maps[a.crew]) [tx, tz] = nearby(maps[a.crew], tx, tz);
      }
      a.steps = [walkTo(null, tx, tz), { rest: 1.2 + rand() * 2.2, pose: a.act === "serve" && a.out ? { bow: 0.8, tray: 1 } : { tray: a.act === "serve" ? 1 : 0 } }];
    }
  } else if (!a.guest&&!a.helper) return;
  const s = a.steps[0];
  w.walk = 0;
  if (!s) return a.guest && plan(a);
  // Anyone who has got nowhere for this long gives up and goes home.
  if (a.guest && (s.go || s.line || s.ride != null) && !s.cup && time - (s.born ??= time) > PATIENCE) return depart(a);
  if (s.go) {
    const d = Math.hypot(s.go[0] - a.x, s.go[1] - a.z), v = a.speed * hurry(a) * (a.act === "serve" ? 0.8 : 1);
    if (s.floor != null) a.floor = s.floor;
    if(s.back && time-(s.born??=time)>10)return void a.steps.shift();
    if(s.target){
      if(s.target.by!==a||time-(s.born??=time)>12){
        if(s.target.by===a)s.target.by=null;
        a.next=null;a.steps.splice(0,2);return;
      }
      if(d<.2)return void a.steps.shift();
      stroll(a,s,...s.go,v,dt);a.want={walk:1};return;
    }
    // Corners can be cut, and close enough counts when somebody else is there.
    const corner = a.steps[1]?.go || a.steps[1]?.ride != null;
    if (d < (corner ? (a.bumped ? 0.8 : 0.25) : a.bumped ? 0.55 : 0.06) || taken(actors, a, ...s.go)) return void a.steps.shift();
    if (stroll(a, s, ...s.go, v, dt) > 6 && s.way.length < 2) return void a.steps.shift();
    a.want = { ...(a.act === "serve" ? { tray: 1 } : {}), walk: 1 };
  } else if (s.ride != null) ride(a, s, dt);
  else if (s.ferry) waitForBoat(a,s,dt);
  else if (s.end) leave(a);
  else if (s.rest != null) {
    if (!s.at) {
      // A reservation is not permission to cross another guest to sit down.
      // Wait for a clear approach. Release it if the aisle stays blocked.
      if (s.sit && (!s.sit.custom || s.sit.chair)) {
        const chair=s.sit, dx=chair.x-a.x, dz=chair.z-a.z;
        // Some chairs are beside the lift, so crossings under way count too.
        const blocked=actors.concat(landingSpace()).some(b=>{
          if(b===a||b.gone||b.boating||b.riding||Math.abs(a.y-b.y)>=1.1)return false;
          const t=Math.max(0,Math.min(1,((b.x-a.x)*dx+(b.z-a.z)*dz)/(dx*dx+dz*dz||1)));
          return Math.hypot(a.x+t*dx-b.x,a.z+t*dz-b.z)<apart(a,b)*.84;
        });
        if(blocked){
          a.want={};a.face=Math.atan2(dx,dz);
          if(time-(s.waiting??=time)>3){
            if(chair.by===a)chair.by=null;
            a.next=null;a.steps.shift();
          }
          return;
        }
      }
      s.at = time;
      // Something you put in the room caught their eye.
      if (s.sit?.custom && !s.sit.chair && a.guest) mood(a, ["heart", "star", "note"][s.sit.id % 3]);
      if (s.sit) {
        a.seat = s.sit;
        if(a.helper)s.sit.serviced=true;
        a.cup = !s.sit.soak&&(!s.sit.custom||s.sit.chair);
        a.lift = s.sit.custom?(s.sit.chair?s.sit.lift:0):(s.sit.y||.12);
      } else if (s.tea) a.cup = 1;
    }
    const p = time - s.at;
    if(s.sit?.custom&&!s.sit.chair){
      a.face=Math.atan2(s.sit.x-a.x,s.sit.z-a.z);
      a.want=a.helper?{work:1,bow:.2}:s.sit.id===2||s.sit.id===105?{bow:.65}:{cheer:.65};
    }else if (s.sit) {
      a.face = s.sit.ry;
      a.x = ease(a.x, s.sit.x, dt);
      a.z = ease(a.z, s.sit.z, dt);
      const c = (p * 0.16 + a.seed) % 1;
      const fan = a.floor === 8 && c > 0.7 && c < 0.85;
      a.want = (!a.helper && !s.sit.soak && !data.moment && habit(a, s, p)) || { sit: 1, sip: !s.sit.soak && c < 0.3 ? 1 : 0, cheer: fan ? 0.7 : 0 };
    } else a.want = s.pose || (s.tea ? { sip: (p * 0.2 + a.seed) % 1 < 0.4 ? 1 : 0 } : {});
    if (s.tea) a.want.sip = (p * 0.22 + a.seed) % 1 < 0.4 ? 1 : 0;
    if (s.stand) a.hold = true;
    // Nobody gets up while the line for the lift is long, unless they are in its way.
    if (p > s.rest && a.seat && !a.helper && long(a.floor) && reach(a) >= BESIDE) s.rest = p + 1 + rand();
    if (p > s.rest) {
      a.hold = false;
      const deep = a.seat?.chair?a.seat.approach:a.seat?.soak && nearby(maps[a.floor], a.x, a.z);
      if (a.seat) {
        a.seat.by = null;
        a.next=null;
        a.seat = null;
        if (!a.helper&&rand() < 0.75) coin(a.x, base[a.floor] + 1.9, a.z, a.floor);
      }
      a.cup = 0;
      a.lift = 0;
      a.steps.shift();
      if (deep) a.steps.unshift({ hop: deep, t: 0, x: a.x, z: a.z });
    }
  } else if (s.hop) {
    // Out of the bath and over the rim.
    const spot = { x: s.hop[0], y: base[a.floor], z: s.hop[1], kind: a.kind };
    // Wait at the rim while somebody is walking past.
    if (s.t < 0.42 || !actors.some((b) => b !== a && !b.gone && !b.boating && !b.riding && touching(spot, b, 0.8))) s.t += dt;
    const k = Math.min(1, s.t / 0.6);
    a.x = s.x + (s.hop[0] - s.x) * k;
    a.z = s.z + (s.hop[1] - s.z) * k;
    a.y = base[a.floor] + 0.5 * (1 - k) + 0.6 * Math.sin(k * Math.PI);
    a.boating = k < 1 ? 1 : 0;
    if (k === 1) { a.was = [a.x, a.z]; a.steps.shift(); }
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
    // Approach the counter from either side if the exact queue mark is occupied.
    const served = !n && d < .85 && time - s.at > 1.2;
    a.hold = (served || d <= (a.hold ? 0.44 : 0.19)) && "line";
    if (!a.hold) {
      if (s.to !== s.line) Object.assign(s, { to: s.line, best: 99, at: time, born: time });
      stroll(a, s, s.line.x, s.line.z, a.speed * hurry(a), dt);
      a.want = { walk: 1 };
      if (d > 0.85) s.at = time;
    } else {
      a.face = 2.4;
      a.want = { bow: n === 0 && time - s.at < 0.9 ? 1 : 0 };
      // The desk clears guests faster when the rooms upstairs keep up.
      if (n === 0 && !long(1) && time - s.at > 1.6 + 3.5 * (data?.queue || 0)) {
        s.line.by = null;
        a.line = null;
        a.hold = false;
        a.steps.shift();
        if (rand() < 0.5) coin(a.x, base[1] + 1.9, a.z, 1);
      }
    }
  }
}
// Nobody dawdles in the entry hall or on the landing.
const hurry = (a) => (a.guest && a.floor === 1 ? 1.6 : 1);
function ride(a, s, dt) {
  // Step into a teacup, float up the outside of the tower, step out.
  if (!s.cup) {
    const n = lines[a.floor]?.indexOf(a) ?? -1;
    const up = base[s.ride] > a.y, cup = cups.find(c=>!c.by);
    const lift = n===0 && cup && (up || cups.filter(c=>c.by&&!c.up).length<cups.length-2) && !cups.some(c=>c.by && c.up===up && Math.abs(c.y-a.y)<GAP);
    const clear = lift && !landingBusy(a.floor,a) && (landed[a.floor]==="in" || !incoming(a.floor));
    // A busy lift may never leave a gap by itself. Whoever has been first in
    // line for a while asks passing cups to hold short. They ask in turns, so a
    // blocked landing can't stop everyone else.
    if(!n && cup && reach(a)<1.95 && (time-(s.asked??=time))%(2*HAIL)>HAIL)hails[up][a.floor]=time;
    // Asks for the next turn while someone else is still stepping out.
    if(lift && reach(a)<1.95)ready[a.floor]=time;
    const [lx,lz] = !n ? (clear ? [4.42,-.68] : [3.6,-1.95])
      : n<0 ? [4.1,-1.08] : lineSpot(a.floor,n-1);
    const off=Math.hypot(lx-a.x,lz-a.z);
    a.hold = off < (a.hold ? .38 : .16) && "line";
    if(!a.hold){
      stroll(a,s,lx,lz,a.speed*hurry(a),dt);
      a.want={walk:1};
    }else{
      a.face=Math.PI/2;
      a.want={};
    }
    if(!clear || off>1.95)return;
    if(!safeCrossing(a,a.x,a.z,LIFT,up?-.55:DOWN,a.floor)){
      // Held up by people walking past: ask for the way to be kept clear.
      if(time-s.asked>HAIL)s.clearing=time;
      return;
    }
    landed[a.floor]="out";
    s.cup = Object.assign(cup, { by: a, y: a.y, up });
    Object.assign(s, { t: 0, from: a.y, x: a.x, z: a.z, last: 0.36 + 0.15 * Math.hypot(a.x - LIFT, a.z) });
    a.hold = false;
  }
  const c = s.cup, to = base[s.ride];
  s.t += dt;
  const lane = c.up ? -0.55 : DOWN;
  if (s.t < s.last + 0.2) {
    const k = Math.min(1, s.t / s.last);
    a.x = s.x + (LIFT - s.x) * k;
    a.z = s.z + (lane - s.z) * k;
    a.y = s.from + 0.2 * k + Math.sin(k * Math.PI) * (0.55 + s.last * 1.05);
    a.face = Math.PI / 2;
    c.y = s.from;
    a.want = { walk: k < 1 ? 0.6 : 0 };
  } else if (Math.abs(c.y - to) > 0.02) {
    const v = Math.min(4.8, 0.65 + Math.min(Math.abs(c.y - to), Math.abs(c.y - s.from) + 0.15) * 2.4);
    const way = Math.sign(to - c.y);
    let step = Math.min(Math.abs(to - c.y), v * dt);
    for (const o of cups) if (o !== c && o.by && o.up === c.up && (o.y - c.y) * way > 0) step = Math.max(0, Math.min(step, Math.abs(o.y - c.y) - GAP + 0.1));
    hails[c.up].forEach((t,i)=>{
      const ahead=(base[i]-c.y)*way;
      if(i!==s.ride && time-t<.1 && ahead>=GAP)step=Math.min(step,ahead-GAP);
    });
    // A descending passenger uses the outer rope and crosses the inner one.
    if(c.up)for(const other of cups){
      const trip=other.by?.steps[0];
      if(!trip||other.up||(!trip.out&&trip.t>=trip.last+.2))continue;
      const ahead=(other.y-c.y)*way;
      if(ahead>0)step=Math.min(step,Math.max(0,ahead-2.15));
    }
    c.y += way * step;
    a.y = c.y + 0.2;
    a.x = LIFT + 0.05 * Math.sin(time * 1.7);
    a.face = 0.2;
    a.want = {};
    s.off = 0;
  } else if (!s.out && !(s.out = stepOut(a, s.ride, lane, (s.held = (s.held || 0) + dt)))) {
    // Stay in the cup until there is room to step out.
    a.want = {};
  } else {
    const [ox,oz]=s.out, far=Math.hypot(ox-LIFT,oz-lane);
    const k=Math.min(1,(s.off+=dt)/(.34+.14*far));
    a.x=LIFT+(ox-LIFT)*k;
    a.z=lane+(oz-lane)*k;
    a.y=to+.2*(1-k)+Math.sin(k*Math.PI)*(.48+.38*far);
    a.face = Math.atan2(ox - LIFT, oz - lane);
    a.want = { walk: 0.6 };
    if (k === 1) {
      a.y = to;
      a.floor = s.ride;
      a.was = [a.x, a.z];
      c.by = null;
      a.steps.shift();
    }
  }
  a.riding = !!(a.steps[0] === s);
}
// Check the whole crossing, including both ends. The opposite lift lane
// stays clear while a passenger crosses in front of it.
function safeCrossing(a,x,z,tx,tz,floor){
  const dx=tx-x,dz=tz-z;
  if(Math.max(z,tz)>0 && cups.some(c=>c.up&&c.by&&c.by!==a&&c.y-base[floor]>-1.4&&c.y-base[floor]<2.8))return false;
  return !actors.some(b=>{
    if(b===a||b.gone||Math.abs(b.y-base[floor])>1.2)return false;
    const near=(p)=>{
      const t=Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz||1)));
      return Math.hypot(p.x-x-t*dx,p.z-z-t*dz)<apart(a,b)*.93;
    };
    // Someone sitting down is about to be in their chair.
    const chair=(b.guest||b.helper)&&b.seat&&(!b.seat.custom||b.seat.chair)&&b.seat;
    return near(b)||(!!chair&&near(chair));
  });
}
const OUT = [[4.76,-.62],[4.76,-1.4],[4.5,-.68],[4.5,-1.4],[4.35,-2.65],[3.55,-1.6],[3.5,-.7]];
function stepOut(a,floor,lane,held){
  if(landingBusy(floor,a)||(landed[floor]==="in"&&held<4&&time-ready[floor]<.2))return null;
  const map=maps[floor];
  const out=OUT.find(([x,z])=>(!map||space_at(map,x,z)>=.2)&&safeCrossing(a,LIFT,lane,x,z,floor));
  if(out)landed[floor]="in";
  return out||null;
}
// Reserve landing space before the cup opens. Walkers can still leave
// the reserved spot, but cannot step into the path of a passenger in flight.
function landingSpace() {
  const gates=[];
  // Guard the length of the crossing, not just the final footprint. A
  // diagonal jump can pass close to another walker before it reaches shore.
  function reserve(a,floor,x,z,tx,tz,owner) {
    const count=Math.ceil(Math.hypot(tx-x,tz-z)/.42);
    for(let i=0;i<=count;i++){
      const k=i/Math.max(1,count);
      gates.push({x:x+k*(tx-x),z:z+k*(tz-z),y:base[floor],act:"watch",kind:a.kind,seed:-1-floor,owner});
    }
  }
  // Whoever is about to board gets the same, in turns.
  lines.forEach(([a],floor)=>{
    const s=a?.steps[0];
    if(s && !s.cup && time-s.clearing<.1 && (time-s.asked)%2.5<1.5)reserve(a,floor,a.x,a.z,LIFT,base[s.ride]>a.y?-.55:DOWN,a);
  });
  for(const c of cups){
    const passenger=c.by, trip=passenger?.steps[0];
    if(!trip)continue;
    const boarding=trip.t<trip.last;
    const floor=boarding?passenger.floor:trip.ride;
    if(!boarding&&!trip.out&&(Math.abs(c.y-base[floor])>1.15 || (landed[floor]==="in"&&time-ready[floor]<.2&&!(trip.held>=4))))continue;
    // Holding the spot can wedge someone against the furniture, right where the
    // cup needs them gone. Let go for a moment, so they can walk off.
    if(!boarding&&!trip.out&&trip.held%2.5>1.5)continue;
    const [x,z]=boarding?[trip.x,trip.z]:trip.out||OUT[0];
    reserve(passenger,floor,x,z,LIFT,c.up?-.55:DOWN);
  }
  // Keep the gangway clear until both feet are on the pier. Departing
  // passengers use the other end of the berth and wait for the last arrival.
  for(const boat of boats){
    const trip=boat.transfer;
    if(trip)reserve(trip.guest,1,trip.x,trip.z,trip.tx,trip.tz);
  }
  return gates;
}
// Teacup lift.
const GAP = 2.55, DOWN = 1.35;
const cupGeo = (() => { const k = new Kit(); gondola(k);
 if(house===3){
 for(let i=0;i<7;i++){const a=i*6.283/7;k.ball(.9*Math.cos(a),.64,.9*Math.sin(a),.09,.12,.09,0x9fffff,{g:1})}
 k.ring(0,.24,-.05,.92,.032,0xffe38e,{rx:.34,g:.82})}return k.geometry(); })(), cupMat = toon();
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
const pierQueue=[];
const seatX = i => pier[0]+1.05-i*1.05;
function waitForBoat(a,s,dt){
  // Tired of waiting for a boat, they float home instead.
  if(time-(s.sinceBoat??=time)>PATIENCE)return depart(a);
  if(!pierQueue.includes(a)&&a.x< -5.1)pierQueue.push(a);
  const n=pierQueue.indexOf(a);
  const boarding=boats.some(b=>b.t>=8&&b.t<11.5&&(b.transfer?.inbound===false||b.crew[2]?.returning));
  const x=n<0?-6.1:seatX(Math.max(1,2-n-Number(boarding))),z=n<0?-2.2:-.85;
  if(Math.hypot(a.x-x,a.z-z)<.22){
    a.hold="line";a.want={};a.face=0;
  }else{
    a.hold=false;stroll(a,s,x,z,a.speed*hurry(a),dt);a.want={walk:1};
  }
}
function transferBoat(b,dt){
  const trip=b.transfer;
  if(!trip)return;
  const {guest:g,inbound,x,z,tx,tz,seat}=trip;
  const t=Math.min(1,trip.t+=dt/.76), f=t*t*(3-2*t);
  g.x=x+(tx-x)*f;g.z=z+(tz-z)*f;
  g.y=base[1]+.24*(inbound?1-f:f)+.32*Math.sin(t*Math.PI);
  g.face=Math.atan2(tx-x,tz-z);
  g.want={walk:1};
  if(t<1)return;
  b.transfer=null;
  g.crossing=null;
  if(inbound){
    b.crew[seat]=null;
    g.boating=0;g.vessel=false;g.floor=1;
    const spot=built[1]?.userData.o.queue.find(q=>!q.by);
    if(spot){spot.by=g;g.line=spot;g.steps.push({line:spot,at:time})}
  }else{
    b.crew[seat]=g;g.returning=true;
  }
}
function servePier(b,dt){
  if(b.transfer)return transferBoat(b,dt);
  // Empty the boat from the bow before taking anyone home from the stern.
  const seat=b.crew.findIndex(g=>g&&!g.sour&&!g.returning);
  if(seat>=0){
    const g=b.crew[seat],tx=seatX(0)+.1,tz=-.76;
    if(!safePier(g,g.x,g.z,tx,tz))return;
    g.crossing="off";
    b.transfer={guest:g,inbound:true,seat,x:g.x,z:g.z,tx,tz,t:0};
    return;
  }
  const g=pierQueue[0];
  if(!g||b.crew.some(p=>p?.sour))return;
  const slot=[2,1].find(i=>!b.crew[i]);
  if(slot==null)return;
  const tx=seatX(slot),tz=pier[2];
  if(Math.hypot(g.x-tx,g.z+.85)>.68||!safePier(g,g.x,g.z,tx,tz))return;
  pierQueue.shift();
  g.boating=1;g.vessel=true;g.hold=false;g.steps=[];g.crossing="on";
  b.transfer={guest:g,inbound:false,seat:slot,x:g.x,z:g.z,tx,tz,t:0};
}
function safePier(g,x,z,tx,tz){
  const dx=tx-x,dz=tz-z;
  return !actors.some(a=>{
    if(a===g||a.gone||Math.abs(a.y-base[1])>1.25)return false;
    const k=Math.max(0,Math.min(1,((a.x-x)*dx+(a.z-z)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(a.x-x-k*dx,a.z-z-k*dz)<apart(g,a)*.91;
  });
}
function sail(b, dt) {
  const crowded = actors.filter((a) => a.guest).length;
  const fast = Math.min(1.6, 0.5 + (data?.flow || 0) * 0.55);
  if (b.t < 0 && b.t + dt * fast >= 0 && ((visit ? visit.t < COME + STAY : whaleDue()) || boats.some(o=>o!==b&&o.t>=0&&o.t<8.5)))return;
  // The next ferry holds offshore until the previous hull has cleared the berth.
  if(b.t>=0&&b.t<3&&b.t+dt>=3&&boats.some(o=>o!==b&&o.t>=3&&o.t<13.8))return;
  const unloading=b.crew.some(g=>g&&!g.sour&&!g.returning);
  // Give the next person time to advance one place. A boarding window
  // starts once the last arrival clears the gangway, even on a full boat.
  if(b.t>=8.15&&b.t<11.5&&!unloading&&!b.transfer&&!b.boardUntil){
    b.boardUntil=time+1.8;
  }
  const waiting=!!pierQueue.length && time<b.boardUntil && !b.crew[1]?.returning && !b.crew.some(g=>g?.sour);
  if(!(b.t>=11.45 && b.t<11.5 && (unloading||b.transfer||waiting))) b.t+=dt*(b.t<0?fast:1);
  const t=b.t,m=b.mesh;
  m.visible=t>0;
  if(t<0)return;
  if (!b.loaded) {
    b.loaded = 1;
    b.boardUntil=0;
    const room = Math.max(0, Math.min(limit() - crowded, DOCK + 2 - busyDock())), n = Math.min(room, 1 + Math.floor(rand() * 2.4 + (data?.flow || 0) * 0.5), 3);
    const allowed = data?.kinds?.length ? data.kinds : [1, 2, 4];
    const who = Array.from({ length: n }, () => guests[allowed[Math.floor(rand() * allowed.length)]]), big = who.find((k) => cast[k].big);
    // Big guests need the boat to themselves.
    b.crew = (big ? [big] : who).map((k) => join(k, 0, 0, 0, { guest: 1, floor: 1, boating: 1, vessel:true, outside: 1, sour: rand() < (data.leaving || 0) }));
  }
  let x, y, z, a;
  if (t < 8) {
    const k = 1 - Math.pow(1 - t / 8, 2.2);
    x = -26 + (pier[0] + 26) * k; y = pier[1] + 7 * (1 - k) * (1 - k); z = 9 * (1 - k) + pier[2]; a = 0.35 * (1 - k);
  } else if (t < 11.5) [x, y, z, a] = [...pier, 0];
  else {
    const k = Math.pow((t - 11.5) / 8, 1.8);
    x = pier[0] - 20 * k; y = pier[1] + 9 * k; z = pier[2] + 20 * Math.sqrt(k); a = Math.min(2.4, k * 9);
    if (k > 1) { for (const g of b.crew) if(g)g.gone=true; b.crew=[];b.t = -2 - rand() * 5; b.loaded = 0;return; }
  }
  y += 0.09 * Math.sin(time * 1.3 + b.t * 0.1);
  m.position.set(x, y, z);
  m.rotation.set(0.04 * Math.sin(time * 1.1), a, 0.05 * Math.sin(time * 0.9));
  b.crew.forEach((g, i) => {
    if (!g||g.crossing) return;
    const off = 1.05 - i * 1.05, c = Math.cos(a), s = Math.sin(a);
    g.x = x + off * c; g.z = z - off * s; g.y = y - 0.06; g.face = a + 0.5; g.ry = g.face;
    g.want = { sit: cast[g.kind].big ? 0 : 0.6 };
    if (t > 8.4 + i * 0.8 && g.sour) {
      // The line is full, so they stay in the boat and go home.
      huff(g);
      g.want.bow = t < 11 ? 0.3 : 0;
      if (t < 11) g.face = g.ry = a + 0.5 + 0.45 * Math.sin(t * 14) * (data.still ? 0 : 1);
    }
  });
  if(t>=8.15&&t<11.5)servePier(b,dt);
}
const limit = () => Math.min(56, 6 + open * 5);
// Now and then the whale comes down to the landing with a crowd on board.
const COME = 9, STAY = 12, PARTY = 18, HOVER = [[-20.5, 5.6, 3.5], [-21, 5.2, 7], [-22, 5.2, 8],[-22,5.2,8]][house];
let visit = null, due = 22;
const whaleDue = () => due <= 0 && open > 1 && !data.still && !queue.length && !data.moment;
function crowdIn(dt) {
  if (!visit) {
    due -= dt;
    // Boats at the landing leave first.
    if (!whaleDue() || boats.some((b) => b.t >= 0 && b.t < 11.5)) return;
    visit = { t: 0, crew: [], n: Math.max(8, Math.min(PARTY, 76 - actors.filter((a) => a.guest).length)) };
    send({ type: "whale" });
  }
  const v = visit;
  v.t += dt;
  const allowed = (data.kinds?.length ? data.kinds : [1, 2, 4]).filter((k) => !cast[guests[k]].big), party = allowed.length ? allowed : [1, 2, 4];
  while (v.crew.length < v.n && v.t > COME + 0.3 + v.crew.length * 0.45) {
    const i = v.crew.length, from = [beast.position.x + 5 - (i % 6) * 1.9, beast.position.y - 3.4, beast.position.z + (i % 2 ? 0.6 : -0.6)];
    // Each one floats down to a spot of their own on the landing.
    const to = [-5.6 - (i % 6) * 0.96, -2.12 - (2 - (Math.floor(i / 6) % 3)) * 0.94];
    v.crew.push(join(guests[party[Math.floor(rand() * party.length)]], ...from, { guest: 1, floor: 1, boating: 1, outside: 1, fall: { t: 0, from, to, nth: (i % 6) * 3 + 2 - Math.floor(i / 6), last: time + (v.n - i) * 0.95 + 3.4 }, visits: 0 }));
  }
  if (v.t > COME * 2 + STAY) {
    visit = null;
    due = 80 + rand() * 25;
  }
}
// Leaks, tips, lanterns and tea are done up close. From further away they are small
// and faded, and a tap only leads to them. Those `indoors` also need the open front.
const upclose = (indoors) => look.zoom >= 0.65 && (!indoors || (!shut && facing() > 0.35));
const lead_to = (task, room) => send({ type: "goto", task, room });
const fade = (indoors) => (p) => p.el.classList.toggle("far", !upclose(indoors));
// The whale's guests carry a coin until you greet them. A button in the app
// greets them too, so as many are thanked here as tips have been taken.
let party = [], tag = 0;
function tips() {
  if (visit) party = visit.crew;
  const left = data.tips || 0, list = party.filter((a) => !a.gone && !a.greeted), taken = party.filter((a) => a.greeted).length;
  if (left) for (const a of list.slice(0, Math.max(0, PARTY - left - taken))) thank(a);
  if (left && !data.photo) for (const a of list) if (!a.greeted) Object.assign(pin("t" + (a.tag ||= ++tag), "tip", "<i></i>", a.x, a.y + 1.75, a.z, () => {
    if (!upclose()) return lead_to("whale", 1);
    thank(a);
    send({ type: "greet" });
  }), { follow: a, move: fade() });
  for (const [id, p] of pins) if (p.follow && (p.follow.greeted || p.follow.gone || !left)) {
    p.el.remove();
    pins.delete(id);
  }
}
function thank(a) {
  a.greeted = true;
  a.joy = time + 1.2;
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
  a.sour = rand() < (data.leaving || 0); // no room for them, once they have looked around
  // Everyone waits for the last one down, then the front of the crowd goes in first.
  a.hold = true;
  a.steps = [{ rest: Math.max(0.3, f.last - time) + f.nth * 0.35, pose: { cheer: 0.5 } }];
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
  for (const t of treats) {
    vec.set(t.x, t.y, t.z).project(cam);
    t.sx = ((vec.x + 1) / 2) * innerWidth;
    t.sy = ((1 - vec.y) / 2) * innerHeight;
  }
  for (const [id, p] of pins) {
    if (p.until && time > p.until) {
      p.el.remove();
      pins.delete(id);
      continue;
    }
    if(id==="find"&&trinket){
 const k=trinket.userData.kind
 if(k===1||k===5){trinket.position.x=data.still?-1.5:Math.sin(time*.9)*2.45;p.x=trinket.position.x}
 }
    if (p.move) p.move(p);
    if (p.at) [p.x, p.y, p.z] = [p.at.x, p.at.y + 1.5, p.at.z];
    if (p.follow) [p.x, p.y, p.z] = [p.follow.x, p.follow.y + 1.75, p.follow.z];
    vec.set(p.x, p.y, p.z).project(cam);
    const x = ((vec.x + 1) / 2) * innerWidth, y = ((1 - vec.y) / 2) * innerHeight;
    p.sx = x;
    p.sy = y;
    p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    // Signs are drawn over the scene, so they fade while a lantern passes.
    if (p.cls === "coin" || p.cls?.startsWith("sign")) {
      const behind = treats.some((t) => Math.abs(t.sx - x) < 110 && t.sy > y - 80 && t.sy < y + 50);
      p.el.style.opacity = behind ? 0 : "";
      p.el.style.pointerEvents = behind ? "none" : "";
    }
    p.el.style.visibility = p.hide || y < -60 || y > innerHeight + 80 || (!p.around && facing() < 0.35) ? "hidden" : "";
  }
}
let coins = 0;
function coin(x, y, z, floor) {
  const text = data?.pay?.[floor];
  if (!text || shut || facing() < 0.35 || Math.abs(y - look.y) > 13 || pins.size > 26) return;
  pin("c" + ++coins, "coin", "<span>+" + text + "</span>", x, y, z).until = time + 1.5;
}
// --- Glowing things to tap ---------------------------------------------------
// Festival lanterns, and the tea an honored guest is asking for.
const treat = (draw, color, size) => {
  const k = new Kit(true), group = new T.Group();
  draw(k);
  const body = new T.Mesh(k.geometry(), toon(false, false, true)), light = halo(color, size);
  body.material.uniforms.uLamps.value[0].set(0, 0, 0, 0);
  group.add(body, light);
  group.visible = false;
  scene.add(group);
  return { group, body, light };
};
const paper = (k, red) => {
  const c = red ? 0xff8f5e : 0xffcf7a;
  k.with({ out: 1 }, () => {
    k.lathe(0, 0, 0, [[0.3, -0.52], [0.5, -0.3], [0.58, 0], [0.5, 0.3], [0.3, 0.52]], c, { t: "paper", uv: [1, 1], g: 0.95, seg: 24 });
    for (let i = -2; i <= 2; i++) k.ring(0, i * 0.19, 0, 0.585 * Math.cos(i * 0.36), 0.014, 0xa5302b);
    for (const y of [0.5, -0.6]) k.cyl(0, y, 0, 0.32, 0.1, 0x4b2a26);
    k.ring(0, 0.61, 0, 0.32, 0.03, 0xe3b04e);
    k.ring(0, -0.6, 0, 0.32, 0.03, 0xe3b04e);
    k.tube([[-0.24, 0.6, 0], [0, 0.98, 0], [0.24, 0.6, 0]], 0.022, 0x4b2a26);
    k.ball(0, -0.72, 0, 0.08, 0.08, 0.08, 0xe3b04e);
    k.cyl(0, -1.22, 0, 0.09, 0.46, 0xc2412f, { r2: 0.04 });
  });
};
const floats = Array.from({ length: 10 }, (_, i) => treat((k) => paper(k, i % 2), i % 2 ? 0xff8a50 : 0xffc060, 5));
const wish = treat((k) => k.with({ out: 1 }, () => {
  // A porcelain cup on its saucer, full of glowing tea.
  k.lathe(0, 0, 0, [[0.2, 0], [0.24, 0.05], [0.42, 0.2], [0.5, 0.46], [0.52, 0.56]], 0xfff1d2, { two: 1, g: 0.25, seg: 26 });
  k.disc(0, 0.46, 0, 0.47, 0xffb84a, { g: 1 });
  k.ring(0, 0.56, 0, 0.52, 0.025, 0xe3b04e, { g: 0.4 });
  k.ring(0, 0.22, 0, 0.445, 0.02, 0x2f7d80);
  k.lathe(0, -0.07, 0, [[0.3, 0], [0.7, 0.05], [0.78, 0.12]], 0xfff1d2, { two: 1, g: 0.15 });
  k.ring(0, 0.05, 0, 0.77, 0.022, 0xe3b04e, { g: 0.4 });
  k.tube([[0.48, 0.44, 0], [0.76, 0.42, 0], [0.72, 0.16, 0], [0.42, 0.18, 0]], 0.045, 0xfff1d2, { g: 0.2 });
  for (const [x, r] of [[-0.16, 0], [0.12, 1.2]]) k.tube([[x, 0.62, r * 0.05], [x + 0.09, 0.78, 0], [x - 0.07, 0.94, 0], [x + 0.05, 1.12, 0]], 0.026, 0xfff6e0, { g: 0.9 });
}), 0xffd070, 4.6);
const treats = [];
// The part of the screen no menu covers, in pixels from the top left.
function clearing(edge) {
  const c = data.clear || data.inset || {}, l = (c.left || 0) + edge, r = innerWidth - (c.right || 0) - edge, t = (c.top || 0) + edge, b = innerHeight - (c.bottom || 0) - edge;
  const to = [l, Math.max(l, r), Math.min(t, Math.max(edge, b)), Math.max(edge, b)], ease = data.still || !yard ? 1 : 1 - Math.exp((yard.at - time) * 5);
  // Lanterns glide over when a menu opens, rather than jumping.
  yard = { at: time, to: yard ? yard.to.map((v, i) => v + (to[i] - v) * ease) : to };
  return yard.to;
}
let yard = null;
// The point under a pixel, `far` in front of the camera.
function under(px, py, far) {
  vec.set((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2, 0.5).unproject(cam).sub(cam.position);
  return vec.multiplyScalar(far / vec.dot(ahead)).add(cam.position);
}
const ahead = new T.Vector3();
// --- Leaks ---------------------------------------------------------------------
// Boards sagging from the ceiling around a ragged hole, water falling through it,
// and a pail that catches most of it.
const wet = 0x7fc4dc;
const part = (draw) => {
  const k = new Kit(true);
  draw(k);
  const m = new T.Mesh(k.geometry(), toon(false, true));
  for (let i = 0; i < 2; i++) m.material.uniforms.uLamps.value[i].set(0, 0, 0, 0);
  m.material.uniforms.uFade.value = 1.08;
  return m;
};
const rag = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * 6.283, d = i % 2 ? 0.6 : 0.95 + 0.18 * Math.sin(i * 5); return [Math.cos(a) * d * 0.62, Math.sin(a) * d * 0.36]; });
const leaks = Array.from({ length: 4 }, (_, n) => {
  const group = new T.Group(), splash = [], drops = [];
  const roof = part((k) => {
    // The boards tip toward you, so the hole can be seen from the front.
    for (let i = -2; i <= 2; i++) k.box(i * 0.37, -0.1 - 0.05 * (i % 2), 0, 0.35, 0.95 + 0.16 * ((i + n) % 2 ? 1 : -1), 0.07, i % 2 ? 0x8a6544 : 0xa27a50, { t: "pale", rz: 0.03 * i });
    k.cut(0, 0.36, 0.075, rag.map(([a, b]) => [a * 1.22, b * 1.25]), 0.02, 0xd8b98c, { smooth: false });
    k.cut(0, 0.36, 0.1, rag, 0.02, 0x141826, { smooth: false });
    for (const [x, y, t] of [[-0.62, 0.2, 0.5], [0.6, 0.55, -0.6], [0.35, 0.02, 0.25]]) k.box(x, y, 0.12, 0.07, 0.34, 0.03, 0x6b4a34, { rz: t });
    // Damp running down from the hole.
    for (const [x, l] of [[-0.24, 0.42], [0.02, 0.6], [0.26, 0.34]]) k.box(x, 0.2 - l, 0.1, 0.055, l, 0.02, wet, { g: 0.35 });
  });
  roof.rotation.x = 0.42;
  const fixed = part((k) => {
    for (const [y, t] of [[0.5, 0.18], [0.3, -0.16], [0.12, 0.08]]) {
      k.box(0, y - 0.09, 0.16, 1.7, 0.19, 0.06, 0xd9a566, { t: "pale", rz: t });
      for (const a of [-0.7, 0.7]) k.ball(a, y + a * t, 0.23, 0.04, 0.04, 0.02, 0x4b2a26, { seg: 6 });
    }
  });
  fixed.rotation.x = 0.42;
  const pail = part((k) => {
    k.lathe(0, 0, 0, [[0.3, 0], [0.36, 0.28], [0.41, 0.56], [0.42, 0.6]], 0xb98552, { t: "pale", two: 1, seg: 18 });
    for (const [y, r] of [[0.12, 0.335], [0.46, 0.4]]) k.ring(0, y, 0, r, 0.028, 0xe3b04e);
    k.tube([[-0.42, 0.56, 0], [-0.3, 0.78, 0.2], [0, 0.86, 0.28], [0.3, 0.78, 0.2], [0.42, 0.56, 0]], 0.022, 0x4b2a26);
    k.disc(0, 0.51, 0, 0.38, wet, { liquid: 1, uv: [0.5, 0.5], g: 0.25 });
    // Drips that missed.
    k.disc(0.36, 0.014, 0.16, 0.52, wet, { rz2: 0.2, g: 0.3 });
    k.disc(-0.52, 0.012, 0.1, 0.24, wet, { rz2: 0.11, g: 0.3 });
  });
  const drop = part((k) => k.lathe(0, 0, 0, [[0.001, -0.1], [0.075, -0.04], [0.07, 0.04], [0.02, 0.16], [0.001, 0.24]], 0xb9e6f2, { g: 0.55, seg: 10 }));
  const bead = part((k) => k.ball(0, 0, 0, 0.045, 0.045, 0.045, 0xc6ecf6, { g: 0.55, seg: 7 }));
  for (let i = 0; i < 5; i++) drops.push(i ? drop.clone() : drop);
  for (let i = 0; i < 5; i++) splash.push(i ? bead.clone() : bead);
  const light = halo(0x7fd0f0, 2.6);
  light.position.set(0, 0.55, 0);
  group.add(roof, fixed, pail, light, ...drops, ...splash);
  group.visible = false;
  scene.add(group);
  return { group, roof, fixed, pail, light, drops, splash, id: 0, mended: 0 };
});
const mine = (s) => leaks.find((l) => l.id === s.id);
function drip() {
  const spots = data?.event?.kind === "storm" ? data.event.spots : [];
  for (const l of leaks) if (l.id && !spots.some((s) => s.id === l.id)) {
    // A leak you patched keeps its new boards on show for a moment.
    if (l.tapped && !l.mended) l.mended = time;
    if (!l.mended || time - l.mended > 1.8) Object.assign(l, { id: 0, low: 0, mended: 0, tapped: 0 });
  }
  for (const s of spots) if (!mine(s) && built[s.room]) {
    const l = leaks.find((o) => !o.id);
    if (!l) continue;
    // The pail stands at the front, clear of the furniture. The hall's ceiling is
    // too high to see, so its first leak is under the lowest balcony on the left.
    const low = s.room === 3 && !leaks.some((o) => o.id && o.low) && space_at(maps[3], -3.95, -0.5) > 0.2;
    const x = low ? -3.95 : nearby(maps[s.room], s.x, -0.62, 0.3)[0];
    Object.assign(l, { id: s.id, room: s.room, x, z: -0.5, high: low ? 2.55 : HEIGHTS[s.room] - 1.35, low, tapped: 0, mended: 0 });
    l.roof.scale.setScalar(low ? 0.7 : 1);
    l.group.position.set(x, base[s.room], l.z);
    l.roof.position.y = l.fixed.position.y = l.high;
  }
  for (const l of leaks) {
    l.group.visible = !!l.id && !data?.photo && !closed(l.room) && facing() > 0.1;
    if (!l.group.visible) continue;
    const s = l.mended ? Math.min(1, (time - l.mended) * 5) : 0, p = data.still ? 0.5 : (0.5 + 0.5 * Math.sin(time * 2.6 + l.id)) ** 1.6, fall = l.high + (l.low ? 0.1 : 0.15);
    l.fixed.visible = !!l.mended;
    l.fixed.scale.setScalar((l.low ? 0.7 : 1) * (data.still ? 1 : s + 0.35 * Math.sin(s * Math.PI)));
    l.light.material.uniforms.uPulse.value = l.mended ? 0 : (0.1 + 0.8 * p) * (upclose(true) ? 1 : 0);
    l.drops.forEach((d, i) => {
      // Each one hangs, lets go and falls faster and faster.
      const k = data.still ? 0.3 + 0.17 * i : (time * 0.85 + i / 5 + l.id * 0.13) % 1, u = Math.max(0, (k - 0.22) / 0.78);
      d.visible = !l.mended;
      d.position.set(0.02 * Math.sin(i * 9), fall - (fall - 0.55) * u * u, 0.12);
      d.scale.set(1, 1 + u * 0.9, 1).multiplyScalar(Math.min(1, k * 5));
    });
    const hit = (time * 4.25 + l.id * 0.65) % 1;
    l.splash.forEach((b, i) => {
      const a = i * 1.257 + Math.floor(time * 4.25) * 0.7;
      b.visible = !l.mended && !data.still;
      b.position.set(Math.cos(a) * hit * 0.42, 0.56 + 1.5 * hit * (1 - hit), 0.1 + Math.sin(a) * hit * 0.3);
      b.scale.setScalar(1 - hit * 0.7);
    });
  }
}
// Where each one is, how it glows, and what a tap on it does.
function glow() {
  treats.length = 0;
  for (const f of floats) f.group.visible = false;
  wish.group.visible = false;
  if (!data || data.photo) return;
  if (data.begin != null) {
    const lamp = magic.lantern();
    if (lamp) treats.push(lamp);
    return;
  }
  // How near you are, from 0 (too far to do anything) to 1.
  const near = Math.min(1, Math.max(0, (look.zoom - 0.5) / 0.15)), indoors = upclose(true) ? near : 0;
  const shine = (t, x, y, z, n, size, press, unit = 1, lit = 1) => {
    // A slow breath with a quick swell on top, like a flame catching.
    const p = data.still ? 0.6 : (0.5 + 0.5 * Math.sin(time * 3 + n * 1.7)) ** 1.6, lift = data.still ? 0 : 0.1 * unit * Math.sin(time * 1.4 + n);
    t.group.visible = true;
    t.group.position.set(x, y + lift, z);
    t.group.scale.setScalar(size * (1 + 0.13 * p));
    t.body.rotation.set(0.05 * Math.sin(time * 1.1 + n), look.yaw + (data.still ? 0 : 0.35 * Math.sin(time * 0.7 + n)), 0.09 * Math.sin(time * 1.3 + n));
    t.body.material.uniforms.uFade.value = (0.82 + 0.8 * p) * lit + 0.55 * (1 - lit);
    t.light.material.uniforms.uPulse.value = (0.15 + 1.35 * p) * lit;
    treats.push({ x, y: y + lift, z, size, press });
  };
  // Far away it grows a little, so it stays easy to tap.
  const grow = Math.min(2.6, Math.max(0.75, 0.85 / look.zoom));
  if (data.event?.kind === "festival") {
    // Lanterns rise through whatever part of the screen is open, so none can
    // drift behind a menu.
    cam.updateMatrixWorld();
    cam.getWorldDirection(ahead);
    const far = 20, wide = 36 + 0.03 * Math.min(innerWidth, innerHeight), size = ((wide / 1.16) * far * 2 * Math.tan((cam.fov * Math.PI) / 360)) / innerHeight, [l, r, t, b] = clearing(wide * 0.75);
    data.event.spots.slice(0, floats.length).forEach((s, i) => {
      const start = (s.x * 0.31 + 9) % 1, k = data.still ? 0.05 + 0.9 * start : (time * 0.045 + start) % 1, sway = data.still ? 0 : Math.sin(time * 0.7 + s.id) * 0.06;
      const across = Math.min(1, Math.max(0, (s.x + 4.2) / 8.4 + sway)), p = under(l + (r - l) * across, b + (t - b) * k, far);
      // They grow in at the bottom and shrink away at the top.
      const swell = (data.still ? 1 : Math.min(1, k * 14 + 0.05, (1 - k) * 14 + 0.05)) * (0.55 + 0.45 * near);
      shine(floats[s.id % floats.length].group.visible ? floats[i] : floats[s.id % floats.length], p.x, p.y, p.z, s.id, size * swell, () => (upclose() ? send({ type: "event", id: s.id }) : lead_to("festival")), size, near);
    });
  }
  if (data.vip && star && !star.gone) shine(wish, star.x, star.y + 2.55 * star.size, star.z + 0.3, 0.4, 0.85 * Math.max(1, grow * 0.7), () => (upclose(true) ? send({ type: "vip" }) : lead_to("vip", data.vip.room)), 1, indoors);
  // A tap anywhere from the hole down to the pail patches a leak.
  if (upclose(true)) for (const l of leaks) if (l.group.visible && !l.mended) {
    const press = () => { l.tapped = 1; send({ type: "event", id: l.id }); };
    for (const y of [0.4, 1.5, l.high * 0.5 + 0.3, l.high - 1, l.high + 0.3]) treats.push({ x: l.x, y: base[l.room] + y, z: l.z, size: 0.95, press });
  }
  if (upclose(true) && !data.editor) treats.push(...magic.touchable());
}
// The glowing thing under a finger, if there is one.
function treatAt(x, y) {
  let best = null, near = 1;
  for (const t of treats) {
    vec.set(t.x, t.y, t.z).project(cam);
    const px = ((vec.x + 1) / 2) * innerWidth, py = ((1 - vec.y) / 2) * innerHeight, reach = Math.max(30, (0.75 * t.size * innerHeight) / (2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.distanceTo(vec.set(t.x, t.y, t.z))));
    const d = Math.hypot(px - x, py - y) / reach;
    if (d < near) [near, best] = [d, t];
  }
  return best;
}
const drop = '<svg viewBox="0 0 24 24"><path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="#5aa6c8" stroke="#4a2420" stroke-width="1.8"/></svg>';
let trinket=null
function overlay() {
 if(trinket&&trinket.userData.kind!==data.find?.kind){toss(trinket);trinket=null}
  for (const [id, p] of pins) if (!p.until) p.live = 0;
  plot();
  if(data.editor){
    const m=pieces[data.editor.slot];
    if(m&&!data.editor.quiet&&!drag?.next)pin("selected","selection","",m.position.x,m.position.y+.8*m.scale.x,m.position.z);
 }else if(data.find){
 const {i,t,kind}=data.find
 const x=kind%2?-2.7:2.7,y=base[i]
 if(kind!==0&&!trinket){
 trinket=make(k=>curio(k,kind))
 trinket.userData.kind=kind
 place(trinket,y+.04)
 trinket.position.x=x
 }
 const p=pin("find","marker find",["Zz","!","✦","★","✦","?","✧"][kind],x,y+(kind===2?1:2.4),-.42,()=>send({type:"discover",t}))
 p.follow=kind===0?actors.find(a=>a.helper&&!a.gone&&Math.abs(a.y-y)<1):null
 }
 if (open < 10 && data.next) {
    const n = data.next;
    pin("next", "sign " + (n.ready ? "ok" : "no"), `<b>${n.name}<strong>${n.price}</strong></b>`, 0, topY == null ? base[open] : works.userData.y, 0.4, () => send({ type: "build" })).move = (p) => { 
      p.around = 1;
      // From far away the sign is bigger than the floor it names, so it moves above the roof.
      const far = look.zoom < 0.6;
      p.el.classList.toggle("far", far);
      p.y = works.userData.y + (far ? ROOF - 3 : 1.15);
      [p.x, p.z] = far ? [0, -6] : beside(0, 0.4);
    };
  }
  if (odd && !data.rare?.met) pin("rare", "bub", '<i><svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.4 7 .8-5.2 4.7 1.5 6.9L12 17.3 5.8 20.8l1.5-6.9L2.1 9.200l7-.8z" fill="#f3c24f" stroke="#4a2420" stroke-width="1.8" stroke-linejoin="round"/></svg></i>', odd.x, odd.y + 1.5, odd.z, () => (upclose(true) ? send({ type: "rare" }) : lead_to("rare", data.rare.room))).at = odd;
  const e = data.event;
  if (e?.kind === "storm") for (const s of e.spots) {
    // A small sign stands in for a leak that is too far off to make out.
    pin("e" + s.id, "bub far", `<i>${drop}</i>`, s.x, base[s.room] + 2.6, -0.4, () => lead_to("storm", s.room)).move = (p) => (p.hide = upclose(true) && !closed(s.room));
  }
  for (const [id, p] of pins) if (!p.live && !p.until && (!p.follow||id==="find")) {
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
  if (v && star && !star.set) clear(actors, star, [], (x, z) => space_at(maps[v.room], x, z) >= ROOM).set = 1;
}

// The rare guest who is visiting, if there is one.
let odd = null;
function caller() {
  const v = data.rare, key = v ? v.kind + ":" + v.room : "";
  if (odd && odd.key !== key) {
    depart(odd);
    odd = null;
  }
  if (!v || odd || !built[v.room]) return;
  odd = join(kinds[RARE + v.kind], 1.5, base[v.room], -1.25, { key, act: "rare", size: 0.95, ry: -0.1, joy: time + 1.5 });
  clear(actors, odd, [], (x, z) => space_at(maps[v.room], x, z) >= ROOM);
}

// --- Camera and touch --------------------------------------------------------
const look = { y: 6, x: 0, zoom: 1, yaw: 0.17 }, goal = { ...look };
const FRONT = 0.17, lap = Math.PI * 2;
let fitted = null, spin = 0, turns = 0, zooms = 0, flick = 0, command = -1, held = null, moved = 0;
const fingers = new Map();
const free0 = () => Math.max(data?.editor ? 180 : 260, innerHeight - (data?.inset?.top || 0) - (data?.inset?.bottom || 0));
function distance() {
  const half = Math.tan((cam.fov * Math.PI) / 360), wide = 7 / (half * ((innerWidth - across) / innerHeight)), tall = (free0() < innerHeight ? innerHeight / free0() : 1) * (8.5 / half);
  return Math.min(70, Math.max(wide, tall * 0.8)) + 1.5;
}
// 1 from the front, -1 from the back.
const facing = () => Math.cos(look.yaw);
// How far the walls stand out from the middle on the side you are looking at.
const SIDE = foot(2).r - 0.45, BACK = DEEP[2] / 2 - 0.1;
function girth(yaw) {
  const c = Math.cos(yaw), s = Math.abs(Math.sin(yaw)), k = Math.min(1, Math.max(0, (s - 0.25) / 0.6));
  return (c > 0 ? 2.4 * c : -BACK * c) + SIDE * s * k * k * (3 - 2 * k);
}
// The middle moves back as you go around, from the rooms to the whole tower.
const middle = (yaw) => -2.4 - (BACK - 2.4) * (0.5 - 0.5 * Math.cos(yaw));
// A point just off whichever wall faces you, `x` to the right.
function beside(x, off) {
  const c = Math.cos(look.yaw), s = Math.sin(look.yaw), out = girth(look.yaw) + off;
  return [s * out + c * x, middle(look.yaw) + c * out - s * x];
}
// Zooms so a room fills whatever space the panels leave. It lets go as soon as
// the player zooms or slides, and fits again when a panel changes size.
function fit() {
  if (!fitted) return;
  const { room: i, side } = fitted, half = Math.tan((cam.fov * Math.PI) / 360), tall = Math.min(HEIGHTS[i], 9.2), s = side && spans(i, Math.sign(side)).find((a) => a.place === side);
  const high = (distance() * 2 * half * free0()) / innerHeight, wide = (distance() * 2 * half * (innerWidth - (data.inset?.left || 0))) / innerHeight;
  goal.zoom = Math.min(2.2, Math.max(0.7, Math.min(high / (tall + 2), wide / (s ? Math.abs(s.far - s.near) + 4 : 10.4))));
  goal.y = base[i] + tall / 2;
}
// Opens a cutaway through whatever stands before the room you are looking at.
function peek(dt) {
  let i = 0;
  while (i < open - 1 && look.y > base[i + 1]) i++;
  const { l, r } = foot(i), right = i && look.x > X + 1, left = i > 1 && look.x < -X - 1;
  const box = [right ? start(1) : left ? l : -X, right ? r : left ? -X : X], busy = fronts[i]?.some((m) => m.userData.t > 0);
  const view = Math.min(1, Math.max(0, (facing() - 0.42) / 0.2)), want = data.view?.all || busy || look.zoom < 0.7 ? 0 : view, p0 = shared.uPeek0.value, p1 = shared.uPeek1.value, k = data.still || shared.uPeek.value < 0.02 ? 1 : 1 - Math.exp(-dt * 7);
  p0.lerp(vec.set(box[0] + 0.12, base[i] + 0.04, Z + 0.1), k);
  p1.lerp(vec.set(box[1] - 0.12, base[i + 1] - 0.46, -0.03), k);
  shared.uPeek.value = data.still ? want : ease(shared.uPeek.value, want, dt, 5);
}
// Tells the app when the player drags to another room, so its arrows start from there.
let roam = false, told = "";
function here() {
  if (!roam || !data || data.view?.all) return;
  let i = 0;
  while (i < open - 1 && goal.y > base[i + 1]) i++;
  const row = Math.abs(goal.x) > X + 1 ? spans(i, Math.sign(goal.x)) : [], side = (row.find((s) => Math.abs(goal.x) < Math.abs(s.far)) || row[row.length - 1])?.place || 0;
  if (told === i + ":" + side) return;
  told = i + ":" + side;
  send({ type: "here", room: i, side });
}
const SEA = END + 0.9, lowest = () => 3.2, highest = () => (topY ?? 10) + 1.2;
// How much of the left side a tablet panel covers.
let across = 0;
// The opening: up past every ruined floor, then back down through the fog.
const CLIMB = 8.6;
let fog = 0, sent = false;
function film(dt) {
  const t = magic.began, k = Math.min(1, Math.max(0, (t - 1.4) / CLIMB)), e = k * k * (3 - 2 * k), low = base[1] + 3;
  const over = data.begin === 1 && t > (data.still ? 0.9 : 1.2 + CLIMB);
  fog = ease(fog, over ? 1 : 0, dt, over ? 7 : 1.6);
  if (!over && fog < 0.01) fog = 0;
  mist.style.opacity = fog;
  if (over && fog > 0.97 && !sent) { sent = true; send({ type: "dawn" }); }
  if (data.begin == null) return;
  fitted = null;
  flick = spin = 0;
  if (data.still || !data.begin) Object.assign(goal, { x: 0, y: low, zoom: 1.05, yaw: FRONT });
  else Object.assign(goal, { x: 0, y: low + (topAt() - 3 - low) * e, zoom: 1.05 - 0.4 * Math.sin(e * Math.PI) - 0.25 * e, yaw: FRONT + 0.55 * Math.sin(e * Math.PI) });
}
function aim(dt) {
  film(dt);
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
  goal.zoom = Math.min(4.5, Math.max(farthest, goal.zoom));
  const wide = goal.zoom < 0.7 ? (house ? 6 * house : 1) : SIDE - 1.4;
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
  if (house !== 2) return;
  // The lagoon is a real sheet of water, so the sky begins where it ends: at its
  // edge, or as far as the camera sees.
  const reach = Math.min(cam.far * 0.985, LAGOON + cam.position.x * n + (cam.position.z + 9) * c);
  vec.set(cam.position.x - n * reach, SEA, cam.position.z - c * reach).project(cam);
  s.uHorizon.value = Math.min(24, Math.max(-20, (vec.y / 2 + 0.5) * s.uSpan.value));
}
// Keep the draft separate from the baked room. Pointer moves only transform a mesh.
const pieces=[];
let drag=null,layoutKey=null,laid=[];
const plots=document.createElementNS("http://www.w3.org/2000/svg","svg");
plots.setAttribute("class","plots");
over.append(plots);
// Where a room's own coordinates sit in the tower. Side rooms are scaled to fit.
function area({room,side}){
  const wing=side&&spans(room,Math.sign(side)).find(s=>s.place===side);
  return {center:wing?(wing.near+wing.far)/2:0,scale:wing?Math.abs(wing.far-wing.near)/9.25:1,y:base[room]};
}
// The spot on the room's floor under a finger. Above the floor's far edge counts as the back.
function floorAt(px,py,ed){
  const {center,scale,y}=area(ed),back=ed.side?-4:-6;
  ray.setFromCamera({x:2*px/innerWidth-1,y:1-2*py/innerHeight},cam);
  const {origin:o,direction:d}=ray.ray,far=back*scale;
  let t=(y-o.y)/d.y;
  if(!(t>0)||o.z+d.z*t<far)t=(far-o.z)/d.z;
  return {x:(o.x+d.x*t-center)/scale,z:(o.z+d.z*t)/scale,above:o.y+d.y*t-y};
}
const inRoom=(p,ed)=>({x:Math.max(-3.9,Math.min(3.9,p.x)),z:Math.max(ed.side?-4:-6,Math.min(-.2,p.z))});
// The piece under the one being held. The floor is thin on screen, so a few pixels
// above or below its own patch still count, however small the room is drawn.
function beneath(px,py,x,ed){
  const back=floorAt(px,py-7,ed).z,front=floorAt(px,py+7,ed).z,z=(back+front)/2;
  return laid.filter(t=>t.n!==drag.slot&&x>t.box.l-.2&&x<t.box.r+.2&&t.box.f>back&&t.box.b<front)
    .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
}
// Outlines on the floor: every piece while one is held, and where that one will land.
function plot(){
  const ed=data.editor,list=[];
  if(ed&&!ed.quiet){
    const {center,scale,y}=area(ed);
    const add=(b,cls)=>list.push('<polygon class="'+cls+'" points="'+[[b.l,b.b],[b.r,b.b],[b.r,b.f],[b.l,b.f]].map(([x,z])=>{
      vec.set(center+x*scale,y+.03,z*scale).project(cam);
      return ((1+vec.x)*innerWidth/2).toFixed(1)+","+((1-vec.y)*innerHeight/2).toFixed(1);
    }).join(" ")+'"/>');
    if(drag?.next)for(const t of laid)if(t.n!==drag.slot)add(t.box,t===drag.trade?"trade":"");
    const spot=drag?.next?!drag.trade&&drag.land:laid.find(t=>t.n===ed.slot);
    if(spot)add(spot.box,"land");
    if(drag?.trade)pin("swap","swap","<b>Trade places</b>",center+drag.trade.x*scale,y+1,drag.trade.z*scale);
  }
  const note=pins.get("swap");
  if(note&&!drag?.trade){note.el.remove();pins.delete("swap")}
  const html=list.join("");
  if(plots.last!==html)plots.innerHTML=plots.last=html;
}
function syncPieces(editor){
  if(drag && (!editor||editor.index!==drag.index||editor.items[drag.slot]!==drag.id))drag=null;
  const {room,side,items=[],slot}=editor||{};
  let poses=[];
  if(!editor){layoutKey=null;laid=[]}
  else{
    if(built[room]?.userData.look!==lookOf(room))return;
    const plan=plans.get(room+":"+side);
    if(!plan)return;
    const key=JSON.stringify([items,editor.poses,editor.finish,slot]);
    if(layoutKey===editor.index+key)return;
    layoutKey=editor.index+key;
    const result=resolve(plan,editor,drawPiece);
    poses=result.poses;
    laid=result.placed;
    send({type:"layout",room:editor.index,key,poses,missing:result.missing});
  }
  const {center,scale}=editor?area(editor):{};
  for(let n=0;n<Math.max(items.length,pieces.length);n++){
    const id=items[n],p=poses[n];
    let m=pieces[n];
    if(!id||!p){toss(m);pieces[n]=null;continue}
    const key=[editor.index,id,data.season].join("/");
    if(m?.userData.key!==key){
      toss(m);
      m=pieces[n]=make(k=>piece(k,id,n,data.season));
      m.userData.key=key;
      m.userData.kit=null;
    }
    if(drag?.mesh===m)continue;
    m.scale.setScalar(scale);
    m.position.set(center+p.x*scale,base[room]+p.y*scale,p.z*scale);
    m.rotation.y=p.angle*Math.PI/180;
  }
  pieces.length=items.length;
}
function grab(e){
  const ed=data?.editor;
  if(!ed||ed.quiet||fingers.size||drag)return false;
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  // The chosen piece wins when several overlap on screen.
  const hits=ray.intersectObjects(pieces.filter(Boolean),false).map(h=>h.object),mine=pieces[ed.slot];
  let mesh=hits.includes(mine)?mine:hits[0];
  let best=32;
  if(!mesh)for(const m of pieces){
    if(!m)continue;
    const q=vec.copy(m.position);q.y+=.8*m.scale.x;q.project(cam);
    const d=Math.hypot((1+q.x)*innerWidth/2-e.clientX,(1-q.y)*innerHeight/2-e.clientY);
    if(d<best){mesh=m;best=d}
  }
  if(!mesh)return false;
  spin=flick=0;
  const slot=pieces.indexOf(mesh),pose=ed.poses[slot];
  // Held by its foot, however high up it was touched, so it stays under the finger.
  vec.copy(mesh.position).project(cam);
  drag={id:ed.items[slot],pointer:e.pointerId,mesh,slot,index:ed.index,origin:mesh.position.clone(),pose,
    dx:(1+vec.x)*innerWidth/2-e.clientX,dy:(1-vec.y)*innerHeight/2-e.clientY,from:[e.clientX,e.clientY],at:0};
  send({type:"piece",room:ed.index,slot});
  return true;
}
function shiftPiece(e){
  // A small wobble during a tap is not a move.
  if(!drag.next&&Math.hypot(e.clientX-drag.from[0],e.clientY-drag.from[1])<6)return;
  const ed=data.editor,{mesh,pose}=drag,{center,scale}=area(ed);
  const {x,z}=inRoom(floorAt(e.clientX+drag.dx,e.clientY+drag.dy,ed),ed);
  mesh.position.set(center+x*scale,drag.origin.y+.12*scale,z*scale);
  drag.next={...pose,x,z};
  drag.trade=beneath(e.clientX+drag.dx,e.clientY+drag.dy,x,ed);
  if(drag.trade||performance.now()-drag.at<90)return;
  // The same rules as the drop, so the outline shows exactly where it will land.
  const plan=plans.get(ed.room+":"+ed.side);
  if(!plan)return;
  const poses=ed.poses.slice();
  poses[drag.slot]={...drag.next,rank:99};
  drag.land=resolve(plan,{...ed,poses},drawPiece).placed.find(t=>t.n===drag.slot);
  drag.at=performance.now();
}
// Tapping the floor sends the chosen piece there.
function placeAt(px,py){
  const ed=data.editor,pose=ed.poses?.[ed.slot];
  if(ed.quiet||!pose||!ed.items[ed.slot])return;
  const p=floorAt(px,py,ed);
  if(Math.abs(p.x)>4.6||p.z>.5||p.above>2.5)return;
  send({type:"piece",room:ed.index,slot:ed.slot,pose:{...pose,...inRoom(p,ed)}});
}
canvas.addEventListener("pointerdown", (e) => {
  canvas.setPointerCapture?.(e.pointerId);
  if(grab(e)||drag)return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  held = { t: performance.now() };
  spin = 0;
  if (fingers.size === 1) moved = 0;
  flick = 0;
});
canvas.addEventListener("pointermove", (e) => {
  if(drag?.pointer===e.pointerId)return shiftPiece(e);
  const f = fingers.get(e.pointerId);
  if (!f) return;
  const dx = e.clientX - f.x, dy = e.clientY - f.y;
  const per = (2 * Math.tan((cam.fov * Math.PI) / 360) * (distance() / look.zoom)) / innerHeight;
  if (fingers.size === 2) {
    const [a, b] = [...fingers.values()], before = Math.hypot(a.x - b.x, a.y - b.y);
    f.x = e.clientX;
    f.y = e.clientY;
    fitted = null;
    roam = true;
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
  fitted = null;
  roam = true;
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
  if(drag?.pointer===e.pointerId){
    const {index,slot,next,mesh,origin,trade}=drag;
    drag=null;
    layoutKey=null;
    mesh.position.copy(origin);
    if(next&&e.type==="pointerup")send(trade?{type:"trade",room:index,slot,other:trade.n}:{type:"piece",room:index,slot,pose:next});
    return;
  }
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
  fitted = null;
  roam = true;
  if (e.ctrlKey) goal.zoom *= Math.exp(-e.deltaY * 0.01);
  else {
    goal.y -= e.deltaY * 0.02;
    goal.yaw += e.deltaX * 0.004;
  }
}, { passive: false });
const ray = new T.Raycaster(), plane = new T.Plane();
const projected=new T.Vector3(),body=new T.Vector3();
function tap(x, y) {
  send({ type: "touch" });
  if (data.begin != null) return void (data.begin === 0 && send({ type: "lantern" }));
  if(data.editor)return placeAt(x,y)
 if(trinket&&data.find&&facing()>.7&&!shut){
 const v=projected.copy(trinket.position);v.y+=data.find.kind===2?.16:.83;v.project(cam)
 if(Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)<26)return send({type:"discover",t:data.find.t})
 }
  const treat = treatAt(x, y);
  if (treat) return treat.press();
  ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam);
  const front = facing() > 0.75, c = front ? 1 : Math.cos(look.yaw), n = front ? 0 : Math.sin(look.yaw), [px, pz] = front ? [0, -1.2] : beside(0, -1);
  plane.setFromNormalAndCoplanarPoint(new T.Vector3(n, 0, c), new T.Vector3(px, 0, pz));
  const hit = ray.ray.intersectPlane(plane, vec);
  if (!hit) return;
  if (Math.abs((hit.x - px) * c - (hit.z - pz) * n) > SIDE + 0.6) return send({ type: "sky" });
  // Whoever is nearest the finger gives a little cheer.
  let near = null, best = 1;
  for (const a of actors) {
    const v=projected.set(a.x,a.y+1.02*(a.size||1),a.z).project(cam)
 const radius=Math.max(12,Math.min(35,(a.size||1)*.55*innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(body.set(a.x,a.y,a.z)))))
    const d=Math.hypot((1+v.x)*innerWidth/2-x,(1-v.y)*innerHeight/2-y)/radius
    if (front && d < best && !a.gone&&!a.hidden && (a.outside || !closed(a.y < base[1] - 0.3 ? 0 : 1))) [best, near] = [d, a];
  }
  if (near) {
 near.joy=time+1.1;
 if(near===odd)return send(upclose(true)?{type:"rare"}:{type:"goto",task:"rare",room:data.rare.room})
 const id=kinds.indexOf(near.kind)
 if(near.helper&&data.find?.kind===0&&Math.abs(near.y-base[data.find.i])<1)return send({type:"discover",t:data.find.t})
 if(near!==star&&id>=0)return send({type:"person",id,room:near.floor??base.findLastIndex(y=>y<=near.y+.3)})
 }
  if (near && near === star && upclose(true)) return send({ type: "vip" });
  const i = base.findIndex((b, j) => j < open && hit.y >= b - 0.3 && hit.y < base[j + 1] - 0.3);
  // Front rooms and side rooms sit next to each other, with the lift between.
  const hand = !front || shut || i < 0 ? 0 : hit.x > X + 1.5 ? 1 : hit.x < -X - 0.1 ? -1 : 0, row = hand ? spans(i, hand) : [];
  const side = (row.find((s) => Math.abs(hit.x) < Math.abs(s.far)) || row[row.length - 1])?.place || 0;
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
  for (const [n, [u, set]] of [[shared.uSun, SUNS], [shared.uShade, SHADES]].entries()) u.value.set(0, 0, 0), set.forEach((c, i) => u.value.addScaledVector(vec.set(...c), w[i])), u.value.multiply(vec.set(...LIGHT[n]));
  shared.uNight.value = 0.35 + 0.65 * w[1];
  const storm = data?.event?.kind === "storm" ? 1 : 0, gray = storm || (data.rain ? [0.6, 0.45, 0.1, 0][house] : 0);
 if(data.season===2)shared.uSun.value.multiply(vec.set(1.14,.94,.88))
 if(data.season===0)shared.uShade.value.multiply(vec.set(1.09,.97,1.03))
 if(data.season===1)shared.uSun.value.multiply(vec.set(.98,1.05,1.02))
 if(data.season===3)shared.uSun.value.multiply(vec.set(.9,.98,1.1))
 shared.uSeason.value=data.season||0;
 // The lodge always has snow, deepest in winter. The island never does.
 shared.uSnow.value=house===1?[.78,.6,.78,1][data.season||0]:house!==2&&data.season===3?.5:0;
  shared.uStorm.value = ease(shared.uStorm.value, gray, dt, 1.2);
  shared.uSun.value.multiplyScalar(1 - 0.4 * shared.uStorm.value);
  // A golden sunset warms everything it touches.
  const gold = shared.uGold.value;
  shared.uSun.value.multiply(vec.set(1 + 0.3 * gold, 1 + 0.02 * gold, 1 - 0.32 * gold));
  const bolt = storm && !data.still && Math.sin(time * 0.83) > 0.985 ? 0.16 * Math.abs(Math.sin(time * 40)) : 0;
  paint.ink.uFlash.value = bolt;
}
// A golden moment: the whale crosses right in front of the camera, one way and
// then the other. Once it has set off, it always finishes the crossing.
const PASS = 17;
let swim = -1;
function swim_by(dt) {
  const on = data.moment?.kind === 2;
  if (visit || (!on && swim < 0)) return;
  if (swim < 0) swim = 0;
  const was = Math.floor(swim / PASS);
  swim += dt;
  if (!on && Math.floor(swim / PASS) > was) return void (swim = -1);
  const u = data.still ? 0.5 : (swim % PASS) / PASS, way = Math.floor(swim / PASS) % 2 ? -1 : 1, far = Math.min(30, distance() / look.zoom * 0.55), half = far * Math.tan((cam.fov * Math.PI) / 360), side = (half * cam.aspect + 11) * (u * 2 - 1) * way;
  cam.getWorldDirection(ahead);
  const c = Math.cos(look.yaw), n = Math.sin(look.yaw), p = beast.position.copy(cam.position).addScaledVector(ahead, far);
  p.x += c * side;
  p.z -= n * side;
  p.y += half * (0.3 * Math.sin(u * Math.PI) - 0.05) + 0.3 * Math.sin(time * 0.8);
  beast.rotation.set(0.07 * Math.sin(time * 0.7), look.yaw + (way > 0 ? 0 : Math.PI) + 0.12 * Math.sin(time * 0.4), 0.14 * Math.cos(u * Math.PI) + 0.04 * Math.sin(time));
}
let triangles = 0;
let density = Math.min(devicePixelRatio || 1, 2), finest = density, sum = 0, frames = 0, steady = 0, trial = null;
// Slower phones get a slightly softer picture instead of a choppy one. It comes
// back once things run well, and if softening doesn't help (a phone saving power
// draws half as often whatever we do), the sharp picture stays.
function tune(raw) {
  // One long pause, such as a floor being built, says nothing about the phone.
  if (raw > 0.1) return;
  sum += raw;
  if (++frames < 20 || sum < 2) return;
  const each = sum / frames, was = density;
  sum = frames = 0;
  tune.each = each;
  if (each > 0.0205) {
    steady = 0;
    // A sharper picture was tried and was too much, so don't try it again.
    if (trial?.up) { finest = trial.from; density = finest; trial = null; }
    else if (density > 1) { trial ||= { from: density, each }; density = Math.max(1, density * 0.84); }
    else if (trial && each > trial.each * 0.9) { density = trial.from; finest = density; trial = null; tune.done = 1; }
  } else {
    trial = null;
    if (each < 0.0175 && density < finest && ++steady > 9) { trial = { from: density, up: 1 }; density = Math.min(finest, density / 0.84); steady = 0; }
  }
  if (density !== was) resize();
}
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
  syncPieces(d.editor);
  shared.uCalm.value = d.still ? 1 : 0;
  over.classList.toggle("still", !!d.still);
  over.style.display = d.photo ? "none" : "";
  const n = d.stages.filter((s) => s >= 0).length;
  if (n !== open) {
    // After the opening the upper floors are lost in the fog, still to be built.
    const less = !first && n < open;
    open = n;
    for (let i = n; less && i < built.length; i++) {
      for (const m of [built[i], ...(skins[i] || []), ...Object.values(arms[i] || {}), ...(fronts[i] || [])]) toss(m);
      for (const a of actors) if ((a.floor ?? a.crew) === i) a.gone = true;
    }
    if (less) for (const l of [built, skins, arms, fronts, maps, waits, queue]) l.length = l === queue ? 0 : Math.min(l.length, n);
    if (less) topY = null;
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
    roam = true;
  }
  if (d.view && (d.view.zooms || 0) !== zooms) {
    fitted = null;
    if (!first) goal.zoom *= 1.35 ** ((d.view.zooms || 0) - zooms);
    zooms = d.view.zooms || 0;
  }
  if (fitted && JSON.stringify(was?.inset) !== JSON.stringify(d.inset)) fit();
  if (d.view && d.view.command !== command) {
    command = d.view.command;
    fitted = null;
    roam = false;
    told = "";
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
      // Some of the rock shows too, since each is a different shape.
      const under = [9, 9, 12, 27][house], tall = topAt() + ROOF + under - 5 + (house === 1 ? 5 : 0), half = Math.tan((cam.fov * Math.PI) / 360), low = foot(Math.min(open, 9) > 1 ? 2 : 1);
      goal.zoom = (distance() * 2 * half * (free0() / innerHeight)) / (tall * 1.06);
      // The bigger houses are wide enough that their sides matter too.
      if (house) goal.zoom = Math.min(goal.zoom, (distance() * 2 * half * ((innerWidth - (data.inset?.left || 0)) / innerHeight)) / (low.r - low.l + 3));
      farthest = Math.min(0.15, goal.zoom);
      goal.y = tall / 2 - under + 1;
      goal.x = house ? (low.l + low.r) / 2 : 0.8;
      flick = 0;
    } else if (d.view.room != null) {
      const i = d.view.room;
      goal.y = i >= open ? base[open] + 1 : base[i] + Math.min(HEIGHTS[i] / 2, 4.6);
      goal.zoom = d.view.zoom || 1;
      // A side room slides into the middle of the view.
      const s = d.view.side && spans(i, Math.sign(d.view.side)).find((a) => a.place === d.view.side);
      goal.x = s ? (s.near + s.far) / 2 : d.view.x || 0;
      if (d.view.fit && i < open) {
        fitted = { room: i, side: d.view.side };
        fit();
      }
      flick = 0;
      if (first) Object.assign(look, goal);
    }
  }
  // The first boat is already on its way when the fog lifts.
  if (was && was.begin != null && d.begin == null) {
    Object.assign(look, goal);
    fog = Math.max(fog, 0.97);
    if (boats[0].t < 0 && !d.still) boats[0].t = 1.5;
  }
  if (d.moment && !was?.moment) for (const a of actors) if (a.guest && rand() < 0.6) a.joy = time + 1 + rand() * 2;
  if (JSON.stringify(was?.staff) !== JSON.stringify(d.staff)) hands();
  if (d.cheer && was && d.cheer !== was.cheer) for (const a of actors) a.joy = time + 1.6;
  special();
  caller();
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
      if(data.editor?.room===i)syncPieces(data.editor);
      if (fresh && isNew) for (const m of [built[i], ...Object.values(arms[i] || {})]) m.userData.grow = 0;
    }
    if (!queue.length) {
      pile();
      special();
      caller();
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
  for (const m of whole()) {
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
  for(let j=pierQueue.length-1;j>=0;j--)if(pierQueue[j].gone||!pierQueue[j].steps[0]?.ferry)pierQueue.splice(j,1);
  if (data.begin == null && (!data.still || !actors.some((a) => a.guest))) for (const b of boats) if (built[1]) sail(b, dt);
  if (built[1] && data.begin == null) crowdIn(dt);
  if (visit || pins.size) tips();
  lineUp();
  // Remember where everyone stood before anybody moves or gets nudged.
  for (const a of actors) a.was = [a.x, a.z];
  for (let i = actors.length - 1; i >= 0; i--) {
    const a = actors[i];
    if (a.gone) {
      leave(a);
      for (const c of cups) if (c.by === a) c.by = null;
      actors.splice(i, 1);
      continue;
    }
    if (a.off) vanish(a, dt);
    else if (a.fall) drift(a, dt);
    else if (!a.boating || a.steps[0]?.hop) act(a, data.still ? dt * 0.6 : dt);
    if ((a.guest||a.helper) && !a.boating && !(a.steps[0]?.ride != null)) a.y = ease(a.y, base[a.floor] + (a.lift || 0), dt, 9);
    a.outside = (a.boating && !a.steps[0]?.hop) || (a.floor === 1 && a.x < -4.7) ? 1 : 0;
    a.light = a.act === "watch" ? 0.86 : 1;
    const joy = a.joy > time
    if(a.helper&&!a.steps.length&&data.find?.kind===0&&Math.abs(a.y-base[data.find.i])<1){a.want={sip:0};a.ry=.16*Math.sin(time*.9)}
    for (const p of POSES) a.now[p] = ease(a.now[p] || 0, joy ? +(p === "cheer") : (a.want[p] || 0) * (p === "walk" && !a.riding ? Math.min(1, Math.max(0, (a.pace ?? 0) - 0.15) * 3) : 1), dt, p === "sip" ? 4 : 8);
    if (a.face != null) {
      let turn = a.face - a.ry;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      a.ry += turn * (1 - Math.exp(-dt * 8));
    }
    a.hidden = data.begin != null || Math.abs(a.y - look.y) > 16 / look.zoom + 3 ||
      (data.editor&&data.editor.room===(a.floor??a.crew) && (data.editor.side ? !!a.wing : Math.abs(a.x)<4.6));
  }
  // Check the furniture after each adjustment, so a wall cannot push someone back into a neighbor.
  space(actors.concat(landingSpace()), dt, (a,pass)=>{
    const map = maps[a.floor ?? a.crew];
    if (!map || !a.was || a.gone || a.boating || a.riding || a.fall || a.seat || (!a.guest && !a.helper && a.act !== "serve" && a.act !== "carry")) return;
    const [x, z] = bump(map, { x: a.was[0], z: a.was[1] }, a.x, a.z);
    a.x = x;
    a.z = z;
    // Anyone left standing too close is eased out.
    if (!pass && space_at(map, x, z) < 0.05) { const [fx, fz] = nearby(map, x, z, 0.14), d = Math.hypot(fx - x, fz - z) || 1, m = Math.min(d, dt * 1.4); a.x += ((fx - x) / d) * m; a.z += ((fz - z) / d) * m; }
  });
  halt(actors);
  // Legs move only as far as the body really went.
  for (const a of actors) {
    if (a.riding || a.boating || a.fall || !a.was) continue;
    const m = Math.min(Math.hypot(a.x - a.was[0], a.z - a.was[1]), a.speed * hurry(a) * dt * 1.5);
    if (a.want.walk) a.stride += m * (cast[a.kind].small ? 7.5 : cast[a.kind].big ? 2.6 : 4.6);
    // Shuffling back and forth cancels out, so it does not count as walking.
    const per = a.want.walk ? 1 / Math.max(1e-4, a.speed * hurry(a) * dt) : 0;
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
    if(house===3)c.mesh.rotation.y=data.still?0:time*.88;
    c.mesh.rotation.z = 0.04 * Math.sin(time * 1.9 + i);
  }
  rope.visible = second.visible = house!==3&&open > 3;
  rope.scale.y = second.scale.y = Math.max(1, topY - base[1] + 0.2);
  // The whale circles the tower, slower and higher than you expect.
  const w = time * 0.035 + 2.2;
  // It keeps to the far side of the tower, whichever way you look.
  const far = (-26 + Math.sin(w) * 12) * SPREAD, across = Math.cos(w) * 34 * SPREAD, yc = Math.cos(look.yaw - FRONT), ys = Math.sin(look.yaw - FRONT);
  beast.position.set(across * yc + far * ys, 15 + (topY - 8) * 0.55 + Math.sin(time * 0.23) * 1.6, -8 + far * yc - across * ys);
  beast.rotation.set(0.05 * Math.sin(time * 0.3), look.yaw - FRONT - w - Math.PI / 2 - 0.25, 0.06 * Math.sin(time * 0.37));
  if (visit) {
    // Swing round the left side of the tower to the landing, and back again.
    const t = visit.t, u = t < COME ? t / COME : t < COME + STAY ? 1 : Math.max(0, 1 - (t - COME - STAY) / COME), k = u * u * (3 - 2 * u), p = beast.position;
    const bend = (a, b, c) => a * (1 - k) * (1 - k) + 2 * b * k * (1 - k) + c * k * k, bob = 0.25 * Math.sin(time * 0.9);
    p.set(bend(p.x, -34 * SPREAD, HOVER[0]), bend(p.y, Math.max(p.y, base[1] + 12), base[1] + HOVER[1] + bob), bend(p.z, -20, HOVER[2]));
    beast.rotation.y = Math.atan2(Math.sin(beast.rotation.y), Math.cos(beast.rotation.y)) * (1 - k);
  }
  swim_by(dt);
  swing(dt);
  sky(dt);
  aim(dt);
  {
    const f = foot(Math.min(2, Math.max(1, open - 1)));
    magic.draw(dt, time, data, { look, cam, foot: { l: f.l, r: f.r, back: -DEEP[2] }, open, top: topY, shut: closed, facing: facing() });
    if (shots && time > shots.at) develop();
  }
  if (Math.abs(look.y - steamAt) > 6) vapour();
  peek(dt);
  here();
  drip();
  glow();
  let inside = true;
  for (let i = 0; i < open; i++) {
    const can = seen(i || 1, cam.position);
    if (i) skins[i]?.forEach((m, j) => (m.visible = can.parts[j]));
    if (built[i]) built[i].visible = can.rooms;
    for (const m of Object.values(arms[i] || {})) m.visible = can.rooms;
    for (const m of fronts[i] || []) m.visible = can.rooms && m.userData.t > 0;
    inside &&= can.rooms;
  }
  if (!inside) for (const a of actors) if (!a.outside) a.hidden = true;
  if (falling) {
    const f = foot(Math.min(2, Math.max(1, open - 1))), u = falling.material.uniforms;
    falling.geometry.instanceCount=data.still?0:house===1?(data.season===3?700:360):house===3?285:180
    u.uKeep.value.set(f.l - 0.4, f.r + 0.4, -DEEP[2] - 0.4, topY + 1);
    u.uEye.value.set(cam.position.x * 0.45, look.y, cam.position.z * 0.45);
  }
  crowd.draw(actors, time);
  r.info.reset();
  paint.render(scene, cam);
  triangles = r.info.render.triangles;
  if(data?.editor||plots.last)plot();
  pins_draw();
  if (time > 4 && !queue.length && !tune.done) tune(raw);
}
window.tower = { boats,lines,pierQueue,transportContacts(part){
    const active=actors.filter(a=>!a.gone),pairs=[];
    const aboard=a=>a.riding||a.vessel;
    for(const a of active)if(aboard(a))for(const b of active)
      if(a!==b&&(!aboard(b)||a.seed<b.seed)&&touching(a,b,part))pairs.push([a,b]);
    return pairs;
  }, groundContacts(part) {
    const pairs=[];
    const floor=actors.filter(a=>!a.gone&&!a.boating&&!a.riding).sort((a,b)=>a.y-b.y);
    for(let i=0;i<floor.length;i++)for(let j=i+1;j<floor.length&&floor[j].y-floor[i].y<1.1;j++){
      const a=floor[i],b=floor[j];
      if(touching(a,b,part))pairs.push([a.seed,b.seed].sort().join(":"));
    }
    return pairs;
  }, leaks: () => leaks.filter((l) => l.group.visible && !l.mended).map((l) => { vec.set(l.x, base[l.room] + 0.4, l.z).project(cam); return [((vec.x + 1) / 2) * innerWidth, ((1 - vec.y) / 2) * innerHeight]; }), star: () => star && [star.x, star.y + 1, star.z], pins: (cls) => [...pins.values()].filter((p) => p.cls === cls && p.el.style.visibility !== "hidden").map((p) => [p.sx, p.sy - 22]), get zoom() { return look.zoom; }, lights: () => treats.filter((t) => !t.secret).map((t) => [t.sx, t.sy]), inside() { return actors.filter((a) => !a.gone && !a.boating && !a.riding && !a.fall && !a.seat && a.want.walk && maps[a.floor ?? a.crew] && space_at(maps[a.floor ?? a.crew], a.x, a.z) < 0.05).map((a) => [a.kind, a.floor ?? a.crew, +a.x.toFixed(2), +a.z.toFixed(2)]); }, map: (i) => picture(maps[i], actors.filter((a) => (a.floor ?? a.crew) === i && Math.abs(a.y - base[i]) < 1)), crowded(part) { let n = 0; for (const a of actors) for (const b of actors) if (a.seed < b.seed && !a.gone && !b.gone && touching(a, b, part)) n++; return n; }, whale() { if (!visit) due = 0; }, get visit() { return visit && { t: visit.t, crew: visit.crew.length }; }, get peek() { return shared.uPeek.value; }, get shapes() { return triangles; }, point(x, y) { vec.set(x, y, 1.2).project(cam); return [((vec.x + 1) / 2) * innerWidth, ((1 - vec.y) / 2) * innerHeight]; }, get shut() { return fronts.slice(0, open).filter((f) => f?.every((m) => m.userData.t === 1)).length; }, actors, look, goal, base, get open() { return open; }, get density() { return density; }, get frame() { return tune.each || 0; }, magic, get odd() { return odd; }, get swim() { return swim; }, secrets: () => magic.touchable().map((n) => { vec.set(n.x, n.y, n.z).project(cam); return [((vec.x + 1) / 2) * innerWidth, ((1 - vec.y) / 2) * innerHeight]; }) };
requestAnimationFrame(loop);
send({ type: "ready" });
