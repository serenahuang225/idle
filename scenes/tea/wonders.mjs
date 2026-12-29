// Weather, golden moments, little secrets, repairs worth watching and the opening.
// `scene.js` calls these each frame. The rules are in tea/wonders.js.
import * as T from "three";
import { Kit } from "./kit.mjs";
import { halo, shared, steam, toon } from "./ink.mjs";
import { SPREAD, house } from "./style.mjs";
const X = 4.6;
const ease = (a, b, dt, k = 6) => b + (a - b) * Math.exp(-dt * k);

// --- Things that fall, rise and drift ------------------------------------------
// One mesh for all of it. Modes 0 to 3 are each house's bad weather, and 10 to 15
// the year's events, both in the order of tea/wonders.js.
export function shower(max) {
  const g = new T.InstancedBufferGeometry(), seed = new Float32Array(max * 4);
  g.setAttribute("position", new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1;
  g.setAttribute("aSeed", new T.InstancedBufferAttribute(seed, 4));
  g.instanceCount = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    uniforms: { ...shared, uEye: { value: new T.Vector3() }, uKeep: { value: new T.Vector4() }, uMode: { value: 0 }, uShow: { value: 0 } },
    vertexShader: `in vec4 aSeed; uniform float uTime,uCalm,uStorm,uMode; uniform vec3 uEye; uniform vec4 uKeep; out vec2 q; flat out vec4 s;
void main(){ s=aSeed; q=position.xy*2.; float t=uTime*(1.-uCalm); vec3 box=vec3(56.,40.,46.), p=aSeed.xyz*box; vec2 c=position.xy;
 bool streak=uMode<.5||(uMode>1.5&&uMode<3.5), rise=uMode>9.5&&uMode<10.5, hover=uMode>12.5&&uMode<14.5;
 if(streak){ float v=uMode>2.5?9.:23.+7.*aSeed.w; p.y-=t*v; p.x-=t*v*.13; c*=uMode>2.5?vec2(.075,1.9):vec2(.045,1.15+.7*aSeed.w); c.x+=c.y*.13; }
 else if(uMode<1.5){ p.y-=t*(3.2+2.*aSeed.w); p.x-=t*3.4+sin(t+aSeed.w*30.)*.8; c*=.13+.16*aSeed.w; }
 else if(rise){ p.y+=t*(.55+.4*aSeed.w); p.x+=sin(t*.5+aSeed.w*30.)*1.2; c*=.85+.5*aSeed.w; }
 else if(hover){ p+=vec3(sin(t*.31+aSeed.w*50.),sin(t*.43+aSeed.x*40.)*.7,cos(t*.27+aSeed.w*20.))*2.2; c*=.42+.25*aSeed.w; }
 else { p.y-=t*(.7+.5*aSeed.w); p.x+=t*.6+sin(t*.8+aSeed.w*40.)*1.1; float a=t*(1.+aSeed.w*2.)+aSeed.w*30.; c=mat2(cos(a),sin(a),-sin(a),cos(a))*(c*vec2(1.,.5+.45*sin(a*1.3)))*(.42+.2*aSeed.w); }
 p=mod(p-uEye,box)-box*.5+uEye;
 float in_=step(uKeep.x,p.x)*step(p.x,uKeep.y)*step(uKeep.z,p.z)*step(p.z,.5)*step(p.y,uKeep.w);
 vec4 mv=viewMatrix*vec4(p,1.); mv.xy+=c*(1.-in_); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `precision highp float; uniform float uNight,uTime,uMode,uShow; in vec2 q; flat in vec4 s; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
void main(){ float r=length(q), a=1.; vec3 c; oI=vec4(0);
 if(uMode<.5||(uMode>1.5&&uMode<2.5)){ a=(1.-abs(q.x))*smoothstep(1.,-.4,abs(q.y))*.85; c=mix(vec3(.86,.93,1.),vec3(.62,.72,1.),uNight); if(uMode>1.) c=vec3(1.,.95,.76); }
 else if(uMode<1.5){ if(r>1.) discard; c=mix(vec3(1.),vec3(.82,.88,1.),uNight); a=smoothstep(1.,.3,r)*.95; }
 else if(uMode<3.5){ a=(1.-abs(q.x))*smoothstep(1.,-1.,q.y)*.9; c=mix(vec3(.55,.9,1.),vec3(1.,.92,.66),step(.5,s.w)); }
 else if(uMode<10.5){ if(r>1.) discard; float body=step(abs(q.x),.42-.12*q.y*q.y)*step(abs(q.y),.55); c=mix(vec3(1.,.55,.2),vec3(1.,.86,.52),body*(.6+.4*step(abs(fract(q.y*3.)-.5),.4))); a=max(body*.95,pow(1.-r,2.)*.55); }
 else if(uMode<12.5){ if(r>1.) discard; c=uMode<11.5?mix(vec3(1.,.97,.98),vec3(.9,.42,.6),step(.55,s.w)):mix(vec3(1.,.8,.87),vec3(1.,.93,.95),s.w); a=smoothstep(1.,.86,r)*.95; }
 else if(uMode<13.5){ if(r>1.) discard; float b=.5+.5*sin(uTime*2.1+s.x*70.); c=vec3(.82,1.,.4); a=pow(1.-r,1.6)*b*b*(.25+.75*uNight); }
 else if(uMode<14.5){ if(r>1.) discard; c=vec3(1.,.95,.72); a=pow(1.-r,2.)*(.35+.35*sin(uTime+s.x*50.)); }
 else { float l=max(abs(q.x)*.9+abs(q.y)*.5,r*.82); if(l>.92) discard; c=mix(vec3(.86,.22,.12),vec3(1.,.72,.2),step(.45,s.w)); a=.96; }
 oC=vec4(c,a*uShow); }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 5;
  return m;
}

// --- Little secrets --------------------------------------------------------------
// Each has a part that stays put and a part that moves when touched. In the order
// of `secrets` in tea/wonders.js: floor, where it is, and how big it is to tap.
const eyes = (k, x, y, z, gap, r = 0.05) => {
  for (const a of [-1, 1]) {
    k.ball(x + a * gap, y, z, r, r * 1.35, r * 0.6, 0x2b1820, { seg: 8 });
    k.ball(x + a * gap + r * 0.3, y + r * 0.5, z + r * 0.45, r * 0.34, r * 0.4, r * 0.3, 0xffffff, { g: 0.6, seg: 6 });
  }
};
const nooks = [
  { room: 0, at: [-3.75, 0, -0.5], size: 0.6, high: 0.45,
    still(k) {
      k.box(0, 0, -0.06, 0.92, 0.12, 0.3, 0x8a7a72);
      k.cut(0, 0.1, -0.05, [[-0.38, 0], [0.38, 0], [0.38, 0.5], [0.24, 0.76], [0, 0.86], [-0.24, 0.76], [-0.38, 0.5]], 0.14, 0x9a8a80, { smooth: false });
      k.cut(0, 0.12, 0.095, [[-0.24, 0], [0.24, 0], [0.24, 0.4], [0.14, 0.58], [0, 0.64], [-0.14, 0.58], [-0.24, 0.4]], 0.01, 0xffc861, { smooth: false, g: 0.95 });
      k.ball(0.32, 0.72, 0.12, 0.06, 0.08, 0.06, 0xffd27a, { g: 0.8 });
      for (const [x, s] of [[-0.5, 0.09], [0.52, 0.11]]) { k.cyl(x, 0, 0.1, s * 0.4, s, 0xfff1d2); k.dome(x, s, 0.1, s, s * 0.8, 0xc2412f); }
    },
    part(k) { k.cut(0.24, 0, 0, [[-0.24, 0], [0.24, 0], [0.24, 0.4], [0.14, 0.58], [0, 0.64], [-0.14, 0.58], [-0.24, 0.4]], 0.05, 0x3f7468, { smooth: false }); for (const x of [0.12, 0.36]) k.box(x, 0.06, 0.05, 0.025, 0.42, 0.015, 0x2c5c58); k.ball(0.41, 0.28, 0.07, 0.035, 0.035, 0.035, 0xe3b04e); },
    pose(m, k) { m.position.set(-0.24, 0.12, 0.11); m.rotation.y = -1.9 * k; } },
  { room: 1, at: [2.35, 3.3, -0.75], size: 0.75, high: 0,
    still(k) { k.cyl(0, 0.55, 0, 0.012, 3, 0x6b4a34); },
    part(k) {
      k.dome(0, 0.14, 0, 0.3, 0.27, 0x8fd0d8, { g: 0.2 });
      k.ring(0, 0.14, 0, 0.3, 0.022, 0xfff6e0);
      for (let i = 0; i < 5; i++) k.ball(0.27 * Math.sin(i * 1.257), 0.24, 0.27 * Math.cos(i * 1.257), 0.04, 0.04, 0.02, 0xc2412f, { seg: 7 });
      k.cyl(0, -0.2, 0, 0.01, 0.4, 0x6b4a34);
      k.ball(0, -0.02, 0, 0.045, 0.045, 0.045, 0xe3b04e);
      k.panel(0, -0.72, 0, 0.2, 0.52, 0xfff3d6, { two: 1 });
      k.ball(0, -0.42, 0.012, 0.055, 0.055, 0.01, 0xc2412f);
    },
    pose(m, k, t, q) { m.position.set(0, 0.2, 0); m.rotation.z = 0.05 * Math.sin(t * 1.3) + q * 0.7 * Math.sin(t * 9); m.rotation.x = q * 0.25 * Math.sin(t * 7); } },
  { room: 2, at: [-3.8, 0, -0.55], size: 0.7, high: 0.6,
    still(k) { k.cyl(0, 0.3, 0, 0.34, 0.07, 0x9a5a38, { t: "pale" }); for (let i = 0; i < 3; i++) k.cyl(0.22 * Math.sin(i * 2.09), 0, 0.22 * Math.cos(i * 2.09), 0.045, 0.32, 0x6b4238); },
    part(k) {
      k.lathe(0, 0, 0, [[0.15, 0], [0.27, 0.1], [0.28, 0.24], [0.2, 0.36], [0.12, 0.4]], 0x4a7fa8);
      k.ring(0, 0.2, 0, 0.287, 0.02, 0xfff1d2);
      k.tube([[0.22, 0.14, 0], [0.38, 0.22, 0], [0.46, 0.42, 0]], 0.05, 0x4a7fa8);
      k.tube([[-0.18, 0.34, 0], [-0.42, 0.36, 0], [-0.38, 0.14, 0], [-0.24, 0.1, 0]], 0.03, 0xe3b04e);
      k.lathe(0, 0.39, 0, [[0.14, 0], [0.1, 0.06], [0.01, 0.09]], 0x4a7fa8);
      k.ball(0, 0.51, 0, 0.045, 0.045, 0.045, 0xe3b04e);
      // Asleep, or saying so.
      for (const a of [-1, 1]) k.tube([[a * 0.1 - 0.045, 0.25, 0.262], [a * 0.1, 0.225, 0.275], [a * 0.1 + 0.045, 0.25, 0.262]], 0.012, 0x2b1820, { n: 6 });
      for (const a of [-1, 1]) k.ball(a * 0.17, 0.18, 0.225, 0.035, 0.02, 0.02, 0xf08d74);
    },
    pose(m, k, t, q) { m.position.set(0.02 * q * Math.sin(t * 50), 0.37 + 0.06 * q * Math.abs(Math.sin(t * 11)), 0); m.rotation.z = q * 0.08 * Math.sin(t * 34); } },
  { room: 3, at: [2.75, 7.1, -0.7], size: 0.8, high: 0.2,
    still(k) {
      for (const a of [-1, 1]) k.tube([[a * 0.72, 0.42, 0], [a * 0.95, 2.4, 0]], 0.018, 0x9a7a52);
      k.surface((u, v) => { const x = (u - 0.5) * 1.5; return [x, 0.42 - 0.5 * Math.cos((x / 1.5) * Math.PI) + 0.14 * Math.abs(v - 0.5) * 2 * Math.cos((x / 1.5) * Math.PI), (v - 0.5) * 0.7]; }, 12, 5, 0x3a7f8c, { two: 1, t: "indigo" });
    },
    part(k) {
      k.ball(0, 0, 0, 0.42, 0.27, 0.26, 0xfff6ea);
      k.ball(-0.33, 0.06, 0.03, 0.24, 0.23, 0.22, 0xfff6ea);
      k.lathe(-0.4, 0.2, 0, [[0.2, 0], [0.15, 0.1], [0.06, 0.24], [0.02, 0.32]], 0x8a78c0, { rz: 0.7 });
      k.ball(-0.64, 0.41, 0, 0.06, 0.06, 0.06, 0xffe28a, { g: 0.6 });
      for (const a of [-1, 1]) k.tube([[-0.35 + a * 0.09 - 0.035, 0.07, 0.235], [-0.35 + a * 0.09, 0.045, 0.25], [-0.35 + a * 0.09 + 0.035, 0.07, 0.235]], 0.011, 0x2b1820, { n: 6 });
      k.ball(-0.35, -0.02, 0.245, 0.025, 0.02, 0.015, 0x8c3034);
      k.ball(0.14, 0.0, 0.2, 0.3, 0.16, 0.12, 0xc2556a, { t: "indigo" });
    },
    pose(m, k, t, q) { const b = Math.sin(t * 1.5) * 0.02; m.position.set(0, 0.2 + 0.32 * q * Math.abs(Math.sin(t * 5)), 0); m.scale.set(1, 1 + b, 1); m.rotation.z = 0.04 * Math.sin(t * 0.8) + 0.3 * q * Math.sin(t * 8); } },
  { room: 4, at: [3.65, 0, -0.55], size: 0.75, high: 0.6,
    still(k) {
      for (const [x, r] of [[-0.3, 0.22], [0.3, -0.22]]) {
        k.box(x, 0.02, 0.06, 0.62, 0.98, 0.04, 0xfff0cf, { ry: r });
        for (const y of [0.0, 0.96]) k.box(x, y, 0.065, 0.66, 0.05, 0.06, 0x6b4238, { ry: r });
        for (const a of [-1, 1]) k.box(x + a * 0.31 * Math.cos(r), 0, 0.06 - a * 0.31 * Math.sin(r), 0.045, 1.0, 0.06, 0x6b4238, { ry: r });
      }
      k.tube([[-0.5, 0.2, 0.13], [-0.32, 0.5, 0.11], [-0.12, 0.62, 0.06]], 0.018, 0x6f9a55);
      for (const [x, y, z] of [[-0.42, 0.36, 0.14], [-0.3, 0.55, 0.13], [-0.14, 0.66, 0.08]]) k.ball(x, y, z, 0.07, 0.07, 0.02, 0xe08a9a, { seg: 8 });
    },
    part(k) { k.ball(0, 0, 0, 0.26, 0.28, 0.2, 0x5f6fb0); for (const a of [-1, 1]) k.ball(a * 0.17, 0.25, 0, 0.07, 0.1, 0.05, 0x5f6fb0); eyes(k, 0, 0.06, 0.19, 0.095); for (const a of [-1, 1]) k.ball(a * 0.24, -0.02, 0.15, 0.07, 0.05, 0.07, 0x7a8ac8); },
    pose(m, k, t, q) { m.position.set(0.05 * Math.sin(t * 0.7), 0.55 + 0.52 * k, -0.18); m.rotation.y = 0.5 * k * Math.sin(t * 2.4); } },
  { room: 5, at: [-3.8, 0, -0.55], size: 0.7, high: 0.6,
    still(k) {
      k.box(0, 0, 0, 0.7, 0.3, 0.5, 0x8a5236, { t: "pale" });
      k.cyl(0, 0.3, 0, 0.32, 0.24, 0xd9b072, { t: "pale", open: 1 });
      k.ring(0, 0.52, 0, 0.32, 0.03, 0xb8844e); k.ring(0, 0.33, 0, 0.32, 0.025, 0xb8844e);
      k.disc(0, 0.47, 0, 0.3, 0xfff1d2);
      k.ball(0, 0.53, 0, 0.17, 0.13, 0.17, 0xfffaf0);
      eyes(k, 0, 0.58, 0.14, 0.055, 0.026);
      for (const a of [-1, 1]) k.ball(a * 0.1, 0.545, 0.14, 0.025, 0.015, 0.015, 0xf08d74);
    },
    part(k) { k.lathe(0, 0, 0, [[0.34, 0], [0.33, 0.06], [0.2, 0.13], [0.03, 0.16]], 0xc99a5c, { t: "pale", two: 1 }); k.ball(0, 0.18, 0, 0.05, 0.045, 0.05, 0x8a5236); },
    pose(m, k) { m.position.set(0.3 * k, 0.55 + 0.5 * k, -0.05); m.rotation.z = -0.95 * k; } },
];
const OPEN_FOR = 3.4;
function buildNooks(scene, base) {
  return nooks.map((n, id) => {
    const group = new T.Group(), mesh = (draw) => {
      const k = new Kit();
      draw(k);
      const m = new T.Mesh(k.geometry(), toon());
      m.material.uniforms.uLamps.value[0].set(n.at[0] * 0.8, base[n.room] + n.at[1] + 1.9, 0.9, 1.1);
      return m;
    };
    const moving = mesh((k) => n.part(k));
    group.add(mesh((k) => n.still(k)), moving);
    group.position.set(n.at[0], base[n.room] + n.at[1], n.at[2]);
    group.visible = false;
    scene.add(group);
    return { ...n, id, group, moving, t: 0, since: -99 };
  });
}

// --- Everything together ---------------------------------------------------------
export function wonders({ scene, base, heights, rand, send }) {
  const rain = shower(house === 1 ? 620 : 760), feast = shower(190), sparks = steam(70);
  feast.geometry.instanceCount = 0;
  scene.add(rain, feast, sparks);
  // Fireflies come out over the grass at dusk, wherever it is warm enough.
  const flies = Array.from({ length: 22 }, (_, i) => { const a = i * 2.399, d = (6 + (i % 7) * 1.9) * SPREAD; return { x: Math.sin(a) * d, y: 0.2 + (i % 5) * 0.75, z: 2.2 + Math.abs(Math.cos(a)) * 7 * SPREAD, n: 3, wide: 2.2, size: 0.085, rise: 1.5, speed: 0.055 + 0.01 * (i % 4), ember: 2 }; });
  let near = null, wet = 0, gold = 0, stars = 0, dark = null, began = 0, lit = 0;
  // Boards, dust and paper screens for a repair.
  const boardMeshes = [], doors = [], dust = steam(60);
  scene.add(dust);
  {
    const k = new Kit(), mat = () => { const m = toon(); m.uniforms.uPeek = { value: 0 }; return m; }; // never cut away with the front
    k.box(0, -0.12, 0, 1.7, 0.24, 0.07, 0xb08a5c, { t: "pale" });
    for (const a of [-0.7, 0.7]) k.ball(a, 0, 0.05, 0.045, 0.045, 0.03, 0x4b2a26, { seg: 6 });
    const g = k.geometry();
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(g, mat()); m.visible = false; m.material.uniforms.uLamps.value[0].set(0, 0, 3, 1); scene.add(m); boardMeshes.push({ m, v: new T.Vector3(), w: new T.Vector3(), life: 0 }); }
    for (const s of [-1, 1]) {
      const d = new Kit();
      d.box(0, 0, 0, X, 1, 0.05, 0xfff3d6, { t: "paper", g: 0.18 });
      for (let i = 0; i <= 4; i++) d.box((i / 4 - 0.5) * (X - 0.12), 0, 0.03, i % 4 ? 0.05 : 0.14, 1, 0.07, 0x5f3a30);
      for (let i = 0; i <= 5; i++) d.box(0, Math.min(0.985, i / 5), 0.03, X, i % 5 ? 0.008 : 0.02, 0.07, 0x5f3a30);
      const m = new T.Mesh(d.geometry(), mat());
      m.visible = false;
      scene.add(m);
      doors.push({ m, s });
    }
  }
  let repair = null;
  const secretsAt = { list: null };
  // The lantern the whole story starts from.
  const lamp = (() => {
    const k = new Kit(true), group = new T.Group(), c = 0xffcf7a;
    k.with({ out: 1 }, () => {
      k.lathe(0, 0, 0, [[0.34, -0.6], [0.58, -0.36], [0.67, 0], [0.58, 0.36], [0.34, 0.6]], c, { t: "paper", uv: [1, 1], g: 0.9, seg: 26 });
      for (let i = -2; i <= 2; i++) k.ring(0, i * 0.22, 0, 0.675 * Math.cos(i * 0.37), 0.016, 0xa5302b);
      for (const y of [0.58, -0.7]) k.cyl(0, y, 0, 0.37, 0.12, 0x4b2a26);
      k.tube([[-0.28, 0.7, 0], [0, 1.15, 0], [0.28, 0.7, 0]], 0.026, 0x4b2a26);
      k.ball(0, -0.84, 0, 0.09, 0.09, 0.09, 0xe3b04e);
      k.cyl(0, -1.4, 0, 0.1, 0.52, 0xc2412f, { r2: 0.045 });
    });
    const body = new T.Mesh(k.geometry(), toon(false, false, true)), light = halo(0xffb050, 9);
    body.material.uniforms.uLamps.value[0].set(0, 0, 0, 0);
    group.add(body, light);
    group.visible = false;
    scene.add(group);
    return { group, body, light };
  })();
  const api = {
    // Seconds since the lantern was lit.
    get began() { return began; },
    // How dark it still is, so the lamps and the camera can follow.
    get dark() { return dark ?? 0; },
    nooks: () => near || [],
    // The repair: boards burst off, two screens slide apart, lamps catch in turn.
    mend(room, material, still) {
      const w = material.uniforms.uLamps.value.map((l) => l.w);
      if (still) return;
      if (repair) api.finish();
      repair = { t: 0, room, material, w };
      for (const l of material.uniforms.uLamps.value) l.w = 0;
      for (const [i, b] of boardMeshes.entries()) {
        const x = ((i % 5) / 4 - 0.5) * 7.6, y = base[room] + 0.9 + ((i * 1.73) % (Math.min(8, heights[room]) - 1.6));
        b.m.position.set(x, y, 0.35 + 0.1 * (i % 3));
        b.m.rotation.set(0, 0, (rand() - 0.5) * 1.1);
        b.v.set(x * 0.5 + (rand() - 0.5) * 4, 2.5 + rand() * 4.5, 2.2 + rand() * 3.4);
        b.w.set((rand() - 0.5) * 9, (rand() - 0.5) * 6, (rand() - 0.5) * 11);
        b.life = 0.12 + i * 0.045;
        b.m.material.uniforms.uLamps.value[0].set(0, base[room] + 3, 4, 2.6);
        b.m.visible = true;
      }
      dust.fill([-3.4, -1.7, 0, 1.7, 3.4].map((x, i) => ({ x, y: base[room] + 0.5 + (i % 2) * 1.8, z: 0.7, n: 5, wide: 1, size: 0.75, rise: 1.7, speed: 0.55, a: 0.8 })));
    },
    finish() {
      if (!repair) return;
      repair.material.uniforms.uLamps.value.forEach((l, i) => (l.w = repair.w[i]));
      for (const b of boardMeshes) b.m.visible = false;
      for (const d of doors) d.m.visible = false;
      dust.fill([]);
      repair = null;
    },
    get mending() { return repair && repair.room; },
    // A repaired room can be redrawn again before the show is over.
    forget(material) { if (repair?.material === material) { for (const d of doors) d.m.visible = false; dust.fill([]); for (const b of boardMeshes) b.m.visible = false; repair = null; } },
    // What a tap on each secret does, for `glow` in scene.js.
    touchable() {
      return (near || []).filter((n) => n.group.visible).map((n) => ({ x: n.at[0], y: base[n.room] + n.at[1] + n.high, z: n.at[2], size: n.size, secret: true, press: () => { n.since = api.time; send({ type: "secret", id: n.id }); } }));
    },
    lantern: () => (lamp.group.visible && !began ? { x: lamp.group.position.x, y: lamp.group.position.y, z: lamp.group.position.z, size: 1.5, press: () => send({ type: "lantern" }) } : null),
    time: 0,
    draw(dt, time, data, { look, cam, foot, open, top, shut, facing }) {
      api.time = time;
      const still = !!data.still;
      // Weather.
      const raining = data.rain || data.event?.kind === "storm";
      wet = ease(wet, raining ? 1 : 0, dt, raining ? 0.7 : 0.12);
      if (wet < 0.004) wet = 0;
      shared.uWet.value = wet * (house === 1 ? 0.25 : 1);
      const f = foot, keep = [f.l - 0.4, f.r + 0.4, f.back, top + 1], eye = [cam.position.x * 0.45, look.y, cam.position.z * 0.45];
      const fall = rain.material.uniforms, k = raining ? 1 : 0;
      fall.uShow.value = ease(fall.uShow.value, k, dt, 1.4);
      fall.uMode.value = house;
      rain.visible = fall.uShow.value > 0.02 && !still;
      rain.geometry.instanceCount = house === 3 ? 170 : house === 1 ? 620 : 760;
      fall.uKeep.value.set(...keep); fall.uEye.value.set(...eye);
      const f2 = feast.material.uniforms, on = data.feast >= 0;
      feast.visible = !!on && !still && !raining;
      if (on) { f2.uMode.value = 10 + data.feast; f2.uShow.value = 1; f2.uKeep.value.set(...keep); f2.uEye.value.set(...eye); feast.geometry.instanceCount = [64, 150, 170, 110, 80, 150][data.feast]; }
      // Sky shows.
      const m = data.moment;
      gold = ease(gold, m?.kind === 0 ? 1 : 0, dt, still ? 40 : 0.8);
      stars = ease(stars, m?.kind === 1 ? 1 : 0, dt, still ? 40 : 1.2);
      shared.uGold.value = gold < 0.004 ? 0 : gold;
      shared.uMeteor.value = stars < 0.01 ? 0 : stars;
      const warm = house !== 1 && data.season !== 3 && !raining && !still;
      if (warm !== sparks.userData.on) { sparks.userData.on = warm; sparks.fill(warm ? flies : []); }
      // The opening: darkness, one flame, then light.
      const want = data.begin == null || data.begin > 1 ? 0 : 1;
      if (dark == null) dark = want;
      if (data.begin === 1) began += dt; else if (data.begin === 0) began = 0; else if (began && began < 99) began = 99;
      const t = began;
      if (data.begin === 1) dark = Math.min(dark, t < 1.2 ? 1 : 1 - 0.38 * Math.min(1, (t - 1.2) / 3));
      else dark = still ? want : ease(dark, want, dt, 2);
      if (dark < 0.004) dark = 0;
      shared.uDark.value = dark;
      lit = ease(lit, data.begin === 1 ? 1 : 0, dt, 3);
      lamp.group.visible = data.begin === 0 || (data.begin === 1 && dark > 0);
      if (lamp.group.visible) {
        lamp.group.position.set(0, base[1] + 3.3 + (still ? 0 : 0.08 * Math.sin(time * 1.2)), 0.9);
        lamp.body.rotation.z = still ? 0 : 0.05 * Math.sin(time * 1.1);
        lamp.body.material.uniforms.uFade.value = 0.42 + 0.9 * lit + (still ? 0 : 0.06 * Math.sin(time * 2.4));
        lamp.light.material.uniforms.uPulse.value = Math.min(1.5, 0.22 + 0.14 * Math.sin(time * 2.4) + lit * 1.2) * Math.min(1, dark * 3);
        lamp.group.scale.setScalar(Math.min(1, dark * 4));
      }
      // Secrets are built the first time they could be seen.
      if (data.secrets && !near) near = buildNooks(scene, base);
      for (const n of near || []) {
        n.group.visible = !!data.secrets && n.room < open && !shut(n.room) && facing > 0.35 && Math.abs(n.group.position.y - look.y) < 18 / look.zoom && !data.editor;
        if (!n.group.visible) continue;
        const p = time - n.since, up = p < OPEN_FOR ? 1 : 0;
        n.t = still ? up : ease(n.t, up, dt, up ? 9 : 4);
        n.pose(n.moving, n.t, still ? 0 : time, still ? 0 : Math.max(0, 1 - p / 2.2));
      }
      if (repair) {
        const q = (repair.t += dt), h = heights[repair.room], y = base[repair.room];
        repair.material.uniforms.uLamps.value.forEach((l, i) => { const v = Math.min(1, Math.max(0, (q - 1.25 - i * 0.24) / 0.22)); l.w = repair.w[i] * (v < 1 ? v * 1.5 : 1 + 0.5 * Math.max(0, 1 - (q - 1.47 - i * 0.24) * 3)); });
        const slide = Math.min(1, Math.max(0, (q - 0.45) / 1.1)), e2 = slide * slide * (3 - 2 * slide);
        for (const { m, s } of doors) { m.visible = q < 1.6; m.position.set(s * (X / 2 + e2 * X * 0.98), y, 0.1); m.scale.set(1 - 0.92 * e2, h - 0.3, 1); m.position.x = s * (X / 2 + e2 * X * 0.46); m.material.uniforms.uLamps.value[0].set(0, y + h * 0.5, -2, 1.6); }
        for (const b of boardMeshes) {
          if (!b.m.visible || q < b.life) continue;
          b.v.y -= 15 * dt;
          b.m.position.addScaledVector(b.v, dt);
          b.m.rotation.x += b.w.x * dt; b.m.rotation.y += b.w.y * dt; b.m.rotation.z += b.w.z * dt;
          if (b.m.position.y < y - 14) b.m.visible = false;
        }
        if (q > 1.7) dust.fill([]);
        if (q > 4) api.finish();
      }
    },
  };
  return api;
}
