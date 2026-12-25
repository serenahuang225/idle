import { ground } from "./spa-ground.mjs";
import { layoutSites,validSpot, trails } from "./spa/trails.mjs";
import { art } from "./spa-art.mjs";
import { landscape } from "./spa-world.mjs";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 500);
const r = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.style =
  "margin:0;overflow:hidden;touch-action:none;user-select:none";
const canvas = r.domElement;
canvas.style.touchAction = "none";
document.body.append(canvas);
const sun = new T.DirectionalLight(0xffedcf, 2.1);
sun.position.set(5, 11, 6);
scene.add(sun, new T.HemisphereLight(0xfffbeb, 0xd9cdff, 1.98));
const geos = [
  new T.SphereGeometry(1, 16, 12),
  new RoundedBoxGeometry(1, 1, 1, 1, 0.1),
  new T.CylinderGeometry(1, 1, 1, 24),
  new T.TorusGeometry(1, 0.039, 8, 32),
  new T.ConeGeometry(1, 1, 12),
  new T.OctahedronGeometry(1),
  new T.DodecahedronGeometry(1),
];
const obj = new T.Object3D(),
  paint = new T.Color();
function batches(size) {
  return geos.map((geo) => {
    const m = new T.InstancedMesh(
      geo,
      new T.MeshStandardMaterial({ roughness: 0.63 }),
      size,
    );
    m.frustumCulled = false;
    m.count = 0;
    scene.add(m);
    return m;
  });
}
const fixed = batches(6500),
  live = batches(2200);
let batch = fixed,
  ox = 0,
  oy = 0,
  oz = 0,
  rot = 0,
  scale = 1,
  cos = 1,
  sin = 0;
