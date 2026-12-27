import { ground } from "./ground.mjs";
import { EDGE, GATE, layoutSites, shore, validSpot, trails } from "../../spa/trails.mjs";
import { art } from "./art.mjs";
import { landscape } from "./world.mjs";
import { halls } from "./halls.mjs";
import { delights } from "./delights.mjs";
import { hours, paletteOf } from "./palette.mjs";
import pictures from "./pictures.js";
import * as T from "three";
import { outlines, shapeOf } from "./bases.mjs";
import { heightAt, sizeAt } from "./sizes.mjs";
import { createKit, cream, gold, honey, leaf, pink, sea, tau, white, wood } from "./kit.mjs";
import { NANA, animals } from "./animals.mjs";
import { createStage } from "./stage.mjs";
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 500);
const r = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.style =
  "margin:0;overflow:hidden;touch-action:none;user-select:none";
const canvas = r.domElement;
canvas.style.touchAction = "none";
canvas.setAttribute("role", "img");
canvas.setAttribute("aria-label", "Spa map");
document.body.append(canvas);
const sun = new T.DirectionalLight(0xffe0b8, 2.5);
sun.position.set(68, 93, 39);
// Only things that stay put cast shadows, so the map of them is drawn once.
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -104, right: 104, top: 104, bottom: -104, near: 1, far: 320 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.08;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFSoftShadowMap;
r.shadowMap.autoUpdate = false;
const sky = new T.HemisphereLight(0xfffbeb, 0xb9a5e0, 1.85);
const shade = new T.Mesh(
  new T.PlaneGeometry(250, 250),
  new T.ShadowMaterial({ color: 0x5a3f86, opacity: 0.3 }),
);
shade.rotation.x = -Math.PI / 2;
shade.position.y = -0.062;
shade.receiveShadow = true;
scene.add(sun, sky, shade);
const kit = createKit(scene),
  { fixed, live, begin, commit, origin, put, ball, box, cyl, ring, slab, flower } = kit;
// Each resort keeps to a few colors. `wash` is how far things are pulled toward
// them: most for scenery, a little for stations, and never for guests.
let wash = 0;
const mixed = new Map();
function tone(c, much = wash) {
  const place = data?.place ?? 0,
    moons = data?.moons || 0,
    key = place * 11 + Math.round(much * 10) + moons * 100 + "-" + c;
  let found = mixed.get(key);
  if (!found) {
    found = new T.Color(c);
    let best, least = Infinity;
    for (const hex of paletteOf(place, moons).tones) {
      const q = new T.Color(hex),
        d = (found.r - q.r) ** 2 * 1.1 + (found.g - q.g) ** 2 * 1.3 + (found.b - q.b) ** 2;
      if (d < least) [best, least] = [q, d];
    }
    mixed.set(key, found.lerp(best, much));
  }
  return found;
}
const colors = [
  sea,
  honey,
  0xf8979b,
  0x83dfff,
  0xdd99ee,
  0x9ace48,
  0x73daf3,
  0x25bcac,
  0x894433,
  0xa6d876,
  0x996452,
  pink,
  0xa692ed,
  0xf47465,
  0xfab632,
  0xae77ee,
  0x81a6e4,
  0xff6138,
];
const extras = delights(kit),
  { animal, crew } = animals(kit, extras.hat);
const themes = [
  0x86c57b, 0xffda85, 0xdeefff, 0xffb4c8, 0xffc276, 0x4abebf, 0xe4d7ff,
  0x5d5b97,
];
let extentX = 7,
  extentZ = 7;
let data,
  points = [],
  yaw = 0.23,
  turn = 0.23,
  center = { x: 0, z: 0 },
  sites = [],
  plots = [],
  lift = 0,
  crossings = [],
  bounds = 10,
  focus = { x: 0, z: 0, zoom: 1 },
  target = { ...focus },
  oldKey = "",
  lastCommand = -1,
  lastTap = 0,
  burst = 0,
  arrived = 0,
  lastTick = 0;
function frame() {
  const aspect = innerWidth / innerHeight,
    h = bounds / focus.zoom;
  // `lift` centres the view in the space the floating controls leave free.
  Object.assign(cam, {
    left: (-h * aspect) / 2,
    right: (h * aspect) / 2,
    top: h / 2 - lift * h,
    bottom: -h / 2 - lift * h,
  });
  const overview = Math.min(1, Math.max(0, (bounds / focus.zoom - 11) / 10));
  cam.position.set(
    focus.x + 47 * Math.sin(yaw),
    35 + overview * 23,
    focus.z + 47 * Math.cos(yaw),
  );
  cam.lookAt(focus.x, 1.91, focus.z);
  cam.translateZ(150);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
function resize() {
  r.setPixelRatio(Math.min(devicePixelRatio, 1.85));
  r.setSize(innerWidth, innerHeight);
  if (data) fit();
  frame();
}
// Height left between controls covering the top and bottom of the screen.
const free = (inset) =>
  Math.max(innerHeight * 0.3, innerHeight - (inset?.top || 0) - (inset?.bottom || 0));
const TIERS = [2, 5, 10, 20, 30, 40, 50];
const stage = (level) => TIERS.filter((n) => level >= n).length;
function fit() {
  const before = bounds;
  const all = points
    .filter(Boolean)
    .concat(crossings.flatMap((e) => [e.a, e.b].map(([x, z]) => ({ x, z }))));
  for (const i of plots) if (sites[i]) all.push(sites[i]); if(data.decor)all.push(...data.decor);
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const u = all.map((a) => a.x * c - a.z * s),
    v = all.map((a) => a.x * s + a.z * c);
  const mid = (a) => (Math.max(...a) + Math.min(...a)) / 2,
    span = (a) => Math.max(...a) - Math.min(...a);
  center = { x: mid(u) * c + mid(v) * s, z: mid(v) * c - mid(u) * s };
  bounds = Math.max(
    ((span(u) + 17) * innerHeight) / innerWidth,
    ((span(v) * 0.78 + 20) * innerHeight) / free(data.frame),
  );
  // After a station is dropped, the view stays exactly where it was.
  if (moving) {
    target.zoom *= bounds / before;
    focus.zoom *= bounds / before;
  } else if (target.zoom === 1) target = { ...center, zoom: 1 };
}
onresize = resize;
resize();
const mixer = new T.Color(),
  mixerB = new T.Color();
const blend = (a, b, k) => mixer.setHex(a).lerp(mixerB.setHex(b), k).getHex();
const world = landscape(kit, blend),
  decor = art(kit),
  hall = halls(kit);
const track = (i) => (i === 18 ? 18 + data.place : i);
let walkRoutes = new Map();
// The size, height and look of a station now.
const tierOf = (i) => stage(data.levels[i] || 1);
const sizeOf = (i) => sizeAt(tierOf(i));
const liftOf = (i) => heightAt(tierOf(i));
// How much of its building a station has, by looks earned. None at first.
const built = [0, 0, 0.62, 0.78, 0.9, 1, 1.06, 1.14];
function terrace(i, { x, z } = points[i], l = data.levels[i], raise = 0) {
  const c = colors[i] || themes[data.place],
    t = stage(l),
    s = sizeAt(t),
    k = built[t],
    basin = outlines[shapeOf(i, data.place)];
  world.island(x, z, i, t, c, raise);
  if (k) {
    // Smaller buildings stay against the back edge.
    origin(x, heightAt(t) + raise, z - 3.15 * s * (1 - k), 0, s * k);
    hall(i, data.place, t, c);
  }
  origin(x, heightAt(t) + raise, z, 0, s);
  if (i === 1) {
    const high = [1.1, 1.7, 2.2][t] || 3.2;
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.22,
        x = 2.65 * Math.sin(a),
        z = -2.65 * Math.cos(a);
      cyl(x, high / 2 + 0.06, z, 0.29, high, j % 2 ? honey : wood);
    }
    for (let j = 0; j < 3; j++)
      box(0, 0.52 + j * 0.38, 0.84 - j * 0.86, 3.74, 0.57, 0.85, honey);
    for (let j = 0; j < 6; j++)
      ball(
        1.69,
        0.68 + j * 0.14,
        0.12,
        0.37,
        0.25,
        0.29,
        j % 2 ? 0x584238 : 0x725343,
      );
  } else if ([2, 5, 8, 9, 11, 12, 13, 15, 16].includes(i)) {
    const chair = [11, 13, 9].includes(i);
    box(0, 0.52, 0, chair ? 2.3 : 3.85, 0.5, 2.3, wood);
    box(0, 0.91, 0, chair ? 2.4 : 4, 0.36, 2.54, cream);
    box(0.22, 1.14, 0, chair ? 1.99 : 3.55, 0.14, 2.4, c);
    if (chair) {
      box(0, 1.65, -1, 2.4, 1.8, 0.42, c);
      box(0, 1.18, 1.12, 2.3, 0.18, 0.68, cream);
    }
    if (i === 2)
      for (let j = 0; j < 4; j++)
        ball(-1.54, 1.28 + j * 0.15, 0.1, 0.32, 0.14, 0.28, 0x554740);
    if (i === 13) ball(0, 2.97, -0.36, 1.19, 0.61, 1.08, 0xe64c56);
    if (i === 12)
      for (let j = -2; j <= 2; j++)
        cyl(j * 0.48, 0.86, -1.6, 0.21, 1.21, j % 2 ? pink : cream);
    if (i === 15)
      for (let j = -3; j <= 3; j++)
        put(
          5,
          j * 0.65,
          1.52,
          -1.6,
          0.47,
          1.56 - 0.22 * Math.abs(j),
          0.6,
          j % 2 ? 0xe691fd : 0x8473df,
        );
    if (i === 16)
      for (let j = -3; j <= 3; j++)
        ball(j * 0.65, 1.38, -1.02, 0.83, 0.78, 0.84, white);
  } else {
    // The pool follows the shape of the station around it.
    const pool = shapeOf(i, data.place);
    slab(pool, 0.67, 2.02, 0.76, wood);
    slab(pool, 1.07, 1.9, 0.12, c);
    for (let j = 0; j < 24; j++) {
      let a = (tau * j) / 24,
        far = Math.max(0.92, basin(a)),
        u = Math.sin(a) * far,
        v = Math.cos(a) * far;
      if ([0, 10, 17].includes(i))
        ball(
          1.97 * u,
          0.83,
          1.97 * v,
          0.39,
          0.49,
          0.39,
          i === 17 ? 0x643f49 : j % 2 ? 0x747e75 : 0x9ca494,
        );
      else
        box(
          2 * u,
          0.81,
          2 * v,
          0.52,
          0.98,
          0.28,
          i === 3 ? 0xb3efff : j % 2 ? cream : honey,
          0,
          a,
        );
      if (i === 4 && j % 3 === 0) flower(1.49 * u, 1.18, 1.49 * v, pink);
      if (i === 3 && j % 3 === 0)
        box(1.53 * u, 1.2, 1.53 * v, 0.39, 0.41, 0.4, white, 0, a);
      if (i === 6) ball(1.57 * u, 1.22, 1.57 * v, 0.33, 0.28, 0.32, white);
      if (i === 14 && j % 2 === 0)
        cyl(1.99 * u, 1.35, 1.99 * v, 0.25, 0.24, gold);
      if (!i && j % 4 === 0)
        ball(1.49 * u, 1.19, 1.49 * v, 0.17, 0.16, 0.17, 0xff8200);
    }
    if (i === 17)
      for (let j = -1; j <= 1; j++) {
        put(4, j * 1.3, 1.66, -1.7, 1, 2.86, 1, 0x593339);
        ball(j * 1.3, 2.85, -1.7, 0.26, 0.32, 0.26, 0xff6418);
      }
  }
  decor.build(track(i), t);
}
const terrain = ground(scene);
let geography = "",
  plan;
