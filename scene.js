import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100),
  r = new T.WebGLRenderer({ alpha: true, antialias: true });
document.body.style = "margin:0;overflow:hidden";
document.body.append(r.domElement);
cam.position.set(7, 7, 11);
cam.lookAt(0, 1.45, 0);
function resize() {
  let a = innerWidth / innerHeight,
    h = Math.max(6.76, 8 / a);
  Object.assign(cam, {
    left: (-h * a) / 2,
    right: (h * a) / 2,
    top: h / 2,
    bottom: -h / 2,
  });
  cam.updateProjectionMatrix();
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
scene.add(new T.HemisphereLight(0xfffaff, 0xaab9ff, 1.95));
let sun = new T.DirectionalLight(0xfff5dc, 2);
sun.position.set(4, 9, 5);
scene.add(sun);
let parent = scene;
const white = 0xfffafa,
  blue = 0x178ec1,
  ink = 0x19203b,
  pink = 0xff6689,
  yellow = 0xffb616;
function mesh(g, c, x, y, z) {
  let m = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ color: c, roughness: 0.45 }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
// All dimensions come from a finite set of room parts. Reuse GPU buffers across purchases.
const shapes = new Map();
function shape(key, make) {
  if (!shapes.has(key)) {
    const geometry = make();
    geometry.userData.shared = true;
    shapes.set(key, geometry);
  }
  return shapes.get(key);
}
const box = (x, y, z, w, h, d, c, b = 0.045) =>
  mesh(
    shape("box" + [w, h, d, b], () => new RoundedBoxGeometry(w, h, d, 1, b)),
    c,
    x,
    y,
    z,
  );
function ball(x, y, z, w, h, d, c) {
  let m = mesh(
    shape("orb", () => new T.SphereGeometry(1, 24, 16)),
    c,
    x,
    y,
    z,
  );
  m.scale.set(w, h, d);
  return m;
}
const cyl = (x, y, z, a, b, h, c) =>
  mesh(
    shape("tube" + [a, b, h], () => new T.CylinderGeometry(a, b, h, 32)),
    c,
    x,
    y,
    z,
  );
function ring(x, y, z, a, b, c) {
  let m = mesh(
    shape("ring" + [a, b], () => new T.TorusGeometry(a, b, 12, 44)),
    c,
    x,
    y,
    z,
  );
  m.rotation.x = Math.PI / 2;
  return m;
}
function shadow(x, z, w, d, y = 0.018) {
  let m = ball(x, y, z, w, 0.009, d, ink);
  m.material.transparent = true;
  m.material.opacity = 0.17;
}
box(0, -0.34, 0, 5.6, 0.56, 4.95, 0x1669af, 0.2);
box(0, -0.2, 0, 5.64, 0.24, 4.99, 0x41cdea, 0.11);
for (let i = 0; i < 8; i++)
  for (let j = 0; j < 7; j++)
    box(
      (i - 3.5) * 0.7,
      -0.065,
      (j - 3) * 0.7,
      0.698,
      0.13,
      0.698,
      (i + j) % 2 ? 0xb9f5ef : 0xf6ffff,
      0.018,
    );
for (let side of [0, 1]) {
  let n = side ? 7 : 8;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 5; j++) {
      let s = (i - (n - 1) / 2) * 0.7;
      box(
        side ? -2.73 : s,
        0.35 + j * 0.7,
        side ? s : -2.38,
        side ? 0.17 : 0.695,
        0.695,
        side ? 0.695 : 0.17,
        j === 3 ? 0xffce55 : j === 4 ? 0x94f6ee : 0x53dcd8,
        0.026,
      );
    }
  box(
    side ? -2.73 : 0,
    3.53,
    side ? 0 : -2.38,
    side ? 0.25 : 5.7,
    0.14,
    side ? 5 : 0.25,
    white,
  );
  box(
    side ? -2.6 : 0,
    0.1,
    side ? 0 : -2.25,
    side ? 0.15 : 5.6,
    0.2,
    side ? 4.9 : 0.15,
    blue,
  );
}
// window
box(1.23, 2.14, -2.22, 2, 2, 0.16, white);
box(1.23, 2.14, -2.12, 1.74, 1.74, 0.06, 0x51bfff);
for (let [x, y] of [
  [0.76, 2.5],
  [1.71, 1.8],
])
  for (let i = -1; i <= 1; i++)
    ball(x + 0.19 * i, y, -2.07, 0.2, i ? 0.11 : 0.2, 0.05, white);
