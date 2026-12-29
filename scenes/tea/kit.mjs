// Collects shapes into one mesh. Each vertex carries its color, painted texture,
// glow, ink-line id and how it moves, so the shader does all the animation.
import * as T from "three";
import { layer } from "./paint.mjs";
import { SKINS, house, tone } from "./style.mjs";
export const SWING = 1, SPIN = 2, CLOTH = 3, LEAF = 4, FIRE = 5, BOB = 6;
export const LIQUID = 40;
const cache = new Map();
const keep = (key, make) => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
};
const v = new T.Vector3(), nm = new T.Matrix3(), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3();
let ids = 0;
export class Kit {
  // People are `raw`: they look the same in every teahouse.
  constructor(raw) {
    this.raw = raw;
    this.p = [];
    this.n = [];
    this.uv = [];
    this.c = [];
    this.meta = [];
    this.move = [];
    this.joint = [];
    this.ix = [];
    this.stack = [new T.Matrix4()];
    this.defaults = {};
  }
  get m() {
    return this.stack[this.stack.length - 1];
  }
  // Runs `fn` with everything moved, turned and scaled.
  at(x, y, z, ry, s, fn) {
    e.set(0, ry || 0, 0);
    const local = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(e), new T.Vector3(s || 1, s || 1, s || 1));
    this.stack.push(this.m.clone().multiply(local));
    fn();
    this.stack.pop();
  }
  // Shared options for a group of shapes.
  with(o, fn) {
    const old = this.defaults;
    this.defaults = { ...old, ...o };
    fn();
    this.defaults = old;
  }
  add(geo, x, y, z, sx, sy, sz, color, opts = {}, uvs) {
    const o = { ...this.defaults, ...opts };
    e.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ");
    m4.compose(v.set(x, y, z), q.setFromEuler(e), one.set(sx, sy, sz)).premultiply(this.m);
    nm.getNormalMatrix(m4);
    const start = this.p.length / 3, pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
    if (!this.raw) {
      color = tone(color);
      if (o.grad !== undefined) o.grad = tone(o.grad);
      if (o.t) o.t = SKINS[house][o.t] || o.t;
    }
    const r = ((color >> 16) & 255) / 255, g = ((color >> 8) & 255) / 255, b = (color & 255) / 255;
    const id = o.id ?? ((++ids * 0.618034) % 1) * 0.9 + 0.05;
    const lay = o.liquid ? LIQUID : layer[o.t || "plain"], glow = o.g || 0, out = o.out ? 1 : 0;
    // The point it hangs from or turns around, in world space.
    let mv = [0, 0, 0, 0];
    if (o.move) {
      v.set(...(o.pivot || [x, y, z])).applyMatrix4(this.m);
      mv = [o.move, v.x, v.y, v.z];
    }
    const [su, sv] = o.fit || o.uv || [1, 1];
    for (let i = 0; i < pos.count; i++) {
      const jy = pos.getY(i);
      v.fromBufferAttribute(pos, i).applyMatrix4(m4);
      this.p.push(v.x, v.y, v.z);
      const wx = v.x, wy = v.y, wz = v.z;
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      if (uvs) this.uv.push(uvs[i * 2] / (o.u || 2.5), uvs[i * 2 + 1] / (o.u || 2.5));
      else this.uv.push(uv.getX(i) * su, uv.getY(i) * sv);
      // `grad` paints a second color toward the top of a shape.
      if (o.grad !== undefined) {
        const k = Math.min(1, Math.max(0, o.gradY ? (wy - o.gradY[0]) / (o.gradY[1] - o.gradY[0]) : jy + (o.half ? 0.5 : 0)));
        this.c.push(r + (((o.grad >> 16) & 255) / 255 - r) * k, g + (((o.grad >> 8) & 255) / 255 - g) * k, b + ((o.grad & 255) / 255 - b) * k);
      } else this.c.push(r, g, b);
      this.meta.push(lay, glow, id, out);
      this.move.push(...mv);
      this.joint.push(...(o.bend ? o.bend(wx, wy, wz) : [o.j || 0, o.j || 0, 0]));
    }
    const flip = (sx * sy * sz < 0) !== !!o.inner;
    if (o.inner) for (let i = start * 3; i < this.n.length; i++) this.n[i] *= -1;
    const ix = geo.index;
    if (ix)
      for (let i = 0; i < ix.count; i += 3) {
        const a = start + ix.getX(i), bb = start + ix.getX(i + 1), cc = start + ix.getX(i + 2);
        flip ? this.ix.push(a, cc, bb) : this.ix.push(a, bb, cc);
      }
    else for (let i = 0; i < pos.count; i++) this.ix.push(start + i);
  }
  // Boxes rest on y. Texture coordinates follow the real size of each face.
  box(x, y, z, w, h, d, c, o = {}) {
    const g = keep("box", () => new T.BoxGeometry(1, 1, 1));
    let uvs;
    if (o.t || this.defaults.t) {
      uvs = [];
      const uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let i = 0; i < 24; i++) {
        const [a, b] = dims[i >> 2];
        let s = uv.getX(i) * a, t = uv.getY(i) * b;
        if (o.turn) [s, t] = [t, s];
        uvs.push(s, t);
      }
    }
    this.add(g, x, y + h / 2, z, w, h, d, c, { half: 1, ...o }, o.fit ? undefined : uvs);
  }
  cyl(x, y, z, r, h, c, o = {}) {
    const top = o.r2 ?? r, seg = o.seg || (r > 0.5 ? 24 : r > 0.12 ? 12 : 7);
    const g = keep(["cyl", (top / r).toFixed(2), seg, o.open].join(), () => {
      const k = new T.CylinderGeometry(top / r, 1, 1, seg, 1, !!o.open);
      k.translate(0, 0.5, 0);
      return k;
    });
    this.add(g, x, y, z, r, h, r, c, { uv: [Math.max(1, Math.round(r * 2)), Math.max(1, Math.round(h / 2.5))], ...o });
  }
  ball(x, y, z, a, b, d, c, o = {}) {
    const s = Math.max(a, b, d), n = o.seg || (s > 0.7 ? 24 : s > 0.25 ? 16 : s > 0.08 ? 10 : 7);
    this.add(keep("ball" + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))), x, y, z, a, b, d, c, { uv: [Math.max(1, Math.round(s * 2)), Math.max(1, Math.round(s))], ...o });
  }
  dome(x, y, z, a, b, c, o = {}) {
    this.add(keep("dome", () => new T.SphereGeometry(1, 20, 8, 0, 6.2832, 0, Math.PI / 2)), x, y, z, a, b, a, c, o);
  }
  // A shape turned on a wheel. The profile is [radius, height] from the bottom.
  lathe(x, y, z, profile, c, o = {}) {
    const key = "lathe" + JSON.stringify(profile) + (o.seg || 20) + (o.raw ? 1 : 0);
    const g = keep(key, () => {
      const pts = profile.map(([r, h]) => new T.Vector2(Math.max(0.0001, r), h));
      return new T.LatheGeometry(o.raw ? pts : new T.SplineCurve(pts).getPoints(Math.round(profile.length * (o.seg > 24 ? 3 : 2))).map((p) => new T.Vector2(Math.max(0.0001, p.x), p.y)), o.seg || 20);
    });
    const s = o.s || 1;
    this.add(g, x, y, z, (o.sx || 1) * s, s, (o.sz || 1) * s, c, { uv: [3, 1], ...o });
    if (o.two) this.add(g, x, y, z, (o.sx || 1) * s, s, (o.sz || 1) * s, c, { uv: [3, 1], ...o, inner: 1 });
  }
  ring(x, y, z, r, w, c, o = {}) {
    const k = (w / r).toFixed(2), seg = r > 0.5 ? 28 : 16;
    const g = keep("ring" + k + seg, () => {
      const t = new T.TorusGeometry(1, +k, 7, seg);
      t.rotateX(Math.PI / 2);
      return t;
    });
    this.add(g, x, y, z, r, r, r, c, o);
  }
  disc(x, y, z, r, c, o = {}) {
    this.add(keep("disc", () => { const d = new T.CircleGeometry(1, 28); d.rotateX(-Math.PI / 2); return d; }), x, y, z, r, 1, o.rz2 || r, c, o);
  }
  // A flat panel facing +z, resting on y. Hidden from behind unless `two`.
  panel(x, y, z, w, h, c, o = {}) {
    const n = o.cut || 1, g = keep("plane" + n, () => new T.PlaneGeometry(1, 1, n, n));
    let uvs;
    if (o.u) {
      uvs = [];
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uvs.push(uv.getX(i) * w, uv.getY(i) * h);
    }
    const id = o.id ?? ((++ids * 0.618034) % 1) * 0.9 + 0.05;
    this.add(g, x, y + h / 2, z, w, h, 1, c, { ...o, id }, uvs);
    if (o.two) this.add(g, x, y + h / 2, z, w, h, 1, c, { ...o, id, ry: (o.ry || 0) + Math.PI, rx: -(o.rx || 0), rz: -(o.rz || 0) }, uvs);
  }
  // A surface given by fn(u, v) => [x, y, z], with u and v from 0 to 1.
  surface(fn, nu, nv, c, o = {}) {
    const p = [], uv = [], ix = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        p.push(...fn(i / nu, j / nv));
        uv.push(i / nu, j / nv);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        if (o.skip?.(i, j)) continue;
        const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1;
        ix.push(a, b, d, b, d + 1, d);
        if (o.two) ix.push(a, d, b, b, d, d + 1);
      }
    if (o.flip) for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(o.two ? ix.filter((_, i) => i % 12 < 6) : ix);
    g.computeVertexNormals();
    g.setIndex(ix);
    this.add(g, 0, 0, 0, 1, 1, 1, c, o);
  }
  tube(points, r, c, o = {}) {
    const curve = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
    this.add(new T.TubeGeometry(curve, o.n || points.length * 5, r, o.seg || 8), 0, 0, 0, 1, 1, 1, c, o);
  }
  // A flat outline given depth. Used for leaves, waves and signs.
  cut(x, y, z, pts, depth, c, o = {}) {
    const g = keep("cut" + JSON.stringify(pts) + depth, () => {
      const s = new T.Shape();
      s.moveTo(...pts[0]);
      if (o.smooth === false) pts.slice(1).forEach((p) => s.lineTo(...p));
      else s.splineThru(pts.slice(1).concat([pts[0]]).map((p) => new T.Vector2(...p)));
      return new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: pts.length * 2 });
    });
    const s = o.s || 1;
    this.add(g, x, y, z, s, s, s, c, o);
  }
  geometry(rigged) {
    const g = new T.BufferGeometry();
    const set = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k));
    set("position", this.p, 3);
    set("normal", this.n, 3);
    set("uv", this.uv, 2);
    set("aColor", this.c, 3);
    set("aMeta", this.meta, 4);
    if (rigged) set("aJoint", this.joint, 3);
    else set("aMove", this.move, 4);
    g.setIndex(this.ix);
    g.computeBoundingSphere();
    if (g.boundingSphere) g.boundingSphere.radius += 1;
    return g;
  }
}