function layout() {
  if (held?.done) held = null;
  const key=JSON.stringify([data.place,data.levels.map(Boolean),data.positions,data.decor,!!data.building]);
  if (key !== geography) {
    geography = key;
    sites=layoutSites(data);
    points = [];
    // Offer the three cheapest closed stations. Tours have no prices.
    plots = data.prices
      ? data.levels
          .flatMap((l, i) => (l ? [] : [i]))
          .sort((a, b) => data.prices[a] - data.prices[b])
          .slice(0, data.building ? 3 : 1)
      : [];
    data.levels.forEach((l, i) => {
      if (l) points[i] = sites[i];
    });
    plan = trails(data.place, points,data.decor);
    walkRoutes = plan.routes;
    terrain.roads(plan.edges);
    trips.clear();
    crossings = plan.crossings;
    extentX = Math.max(...sites.filter(Boolean).map((a) => Math.abs(a.x))) + 8;
    extentZ = Math.max(...sites.filter(Boolean).map((a) => Math.abs(a.z))) + 8;
  }
  paint();
  placeGlows();
  fit();
}
// Draws everything that stands still.
function paint() {
  begin(fixed);
  kit.look.tone = tone;
  wash = 0.68;
  world.bed(
    data.place,
    extentX,
    extentZ,
    points,
    plan,
    plots.map((i) => sites[i]).filter(Boolean),
    data.decor,
    data.lit,
  );
data.decor?.forEach(world.ornament);
  wash = 0.34;
  points.forEach((_, i) => i !== held?.i && terrace(i));
  kit.look.tone = null;
  commit();
  r.shadowMap.needsUpdate = true;
}
// The ground is higher on a station's steps and base.
function footing(x, z) {
  let up = 0;
  points.forEach((s, i) => {
    const d = Math.hypot(x - s.x, z - s.z),
      edge = 4.6 * sizeOf(i);
    if (d >= edge) return;
    // Rises over the steps with no sudden start or stop.
    const k = Math.min(1, (edge - d) / (1.4 * sizeOf(i)));
    up = Math.max(up, k * k * (3 - 2 * k) * (liftOf(i) + 0.22 * sizeOf(i)));
  });
  return up;
}
const clamp = T.MathUtils.clamp,
  // Moves part of the way each frame, by the same amount per second at any speed.
  ease = (rate, dt) => 1 - Math.exp(-rate * dt),
  smooth = (u) => u * u * (3 - 2 * u),
  turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