box(1.23, 2.14, -2, 1.8, 0.08, 0.09, white);
box(1.23, 2.14, -2, 0.08, 1.8, 0.09, white);
box(1.23, 1.12, -2.13, 2.22, 0.15, 0.45, white);
// paper
box(-2.55, 1.8, 0.85, 0.18, 0.55, 1, blue);
cyl(-2.27, 1.82, 0.85, 0.36, 0.36, 0.85, white).rotation.x = 1.57;
cyl(-2.27, 1.82, 1.28, 0.14, 0.14, 0.02, 0x985838).rotation.x = 1.57;
box(-1.93, 1.54, 0.85, 0.045, 0.62, 0.82, white);
// plant
shadow(-1.94, -1.54, 0.59, 0.55);
cyl(-1.94, 0.43, -1.54, 0.46, 0.33, 0.86, 0xff7641);
ring(-1.94, 0.82, -1.54, 0.45, 0.07, 0xff9653);
for (let i = 0; i < 10; i++) {
  let a = i * 2.4,
    m = ball(
      -1.94 + Math.sin(a) * 0.29,
      1.2 + i * 0.05,
      -1.54 + Math.cos(a) * 0.29,
      0.2,
      0.57,
      0.17,
      [0x15ab67, 0x72ce34, 0x20ce86][i % 3],
    );
  m.rotation.z = -Math.sin(a) * 0.8;
  m.rotation.x = Math.cos(a) * 0.8;
}
// rug and plunger
box(0.18, 0.048, 1.34, 2.95, 0.092, 1.63, pink, 0.045);
for (let x of [-1.09, 1.45]) box(x, 0.096, 1.34, 0.085, 0.009, 1.59, 0xffb3be);
const fixturesStart = scene.children.length;
shadow(1.98, -0.7, 0.48, 0.43);
ball(1.98, 0.1, -0.7, 0.38, 0.39, 0.38, 0xef343f);
ring(1.98, 0.08, -0.7, 0.37, 0.055, 0xb72142);
cyl(1.98, 1, -0.7, 0.074, 0.074, 1.22, 0xdf823c);
ball(1.98, 1.61, -0.7, 0.105, 0.12, 0.105, 0xffab55);
// duck
shadow(1.95, 1.39, 0.43, 0.35);
ball(1.95, 0.32, 1.39, 0.39, 0.29, 0.42, yellow);
ball(1.91, 0.67, 1.51, 0.29, 0.29, 0.29, yellow);
ball(1.84, 0.64, 1.79, 0.18, 0.079, 0.12, 0xff6316);
ball(2.03, 0.73, 1.75, 0.045, 0.055, 0.045, ink);
ball(2.27, 0.34, 1.4, 0.11, 0.16, 0.24, 0xffd238);
shadow(-0.15, -0.29, 1.44, 1.46, 0.105);
parent = new T.Group();
scene.add(parent);
parent.position.set(-0.17, 0.11, -0.34);
parent.rotation.y = 0.24;
box(0, 1.52, -0.87, 1.85, 2.44, 0.75, white, 0.19);
box(0, 2.74, -0.87, 1.97, 0.21, 0.86, 0xe7faff, 0.1);
cyl(0, 2.89, -0.87, 0.2, 0.2, 0.1, yellow);
box(0, 0.14, 0.2, 1.45, 0.29, 1.92, white, 0.14);
cyl(0, 0.54, 0.22, 0.59, 0.69, 0.79, white);
mesh(
  new T.SphereGeometry(1, 42, 28, 0, Math.PI * 2, 1.08, Math.PI - 1.08),
  white,
  0,
  1.24,
  0.31,
).scale.set(1.09, 0.81, 1.18);
let seat = ring(0, 1.67, 0.31, 0.95, 0.153, 0x4cbaff);
seat.scale.y = 1.12;
ball(0, 1.67, 0.31, 0.87, 0.09, 0.98, 0x32cfff);
for (let s of [-1, 1]) {
  ball(0.39 * s, 1.29, 1.402, 0.092, 0.13, 0.065, ink);
  ball(0.39 * s + 0.02, 1.34, 1.46, 0.029, 0.036, 0.018, white);
  ball(0.57 * s, 1.12, 1.305, 0.125, 0.065, 0.044, pink).rotation.y = s * 0.59;
}
mesh(
  new T.TorusGeometry(0.156, 0.031, 10, 30, Math.PI),
  ink,
  0,
  1.23,
  1.489,
).rotation.z = Math.PI;
let start = -1000;
const toilet = parent;
const original = scene.children.filter((m) => m.isMesh);
const byColor = (c) => original.filter((m) => m.material.color.getHex() === c);
const walls = byColor(0x53dcd8),
  stripe = byColor(0xffce55),
  upper = byColor(0x94f6ee),
  floor = byColor(0xb9f5ef),
  sky = byColor(0x51bfff)[0];
const clouds = original.filter((m) => m.position.z === -2.07);
// Keep the tile colors editable but draw each group in one call.
const fixtures = new Set(scene.children.slice(fixturesStart));
const batches = [walls, stripe, upper, floor, byColor(0xf6ffff)].map(
  (tiles) => {
    const batch = new T.InstancedMesh(
      tiles[0].geometry,
      new T.MeshStandardMaterial(),
      tiles.length,
    );
    tiles.forEach((tile, i) => {
      if (tile.geometry !== tiles[0].geometry) tile.rotation.y = Math.PI / 2;
      tile.updateMatrix();
      batch.setMatrixAt(i, tile.matrix);
      scene.remove(tile);
    });
    scene.add(batch);
    return { batch, tiles };
  },
);
const porcelain = toilet.children.filter(
  (m) =>
    [white, 0xe7faff].includes(m.material.color.getHex()) &&
    m.position.y !== 1.34,
);
const rug = byColor(pink)[0],
  paper = original.filter(
    (m) =>
      m.position.x === -1.93 ||
      (m.position.x === -2.27 && m.position.z === 0.85),
  );
