// A test bench for looking at one floor or the whole cast. Not part of the game.
import * as T from "three";
import { Kit } from "./kit.mjs";
import { paintAll } from "./paint.mjs";
import { painter, shared, steam, toon, LAMPS } from "./ink.mjs";
import { STAFF, cast, kinds, troupe } from "./cast.mjs";
import * as parts from "./rooms.mjs";
import { rooms, HEIGHTS } from "./rooms.mjs";
import { X, Z } from "./parts.mjs";
const q = new URLSearchParams(location.search), get = (k, d) => +(q.get(k) ?? d);
const r = new T.WebGLRenderer({ antialias: false });
document.body.append(r.domElement);
T.ColorManagement.enabled = false;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(get("fov", 34), innerWidth / innerHeight, 1, 200);
shared.uTex.value = paintAll();
const paint = painter(r), crowd = troupe(scene), puff = steam(300);
scene.add(puff);
const pr = get("dpr", 2);
r.setPixelRatio(1);
r.setSize(innerWidth * pr, innerHeight * pr);
r.domElement.style.cssText = `width:${innerWidth}px;height:${innerHeight}px;display:block`;
paint.resize(innerWidth * pr, innerHeight * pr);
paint.ink.uWidth.value = pr * 0.62;
if (q.has("shade")) crowd.material.uniforms.uFade.value = 0.02;
const actors = [], room = get("room", 3), s = get("stage", 3);
const mk = (kind, x, y, z, ry, now, more) => actors.push({ kind, x, y, z, ry, size: 1, seed: (actors.length * 0.618) % 1, now, ...more });
if (q.has("cast")) {
  const list = q.get("cast") ? q.get("cast").split(",") : kinds;
  list.forEach((k, i) => mk(k, ((i % 5) - 2) * 1.9, (3 - Math.floor(i / 5)) * 2.9, 0, 0.25, { [q.get("pose") || "x"]: 1 }, { stride: 1, cup: 1 }));
  cam.position.set(0, 6.5, 30);
  cam.lookAt(0, 5.6, 0);
  if (q.has("face")) {
    // A close portrait of one character, framed by where its eyes are.
    const a = actors[0], [, y] = cast[a.kind].p.eyes, big = cast[a.kind].big, float = cast[a.kind].float || 0, z = big ? 5.4 : 3.3;
    a.x = a.y = 0;
    a.ry = 0.22;
    a.now = {};
    cam.position.set(0, y + float * 0.75 + 0.25, z);
    cam.lookAt(0, y + float * 0.75 - 0.03, 0);
  }
} else {
  const k = new Kit(), o = { lamps: [], steam: [], seats: [], stand: [], work: [], queue: [] };
  q.has("part") ? parts[q.get("part")](k, o) : rooms[room](k, s, o);
  const m = new T.Mesh(k.geometry(), toon());
  o.lamps.slice(0, LAMPS).forEach((l, i) => m.material.uniforms.uLamps.value[i].set(...l));
  m.material.uniforms.uRoom0.value.set(-X, 0, Z);
  m.material.uniforms.uRoom1.value.set(X, HEIGHTS[room], 0);
  scene.add(m);
  puff.fill(o.steam);
  const guests = kinds.slice(STAFF);
  o.seats.forEach((p, i) => mk(guests[(i * 5 + 1) % guests.length], p.x, p.y ?? 0.12, p.z, p.ry, { sit: 1, sip: i % 3 ? 0 : 1 }, { cup: 1 }));
  o.stand.forEach((p, i) => i % 4 === 3 || mk(guests[(i * 7 + 2) % guests.length], p.x, p.y || 0, p.z, p.ry, {}, { size: 0.86 }));
  o.work.forEach((p) => mk(p.kind, p.x, p.y || 0, p.z, p.ry, p.act === "serve" ? { tray: 1, walk: 0.8 } : { [p.act]: 1 }, { stride: 1.2 }));
  const h = HEIGHTS[room], yaw = get("yaw", 0.16);
  const d = get("dist", 26), ty = get("y", h / 2 - 0.3);
  cam.position.set(Math.sin(yaw) * d, ty + get("up", 4), Math.cos(yaw) * d - 3.5);
  cam.lookAt(0, ty, -3);
  document.title = "verts " + k.p.length / 3;
}
cam.updateMatrixWorld();
paint.sky.uPhase.value.set(get("dusk", 0.6), get("night", 0.4), get("dawn", 0));
shared.uNight.value = 0.7;
const t0 = get("t", 3);
let n = 0;
(function loop() {
  shared.uTime.value = t0 + n++ / 60;
  crowd.draw(actors, shared.uTime.value);
  paint.render(scene, cam);
  window.ready = n > 3;
  requestAnimationFrame(loop);
})();