// How far along each route every point is, so walking never has to search.
const measured = new WeakMap();
function measure(route) {
  if (!measured.has(route)) {
    const far = [0];
    for (let j = 1; j < route.length; j++)
      far.push(far[j - 1] + Math.hypot(route[j][0] - route[j - 1][0], route[j][1] - route[j - 1][1]));
    measured.set(route, far);
  }
  return measured.get(route);
}
function along(route, far, d) {
  d = clamp(d, 0, far.at(-1));
  let a = 0,
    b = far.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (far[m] <= d) a = m;
    else b = m;
  }
  const u = (d - far[a]) / (far[b] - far[a] || 1);
  return [route[a][0] + (route[b][0] - route[a][0]) * u, route[a][1] + (route[b][1] - route[a][1]) * u];
}
// Where each guest is on the way. The rules only say how many seconds are left,
// once a second, so each guest walks at a steady pace and gently catches up.
const trips = new Map();
const HOP = 0.8;
function walk(w, real, dt, line) {
  const route = walkRoutes.get(w.from * 100 + w.to),
    far = measure(route),
    long = far.at(-1),
    total = w.duration || 4,
    due = clamp((total - w.left + Math.min(1, (real - arrived) / 1000)) / total, 0, 1);
  let m = trips.get(w.id);
  if (!m || m.route !== route) {
    m = { route, part: due, age: due < 0.3 && !m ? 0 : HOP, aside: line, step: 0 };
    trips.set(w.id, m);
  }
  m.seen = real;
  m.age += dt;
  const late = (due - m.part) * total;
  if (Math.abs(late) > 4) m.part = due;
  else m.part = Math.min(1, m.part + (dt / total) * clamp(1 + late * 0.7, 0, 2));
  // Set off and arrive gently.
  const R = Math.min(0.2, 1.6 / long),
    p = m.part;
  const eased = (p < R ? (p * p) / (2 * R) : p > 1 - R ? 1 - R - (1 - p) ** 2 / (2 * R) : p - R / 2) / (1 - R),
    d = eased * long;
  // Averaging a little of the path ahead and behind rounds every bend.
  const [ax, az] = along(route, far, d - 0.7),
    [bx, bz] = along(route, far, d + 0.7),
    [cx, cz] = along(route, far, d);
  let x = (ax + bx + cx * 2) / 4,
    z = (az + bz + cz * 2) / 4;
  const waiting = !w.left && p > 0.97;
  m.aside += ((waiting ? line : 0) - m.aside) * ease(4, dt);
  const goal = waiting ? Math.PI : Math.atan2(bx - ax, bz - az);
  m.face = m.face == null ? goal : turnTo(m.face, goal, ease(7, dt));
  const moved = m.x == null ? 0 : Math.hypot(x - m.x, z - m.z);
  m.x = x;
  m.z = z;
  m.step += Math.min(moved, 0.5) * 460;
  // Fades between walking and standing.
  m.pace = (m.pace ?? 0) + ((moved > dt * 0.5 ? 1 : 0) - (m.pace ?? 0)) * ease(9, dt);
  return { x: x + m.aside, z, a: m.face, m, waiting };
}
function animate(real, dt) {
  // Reduced motion freezes idle movement but guests still travel.
  const t = data.still ? 0 : real;
  begin(live);
world.motion(t)
 if (held) {
  const to = held.goal,
    k = data.still ? 1 : ease(held.done ? 9 : 16, dt);
  held.x += (to.x - held.x) * k;
  held.z += (to.z - held.z) * k;
  held.up += ((held.done ? 0 : 1.5) - held.up) * (data.still ? 1 : ease(10, dt));
  kit.look.tone = tone;
  wash = 0.34;
  terrace(held.i, held, data.levels[held.i], held.up);
  kit.look.tone = null;
  // Back on the ground: draw it with everything else again.
  if (held.done && (held.back ? Math.hypot(to.x - held.x, to.z - held.z) < 0.05 && held.up < 0.03 : real - held.done > 1500)) {
    held = null;
    commit();
    paint();
    begin(live);
  }
 }
 if(edit?.spot){
 const {x,z}=edit.spot
 if(edit.kind>=0)world.ornament({...edit.spot,kind:edit.kind})
 else if(!held)terrace(edit.i,edit.spot,Math.max(1,data.levels[edit.i]))
 origin(x,0,z)
 const color=allowed()?0x11ffc0:0xff3441,r=edit.kind<0?4.6*sizeOf(edit.i):2.2
 ring(0,.34,0,r,color)
 for(let j=0;j<12;j++)orbMarker(j)
 function orbMarker(j){const a=j*tau/12+t*.0003;ball(r*Math.cos(a),.6,r*Math.sin(a),.16,.16,.16,color)}
 origin()
 }
  const cheering = party && real - party < 3200 && !data.still;
  if (party) {
    const p = (real - party) / 3200;
    if (p > 1) party = 0;
    else extras.party(points.filter(Boolean), Math.max(0, p), data.still, T.MathUtils.clamp(bounds / focus.zoom / 15, 0.6, 1.8));
  }
  if (data.event && !edit) {
    extras.event(data.place, data.event.spots, t);
    if (!data.still)
      extras.sky(
        data.place,
        focus,
        (bounds / focus.zoom) * 0.62 * Math.max(1, innerWidth / innerHeight),
        t,
      );
  }
  const guest = data.visitor;
  if (guest && points[guest.at]) {
    const { x, z } = points[guest.at],
      hop = data.still ? 0 : 0.35 * Math.abs(Math.sin(t * 0.005));
    const px = x - 3 * sizeOf(guest.at),
      pz = z + 4.4 * sizeOf(guest.at);
    origin(px, 0, pz);
    ring(0, 0.4, 0, 1.15 + 0.1 * Math.sin(t * 0.006), gold);
    for (let j = 0; j < 7; j++) {
      const a = (j * tau) / 7 + t * 0.0012,
        up = (t * 0.0005 + j * 0.31) % 1;
      put(5, 1.1 * Math.cos(a), 0.4 + 2.6 * up, 1.1 * Math.sin(a), 0.13 * (1 - up), 0.2 * (1 - up), 0.13 * (1 - up), gold);
    }
    animal(guest.kind, px, 0.42 + hop, pz, 0.2, t, 1.35, true);
    const goal = points[guest.want];
    if (goal) {
      origin(goal.x, 0, goal.z);
      ring(0, 0.3, 0, 4.7 * sizeOf(guest.want) + 0.2 * Math.sin(real * 0.006), gold);
      put(4, 0, 5.4 * sizeOf(guest.want) + 0.35 * Math.sin(real * 0.006), 0, 0.6, 1.1, 0.6, gold, Math.PI);
    }
    origin();
  }
  const close = focus.zoom > 1.4;
  points.forEach((home, i) => {
    // Everyone rides along while their station is being moved.
    const { x, z } = held?.i === i ? held : home,
      s = sizeOf(i),
      lift = liftOf(i) + (held?.i === i ? held.up : 0),
      grow = s / 1.45;
    if (
      close &&
      Math.hypot(x - focus.x, z - focus.z) >
        (bounds / focus.zoom) * Math.max(1, innerWidth / innerHeight) + 6
    )
      return;
    const kind = data.active[i]?.kind || 0;
    const chosen = i === data.selected,
      age = (t - burst) / 1000;
    const jump =
      (treats.some((x) => x.i === i) && !data.still ? 0.35 * Math.abs(Math.sin(real * 0.014)) : 0) +
      (chosen && age < 0.6 ? 0.32 * Math.sin(Math.max(0, age) * 5.236) : 0) +
      (cheering ? 0.75 * Math.abs(Math.sin(real * 0.008 + i)) : 0);
    if (data.arranging && held?.i !== i) {
      // Every station that can be dragged stands in a slowly turning ring.
      origin();
      for (let n = 0; n < 14; n++) {
        const a = (n / 14) * tau + (data.still ? 0 : t * 0.0003);
        box(x + 4.9 * s * Math.sin(a), 0.3, z + 4.9 * s * Math.cos(a), 1.5, 0.24, 0.5, white, 0, a);
      }
    }
    const local = () => origin(x, lift, z, 0, s);
    local();
    const shape = shapeOf(i, data.place),
      reach = outlines[shape];
    if (chosen) slab(shape, 0.17, 3.44 + 0.04 * Math.sin(t * 0.004), 0.11, 0xffd337);
    const y =
      i === 1
        ? 1.14
        : [2, 5, 8, 9, 11, 12, 13, 15, 16].includes(i)
          ? 1.19
          : 0.77;
    if (data.progress) {
      const part =
        data.progress[i] + data.rate[i] * Math.min(1, (real - arrived) / 1000);
      for (let j = 0; j < Math.min(1, part) * 28; j++) {
        const a = (j / 28) * tau;
        ball(3.21 * reach(a) * Math.sin(a), 0.28, 3.21 * reach(a) * Math.cos(a), 0.1, 0.07, 0.1, 0x2fdca6);
      }
    }
    drawCare(i, performance.now());
    if (drag?.ok[i]) {
      const on = drag.over === i;
      ring(0, 0.5, 0, (on ? 4.3 : 4) + 0.12 * Math.sin(real * 0.007), on ? gold : white);
    }
    if (moment?.i === i) {
      const p = (real - moment.at) / 1900;
      if (p > 1) moment = null;
      else
        for (let j = 0; j < 40; j++) {
          const a = j * 2.4,
            out = (1.2 + (j % 5) * 0.75) * Math.min(1, p * 2.4),
            size = 0.2 * (1 - p * 0.7);
          put(
            5,
            out * Math.sin(a),
            1.6 + 7.5 * p * (1.15 - p) * (1.3 + (j % 4) * 0.3),
            out * Math.cos(a),
            size,
            size * 1.6,
            size,
            [gold, pink, sea, white][j % 4],
            p * 9 + j,
          );
        }
    }
    const job = data.staff.indexOf(i);
    if (job >= 0) {
      let busy = !(job === 1 && data.tick % 6 === 0);
      animal(
        0,
        x + 2.35 * s,
        lift + 0.3 * s,
        z + 0.18 * s,
        -1.04,
        busy ? t : 0,
        1.3 * grow,
        false,
        job,
      );
      if (data.paired?.includes(job))
        extras.heart(x + 2.35 * s, lift + 2.9 * s + 0.12 * Math.sin(t * 0.004), z + 0.18 * s, 1.3 * grow);
      local();
      if (busy && [0, 3, 4, 6, 7, 10, 14, 17, 18].includes(i)) {
        box(
          1.28,
          1.52 + 0.25 * Math.sin(t * 0.006),
          0.68,
          0.42,
          0.23,
          0.42,
          wood,
        );
        for (let j = 0; j < 4; j++)
          ball(
            1.17,
            1.12 + ((j * 0.17 + t * 0.001) % 0.55),
            0.68,
            0.046,
            0.086,
            0.05,
            sea,
          );
      } else if (busy)
        box(
          1.34,
          1.53 + 0.14 * Math.sin(t * 0.006),
          0.66,
          0.54,
          0.17,
          0.57,
          cream,
        );
      else
        for (let j = 0; j < 3; j++)
          ball(1.78, 2.4 + j * 0.25, 0.43, 0.07, 0.07, 0.07, white);
    }
    const shiver = i === 3 ? 0.044 * Math.sin(t * 0.045) : 0;
    const giggle = i === 7 ? 0.16 * Math.abs(Math.sin(t * 0.01)) : 0;
    const float =
      i === 18 && data.place === 7 ? 0.46 + 0.41 * Math.sin(t * 0.003) : 0;
    // A new guest hops in from the door.
    const since = arrivals.has(i) && !data.still ? (real - arrivals.get(i)) / 850 : 1;
    if (since >= 1) arrivals.delete(i);
    const seat = smooth(clamp(since, 0, 1));
    animal(
      kind,
      x + shiver,
      lift + (0.25 + (y - 0.25) * seat) * s + (1 - Math.abs(2 * seat - 1) ** 2) * 1.1 * s + jump + giggle + float,
      z + (1 - seat) * 3 * s,
      Math.PI * (1 - smooth(clamp(since * 1.6 - 0.6, 0, 1))) + 0.19 + (i === 7 ? 0.17 * Math.sin(t * 0.01) : 0),
      t + i * 90,
      (1.25 + 0.15 * seat) * grow,
      false,
      -1,
      i,
    );
    local();
    if (i === 18) {
      const theme = data.place;
      for (let j = 0; j < 6; j++) {
        let a = (j * tau) / 6 + t * 0.001;
        const x = 1.37 * Math.sin(a),
          z = 1.37 * Math.cos(a);
        if (theme === 0) box(x, 1.19, z, 0.13, 0.12, 0.54, leaf, 0, a);
        if (theme === 1) {
          ball(x, 1.25, z, 0.24, 0.21, 0.22, wood);
          ball(x, 1.41, z, 0.18, 0.06, 0.18, cream);
        }
        if (theme === 2)
          ball(
            x,
            1.24 + ((t * 0.001 + j * 0.58) % 2.6),
            z,
            0.09,
            0.09,
            0.09,
            white,
          );
        if (theme === 3) flower(x, 1.21, z, pink);
        if (theme === 4) put(4, x, 1.36, z, 0.32, 0.52, 0.32, honey);
        if (theme === 5)
          ball(x, 1.34 + 0.24 * Math.sin(a * 3), z, 0.22, 0.22, 0.22, white);
        if (theme === 6) ball(x, 1.51, z, 0.49, 0.34, 0.49, white);
        if (theme === 7)
          ring(0, 1.35 + 0.31 * j, 0, 2 - 0.1 * j, j % 2 ? sea : pink);
      }
    }
    if (i === 7)
      for (let j = 0; j < 5; j++)
        ball(
          1.32 * Math.sin(t * 0.002 + j),
          1.21,
          1.32 * Math.cos(t * 0.002 + j),
          0.2,
          0.1,
          0.086,
          j % 2 ? gold : pink,
          0,
          t * 0.002 + j,
        );
    if (i === 16)
      for (let j = 0; j < 3; j++)
        ball(
          0.55,
          3.53 + j * 0.31 + 0.09 * Math.sin(t * 0.003),
          0,
          0.09 + j * 0.033,
          0.09 + j * 0.033,
          0.09 + j * 0.033,
          white,
        );
    if (i === 0)
      for (let j = 0; j < 3; j++) {
        const a = t * 0.00086 + (j * tau) / 3;
        ball(
          1.54 * Math.sin(a),
          1.16,
          1.54 * Math.cos(a),
          0.14,
          0.12,
          0.29,
          j === 1 ? white : 0xff7214,
          0,
          a + 1.57,
        );
      }
    if (i === 12)
      for (let j of [-1, 1])
        ball(
          0.82 * j,
          2.17 + 0.45 * Math.sin(t * 0.003),
          0.32,
          0.17,
          0.17,
          0.21,
          cream,
        );
    if (i === 11)
      for (let j = -2; j <= 2; j++)
        cyl(
          j * 0.29,
          1.51,
          1.16,
          0.108,
          0.33,
          [pink, gold, sea, white, leaf][j + 2],
        );
    if (i === 14 || i === 8)
      for (let j = -2; j <= 2; j++)
        ball(j * 0.28, 1.28, 0.79, 0.17, 0.15, 0.095, i === 14 ? gold : wood);
    if (i === 6)
      for (let j = 0; j < 12; j++)
        ball(
          1.14 * Math.cos(j),
          1.35 + ((j * 0.52 + t * 0.00065) % 1.41),
          Math.sin(j),
          0.14,
          0.14,
          0.14,
          white,
        );
    decor.animate(
      track(i),
      stage(data.levels[i]),
      t,
    );
    if (paid.has(i)) {
      const p = (real - paid.get(i)) / 1140;
      if (p > 1 || data.still) paid.delete(i);
      else
        for (let j = 0; j < 3; j++) {
          const size = 0.15 * (1 - p * 0.6);
          put(
            2,
            1 + j * 0.3,
            2.2 + p * 1.5 - 0.23 * j,
            0.9,
            size,
            0.07,
            size,
            gold,
            1.4,
            p * 7,
          );
        }
    }
    if (chosen && age >= 0 && age < 0.74)
      for (let j = 0; j < 12; j++)
        put(
          5,
          1.58 * Math.sin((j * tau) / 12),
          1.41 + age * 3 + 0.53 * Math.cos(j * 3),
          1.58 * Math.cos((j * tau) / 12),
          0.096,
          0.15,
          0.096,
          j % 2 ? gold : white,
        );
    if ([0, 1, 6, 17].includes(i))
      for (let j = 0; j < 5; j++) {
        let u = (t * 0.00054 + j * 0.23) % 1;
        ball(
          (j % 2 ? 1 : -1) * (1.31 + 0.14 * Math.cos(t * 0.005)),
          1.2 + u * 1.76,
          0.2,
          0.095 * (1 - u),
          0.135 * (1 - u),
          0.09 * (1 - u),
          white,
        );
      }
  });
  // A linen runner goes back and forth between the gate and the first station.
  const home = held?.i === 0 ? held : points[0],
    u = data.still ? 0 : (real / 9000) % 1,
    travel = 0.5 - 0.5 * Math.cos(u * tau),
    lx = home.x,
    lz = home.z + GATE + 0.6 + (2.9 * sizeOf(0) - GATE - 0.6) * travel,
    ly = 0.16 + footing(lx, lz) + (held?.i === 0 ? held.up : 0),
    // Turns around while standing still at each end.
    la = Math.PI * (0.5 + 0.5 * smooth(clamp(Math.sin(u * tau) * 2 + 0.5, 0, 1)) * 2 - 0.5);
  animal(0, lx, ly, lz, la, (u < 0.5 ? travel : 2 - travel) * 5 * 460, 1, true, 0);
  if (u < 0.5) {
    origin(lx, ly, lz, la, 1);
    for (let n = 0; n < 3; n++)
      box(0, 1 + n * 0.18, 0.89, 1.11, 0.19, 0.59, n % 2 ? sea : white);
  }
  // Once the story ends, Nana rests by the first station.
  if (data.nana) {
    animal(NANA, home.x - 2.4 * sizeOf(0), liftOf(0) + 0.35 * sizeOf(0), home.z + 1.9 * sizeOf(0), 0.5, t, 1.4);
    if (Math.floor(real / 5000) % 3 === 0) extras.heart(home.x - 2.4 * sizeOf(0), liftOf(0) + 5, home.z + 1.9 * sizeOf(0), 1.3);
    origin();
  }
  const waiting = {};
  for (const w of data.walkers) {
    if (!w.left) waiting[w.to] = (waiting[w.to] || 0) + 1;
    const { x, z, a, m } = walk(w, real, dt, ((waiting[w.to] || 1) - 1) * 1.5 - 0.6);
    let height = 0.09 + footing(x, z);
    for (const { a, b } of crossings) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        u = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz);
      if (u >= 0 && u <= 1 && Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u) < 1.4)
        height = Math.max(height, 0.12 + 0.52 * Math.sin(Math.PI * u));
    }
    // Leaving guests hop down from their station first.
    let X = x,
      Z = z;
    const from = points[w.from];
    if (m.age < HOP && from && !data.still) {
      const k = smooth(m.age / HOP);
      X = from.x + (x - from.x) * k;
      Z = from.z + (z - from.z) * k;
      height = (liftOf(w.from) + 0.8 * sizeOf(w.from)) * (1 - k) + height * k + 1.6 * Math.sin(Math.PI * k);
    }
    origin(X, 0.1 + footing(X, Z), Z);
    ball(0, 0, 0, 0.5, 0.015, 0.42, 0x966543);
    // Guests are delighted by decorations they pass.
    const near = cheering || data.decor?.some((o) => Math.hypot(o.x - X, o.z - Z) < 5.5);
    m.joy = (m.joy ?? 0) + ((near ? 1 : 0) - (m.joy ?? 0)) * ease(4, dt);
    if (m.joy > 0.05) {
      origin();
      extras.heart(X, height + 3.1 + 0.15 * Math.sin(t * 0.006 + w.id), Z, 1.3 * m.joy);
      height += 0.28 * m.joy * Math.sin(t * 0.007 + w.id) ** 2;
    }
    animal(w.kind, X, height + 0.03, Z, a, m.pace > 0.02 ? m.step + w.id * 17 : t + w.id * 17, 1.25, m.pace);
  }
  for (const [id, m] of trips) if (real - m.seen > 500) trips.delete(id);
  commit();
}
function focusOn(i, near = 1) {
  if (!points[i]) return;
  const view = Math.max(
    (10.6 * sizeOf(i) * innerHeight) / free(data.inset),
    (10 * sizeOf(i) * innerHeight) / innerWidth,
  );
  target = { ...points[i], zoom: Math.max(1, (bounds / view) * near) };
}
function zoom(f) {
  target.zoom = Math.min(
    Math.max(2.7, bounds / 6),
    Math.max(1, target.zoom * f),
  );
  if (target.zoom <= 1.01) {
    fit();
    target = { ...center, zoom: 1 };
  }
}
const paid = new Map(),
  arrivals = new Map();