let decor = new T.Group(),
  trim = new T.Group(),
  moving = [],
  signature = "";
scene.add(decor);
toilet.add(trim);
const colors = [0xff5577, 0xffa322, 0xffdf42, 0x43efbc, 0x38bcff, 0xa478ff];
// Screen-aligned deep scenery behind the playable diorama.
const tau = Math.PI * 2,
  cyan = 0x39f8ff,
  steel = 0x32426d;
function far(x, y, z = -9) {
  return new T.Vector3(x, y, z)
    .applyQuaternion(cam.quaternion)
    .add(new T.Vector3(0, 1.45, 0));
}
function glow(m, power = 0.65) {
  m.material.emissive.copy(m.material.color);
  m.material.emissiveIntensity = power;
  return m;
}
function disk(x, y, z, a, b, h, color, n = 12) {
  return mesh(new T.CylinderGeometry(a, b, h, n), color, x, y, z);
}
function planet() {
  const earth = ball(...far(2.32, 1.46), 1.72, 1.72, 1.72, blue);
  earth.material.dispose();
  earth.material = new T.ShaderMaterial({
    vertexShader: `varying vec3 p,N;
 void main(){p=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 p,N;
 float rnd(vec3 a){a=fract(a*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec3 v){vec3 a=floor(v),s=fract(v);s=s*s*(3.-2.*s);
 vec3 i=vec3(1,0,0),j=i.yxz,k=i.yzx;
 return mix(mix(mix(rnd(a),rnd(a+i),s.x),mix(rnd(a+j),rnd(a+i+j),s.x),s.y),mix(mix(rnd(a+k),rnd(a+i+k),s.x),mix(rnd(a+j+k),rnd(a+i+j+k),s.x),s.y),s.z);}
 float fb(vec3 v){return noise(v)*.54+noise(v*2.)*.27+noise(v*4.)*.13+noise(v*8.)*.06;}
 void main(){vec3 n=normalize(N),v=normalize(p);
 float light=smoothstep(-.15,.82,dot(n,normalize(vec3(-.87,.73,.42))));
 float land=smoothstep(.49,.55,fb(v*3.7));
 vec3 c=mix(vec3(.02,.29,.89),vec3(.21,.89,.69),land);
 c=mix(c,vec3(.95,1.,1.),smoothstep(.49,.68,fb(v*vec3(6.,17.,6.)+8.)));
 c=mix(vec3(.045,.045,.23),c,light);
 gl_FragColor=vec4(c+vec3(.28,.85,1.)*pow(1.-n.z,3.),1.);}`,
  });
  moving.push((t) => (earth.rotation.y = t * 0.000043));
  const points = [];
  for (let i = 0; i < 360; i++)
    points.push(...far(Math.sin(i * 234.23) * 8, Math.cos(i * 322.3) * 4, -12));
  const stars = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(points, 3),
    ),
    new T.PointsMaterial({ size: 0.032, color: 0xc4dfff }),
  );
  decor.add(stars);
  moving.push((t) => (stars.position.x = 0.4 * Math.sin(t * 0.0003)));
  for (let i = 0; i < 5; i++) {
    let a = mesh(
      new T.DodecahedronGeometry(0.12 + i * 0.034),
      0xa999cb,
      ...far(-3.29 + i * 0.34, 0.54 + i * 0.56, -6),
    );
    let y = a.position.y;
    moving.push((t) => {
      a.rotation.y = t * 0.00035 + i;
      a.position.y = y + 0.13 * Math.sin(i + t * 0.001);
    });
  }
}
function world(b, tier, owned) {
  const [p, f, h, d, s, c] = owned;
  const accent = [yellow, 0xffa311, yellow, 0xff458c, 0xff4810, cyan, cyan][b];
  const rich = tier >= 2;
  parent = decor;
  if (b === 1) {
    // Lily pond, curved bamboo fence and bath-house bridge
    cyl(0, -0.34, 0, 3.06, 2.82, 0.53, 0x99502a);
    cyl(0, -0.1, 0, 3, 3, 0.17, 0x24cbd5);
    ring(0, -0.04, 0, 3, 0.12, 0xffc142);
    for (let i = 0; i < 11; i++)
      box(0, 0, (i - 5) * 0.47, 3.16, 0.12, 0.45, i % 2 ? 0xffbd66 : 0xe78b45);
    for (let i = 0; i < 21; i++) {
      let a = -1.65 + i * 0.12,
        x = 2.8 * Math.sin(a),
        z = -2.8 * Math.cos(a),
        y = 1.5 + 0.32 * Math.cos(i * 0.72);
      cyl(x, y / 2, z, 0.166, 0.18, y, 0xf4ad38);
      ring(x, y - 0.1, z, 0.16, 0.03, 0x8b5727);
      if (i % 4 === 0)
        for (let j = -1; j <= 1; j++)
          ball(
            x + j * 0.28,
            y + 0.39,
            z,
            0.2,
            0.74,
            0.15,
            0x59cc58,
          ).rotation.z = -j * 0.61;
    }
    for (let i = 0; i < 5; i++) {
      let x = -2.2 + i * 0.99,
        z = Math.sqrt(6.6 - x * x);
      cyl(x, 0.02, z, 0.38, 0.38, 0.05, 0x44bb50);
      if (rich) ball(x, 0.15, z, 0.17, 0.15, 0.17, pink);
    }
  }
  if (b === 2) {
    box(0, -0.35, 0, 5.85, 0.63, 5, 0x7549ac, 0.22);
    box(0, -0.06, 0, 5.95, 0.15, 5.1, yellow);
    box(0, 0.03, 0, 2.95, 0.08, 5.14, 0xb11851);
    for (let i = -6; i <= 6; i++)
      box(
        i * 0.445,
        1.68,
        -2.31,
        0.47,
        3.65 - 0.14 * Math.abs(i),
        0.48,
        i % 2 ? 0x672178 : 0x98239f,
        0.19,
      );
    for (let x of [-2.54, 2.54])
      for (let z of [-1.87, 0.16]) {
        let height = z < 0 ? 3.36 : 0.65;
        cyl(x, height / 2, z, 0.22, 0.29, height, white);
        for (let y of [0.12, height]) cyl(x, y, z, 0.39, 0.39, 0.22, yellow);
        glow(
          mesh(new T.OctahedronGeometry(0.29), 0xff2862, x, height + 0.35, z),
        );
      }
  }
  if (b === 3) {
    for (let i = 0; i < 6; i++) {
      let arc = mesh(
        new T.TorusGeometry(2.85 - i * 0.185, 0.104, 10, 60, Math.PI),
        colors[i],
        -0.8,
        0.73,
        -1.57,
      );
      arc.rotation.y = 0.52;
    }
    for (let i = 0; i < 18; i++) {
      let a = (tau * i) / 18;
      ball(
        2.51 * Math.sin(a),
        -0.27,
        2.12 * Math.cos(a),
        0.78,
        0.51 + 0.1 * Math.sin(i * 4),
        0.8,
        i % 2 ? white : 0xffdaf6,
      );
    }
    cyl(0, -0.27, 0, 2.67, 2.6, 0.55, 0xffbcea);
    for (let i = 0; i < 6; i++)
      ring(0, 0.01, 0, 2.62 - i * 0.13, 0.07, colors[i]);
    for (let i = 0; i < 7; i++) {
      let m = mesh(
        new T.OctahedronGeometry(0.16),
        yellow,
        ...far(-3.1 + i, 1.4 + Math.sin(i * 4)),
      );
      moving.push((t) => (m.rotation.y = t * 0.002));
    }
  }
  if (b === 4) {
    disk(0, -0.43, 0, 3.22, 2.77, 0.56, 0x321d42);
    glow(disk(0, -0.16, 0, 3.16, 3, 0.22, 0xff4000));
    for (let i = 0; i < 18; i++) {
      let a = (i * tau) / 18,
        x = 2.61 * Math.sin(a),
        z = -2.61 * Math.cos(a),
        y = z < -0.35 ? 1.8 + Math.sin(i * 2.4) * 1.16 : 0.21;
      disk(x, y / 2 - 0.21, z, 0.47, 0.52, y + 0.21, 0x49314c, 6);
      glow(disk(x, y - 0.1, z, 0.37, 0.37, 0.08, 0xff7206, 6));
      if (i % 2 === 0) {
        let m = glow(ball(x, 0, z, 0.062, 0.103, 0.062, yellow));
        moving.push((t) => (m.position.y = (i + t * 0.001) % 3.6));
      }
    }
    disk(0, -0.07, 0, 2.35, 2.45, 0.21, 0x594054, 8);
    for (let i = 0; i < 4; i++)
      glow(box(0, 0.04, 0, 4.4, 0.012, 0.045, 0xff5800)).rotation.y = i * 1.45;
  }
  if (b === 5) {
    cyl(0, -0.33, 0, 3.04, 2.64, 0.68, 0xffd593);
    for (let i = 0; i < 21; i++) {
      let a = (tau * i) / 21,
        x = 2.68 * Math.sin(a),
        z = -2.68 * Math.cos(a);
      mesh(
        new T.DodecahedronGeometry(0.39),
        i % 2 ? 0xec9760 : 0xffc380,
        x,
        -0.05,
        z,
      );
      if (z < 0.28)
        for (let j = -1; j <= 1; j++) {
          let height = 0.61 + 0.39 * Math.sin(i * 7 + j);
          ball(
            x + 0.28 * j,
            height,
            z,
            0.17,
            height + 0.23,
            0.18,
            [0xf85276, 0x28dba6, 0xad66ff][i % 3],
          ).rotation.z = -j * 0.35;
        }
    }
    for (let i = 0; i < 6; i++) {
      let pos = far(-3.1 + i * 1.23, 2.26 + 0.54 * Math.sin(i * 4), -5);
      let fish = [
        ball(...pos, 0.36, 0.19, 0.14, i % 2 ? yellow : pink),
        disk(pos.x - 0.34, pos.y, pos.z, 0.2, 0, 0.27, yellow, 3),
        ball(
          pos.x + 0.21,
          pos.y + 0.05,
          pos.z + 0.09,
          0.046,
          0.046,
          0.046,
          ink,
        ),
      ];
      fish[1].rotation.z = 1.57;
      for (let m of fish) {
        let x = m.position.x,
          y = m.position.y;
        moving.push((t) => {
          m.position.x = x + 0.49 * Math.sin(t * 0.0008 + i);
          m.position.y = y + 0.12 * Math.cos(t * 0.002 + i);
        });
      }
    }
  }
  if (b === 6) {
    planet();
    for (let [y, radius, color] of [
      [-0.53, 2.75, steel],
      [-0.36, 2.95, cyan],
      [-0.2, 3.04, steel],
      [-0.06, 2.82, 0x829ac0],
    ])
      disk(0, y, 0, radius, radius - 0.15, 0.2, color);
    for (let radius of [1.52, 2.69])
      glow(ring(0, 0.055, 0, radius, 0.032, cyan));
    for (let i = 0; i < 12; i++) {
      let a = (tau * i) / 12,
        x = 2.43 * Math.sin(a),
        z = 2.43 * Math.cos(a);
      box(x, 0.045, z, 0.66, 0.045, 0.32, steel).rotation.y = a;
      glow(
        box(x, 0.079, z, 0.45, 0.02, 0.07, i % 3 ? cyan : 0xff712c),
      ).rotation.y = a;
    }
    for (let x of [-2.52, 2.52]) {
      box(x, 0.57, -0.72, 0.39, 1.42, 0.8, steel);
      glow(box(x, 0.65, -0.3, 0.16, 1.1, 0.06, cyan));
      for (let j = 0; j < (rich ? 4 : 2); j++)
        for (let k = 0; k < 2; k++)
          box(
            x + Math.sign(x) * (0.45 + j * 0.39),
            0.19,
            -1.24 + k * 0.65,
            0.37,
            0.095,
            0.62,
            0x4559c8,
          );
    }
  }
  parent = trim;
  const bowl = toilet.children[5];
  bowl.material.color.setHex(
    [white, 0xffc51c, 0xffbc27, 0xff9cc9, 0x904332, 0xac81ff, 0xe8f3ff][b],
  );
  seat.material.color.setHex(
    [blue, 0xff7615, 0x9f1467, 0xff449c, 0xff5d00, cyan, steel][b],
  );
  seat.material.emissive.setHex(b === 4 ? 0xff3700 : 0);
  for (let i = 0; i < 3; i++)
    disk(
      0,
      0.17 + i * 0.22,
      0.23,
      0.87 - i * 0.09,
      0.99 - i * 0.09,
      0.27,
      i === 1 ? accent : bowl.material.color,
      b === 4 ? 6 : 32,
    );
  for (let sign of [-1, 1]) {
    if (b === 1) ball(sign * 1.03, 1.2, 0.28, 0.34, 0.4, 0.68, 0xffa412);
    if (b === 2) {
      box(sign * 1.06, 1.28, 0.21, 0.24, 0.95, 1.6, yellow);
      ball(sign * 1.06, 1.85, 0.94, 0.2, 0.2, 0.2, yellow);
    }
    if (b === 3) {
      for (let i = 0; i < 3; i++)
        ball(
          sign * (1.12 + i * 0.17),
          1.46 + i * 0.16,
          0.12,
          0.16,
          0.51,
          0.21,
          white,
        ).rotation.z = -sign * 0.73;
    }
    if (b === 4) {
      disk(sign * 0.95, 1.86, -0.52, 0, 0.45, 1.44, 0xffa331, 6).rotation.z =
        -sign * 0.47;
    }
    if (b === 5)
      for (let j = 0; j < 3; j++)
        ball(
          sign * 1.07,
          1.18 + j * 0.15,
          0.5 - j * 0.23,
          0.36,
          0.18,
          0.38,
          0xff8baf,
        );
    if (b === 6) {
      let x = sign * 1.06;
      cyl(x, 1.64, -0.46, 0.37, 0.37, 1.76, white);
      cyl(x, 2.76, -0.46, 0, 0.37, 0.54, 0xf9522a);
      for (let y of [0.84, 1.14, 2.33])
        cyl(x, y, -0.46, 0.39, 0.39, 0.14, steel);
      let jet = glow(ball(x, 0.59, -0.46, 0.21, 0.4, 0.21, cyan));
      moving.push((t) => (jet.scale.y = 0.33 + 0.09 * Math.sin(t * 0.028)));
    }
  }
  if (b === 1) {
    ball(0, 2.53, -0.87, 1.04, 1.01, 0.86, yellow);
    ball(0, 2.38, -0.07, 0.57, 0.16, 0.46, 0xff6b07);
    for (let x of [-0.42, 0.42]) ball(x, 2.79, -0.11, 0.087, 0.125, 0.09, ink);
    ball(0, 1.11, 1.43, 0.35, 0.095, 0.19, 0xff7700);
  }
  if (b === 2) {
    box(0, 1.91, -0.93, 2.1, 3.28, 0.7, yellow, 0.29);
    box(0, 2, -0.6, 1.85, 2.84, 0.45, 0xd31b4a, 0.22);
    for (let i = -1; i <= 1; i++)
      for (let j = 0; j < 3; j++)
        ball(i * 0.51, 2.21 + j * 0.43, -0.36, 0.071, 0.071, 0.055, yellow);
  }
  if (b === 3) {
    cyl(0, 1.34, -0.96, 0.65, 0.52, 2.15, 0xff789b);
    for (let i = 0; i < 5; i++)
      ball(
        (i % 2) * 0.09,
        2.21 + i * 0.26,
        -0.88,
        1.06 - i * 0.17,
        0.34,
        0.72,
        colors[5 - i],
      );
    ball(0.2, 3.57, -0.88, 0.25, 0.25, 0.25, 0xf02243);
  }
  if (b === 4) {
    for (let i = -1; i <= 1; i++) {
      let height = i ? 2.51 : 3.12;
      disk(i * 0.61, height / 2, -0.94, 0.48, 0.61, height, 0x35233b, 7);
      glow(disk(i * 0.61, height, -0.94, 0.46, 0.46, 0.18, 0xff4500, 7));
      let fire = glow(
        disk(i * 0.61, height + 0.38, -0.94, 0, 0.3, 0.76, yellow, 6),
      );
      moving.push(
        (t) => (fire.scale.y = 0.85 + 0.23 * Math.sin(i + t * 0.009)),
      );
    }
  }
  if (b === 5) {
    for (let i = -4; i <= 4; i++) {
      let a = i * 0.31;
      ball(
        1.04 * Math.sin(a),
        1.95 + 0.55 * Math.cos(a),
        -0.93,
        0.37,
        1.17,
        0.31,
        i % 2 ? 0xffaddb : 0xff72a4,
      ).rotation.z = -a;
    }
    ball(0, 2.36, -0.47, 0.46, 0.46, 0.46, white);
  }
  if (b === 6) {
    ball(0, 2.42, -1, 1.02, 1.03, 0.94, white);
    ball(0, 2.53, -0.4, 0.91, 0.69, 0.5, steel);
    ball(-0.27, 2.8, 0.02, 0.31, 0.061, 0.057, cyan).rotation.z = 0.24;
    for (let x of [-0.31, 0.31])
      glow(box(x, 2.42, 0.087, 0.11, 0.24, 0.055, cyan));
    for (let y of [0.71, 1.57])
      glow(ring(0, y, 0.31, y > 1 ? 1.04 : 0.81, 0.056, cyan));
  }
  // Seat upgrades unlock a new pair of themed armrests.
  if (s)
    for (let sign of [-1, 1]) {
      let x = sign * 1.14;
      if (b !== 2)
        box(x, 1.49, 0.31, 0.24, 0.21, 1.26, b === 6 ? steel : accent);
      if (s >= 2)
        glow(ball(x, 1.59, 0.92, 0.135, 0.13, 0.13, b === 6 ? cyan : accent));
    }
  if (s)
    for (let sign of [-1, 1])
      for (let j = 0; j < Math.min(s, 4); j++)
        glow(box(sign * 1.03, 1.33, 0.74 - j * 0.22, 0.11, 0.27, 0.11, accent));
  if (c) {
    if (b === 6 && c >= 2) {
      for (let a of [-1, 1]) {
        box(a * 1.55, 1.56, -0.65, 0.71, 0.47, 0.17, steel).rotation.z =
          a * 0.43;
        glow(box(a * 1.59, 1.6, -0.534, 0.54, 0.09, 0.06, cyan)).rotation.z =
          a * 0.43;
      }
    }
    let orbit = glow(ring(0, 3.75, -0.83, 0.78, 0.049, accent));
    for (let i = 0; i < Math.min(10, c + 3); i++) {
      let m = glow(
        mesh(new T.OctahedronGeometry(0.117), i % 2 ? accent : yellow, 0, 0, 0),
      );
      moving.push((t) => {
        let a = t * 0.001 + (i * tau) / Math.min(10, c + 3);
        m.position.set(
          0.78 * Math.sin(a),
          orbit.position.y,
          -0.83 + 0.78 * Math.cos(a),
        );
      });
    }
  }
}