function origin(x = 0, y = 0, z = 0, a = 0, s = 1) {
  ox = x;
  oy = y;
  oz = z;
  rot = a;
  scale = s;
  cos = Math.cos(a);
  sin = Math.sin(a);
}
function begin(b) {
  batch = b;
  origin();
  for (const m of b) m.count = 0;
}
function commit() {
  for (const m of batch) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
function put(k, x, y, z, w, h, d, c, a = 0, b = 0, f = 0) {
  let m = batch[k],
    n = m.count++;
  obj.position.set(
    ox + scale * (x * cos + z * sin),
    oy + y * scale,
    oz + scale * (-x * sin + z * cos),
  );
  obj.scale.set(w * scale, h * scale, d * scale);
  obj.rotation.set(a, b + rot, f, "YXZ");
  obj.updateMatrix();
  m.setMatrixAt(n, obj.matrix);
  m.setColorAt(n, paint.setHex(c));
}
const ball = (...a) => put(0, ...a),
  box = (...a) => put(1, ...a),
  cyl = (x, y, z, r, h, c) => put(2, x, y, z, r, h, r, c),
  ring = (x, y, z, r, c) => put(3, x, y, z, r, r, r, c, Math.PI / 2);
const wood = 0x965237,
  honey = 0xe89b58,
  cream = 0xffefcc,
  leaf = 0x348457,
  dark = 0x412b29,
  gold = 0xffbb21,
  pink = 0xff829f,
  white = 0xffffff,
  sea = 0x39ccc7,
  tau = Math.PI * 2;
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
  next = -1,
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
  Object.assign(cam, {
    left: (-h * aspect) / 2,
    right: (h * aspect) / 2,
    top: h / 2,
    bottom: -h / 2,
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
function fit() {
  const all = points
    .filter(Boolean)
    .concat(crossings.flatMap((e) => [e.a, e.b].map(([x, z]) => ({ x, z }))));
  if(data.labels&&sites[next])all.push(sites[next]); if(data.decor)all.push(...data.decor);
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const u = all.map((a) => a.x * c - a.z * s),
    v = all.map((a) => a.x * s + a.z * c);
  const mid = (a) => (Math.max(...a) + Math.min(...a)) / 2,
    span = (a) => Math.max(...a) - Math.min(...a);
  center = { x: mid(u) * c + mid(v) * s, z: mid(v) * c - mid(u) * s };
  bounds = Math.max(
    ((span(u) + 10) * innerHeight) / innerWidth,
    span(v) * 0.78 + 11,
  );
  if (target.zoom === 1) target = { ...center, zoom: 1 };
}
onresize = resize;
resize();
function tree(x, z, h, c) {
  cyl(x, h * 0.36, z, 0.14, h * 0.72, wood);
  for (let a = -1; a < 2; a++)
    ball(
      x + a * 0.43,
      h - Math.abs(a) * 0.29,
      z + 0.14 * Math.sin(a),
      0.62,
      0.89,
      0.61,
      a === 0 ? c : c === leaf ? 0x64b645 : c,
    );
}
function flower(x, y, z, c) {
  for (let a = 0; a < 5; a++)
    ball(
      x + 0.15 * Math.sin((a * tau) / 5),
      y,
      z + 0.15 * Math.cos((a * tau) / 5),
      0.14,
      0.12,
      0.14,
      c,
    );
  ball(x, y + 0.07, z, 0.1, 0.11, 0.1, gold);
}
const kit = { put, origin, box, ball, tree, flower, ring, cyl };
const world = landscape(kit),
  decor = art(kit);
const track = (i) => (i === 18 ? 18 + data.place : i);
let walkRoutes = new Map();
function terrace(i) {
  const { x, z } = points[i],
    l = data.levels[i],
    c = colors[i] || themes[data.place],
    t = [2, 5, 10, 20, 30, 40, 50].filter((n) => l >= n).length;
  world.island(x, z, i);
  if (i === 1) {
    for (let j = -6; j <= 6; j++) {
      const a = j * 0.22,
        x = 2.65 * Math.sin(a),
        z = -2.65 * Math.cos(a);
      cyl(x, 1.66, z, 0.29, 3.2, j % 2 ? honey : wood);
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
    cyl(0, 0.67, 0, 2.02, 0.76, wood);
    cyl(0, 1.07, 0, 1.9, 0.12, c);
    for (let j = 0; j < 24; j++) {
      let a = (tau * j) / 24,
        u = Math.sin(a),
        v = Math.cos(a);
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
  const key=JSON.stringify([data.place,data.levels.map(Boolean),data.positions,data.decor]);
  if (key !== geography) {
    geography = key;
    sites=layoutSites(data);
    points = [];
    next = data.levels.findIndex((l) => !l);
    data.levels.forEach((l, i) => {
      if (l) points[i] = sites[i];
    });
    plan = trails(data.place, points,data.decor);
    walkRoutes = plan.routes;
    crossings = plan.crossings;
    extentX = Math.max(...sites.filter(Boolean).map((a) => Math.abs(a.x))) + 6;
    extentZ = Math.max(...sites.filter(Boolean).map((a) => Math.abs(a.z))) + 6;
  }
  begin(fixed);
  world.bed(
    data.place,
    extentX,
    extentZ,
    points,
    plan,
data.labels && sites[next],data.decor,
  );
data.decor?.forEach(world.ornament);points.forEach((_, i) => terrace(i));
  commit();
  fit();
}
function animal(
  kind,
  x,
  y,
  z,
  a,
  t,
  size,
  walking = false,
  job = -1,
  station = -1,
) {
  const staff = job >= 0,
    body = staff
      ? [cream, 0xef9045, 0x7cc752, wood, 0xc09a68][job]
      : [
          0xc7824d,
          gold,
          0x364458,
          pink,
          0xbd986e,
          0xf4b85f,
          0x7ecf61,
          0x95705d,
          0x76e798,
        ][kind];
  const step = Math.sin(t * 0.0075),
    bob = walking ? 0.095 * Math.abs(step) : 0.045 * Math.sin(t * 0.003);
  origin(x, y + bob, z, a, size);
  ball(0, 0.68, 0, 0.58, 0.63, 0.49, staff ? 0x267d72 : body);
  ball(0, 1.36, 0, 0.69, 0.63, 0.58, body);
  ball(
    0,
    1.17,
    0.46,
    0.41,
    0.265,
    0.19,
    !staff && kind === 0 ? 0x935939 : cream,
  );
  if (!staff) {
    if (kind === 8) {
      for (const s of [-1, 1]) {
        ball(s * 0.27, 1.95, 0, 0.04, 0.32, 0.04, leaf);
        ball(s * 0.27, 2.25, 0, 0.1, 0.1, 0.1, gold);
      }
    }
    if (kind === 6) {
      box(0, 0.62, 0.49, 0.11, 0.49, 0.054, 0xbe2640);
      box(0, 0.81, 0.48, 0.85, 0.1, 0.08, white);
    }
    if (kind === 2) ball(0, 0.69, 0.39, 0.43, 0.48, 0.16, white);
    if (kind === 3) {
      ball(0, 1.25, 0.68, 0.14, 0.12, 0.28, 0xff9835);
      ball(0, 1.18, 0.91, 0.12, 0.095, 0.105, dark);
    }
    if (kind === 7)
      for (const a of [-1, 1])
        put(3, a * 0.305, 1.44, 0.623, 0.225, 0.225, 0.22, gold);
    if (kind === 4)
      for (const a of [-1, 1])
        ball(a * 0.29, 1.46, 0.514, 0.23, 0.16, 0.053, wood);
  }
  const frog = staff ? job === 2 : kind === 6;
  for (let s of [-1, 1]) {
    const ear = staff && job === 0 ? dark : body;
    if (staff && job === 1) put(4, 0.44 * s, 1.94, 0, 0.23, 0.52, 0.22, body);
    else if (frog) ball(s * 0.36, 1.81, 0.17, 0.26, 0.29, 0.23, body);
    else if (staff || ![2, 3].includes(kind))
      ball(
        s * 0.48,
        1.8,
        0,
        0.18,
        kind === 5 && !staff ? 0.31 : 0.18,
        0.17,
        ear,
      );
    if (staff && job === 0)
      ball(s * 0.31, 1.43, 0.498, 0.195, 0.207, 0.076, dark);
    const eyeY = frog ? 1.84 : 1.44,
      eyeZ = frog ? 0.39 : 0.54;
    ball(
      s * 0.298,
      eyeY,
      eyeZ,
      0.078,
      walking || staff ? 0.098 : 0.039,
      0.058,
      staff && job === 0 ? white : dark,
    );
    if (!staff && [5, 9].includes(station))
      ball(s * 0.298, eyeY, 0.61, 0.17, 0.175, 0.05, 0xa6cf53);
    ball(s * 0.43, 1.25, 0.45, 0.093, 0.047, 0.049, 0xf38881);
    ball(
      s * 0.29,
      0.19 + (walking ? 0.14 * s * step : 0),
      walking ? 0.23 * s * Math.cos(t * 0.0075) : 0.1,
      0.21,
      0.19,
      0.26,
      ear,
    );
    if (staff) {
      const wave =
        job === 1 && data.tick % 6 === 0 ? 0 : Math.sin(t * 0.006 + s);
      ball(
        s * 0.43,
        0.88 + 0.19 * wave,
        0.57,
        0.19,
        0.22,
        0.49,
        ear,
        0.34 * wave,
      );
      ball(s * 0.43, 0.81 + 0.28 * wave, 1.02, 0.175, 0.15, 0.17, cream);
    } else
      ball(
        s * 0.5,
        0.72,
        0.23,
        0.17,
        0.28,
        0.19,
        body,
        walking ? s * 0.65 * step : station === 12 ? Math.PI * 0.77 : 0,
      );
  }
  ball(
    0,
    1.25,
    0.64,
    0.124,
    0.079,
    0.067,
    !staff && [2, 3].includes(kind) ? 0xff8700 : dark,
  );
  if (staff) {
    box(0, 0.74, 0.492, 0.54, 0.33, 0.055, cream);
    box(0, 0.75, 0.526, 0.19, 0.066, 0.03, leaf);
    box(0, 0.75, 0.53, 0.07, 0.19, 0.03, leaf);
  } else if (!walking) {
    if (station === 6) {
      for (let j = 0; j < 9; j++)
        ball(
          0.54 * Math.cos(j),
          1.93 + 0.14 * Math.sin(j),
          0.29 * Math.sin(j),
          0.24,
          0.26,
          0.23,
          white,
        );
    } else if (station === 0) {
      ball(0, 2, 0.06, 0.21, 0.17, 0.19, 0xff8900);
      ball(0.13, 2.18, 0.06, 0.13, 0.046, 0.077, leaf);
    } else if (station === 13)
      for (let j = -2; j <= 2; j++)
        ball(j * 0.2, 1.97, 0.1, 0.22, 0.28, 0.19, pink);
    else box(0, 1.97, 0, 0.83, 0.19, 0.5, cream);
    if (station === 8 || station === 10)
      ball(0, 0.71, 0.32, 0.56, 0.42, 0.33, wood);
    if (kind === 5 || kind === 1)
      for (let j = -1; j <= 1; j++)
        put(4, j * 0.21, 2.23, 0.11, 0.15, 0.35, 0.15, gold);
  }
}
function path(w, t) {
  const route = walkRoutes.get(w.from * 100 + w.to);
  const lengths = route
    .slice(1)
    .map(([x, z], j) => Math.hypot(x - route[j][0], z - route[j][1]));
  let left =
    lengths.reduce((a, b) => a + b, 0) *
    Math.max(0, Math.min(1, ((w.duration||4) - w.left + Math.min(1,(t - arrived) / 1000)) / (w.duration||4)));
  for (let j = 0; j < lengths.length; j++) {
    if (left <= lengths[j] || j === lengths.length - 1) {
      const [x, z] = route[j],
        dx = route[j + 1][0] - x,
        dz = route[j + 1][1] - z;
      const f = left / lengths[j];
      return [x + dx * f, z + dz * f, Math.atan2(dx, dz)];
    }
    left -= lengths[j];
  }
}
function animate(t) {
  begin(live);
world.motion(t)
 if(edit?.spot){
 const {x,z}=edit.spot
 if(edit.kind>=0)world.ornament({...edit.spot,kind:edit.kind})
 origin(x,0,z)
 const color=allowed()?0x11ffc0:0xff3441,r=edit.kind<0?4.7:1.7
 ring(0,.34,0,r,color)
 for(let j=0;j<12;j++)orbMarker(j)
 function orbMarker(j){const a=j*tau/12+t*.0003;ball(r*Math.cos(a),.6,r*Math.sin(a),.16,.16,.16,color)}
 origin()
 }
  const close = focus.zoom > 1.4;
  points.forEach(({ x, z }, i) => {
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
      chosen && age < 0.6 ? 0.32 * Math.sin(Math.max(0, age) * 5.236) : 0;
    origin(x, 0, z);
    if (chosen) ring(0, 0.31, 0, 2.9 + 0.046 * Math.sin(t * 0.004), 0xffd337);
    const y =
      i === 1
        ? 1.14
        : [2, 5, 8, 9, 11, 12, 13, 15, 16].includes(i)
          ? 1.19
          : 0.77;
    const job = data.staff.indexOf(i);
    if (job >= 0) {
      let busy = !(job === 1 && data.tick % 6 === 0);
      animal(
        0,
        x + 2.19,
        0.57,
        z + 0.18,
        -1.04,
        busy ? t : 0,
        1.01,
        false,
        job,
      );
      origin(x, 0, z);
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
    animal(
      kind,
      x + shiver,
      y + jump + giggle + float,
      z,
      0.19 + (i === 7 ? 0.17 * Math.sin(t * 0.01) : 0),
      t + i * 90,
      1.09,
      false,
      -1,
      i,
    );
    origin(x, 0, z);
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
      [2, 5, 10, 20, 30, 40, 50].filter((n) => data.levels[i] >= n).length,
      t,
    );
    if (paid.has(i)) {
      const p = (t - paid.get(i)) / 1140;
      if (p > 1) paid.delete(i);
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
    if (chosen && age < 0.74)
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
  // A linen runner returns from the laundry with the four-second towel delivery.
  const u =
    ((data.tick % 4) + Math.max(0, Math.min(1, (t - arrived) / 1000))) / 4;
  const home = points[0],
    travel = 1 - Math.abs(2 * u - 1);
  const exit = plan.edges.find(
    (e) => e.a[0] === home.x && e.a[1] === home.z + 2.47,
  ).b;
  const lx = exit[0] + (home.x - exit[0]) * travel,
    lz = exit[1] + (home.z + 2.47 - exit[1]) * travel;
  animal(0, lx, 0.16, lz, u < 0.5 ? Math.PI : 0, t, 0.68, true, 0);
  if (u < 0.5) {
    origin(lx, 0.16, lz, Math.PI, 0.68);
    for (let n = 0; n < 3; n++)
      box(0, 1 + n * 0.18, 0.89, 1.11, 0.19, 0.59, n % 2 ? sea : white);
  }
  const waiting = {};
  for (const w of data.walkers) {
    let [x, z, a] = path(w, t);
    if (!w.left) {
      waiting[w.to] = (waiting[w.to] || 0) + 1;
      x += (waiting[w.to] - 1) * 0.92 - 0.4;
      a = Math.PI;
    }
    let height = 0.09;
for(const {a,b} of crossings){
 const dx=b[0]-a[0],dz=b[1]-a[1],u=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)
 if(u>=0&&u<=1&&Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u)<.94)height=.17+.48*Math.sin(Math.PI*u)
 }
    origin(x, height, z);
    ball(0, 0, 0, 0.39, 0.015, 0.32, 0x966543);
    animal(w.kind, x, height + 0.03, z, a, t + w.id * 17, 0.82, w.left > 0);
  }
  commit();
}
function focusOn(i) {
  if (!points[i]) return;
  target = {
    ...points[i],
    zoom: Math.max(
      1,
      bounds /
        Math.max(
          data.levels[i] >= 20 ? 9.6 : 8.3,
          (9 * innerHeight) / innerWidth,
        ),
    ),
  };
}
function zoom(f) {
  target.zoom = Math.min(
    Math.max(2.7, bounds / 4),
    Math.max(1, target.zoom * f),
  );
  if (target.zoom <= 1.01) {
    fit();
    target = { ...center, zoom: 1 };
  }
}
const paid = new Map();
window.pulse = (d) => {
  const now = performance.now();
  if (d.tick !== lastTick) {
    lastTick = d.tick;
    arrived = now;
  }
  const changed = data && d.place !== data.place;
  if (!data || changed) {
edit=null;paid.clear();
    menu = -1;
    worker = -1;
  } else
    d.active.forEach((a, i) => {
      if (a && data.active[i] && data.active[i].id !== a.id) paid.set(i, now);
    });
  data = d;

  let k = JSON.stringify([d.place,d.levels,d.positions,d.decor]);
  if (oldKey !== k) {
    oldKey = k;
    layout();
    burst = now;
    if (changed || target.zoom < 1.03) zoom(0);
    else focusOn(d.selected);
  }
  if (d.pulse !== lastTap) {
    burst = now;
    lastTap = d.pulse;
  }
  if (lastCommand !== d.command) {
    lastCommand = d.command;
    if(d.view?.startsWith("place"))startEdit(Number(d.view.slice(5)));if(d.view==="focus")edit=null;if (d.view === "rotate") {
      turn += Math.PI / 4;
      if (target.zoom === 1) fit();
    }
    if (d.view === "all") {
      menu = -1;
      worker = -1;
      turn = 0.23 + Math.round((turn - 0.23) / tau) * tau;
      fit();
      zoom(0);
    }
    if (d.view === "in") zoom(1.5);
    if (d.view === "out") zoom(0.667);
    if (d.view === "focus") focusOn(d.selected);
  }
};
const fingers = new Map();
let dismissed = false,
  dragged = false,
  menu = -1,
  worker = -1;
const project = (x, y, z) => {
  const v = new T.Vector3(x, y, z).project(cam);
  return [((1 + v.x) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
};
function send(station, action = "select",extra={}) {
  const msg = { station, action, worker,...extra };
  if (window.ReactNativeWebView)
    window.ReactNativeWebView.postMessage(JSON.stringify(msg));
  else window.parent.postMessage(msg, "*");
}
function chip(bg, fn) {
  const b = document.createElement("button");
  b.style.cssText =
    "position:absolute;top:0;left:0;border:2px solid #fff9de;border-radius:22px;padding:9px 13px;color:#183c32;font:500 14px Quicksand,system-ui;box-shadow:0 3px 8px #17342344;white-space:nowrap;touch-action:manipulation;background:" +
    bg;
  b.onclick = fn;
  document.body.append(b);
  return b;
}
let edit=null
function startEdit(i,kind=-1,index=-1){
 menu=-1;worker=-1;dismissed=true
 edit={i,kind,index,spot:kind<0?sites[i]:data.decor[index]||null}
 if(kind<0){
 zoom(0)
 if(edit.spot)target={...edit.spot,zoom:Math.max(1,bounds/Math.max(24,30*innerHeight/innerWidth))}
 }
}
function allowed(){
 if(!edit?.spot)return false
 const {i,kind,index,spot}=edit
 return validSpot(data.place,spot,points.filter((_,j)=>kind>=0||i!==j),data.decor.filter((_,j)=>j!==index),kind>=0)
}
const build=chip("#fff6df",()=>startEdit(next))
const moveChip=chip("#fff6df",()=>startEdit(menu))
const decorate=chip("#fff6df",()=>startEdit(0,0))
const cancel=chip("#ffefdf",()=>edit=null)
const remove=chip("#ffc7b5",()=>{send(0,"remove",edit);edit=null})
const confirm=chip("#ffdc76",()=>{
 if(!allowed())return
 const {i,kind}=edit
 send(i,kind<0?"place":"decorate",edit)
 if(kind<0&&!data.levels[i]&&data.cash<data.prices[i])return
 edit=null
})
const palette=document.createElement("div")
palette.style.cssText="position:absolute;left:0;right:0;top:4px;display:flex;gap:5px;padding:0 7px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x"
document.body.append(palette)
function editorLabels(){
 const small=edit&&edit.kind>=0
 palette.hidden=!small
 palette.style.display=small?"flex":"none"
 if(small&&!palette.children.length)data.ornaments.forEach((name,k)=>{
 const btn=chip("#fff6df",()=>edit.kind=k)
 btn.style.position="relative";btn.style.flexShrink=0;btn.textContent=name;palette.append(btn)
 })
 if(small)Array.from(palette.children).forEach((b,i)=>b.style.background=i===edit.kind?"#ffdb79":"#fff6df")
 const bottom=innerHeight-26
 label(cancel,edit&&"Cancel",48,bottom)
 label(remove,small&&edit.index>=0&&"Remove",innerWidth-53,72)
 let str=""
 if(edit){
 const {i,kind,index}=edit
 str=!edit.spot?"Tap land to place":!allowed()?"Needs clear land":small?(index<0?"Place ":"Save ")+data.ornaments[kind]:data.levels[i]?"Move here":"Build "+data.titles[i]+" · "+data.labels[i]
 confirm.disabled=!allowed()
 confirm.style.background=confirm.disabled?"#ffeee6":"#ffdb79"
 confirm.style.maxWidth=innerWidth-106+"px";confirm.style.overflow="hidden";confirm.style.textOverflow="ellipsis"
 }
 label(confirm,str,innerWidth/2+45,bottom)
 if(edit)for(const b of [build,upgrade,soothe,moveChip,hint,decorate])b.hidden=true
 return edit
}
const upgrade = chip("#ffdb79", () => send(menu, "buy"));
const soothe = chip("#fff9e9", () => send(menu, "soothe"));
const hint = chip("#fff9e9", () => {
  worker = -1;
  menu = -1;
  dismissed = true;
});
function label(b, str, x, y) {
  if (!str) {
    b.hidden = true;
    return;
  }
  b.hidden = false;
  if (b.textContent !== str) b.textContent = str;
  b.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
}
function labels() {if(editorLabels())return;
  const open = data.labels && menu >= 0 && points[menu] && worker < 0;
  const [x, y] = open ? project(points[menu].x, 1, points[menu].z) : [0, 0];
  const cx = Math.min(innerWidth - 118, Math.max(118, x)),
    cy = Math.max(26, y - Math.min(100, innerHeight * 0.31));
  label(
    upgrade,
    open && data.levels[menu] < 50 && "↑ " + data.labels[menu],
    cx - 54,
    cy,
  );
  label(soothe, open && "Soothe +2s", cx + 59, cy);
label(moveChip,open&&"Move",innerWidth/2,innerHeight-26);label(decorate,data.labels&&!open&&worker<0&&"Decorate",56,25);const [bx, by] = sites[next]
    ? project(sites[next].x, 0.6, sites[next].z)
    : [0, 0];
  label(
    build,
    data.labels &&
      next >= 0 && sites[next] &&
      worker < 0 &&
      !open &&
      (menu === next
        ? "Build " + data.titles[next] + " · " + data.labels[next]
        : "＋"),
    menu === next ? innerWidth / 2 : bx,
    by,
  );
  label(
    hint,
    data.labels &&
      (worker >= 0
        ? "Tap a station to move staff · Cancel"
        : menu < 0 &&
            target.zoom === 1 &&
            !dragged &&
            !dismissed &&
            innerHeight > 245
          ? next < 0
            ? "Tap a spa · Drag to explore"
            : "Tap a spa or ＋ · Drag to explore"
          : false),
    innerWidth / 2,
    innerHeight - 26,
  );
}
const angle = () => {
  const [a, b] = [...fingers.values()];
  return [Math.atan2(b.y - a.y, b.x - a.x), Math.hypot(b.x - a.x, b.y - a.y)];
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  dismissed = true;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragged = fingers.size > 1;
};
canvas.onpointermove = (e) => {
  const a = fingers.get(e.pointerId);
  if (!a) return;
  const dx = e.clientX - a.x,
    dy = e.clientY - a.y;
  if (!dragged && Math.hypot(dx, dy) < 5) return;
  dragged = true;
  menu = -1;
  const before = fingers.size === 2 && angle();
  a.x = e.clientX;
  a.y = e.clientY;
  if (before) {
    const [rot, len] = angle(),
      diff = rot - before[0];
    turn -= Math.atan2(Math.sin(diff), Math.cos(diff));
    zoom(len / Math.max(1, before[1]));
  } else if (e.shiftKey || e.buttons === 2) turn -= dx * 0.012;
  else {
    const unit = bounds / focus.zoom / innerHeight,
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
};
canvas.onpointerup = (e) => {
  fingers.delete(e.pointerId);
  if (!data || dragged) return;
  const dist = (x, y, z) => {
    const [u, v] = project(x, y, z);
    return Math.hypot(u - e.clientX, v - e.clientY);
  };
  const scale = (innerHeight * focus.zoom) / bounds;
if(edit){
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const pt=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
 edit.spot={x:Math.round(pt.x*2)/2,z:Math.round(pt.z*2)/2};return
 }
 if(data.decor&&worker<0){
 const j=data.decor.findIndex(o=>dist(o.x,1,o.z)<Math.max(10,scale*1.5))
 if(j>=0){startEdit(0,data.decor[j].kind,j);return}
 }
 let best = Math.max(17, 3.65 * scale),
    i = -1;
  points.forEach(({ x, z }, j) => {
    const d = dist(x, 1.25, z);
    if (d < best) {
      i = j;
      best = d;
    }
  });
  if (i < 0) {
    menu = -1;
    worker = -1;
    return;
  }
  const { x, z } = points[i],
    job = data.staff.indexOf(i);
  if (data.labels && worker >= 0) {
    send(i, "assign");
    worker = -1;
  } else if (
    data.labels &&
    scale > 10 &&
    job >= 0 &&
    dist(x + 2.19, 1.8, z + 0.18) < Math.max(13, scale * 0.95)
  ) {
    worker = job;
    menu = -1;
    zoom(0);
    return;
  } else
    send(
      i,
      data.labels && dist(x, 1.65, z) < scale * 1.13 ? "soothe" : "select",
    );
  menu = i;
  focusOn(i);
};
canvas.onpointercancel = (e) => fingers.delete(e.pointerId);
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.002));
};
let last = 0;
function draw(t) {
  requestAnimationFrame(draw);
  if (!data || t - last < 14) return;
  const k = 1 - Math.exp(-(t - last) / 135);
  last = t;
  for (const key of ["x", "z", "zoom"])
    focus[key] += (target[key] - focus[key]) * k;
  yaw += (turn - yaw) * k;
  frame();
  terrain(data.place, t);
  labels();
  animate(t);
  r.render(scene, cam);
}
requestAnimationFrame(draw);