window.pulse = (d) => {
  const now = performance.now();
  if (d.tick !== lastTick) {
    lastTick = d.tick;
    arrived = now;
  }
  const first = !data,
    changed = data && d.place !== data.place;
  if (!data || changed) {
edit=null;held=null;paid.clear();arrivals.clear();trips.clear();
    moment = null;
  } else
    d.active.forEach((a, i) => {
      if (a && data.active[i] && data.active[i].id !== a.id) {
        paid.set(i, now);
        if (!d.paused) arrivals.set(i, now);
        if (d.moods && points[i] && !d.paused) showFace(i, d.moods[i], now);
      }
    });
  if (data && d.cheer !== data.cheer) party = now;
  // Coins and praise rise from a guest who was just looked after.
  if (d.paid && data && d.paid.id !== data.paid?.id) {
    faces.unshift({ i: d.paid.i, icon: d.paid.text, at: now, long: true });
    faces.length = Math.min(faces.length, faceViews.length);
    if (d.paid.score > 2) moment = { i: d.paid.i, at: now };
  }
  const grown =
    data && !changed
      ? d.levels.findIndex(
          (l, i) => data.levels[i] && stage(l) > stage(data.levels[i]),
        )
      : -1;
  data = d;
  // A whole save has one count per resort.
  if (Array.isArray(d.moons)) d.moons = d.moons[d.place];
  crew.tick = d.tick;
  crew.hats = d.hats || [];
  const clock = d.hour ?? new Date().getHours();
  crew.night = clock >= 21 || clock < 6;
  const wasOn = theater.on;
  theater.set(d.stage, crew.night);
  if (theater.on !== wasOn) {
    // Nothing floats over the stage. Coming back needs the map's shadows again.
    if (theater.on) for (const b of document.querySelectorAll("button,body>div")) b.style.visibility = "hidden";
    else for (const b of document.querySelectorAll("button,body>div")) b.style.visibility = "";
    r.shadowMap.needsUpdate = true;
  }

  let k = JSON.stringify([d.place,d.levels,d.positions,d.decor,!!d.building,d.lit,d.moons]);
  if (oldKey !== k) {
    oldKey = k;
    layout();
    burst = now;
    if (first) {
      // Open near the player's stations instead of far above the whole map.
      zoom(0);
      const built = points.filter(Boolean),
        mid = (k) => (Math.min(...built.map((q) => q[k])) + Math.max(...built.map((q) => q[k]))) / 2,
        wide = (k) => Math.max(...built.map((q) => q[k])) - Math.min(...built.map((q) => q[k])) + 24,
        // Never so far out that stations look small.
        tall = Math.min(
          120,
          Math.max((46 * innerHeight) / free(data.inset), (wide("z") * 0.8 * innerHeight) / free(data.inset), (wide("x") * innerHeight) / innerWidth),
        );
      if (built.length && bounds / tall > 1.05) {
        // Look at the station nearest the middle, so there's always one in view.
        const near = built.reduce((a, q) => (Math.hypot(q.x - mid("x"), q.z - mid("z")) < Math.hypot(a.x - mid("x"), a.z - mid("z")) ? q : a));
        const k = tall === 120 ? 1 : 0;
        target = { x: mid("x") + (near.x - mid("x")) * k, z: mid("z") + (near.z - mid("z")) * k, zoom: bounds / tall };
      }
      Object.assign(focus, target);
    } else if (moving) moving = false;
    else if (changed || target.zoom < 1.03) zoom(0);
    else focusOn(d.selected);
    // Go in close to show off a new addition, then ease back out.
    if (grown >= 0 && !d.still) {
      moment = { i: grown, at: now };
      focusOn(grown, 1.3);
      const command = d.command;
      setTimeout(() => {
        if (data.command === command && data.selected === grown && !edit && !fingers.size) focusOn(grown);
      }, 1900);
    }
  }
  // Arrive close to the first station, then rise to take in the whole resort.
  if (changed && !d.still && points[0]) {
    Object.assign(focus, points[0], { zoom: Math.max(2.4, bounds / 11) });
    arriving = now;
  }
  if (d.pulse !== lastTap) {
    burst = now;
    lastTap = d.pulse;
  }
  if (lastCommand !== d.command) {
    lastCommand = d.command;
    if (d.view?.startsWith("place")) startEdit(Number(d.view.slice(5)));
    if (d.view?.startsWith("decor")) {
      startEdit(0, Number(d.view.slice(5)));
      // Zoomed in on a station, there's no open ground in sight.
      if (target.zoom > 1.6) target.zoom = 1.6;
    }
    if (d.view === "focus") edit = null;
    if (d.view === "rotate") {
      turn += Math.PI / 4;
      if (target.zoom === 1) fit();
    }
    if (d.view === "all") {
      turn = 0.23 + Math.round((turn - 0.23) / tau) * tau;
      fit();
      zoom(0);
    }
    if (d.view === "cancel") edit = null;
    if (d.view === "in") zoom(1.5);
    if (d.view === "out") zoom(0.667);
    if (d.view === "focus") focusOn(d.selected);
  }
};
// Nana's bungalow or a mini game, shown instead of the map.
const theater = createStage(r, send);
// Buttons outside the map play the games too.
window.play = (name) => theater.on && theater.act(name);
// A picture of the map without anything floating over it.
window.photo = () => {
  if (!data) return;
  r.render(scene, cam);
  send(0, "photo", { image: canvas.toDataURL("image/jpeg", 0.9) });
};
const fingers = new Map();
let dragged = false,
  drag = null,
  moment = null,
  party = 0,
  arriving = -1e9;