const splash = Array.from({ length: 16 }, (_, i) =>
  ball(0, 0, 0, 0.07, 0.11, 0.07, cyan),
);
let upgradeAt = -9999;
function remodel({ branch: b, owned, display, prestige }) {
  for (const group of [decor, trim]) {
    group.children.forEach((m) => {
      if (!m.geometry.userData.shared) m.geometry.dispose();
      m.material.dispose();
    });
    group.clear();
  }
  moving = [];
  const [p, f, h, d, s, c] = owned,
    total = owned.reduce((a, b) => a + b, 0),
    tier = Math.floor(total / 5);
  const [wall, accent, glass] = [
    [0x53dcd8, 0xffce55, 0x51bfff],
    [0x71dca7, 0xffac22, 0x65ceff],
    [0x925bd4, 0xffce37, 0xff92da],
    [0xff9db6, 0x67ffe2, 0x83cbff],
    [0x583e68, 0xff5a18, 0xff902d],
    [0x258fc9, 0x4affe1, 0x00539b],
    [0x403581, 0xc168ff, 0x161345],
  ][b];
  const tint = (m, color) => m.material.color.setHex(color);
  const hue = (m, n) => m.material.color.offsetHSL(n, 0, 0);
  walls.forEach((m, i) => {
    tint(m, wall);
    hue(m, tier * 0.012 + (tier && i % 2 ? 0.045 : 0));
  });
  stripe.forEach((m, i) =>
    tint(m, b === 3 || tier >= 6 ? colors[i % 6] : accent),
  );
  upper.forEach((m) => tint(m, b || tier ? wall : 0x94f6ee));
  floor.forEach((m) => {
    tint(m, b || tier ? wall : 0xb9f5ef);
    hue(m, total * 0.012);
  });
  for (const { batch, tiles } of batches) {
    batch.visible = !b;
    if (!b) {
      tiles.forEach((tile, i) => batch.setColorAt(i, tile.material.color));
      batch.instanceColor.needsUpdate = true;
    }
  }
  tint(rug, b || tier ? accent : pink);
  hue(rug, total * 0.042);
  tint(sky, glass);
  clouds.forEach((m) => (m.visible = b < 4));
  paper.forEach((m) => tint(m, f ? colors[(f + 1) % 6] : white));
  porcelain.forEach((m) => {
    tint(m, c ? 0xffcd49 : s ? 0xb0eeff : tier ? 0xffd9e9 : white);
    hue(m, c ? 0 : tier * 0.07);
  });
  tint(seat, s || c || tier ? colors[(s + c + tier) % 6] : 0x4cbaff);
  parent = decor;
  original.forEach(
    (m) => (m.visible = !b || fixtures.has(m)),
  );
  toilet.children.slice(0, 5).forEach((m) => (m.visible = !b));
  seat.material.emissive.setHex(0);
  if (!b) {
    if (tier) {
      for (let side of [-1, 1]) {
        box(
          side * 2.69,
          1.78,
          side === 1 ? -2.32 : 2.31,
          0.21,
          3.6,
          0.23,
          accent,
        );
        ball(
          side * 2.69,
          3.6,
          side === 1 ? -2.32 : 2.31,
          0.17,
          0.17,
          0.17,
          yellow,
        );
      }
      for (let i = 0; i < Math.min(10, tier + 2); i++)
        ball(
          -2.42 + i * 0.53,
          3.32 - 0.16 * Math.sin(i * 0.35),
          -2.19,
          0.107,
          0.135,
          0.1,
          colors[i % 6],
        ).material.emissive.setHex(0x553311);
    }
    if (tier >= 2)
      for (let i = 0; i < 8; i++)
        box(
          -2.35 + i * 0.67,
          -0.32,
          2.48,
          0.23,
          0.23,
          0.06,
          accent,
        ).rotation.z = 0.785;
    if (tier >= 3)
      for (let i = 0; i < 6; i++)
        ball(
          -2.46,
          3.43 - i * 0.21,
          -1.44 + 0.13 * Math.cos(i * 3),
          0.14,
          0.19,
          0.12,
          0x36c665,
        );
  } else {
    world(b, tier, owned);
    parent = decor;
    if (f || display >= 0)
      box(-2.47, 1.18, 0.08, 0.13, 2.42, 1.45, b === 6 ? steel : accent);
  }
  if (p) {
    box(1.98, 1.65, -0.7, 0.66, 0.18, 0.22, colors[p % 6]);
    for (let i = 0; i < Math.min(p, 7); i++)
      ring(1.98, 0.5 + i * 0.15, -0.7, 0.11, 0.047, colors[(i + p) % 6]);
  }
  if (f) {
    box(-2.37, 2.36, 0.88, 0.64, 0.1, 1.69, accent);
    for (let i = 0; i < Math.min(3, f); i++) {
      cyl(
        -2.32,
        2.65,
        0.34 + i * 0.55,
        0.246,
        0.246,
        0.47,
        colors[(f + i) % 6],
      );
      cyl(-2.32, 2.89, 0.34 + i * 0.55, 0.1, 0.1, 0.02, ink);
    }
  }
  if (h) {
    cyl(-1.86, 0.3, 1.72, 0.32, 0.39, 0.6, colors[h % 6]);
    ring(-1.86, 0.62, 1.72, 0.28, 0.08, yellow);
    for (let i = 0; i < Math.min(h + 2, 10); i++) {
      let size = 0.09 + (i % 3) * 0.047,
        m = ball(-1.86, 1, 1.72, size, size, size, 0x95ffff);
      m.material.transparent = true;
      m.material.opacity = 0.61;
      moving.push((t) => {
        m.position.y = 0.66 + ((i * 0.72 + t * 0.00066) % 2.5);
        m.position.x = -1.85 + 0.23 * Math.sin(i + t * 0.003);
      });
    }
  }
  for (let i = 0; i < Math.min(d, 3); i++) {
    let x = [1.95, 2.14, 1.58][i],
      z = [1.39, 0.51, 2.07][i];
    if (i) {
      ball(x, 0.67, z, 0.29, 0.29, 0.29, yellow);
      ball(x, 0.64, z + 0.28, 0.18, 0.08, 0.12, 0xff6316);
      for (let a of [-1, 1])
        ball(x + a * 0.13, 0.73, z + 0.24, 0.043, 0.05, 0.043, ink);
    }
    ball(x, 0.3, z, 0.41, 0.323, 0.438, [0x162b53, 0x59246d, 0x115953][i]);
    box(x, 0.36, z + 0.415, 0.16, 0.21, 0.04, white);
    box(x, 0.35, z + 0.45, 0.084, 0.22, 0.04, colors[(d + i) % 6]);
    cyl(x, 0.95, z, 0.31, 0.31, 0.055, ink);
    cyl(x, 1.05, z, 0.207, 0.207, 0.2, ink);
    cyl(x, 1, z, 0.21, 0.21, 0.049, accent);
  }
  if (display >= 0) {
    box(-2.22, 2.48, -0.69, 0.9, 0.12, 1.35, accent);
    for (let i = 0; i < 3; i++)
      ball(
        -2.13 + i * 0.04,
        2.69 + i * 0.2,
        -0.69,
        0.41 - i * 0.1,
        0.177,
        0.32 - i * 0.064,
        display === 3
          ? colors[i * 2]
          : [0x974628, pink, yellow, 0, 0xce8aff, 0x4666ed][display],
      );
    for (let a of [-1, 1])
      ball(-1.95 + a * 0.096, 2.88, -0.44 - a * 0.06, 0.04, 0.052, 0.04, ink);
    if (display >= 4) cyl(-2.03, 3.34, -0.69, 0, 0.105, 0.31, yellow);
    if (display === 5)
      ring(-2.09, 2.84, -0.69, 0.48, 0.036, yellow).rotation.z = 0.4;
  }
  parent = trim;
  if (s && !b) {
    box(0, 2.27, -0.45, 1.34, 0.46, 0.13, ink);
    for (let i = 0; i < 5; i++)
      box(-0.48 + i * 0.24, 2.27, -0.37, 0.14, 0.23, 0.04, colors[(s + i) % 6]);
    for (let a of [-1, 1]) {
      box(a * 1.09, 1.62, 0.27, 0.22, 0.27, 1.19, ink);
      box(a * 1.09, 1.76, 0.27, 0.14, 0.035, 0.92, 0x36ffff);
    }
  }
  if (c && (!b || b === 2)) {
    cyl(0, 2.97, -0.87, 0.78, 0.69, 0.28, yellow);
    for (let i = 0; i < 7; i++) {
      let a = (i * 6.283) / 7,
        x = 0.68 * Math.sin(a),
        z = -0.87 + 0.68 * Math.cos(a);
      cyl(x, 3.24, z, 0, 0.27, 0.5, yellow);
      ball(x, 3.5, z, 0.094, 0.094, 0.094, colors[(c + i) % 6]);
    }
  }
  if (prestige) {
    let halo = ring(0, 4.05, -0.87, 0.92, 0.06, yellow);
    moving.push((t) => (halo.position.y = 4.05 + 0.07 * Math.sin(t * 0.004)));
  }
  parent = toilet;
}
window.pulse = (design) => {
  let key = JSON.stringify(design);
  if (key !== signature) {
    upgradeAt = performance.now();
    remodel(design);
    signature = key;
  }
  start = performance.now();
};
let last = 0;
function draw(t) {
  requestAnimationFrame(draw);
  if (t - last < 13) return;
  last = t;
  moving.forEach((fn) => fn(t));
  let f = Math.max(0, 1 - (t - start) / 520),
    k = Math.sin(f * 7) * f;
  parent.scale.z = 1;
  parent.scale.y = 1 + 0.14 * k + 0.009 * Math.sin(t * 0.003);
  parent.scale.x = 1 - 0.13 * k;
  let progress = Math.max(0, Math.min(1, (t - upgradeAt) / 700));
  let bounce = Math.sin(progress * Math.PI) * (1 - progress);
  toilet.scale.multiplyScalar(1 + 0.28 * bounce);

  toilet.position.y = 0.11 + 0.38 * bounce;
  let water = toilet.children[7];
  water.position.y = 1.67 - 0.15 * Math.sin(f * Math.PI);
  water.scale.x = 0.87 * (1 - f * 0.45);
  splash.forEach((m, i) => {
    m.visible = f > 0;
    if (!f) return;
    const a = i * 2.4 + f * 3,
      rad = (1 - f) * (1.2 + (i % 4) * 0.21);
    m.position.set(
      Math.sin(a) * rad,
      1.74 + 4 * f * (1 - f) * (1.1 + (i % 5) * 0.31),
      0.31 + Math.cos(a) * rad,
    );
    m.scale.setScalar(0.095 * Math.sqrt(f));
    m.material.color.setHex(progress < 1 ? colors[i % 6] : cyan);
  });
  r.render(scene, cam);
}
requestAnimationFrame(draw);