const project = (x, y, z) => {
  const v = new T.Vector3(x, y, z).project(cam);
  return [((1 + v.x) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
};
function send(station, action = "select",extra={}) {
  const msg = { station, action, ...extra };
  if (window.ReactNativeWebView)
    window.ReactNativeWebView.postMessage(JSON.stringify(msg));
  else window.parent.postMessage(msg, "*");
}
const paper = "#fffdf2e0",
  bright = "#ffcb6be8";
function chip(bg, fn) {
  const b = document.createElement("button");
  b.style.cssText =
    "position:absolute;top:0;left:0;min-height:40px;border:1.5px solid #ffffffd0;border-radius:22px;padding:8px 15px;color:#15483d;font:500 15px Quicksand,system-ui;box-shadow:0 5px 16px #17342333;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);white-space:nowrap;touch-action:manipulation;background:" +
    bg;
  b.onclick = fn;
  document.body.append(b);
  return b;
}
let edit=null
function startEdit(i,kind=-1,index=-1){
 edit={i,kind,index,spot:kind<0?sites[i]:data.decor[index]||null}
 if(kind<0){
 zoom(0)
 if(edit.spot)target={...edit.spot,zoom:Math.max(1,bounds/Math.max(24,30*innerHeight/innerWidth))}
 }
}
// A station being carried: where it is now, where it's going and how high.
let held = null,
  press = null,
  // Set when the player has just put something down, so the camera stays.
  moving = false;
const caster = new T.Raycaster(),
  floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
function groundAt(px, py) {
  caster.setFromCamera(new T.Vector2((px / innerWidth) * 2 - 1, 1 - (py / innerHeight) * 2), cam);
  return caster.ray.intersectPlane(floor, new T.Vector3()) || { x: 0, z: 0 };
}
const half = (v) => Math.round(v * 2) / 2 || 0;
function pickUp(i, px, py) {
  const at = edit?.i === i && edit.kind < 0 && edit.spot ? edit.spot : sites[i],
    hand = groundAt(px, py);
  caring = null;
  tended = true;
  edit = { i, kind: -1, index: -1, spot: { ...at }, held: true };
  if (points[i]) {
    held = { i, x: at.x, z: at.z, up: 0, goal: { ...at }, home: sites[i] };
    paint();
  }
  press = { i, x: px, y: py, dx: at.x - hand.x, dz: at.z - hand.z, carry: true };
  send(i, "lift");
}
function carry() {
  const hand = groundAt(press.x, press.y),
    x = clamp(hand.x + press.dx, -EDGE, EDGE),
    z = clamp(hand.z + press.dz, -EDGE, EDGE);
  edit.spot = { x: half(x), z: half(z) };
  if (held) held.goal = { x, z };
}
function putDown() {
  const { i, spot } = edit;
  press = null;
  if (!held) {
    // Something new still needs paying for, so it waits for the button.
    edit.held = false;
    return;
  }
  const same = spot.x === held.home.x && spot.z === held.home.z,
    good = !same && allowed();
  held.done = performance.now();
  held.back = !good;
  held.goal = good ? spot : { x: held.home.x, z: held.home.z };
  edit = null;
  if (good) {
    moving = true;
    send(i, "place", { spot, dragged: true });
  } else if (!same) send(i, "blocked");
}
function allowed(){
 if(!edit?.spot)return false
 const {i,kind,index,spot}=edit
 return validSpot(data.place,spot,points.filter((_,j)=>kind>=0||i!==j),data.decor.filter((_,j)=>j!==index),kind>=0)
}
// A price sign on each open plot, and a bubble over stations that need a look.
const signs = [0, 1, 2].map((k) => chip(paper, () => startEdit(plots[k])));
const bubbles = Array.from({ length: 19 }, () => {
  const b = document.createElement("div");
  b.style.cssText =
    "position:absolute;top:0;left:0;width:32px;height:32px;border-radius:16px;border:1.5px solid #fff;background:#fffdf2e8;box-shadow:0 3px 9px #17342340;display:flex;align-items:center;justify-content:center;font-size:17px;pointer-events:none";
  document.body.append(b);
  return b;
});
const cancel=chip(paper,()=>edit=null)
const remove=chip("#ffc7b5e8",()=>{send(0,"remove",edit);edit=null})
const confirm=chip(bright,()=>{
 if(!allowed())return
 const {i,kind}=edit
 send(i,kind<0?"place":"decorate",edit)
 if(kind<0&&!data.levels[i]&&data.cash<data.prices[i])return
 edit=null
})
const palette=document.createElement("div")
palette.style.cssText="position:absolute;left:0;right:0;top:0;display:flex;gap:6px;padding:10px 12px 14px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x"
document.body.append(palette)
function editorLabels(){
 const small=edit&&edit.kind>=0,open=edit&&!edit.held
 palette.hidden=!small
 palette.style.display=small?"flex":"none"
 if(small&&palette.dataset.names!==String(data.ornaments)){
 palette.replaceChildren()
 palette.dataset.names=String(data.ornaments)
 data.ornaments.forEach((name,k)=>{
 const btn=chip(paper,()=>edit.kind=k)
 btn.style.position="relative";btn.style.flexShrink=0;btn.textContent=name||"";btn.style.display=name?"":"none";palette.append(btn)
 })}
 if(small)Array.from(palette.children).forEach((b,i)=>b.style.background=i===edit.kind?bright:paper)
 const bottom=innerHeight-(data.safe?.bottom||0)-38,top=data.safe?.top||0
 palette.style.top=top+"px"
 label(cancel,open&&"Cancel",58,bottom)
 label(remove,small&&edit.index>=0&&"Remove",innerWidth-60,top+82)
 let str=""
 if(open){
 const {i,kind,index}=edit
 str=!edit.spot?"Tap land to place":!allowed()?"Needs clear land":small?index<0?"Place "+data.ornaments[kind]+" · "+data.ornamentCost:"Save "+data.ornaments[kind]:data.levels[i]?"Move here":"Build "+data.titles[i]+" · "+data.labels[i]
 confirm.disabled=!allowed()
 confirm.style.background=confirm.disabled?"#ffeee6d8":bright
 confirm.style.maxWidth=innerWidth-128+"px";confirm.style.overflow="hidden";confirm.style.textOverflow="ellipsis"
 }
 label(confirm,str,innerWidth/2+48,bottom)
}
// The special guest's wish. Tapping it helps the player find the station.
const wish = chip("#fff3c9f4", () => send(data.visitor.at, "visitor"));
wish.style.fontSize = "19px";
// One button for each thing an event leaves on the map.
const finds = [0, 1, 2, 3, 4].map((index) => {
  const b = chip("#fff3c9f4", () => send(0, "collect", { index }));
  b.style.minWidth = "44px";
  b.style.minHeight = "44px";
  b.style.padding = "0";
  b.style.fontSize = "22px";
  return b;
});
const faces = [];
const faceViews = Array.from({ length: 5 }, () => {
  const b = document.createElement("div");
  b.style.cssText =
    "position:absolute;top:0;left:0;font:700 22px Quicksand,Medium,sans-serif;color:#fff;-webkit-text-stroke:4px #15483d;paint-order:stroke fill;white-space:nowrap;pointer-events:none;filter:drop-shadow(0 2px 3px #17342355)";
  document.body.append(b);
  return b;
});
// Unhappy guests always show. Happy ones show while the player is close.
function showFace(i, mood, now) {
  const icon = mood < 55 ? "💢" : mood < 72 ? "💭" : mood >= 90 ? ":heart:" : "";
  if (!icon || (mood >= 72 && focus.zoom < 1.4)) return;
  faces.unshift({ i, icon, at: now });
  faces.length = Math.min(faces.length, faceViews.length);
}
// Text where words like :key: become small pictures.
function caption(b, str) {
  if (b.said === str) return;
  b.said = str;
  b.replaceChildren(
    ...str.split(/:(\w+):/).map((part, k) => {
      if (k % 2 === 0) return document.createTextNode(part);
      const img = new Image();
      img.src = pictures[part];
      img.alt = "";
      img.style.cssText = "width:1.55em;height:1.55em;vertical-align:-.42em;pointer-events:none";
      return img;
    }),
  );
}
function label(b, str, x, y) {
  if (!str) {
    b.hidden = true;
    return;
  }
  b.hidden = false;
  caption(b, str);
  b.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
}
function labels() {
  editorLabels();
  const quiet = edit || !data.labels;
  askLabels(quiet, performance.now());
  signs.forEach((sign, k) => {
    const i = plots[k],
      site = sites[i];
    const [x, y] = site ? project(site.x, 0.6, site.z) : [0, 0];
    label(sign, !quiet && !data.card && !drag && site && ":key: " + data.labels[i],
      // Keep the whole sign on screen while its plot is.
      x > 0 && x < innerWidth ? T.MathUtils.clamp(x, 56, innerWidth - 56) : x,
      y,
    );
    if (site && !quiet) {
      sign.style.background = data.cash >= data.prices[i] ? bright : paper;
      sign.setAttribute("aria-label", "Build " + data.titles[i] + ", " + data.labels[i]);
    }
  });
  const place = data.eventInfo;
  finds.forEach((b, j) => {
    const o = !edit && !drag && data.event?.spots[j];
    const [x, y] = o ? project(o.x, 0.8, o.z) : [0, 0];
    // Anything out of view waits at the edge of the screen.
    const inset = data.inset || { top: 0, bottom: 0 };
    label(b, o && place?.icon, T.MathUtils.clamp(x, 30, innerWidth - 30), T.MathUtils.clamp(y, inset.top + 34, innerHeight - inset.bottom - 34) - (data.still ? 0 : 5 * Math.abs(Math.sin(performance.now() * 0.004 + j))));
    if (o) b.setAttribute("aria-label", place?.task || "Collect");
  });
  const v = !edit && !drag && data.visitor,
    host = v && points[v.at];
  const [vx, vy] = host ? project(host.x - 2.6 * sizeOf(v.at), 4.4, host.z + 3 * sizeOf(v.at)) : [0, 0];
  label(wish, host && v.text, T.MathUtils.clamp(vx, 58, innerWidth - 58), vy - 14);
  if (host) wish.setAttribute("aria-label", v.label);
  const real = performance.now();
  faceViews.forEach((b, j) => {
    const face = !edit && faces[j],
      p = face ? (real - face.at) / (face.long ? 2100 : 1500) : 1;
    const on = p < 1 && points[face.i];
    b.hidden = !on;
    if (!on) return;
    caption(b, face.icon);
    const [x, y] = project(points[face.i].x, liftOf(face.i) + 2.8 * sizeOf(face.i), points[face.i].z);
    b.style.opacity = Math.min(1, (1 - p) * 3);
    const half = b.offsetWidth / 2 + 6;
    b.style.transform =
      "translate(" + Math.min(innerWidth - half, Math.max(half, x)) + "px," + (y - (data.still ? 10 : 34 * p)) + "px) translate(-50%,-50%)";
  });
  bubbles.forEach((b, i) => {
    const icon =
      !quiet &&
      v?.at !== i && !wants(i) && points[i] && !drag && !(data.card && data.selected === i)
        ? (data.goals?.[i] ? ":star:" : "")
        : "";
    b.style.display = icon ? "flex" : "none";
    if (!icon) return;
    caption(b, icon);
    const [x, y] = project(points[i].x, liftOf(i) + 3.2 * sizeOf(i), points[i].z);
    b.style.transform =
      "translate(" + x + "px," + (y - 12) + "px) translate(-50%,-50%)";
  });
}
// Care done by hand. One guest at a time: hold until the ring is full, rub back
// and forth, or tap as the ring closes.
const RUB = 460,
  BEAT = 900;
// Set once a guest is happy, so the same touch does nothing more.
let tended = false;
let caring = null,
  treats = [];
const wants = (i) => data?.asks?.find((a) => a.i === i);
function tend(e) {
  // Guests are easy to reach: anywhere on or just around their station counts.
  const near = stationAt(e.clientX, e.clientY),
    i = wants(near) ? near : stationAt(e.clientX, e.clientY, 1.35),
    ask = !edit && !drag && wants(i);
  if (!ask) return false;
  const now = performance.now();
  if (caring?.i !== i) caring = { i, how: ask.how, at: now, part: 0, good: 0, taps: 0 };
  caring.down = now;
  caring.seen = now;
  caring.x = e.clientX;
  caring.y = e.clientY;
  caring.far = 0;
  if (caring.how === "tap") {
    // The first tap starts the rhythm, and the next three are the care.
    if (!caring.taps) caring.at = now;
    else {
      const off = Math.abs(((now - caring.at + BEAT / 2) % BEAT) - BEAT / 2),
        good = off < 190;
      caring.good += good;
      treats.push({ i, at: now, good });
      send(i, "beat", { good });
    }
    caring.part = caring.taps / 3;
    if (caring.taps++ >= 3) finishCare(Math.max(1, caring.good));
  }
  return true;
}
function rub(e) {
  const c = caring,
    far = Math.hypot(e.clientX - c.x, e.clientY - c.y);
  c.x = e.clientX;
  c.y = e.clientY;
  c.far += far;
  c.seen = performance.now();
  if (c.how !== "rub") return;
  const before = Math.floor(c.part * 5);
  c.part += far / RUB;
  if (Math.floor(c.part * 5) > before) {
    treats.push({ i: c.i, at: c.seen, good: true });
    if (c.part < 1) send(c.i, "beat", { good: true });
  }
  if (c.part >= 1) finishCare(c.seen - c.at < 3200 ? 3 : 2);
}
// Lifting a finger ends a pour. A quick touch opens the station instead.
function letGo() {
  const c = caring;
  if (!c?.down) return false;
  const time = performance.now() - c.down;
  c.down = 0;
  if (c.how === "tap") return true;
  if (time < 220 && c.far < 12) {
    caring = null;
    return false;
  }
  if (c.how === "hold") finishCare(c.part > 0.82 ? 3 : c.part > 0.5 ? 2 : 1);
  return true;
}
function finishCare(score) {
  if (!caring) return;
  const { i } = caring;
  caring = null;
  tended = true;
  send(i, "care", { score });
}
// Drawn at the station being cared for, in its own coordinates.
function drawCare(i, now) {
  treats = treats.filter((x) => now - x.at < 700);
  for (const x of treats)
    if (x.i === i) {
      const p = (now - x.at) / 700;
      for (let j = 0; j < 8; j++)
        ball(1.2 * Math.cos(j * 0.8) * (0.7 + p), 1.6 + 1.7 * p + 0.3 * Math.sin(j * 3), 1.2 * Math.sin(j * 0.8) * (0.7 + p), 0.15 * (1 - p), 0.15 * (1 - p), 0.15 * (1 - p), x.good ? [white, sea, pink][j % 3] : 0xb8b0b0);
    }
  const c = caring;
  if (c?.i !== i) return;
  if (c.how === "hold" && c.down) {
    c.part = (now - c.down) / 1500;
    if (c.part > 1.12) return finishCare(2);
    const y = 5.6,
      color = [sea, 0xb3efff, honey, gold][[0, 3, 14].indexOf(i) < 0 ? 3 : [0, 1, 3][[0, 3, 14].indexOf(i)]];
    put(2, 0.75, y + 0.35, 0, 0.42, 0.7, 0.42, honey, 0, 0, 0.9);
    cyl(0.3, 1 + (y - 1) / 2, 0.2, 0.13, y - 1, color);
    for (let j = 0; j < 7; j++) {
      const u = (now * 0.0016 + j * 0.31) % 1;
      ball(0.3 + 0.9 * u * Math.cos(j * 1.7), 1.2 + 1.4 * u * (1 - u), 0.2 + 0.9 * u * Math.sin(j * 1.7), 0.1, 0.1, 0.1, color);
    }
  }
  if (c.how === "tap") {
    const left = 1 - (((now - c.at) % BEAT) / BEAT);
    ring(0, 2.3, 0, 0.95, gold);
    ring(0, 2.3, 0, 0.95 + left * 2.4, left < 0.21 || left > 0.79 ? gold : white);
    if (now - c.seen > 5000) return (caring = null);
  }
  if (c.how === "rub" && !c.down && now - c.seen > 5000) return (caring = null);
  // How far along it is, as a bright ring. Pours should stop near the full mark.
  const n = 36,
    reach = outlines[shapeOf(i, data.place)];
  for (let j = 0; j < n; j++) {
    const a = (j / n) * tau,
      on = j / n < c.part,
      r = on ? 0.17 : 0.09;
    ball(3.55 * reach(a) * Math.sin(a), 0.45, 3.55 * reach(a) * Math.cos(a), r, r, r, on ? (c.part > 0.82 ? 0x35c98f : gold) : white);
  }
}
// What each asking guest wants. The words show when there's room for them.
const askViews = [0, 1, 2].map(() => {
  const b = document.createElement("div");
  b.style.cssText =
    "position:absolute;top:0;left:0;padding:7px 12px;border-radius:20px;border:1.5px solid #fff;background:#fffdf5f5;box-shadow:0 4px 12px #17342345;font:600 14px Quicksand,Medium,sans-serif;color:#15483d;white-space:nowrap;pointer-events:none";
  document.body.append(b);
  return b;
});
function askLabels(quiet, t) {
  const asks = data.asks || [],
    all = asks.length === 1 || focus.zoom > 1.6;
  askViews.forEach((b, k) => {
    const a = asks[k],
      show = a && points[a.i] && !quiet && !drag && (data.visitor?.at !== a.i || !data.visitor);
    b.style.display = show ? "block" : "none";
    if (!show) return;
    const busy = caring?.i === a.i;
    caption(b, busy && a.how === "tap" ? "Tap as the ring closes" : busy && a.how === "hold" ? "Let go when it's full" : all || busy || (data.card && data.selected === a.i) ? a.text : ":" + a.icon + ": " + { hold: "Hold", rub: "Rub", tap: "Tap" }[a.how]);
    const p = points[a.i],
      [x, high] = project(p.x, liftOf(a.i) + 3.9 * sizeOf(a.i), p.z),
      w = b.offsetWidth / 2 + 8,
      // A guest out of view asks from the edge of the screen.
      y = clamp(high, (data.inset?.top || 0) + 26, innerHeight - (data.inset?.bottom || 0) - 30),
      out = x < 0 || x > innerWidth || y !== high,
      bob = data.still ? 0 : 3 * Math.sin(t * 0.005 + k * 2);
    b.style.pointerEvents = out ? "auto" : "none";
    b.style.background = out ? "#ffe9a8f5" : "#fffdf5f5";
    b.onclick = () => focusOn(a.i);
    b.style.transform =
      "translate(" + Math.min(innerWidth - w, Math.max(w, x)) + "px," + (y + bob) + "px) translate(-50%,-50%)";
  });
}
// The closest station under a screen position, or -1.
function stationAt(px, py, wide = 1) {
  let best = Math.max(22 * wide, (6.6 * wide * innerHeight * focus.zoom) / bounds),
    i = -1;
  points.forEach(({ x, z }, j) => {
    const [u, v] = project(x, 1.6, z),
      d = Math.hypot(u - px, v - py);
    if (d < best) {
      i = j;
      best = d;
    }
  });
  return i;
}
// A helper dragged from the crew tray. `ok` marks stations that can take them.
window.drag = (x, y, ok) => {
  if (!data) return;
  if (!drag && target.zoom > 1) zoom(0);
  const over = stationAt(x, y);
  drag = { ok, over: ok[over] ? over : -1 };
};
window.drop = (worker) => {
  if (drag?.over >= 0) send(drag.over, "assign", { worker });
  drag = null;
};
const angle = () => {
  const [a, b] = [...fingers.values()];
  return [Math.atan2(b.y - a.y, b.x - a.x), Math.hypot(b.x - a.x, b.y - a.y)];
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (theater.on) {
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    theater.down();
    return;
  }
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragged = fingers.size > 1;
  tended = false;
  // A second finger means the player wants to turn or zoom the map.
  if (dragged) {
    caring = null;
    if (press?.carry) putDown();
    press = null;
    return;
  }
  if (!data) return;
  glide = [];
  const x = e.clientX,
    y = e.clientY;
  // While placing a station, it can be dragged right away.
  if (edit) {
    if (edit.kind < 0 && edit.spot) {
      const [u, v] = project(edit.spot.x, 1, edit.spot.z);
      if (Math.hypot(u - x, v - y) < Math.max(30, (7 * innerHeight * focus.zoom) / bounds)) pickUp(edit.i, x, y);
    }
    return;
  }
  const i = stationAt(x, y);
  // In Move mode, touching a station picks it up. Everywhere else, touching and
  // holding only ever looks after a guest.
  if (data.arranging) {
    if (i >= 0 && !held) pickUp(i, x, y);
    return;
  }
  press = { i, x, y };
  tend(e);
};
let glide = [];
// Slide the map by a distance on screen.
function pan(dx, dy, scale = focus.zoom) {
  const unit = bounds / scale / innerHeight,
    down = dy / Math.max(0.5, cam.matrixWorld.elements[9]);
  target.x = T.MathUtils.clamp(
    target.x - unit * (dx * Math.cos(yaw) + down * Math.sin(yaw)),
    -extentX - 8,
    extentX + 8,
  );
  target.z = T.MathUtils.clamp(
    target.z - unit * (down * Math.cos(yaw) - dx * Math.sin(yaw)),
    -extentZ - 8,
    extentZ + 8,
  );
}
// Zoom and keep the ground under this point where it is.
function zoomAt(f, x, y) {
  const old = target.zoom;
  zoom(f);
  if (target.zoom <= 1.01) return;
  const k = 1 - old / target.zoom;
  pan(-(x - innerWidth / 2) * k, -(y - innerHeight * (0.5 - lift)) * k, old);
}
canvas.onpointermove = (e) => {
  const a = fingers.get(e.pointerId);
  if (!a) return;
  const dx = e.clientX - a.x,
    dy = e.clientY - a.y;
  if (theater.on) {
    theater.drag(dx);
    a.x = e.clientX;
    return;
  }
  if (press?.carry) {
    press.x = e.clientX;
    press.y = e.clientY;
    carry();
    return;
  }
  if (tended) return;
  if (caring?.down) {
    const away = press ? Math.hypot(e.clientX - press.x, e.clientY - press.y) : 0;
    if (caring.how === "rub" || away < 30) {
      rub(e);
      return;
    }
    // Sliding away is not caring. It moves the map.
    caring = null;
  }
  if (!dragged && Math.hypot(dx, dy) < 5) return;
  dragged = true;
  press = null;
  const before = fingers.size === 2 && angle();
  a.x = e.clientX;
  a.y = e.clientY;
  if (before) {
    const [rot, len] = angle(),
      diff = rot - before[0];
    turn -= Math.atan2(Math.sin(diff), Math.cos(diff));
    const [m, n] = [...fingers.values()];
    zoomAt(len / Math.max(1, before[1]), (m.x + n.x) / 2, (m.y + n.y) / 2);
    // Each finger's move shifts the midpoint by half as much.
    pan(dx / 2, dy / 2);
  } else if (e.shiftKey || e.buttons === 2) turn -= dx * 0.012;
  else {
    pan(dx, dy);
    glide.push([performance.now(), dx, dy]);
    if (glide.length > 6) glide.shift();
  }
};
canvas.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  if (theater.on) {
    theater.up();
    return;
  }
  if (press?.carry) {
    putDown();
    return;
  }
  press = null;
  // The map keeps gliding for a moment after a flick.
  const now = performance.now(),
    recent = glide.filter(([at]) => now - at < 90);
  if (dragged && !fingers.size && recent.length > 1 && !data?.still) {
    const span = Math.max(16, now - recent[0][0]),
      sum = (k) => (recent.reduce((a, b) => a + b[k], 0) / span) * 190;
    pan(sum(1), sum(2));
  }
  glide = [];
  if (tended || letGo() || !data || dragged) return;
  if (data.arranging && !edit) return;
  const dist = (x, y, z) => {
    const [u, v] = project(x, y, z);
    return Math.hypot(u - e.clientX, v - e.clientY);
  };
  const scale = (innerHeight * focus.zoom) / bounds;
if(edit){
 const pt=groundAt(e.clientX,e.clientY)
 edit.spot={x:half(pt.x),z:half(pt.z)};return
 }
 if(data.decor){
 const j=data.decor.findIndex(o=>dist(o.x,1,o.z)<Math.max(10,scale*1.5))
 if(j>=0){startEdit(0,data.decor[j].kind,j);return}
 }
  const found = data.event?.spots.findIndex(
    (o) => dist(o.x, 0.7, o.z) < Math.max(24, scale * 1.7),
  );
  if (found >= 0) {
    send(0, "collect", { index: found });
    return;
  }
  const i = stationAt(e.clientX, e.clientY);
  if (i < 0) {
    send(0, "close");
    return;
  }
  send(i);
  focusOn(i);
};
canvas.onpointercancel = (e) => {
  fingers.delete(e.pointerId);
  caring = null;
  if (press?.carry) {
    edit.spot = { x: sites[edit.i].x, z: sites[edit.i].z };
    putDown();
  }
  press = null;
  if (theater.on) theater.up();
};
canvas.onwheel = (e) => {
  e.preventDefault();
  if (!theater.on) zoomAt(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY);
};
// Light follows the player's clock, easing between dawn, day, sunset and night.
let light = null;
const lamp = new T.Color(),
  lampB = new T.Color();
function daylight() {
  const now = new Date(),
    h = data.hour ?? now.getHours() + now.getMinutes() / 60;
  if (light && Math.abs(light.h - h) < 0.02 && light.place === data.place) return;
  const n = hours.findIndex((a, i) => h >= a.at && h < (hours[i + 1]?.at ?? 25)),
    a = hours[n],
    b = hours[n + 1] || hours[0],
    end = hours[n + 1]?.at ?? 24;
  // Change over the last half hour of each part of the day.
  const k = Math.max(0, 1 - (end - h) * 2),
    mix = (x, y) => x + (y - x) * k,
    tint = (x, y) => lamp.setHex(x).lerp(lampB.setHex(y), k).clone();
  light = {
    h,
    place: data.place,
    glow: mix(a.glow, b.glow),
    wash: tint(a.wash, b.wash),
    dim: mix(a.dim, b.dim),
  };
  sun.color.copy(tint(a.sun, b.sun));
  sun.intensity = mix(a.power, b.power);
  sky.color.copy(tint(a.sky, b.sky));
  sky.groundColor.copy(tint(a.ground, b.ground));
  sky.intensity = mix(a.fill, b.fill);
  shade.material.opacity = mix(a.shade, b.shade);
  placeGlows();
}
// Soft pools of lamplight around stations after dark.
const spot = document.createElement("canvas");
spot.width = spot.height = 64;
{
  const c = spot.getContext("2d"),
    fade = c.createRadialGradient(32, 32, 2, 32, 32, 32);
  fade.addColorStop(0, "#ffb84fd8");
  fade.addColorStop(0.4, "#ff932e5c");
  fade.addColorStop(1, "#ff7a1a00");
  c.fillStyle = fade;
  c.fillRect(0, 0, 64, 64);
}
const glows = new T.InstancedMesh(
  new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({
    map: new T.CanvasTexture(spot),
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }),
  90,
);
glows.frustumCulled = false;
const obj = new T.Object3D();
glows.count = 0;
scene.add(glows);
function placeGlows() {
  if (!light) return;
  let n = 0;
  const add = (x, y, z, size) => {
    if (n >= 90) return;
    obj.position.set(x, y, z);
    obj.scale.set(size, 1, size);
    obj.rotation.set(0, 0, 0);
    obj.updateMatrix();
    glows.setMatrixAt(n++, obj.matrix);
  };
  points.forEach(({ x, z }) => {
    add(x, 0.8, z, 25);
    add(x, 3.2, z, 9);
    add(x, 5.6, z - 5.6, 10);
  });
  data.decor?.forEach(({ x, z }) => add(x, 0.4, z, 8));
  const { lantern } = world;
  if (lantern.at && data.lit) {
    add(lantern.at.x, 0.4, lantern.at.z, 16);
    add(lantern.at.x, lantern.at.y, lantern.at.z, 11);
  }
  glows.count = light.glow > 0.02 ? n : 0;
  glows.material.opacity = light.glow;
  glows.instanceMatrix.needsUpdate = true;
}
// What can be heard from here: how near the view is to water, steam and open
// sky. The app plays the sounds, so it's told whenever the mix changes.
let heard = {},
  listened = 0;
function listen(t) {
  if (t - listened < 250) return;
  listened = t;
  const near = Math.min(1, Math.max(0, (focus.zoom - 1) / 1.6)),
    night = light ? light.glow > 0.2 : false,
    quiet = data.place === 7,
    wet = Math.max(0, 1 - Math.max(0, shore(data.place, focus.x, focus.z)) / 19);
  let steam = 0;
  for (const i of [0, 1, 6, 17])
    if (points[i]) steam = Math.max(steam, near * Math.max(0, 1 - Math.hypot(points[i].x - focus.x, points[i].z - focus.z) / 13));
  const caringFor = caring?.how === "hold" && caring.down ? 0.5 : 0;
  const levels = {
    water: Math.min(1, 0.1 + wet * (0.16 + 0.3 * near) + caringFor),
    wind: (data.place === 2 || data.place === 6 ? 0.42 : 0.2) * (1 - 0.6 * near),
    steam: 0.34 * steam,
    birds: night || quiet || data.place === 5 ? 0 : 0.3 - 0.1 * near,
    crickets: night && data.place !== 5 && data.place !== 2 ? 0.24 : 0,
  };
  // Move part of the way each time, so changes fade.
  let changed = false;
  for (const k in levels) {
    const was = heard[k] || 0,
      next = Math.round((was + (levels[k] - was) * 0.4) * 100) / 100;
    if (Math.abs(next - was) >= 0.01) changed = true;
    levels[k] = Math.abs(levels[k] - was) < 0.03 ? levels[k] : next;
  }
  if (changed) send(0, "ear", { levels });
  heard = levels;
}
// Moves toward a goal like a weight on a spring that never overshoots.
const speeds = {};
function follow(key, now, goal, time, dt) {
  if (data.still) return goal;
  const w = 2 / time,
    x = w * dt,
    fade = 1 / (1 + x + 0.48 * x * x + 0.235 * x ** 3),
    gap = now - goal,
    push = ((speeds[key] || 0) + w * gap) * dt;
  speeds[key] = ((speeds[key] || 0) - w * push) * fade;
  return goal + (gap + push) * fade;
}
let heartbeat = 0,
  pace = 16,
  half30 = false;
let last = 0,
  editing = false,
  away = false;
function draw(t) {
  requestAnimationFrame(draw);
  if (!data || data.paused) return;
  if (theater.on) {
    if (t - last < 14) return;
    last = t;
    theater.draw(t, data.still);
    return;
  }
  const rise =
    ((data.inset?.bottom || 0) - (data.inset?.top || 0)) / 2 / innerHeight;
  // Full speed, unless the phone can't keep up. Then a steady half looks better
  // than an uneven whole.
  const gap = t - heartbeat;
  heartbeat = t;
  if (gap < 200) pace += (gap - pace) * 0.02;
  if (pace > 24) half30 = true;
  else if (pace < 18) half30 = false;
  if (t - last < (half30 ? 30 : 6)) return;
  const dt = Math.min(0.08, (t - last) / 1000);
  last = t;
  // Carrying something to the edge of the screen moves the map along.
  if (press?.carry) {
    const push = (v, size) => (v < 46 ? 46 - v : v > size - 46 ? size - 46 - v : 0) * dt * 7;
    const px = push(press.x, innerWidth),
      py = push(press.y - 40, innerHeight - 80);
    if (px || py) pan(px, py);
    carry();
  }
  // Quick under a finger, and an easy start and stop when moving by itself.
  const time = t - arriving < 2600 ? 0.75 : fingers.size ? 0.045 : 0.24;
  for (const key of ["x", "z", "zoom"])
    focus[key] = follow(key, focus[key], target[key], time, dt);
  yaw = follow("yaw", yaw, turn, time, dt);
  lift = follow("lift", lift, rise, 0.2, dt);
  frame();
  daylight();
  terrain(data.place, data.still ? 0 : t, light, data.moons);
  if (!!edit !== editing) {
    editing = !!edit;
    send(0, "editing", { on: editing });
  }
  const moved =
    target.zoom > 1.02 ||
    Math.hypot(target.x - center.x, target.z - center.z) > 3 ||
    Math.abs(Math.sin((turn - 0.23) / 2)) > 0.05;
  if (moved !== away) {
    away = moved;
    send(0, "camera", { away });
  }
  labels();
  listen(t);
  animate(t, dt);
  r.render(scene, cam);
}
requestAnimationFrame(draw);
