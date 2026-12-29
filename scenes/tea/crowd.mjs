// Personal space. Nobody may stand inside anybody else.
const WIDE = {
  moss: 0.66,
  tortoise: 0.6,
  snail: 0.58,
  octopus: 0.5,
  stag: 0.48,
  potling: 0.32,
  heron: 0.34,
  cricket: 0.34,
  fir: 0.66,
  banyan: 0.64,
  hut: 0.56,
  turtle: 0.52,
  cub: 0.38,
};
export const girth = (kind) => WIDE[kind] || 0.44;
// Riders, sailors and people floating down are placed by whatever carries them.
const carried = (a) => a.gone || a.boating || a.riding;
// People who hold their place: others walk around them.
// Someone waiting for the lift stands still, but steps aside when nudged.
const yields = (a) => !a.seat && (a.hold || a.helper);
export const settled = (a) =>
  a.act === "watch" ||
  (a.act === "helper" && (!a.helper || !a.steps.length)) ||
  !!a.seat ||
  !!a.hold ||
  (!a.guest && !a.helper && a.act !== "serve" && a.act !== "carry");
export const touching = (a, b, part = 1) =>
  Math.abs(a.y - b.y) < 1.1 && Math.hypot(a.x - b.x, a.z - b.z) < (girth(a.kind) + girth(b.kind)) * part;
// How far apart two people keep. Someone sitting tucks in to let others by.
export const apart = (a, b) => (girth(a.kind) + girth(b.kind)) * (a.seat || b.seat ? 0.84 : 0.96);
// The floor someone may be pushed around on.
const within = (v, lo, hi, most) => (v < lo ? Math.min(lo, v + most) : v > hi ? Math.max(hi, v - most) : v);
// Everyone stays a body away from the walls and the open front.
function keep(a, most) {
  const w = girth(a.kind),
    back = -6.95 + w,
    front = -0.05 - w;
  if (!a.guest) return void (a.z = within(a.z, back, front, most));
  const pier = a.floor === 1 && a.x < -4.7;
  a.x = within(a.x, a.floor === 1 ? -10.8 : -4.55 + w, 4.8, most);
  a.z = within(a.z, pier ? -4.3 : back, pier ? -0.55 : front, most);
}
function part(a, b, most, slide) {
  if (Math.abs(a.y - b.y) >= 1.1 || a.owner === b || b.owner === a) return;
  const need = apart(a, b),
    ya = yields(a),
    yb = yields(b),
    fa = carried(a) || (settled(a) && !ya),
    fb = carried(b) || (settled(b) && !yb);
  let dx = a.x - b.x,
    dz = a.z - b.z,
    d = Math.hypot(dx, dz);
  if (d >= need || (fa && fb)) return false;
  // Two people on the same spot still need a direction to go.
  if (d < 1e-4) {
    dx = Math.cos(a.seed * 6.28);
    dz = Math.sin(a.seed * 6.28);
  } else {
    dx /= d;
    dz /= d;
  }
  const push = Math.min(most, need - d),
    wa = fa ? 0 : fb ? 1 : ya === yb ? 0.5 : ya ? 0.35 : 0.65,
    wb = 1 - wa;
  // Everyone passes on the same side, so nobody gets stuck face to face.
  const sa = slide * push * (a.turnaway || 1),
    sb = slide * push * (b.turnaway || 1);
  if (wa) {
    a.x += (dx * push - dz * sa) * wa;
    a.z += (dz * push + dx * sa) * wa;
    a.bumped = 1;
  }
  if (wb) {
    b.x -= (dx * push - dz * sb) * wb;
    b.z -= (dz * push + dx * sb) * wb;
    b.bumped = 1;
  }
  return need - d > 0.002;
}
// True when a spot is as good as reached, because somebody is standing on it.
export function taken(actors, a, x, z) {
  const d = Math.hypot(x - a.x, z - a.z);
  return (
    d < 1.6 &&
    actors.some((b) => {
      if (b === a || carried(b) || b.want.walk || Math.abs(b.y - a.y) >= 1.1) return false;
      const need = girth(a.kind) + girth(b.kind);
      return d < need + 0.3 && Math.hypot(x - b.x, z - b.z) < need;
    })
  );
}
// The way to walk towards a spot, bending around whoever is in front.
export function steer(actors, a, x, z, dt, fits) {
  const dx = x - a.x,
    dz = z - a.z,
    d = Math.hypot(dx, dz),
    straight = Math.atan2(dx, dz);
  let near = 9,
    who = null,
    off = 0;
  a.throttle = 1;
  for (const b of actors) {
    if (b === a || carried(b) || Math.abs(b.y - a.y) >= 1.1) continue;
    const bx = b.x - a.x,
      bz = b.z - a.z,
      far = Math.hypot(bx, bz),
      need = apart(a, b);
    if (far > need + 0.6 || far > near || far > d + need * 0.5) continue;
    let turn = Math.atan2(bx, bz) - straight;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    if (Math.abs(turn) > 1.5 || Math.abs(Math.sin(turn)) * far > need) continue;
    // Walking the same way: just follow.
    if (!a.detour && b.want.walk && Math.cos((b.face ?? 0) - straight) > 0.5) {
      if (Math.abs(turn) < 0.65) {
        a.throttle = Math.min(a.throttle, Math.max(0, (far - need + 0.02) / 0.27));
        continue;
      }
    }
    near = far;
    who = b;
    off = turn;
  }
  if (!who) {
    if ((a.bend = (a.bend || 0) - dt) < 0) {
      a.side = 0;
      a.passing = null;
    }
    return straight;
  }
  // Commit briefly to a passing side so tiny course changes don't cause weaving.
  if (a.passing !== who.seed) {
    a.passing = who.seed;
    a.side = 0;
  }
  a.bend = 0.45;
  const need = apart(a, who);
  const tangent = Math.asin(Math.min(1, (need + 0.065) / Math.max(near, 0.01)));
  const around = (side) => straight + Math.max(-1.62, Math.min(1.62, off + side * tangent));
  const clear = (side) => {
    const dir = around(side),
      px = a.x + Math.sin(dir) * 0.42,
      pz = a.z + Math.cos(dir) * 0.42;
    if (pz > -0.05 - girth(a.kind) || pz < -6.95 + girth(a.kind) || (fits && !fits(px, pz))) return false;
    return !actors.some(
      (b) =>
        b !== a &&
        b !== who &&
        !carried(b) &&
        Math.abs(b.y - a.y) < 1.1 &&
        Math.hypot(b.x - px, b.z - pz) < apart(a, b) - 0.04,
    );
  };
  a.side ||= who.want.walk ? -1 : off > 0 ? -1 : 1;
  if (!a.detour && !clear(a.side)) {
    if (clear(-a.side)) a.side = -a.side;
    else {
      // In a single-file gap, the same walker always gives way first.
      // The other keeps its place until the lane opens.
      a.throttle = Math.min(a.throttle, Math.max(0, (near - need - 0.06) / 0.48));
      if (who.want.walk && a.seed < who.seed && near < need + 0.25) {
        const back = straight + Math.PI;
        if (!fits || fits(a.x + 0.24 * Math.sin(back), a.z + 0.24 * Math.cos(back))) {
          a.throttle = 0.42;
          return back;
        }
      }
      if (who.want.walk) return straight;
      // After a short pause, take the tangent and slide along the wall.
      a.throttle = 0.75;
      if (fits && !fits(a.x + 0.25 * Math.sin(around(a.side)), a.z + 0.25 * Math.cos(around(a.side)))) a.side = -a.side;
    }
  }
  if (a.detour && a.z + Math.cos(around(a.side)) * 0.4 > -0.05 - girth(a.kind)) a.side = -a.side;
  return around(a.side);
}
export function space(actors, dt, constrain) {
  const near = actors.filter((a) => !a.gone && (!a.boating || a.crossing || a.steps[0]?.hop || a.off));
  // Sorting by height means only people on the same floor are compared.
  near.sort((a, b) => a.y - b.y);
  for (const a of near) a.bumped = 0;
  for (let pass = 0; pass < 6; pass++) {
    let moved = false;
    for (let i = 0; i < near.length; i++)
      for (let j = i + 1; j < near.length && near[j].y - near[i].y < 1.1; j++) {
        if (part(near[i], near[j], dt * 3, pass ? 0 : 0.25)) moved = true;
      }
    for (const a of near)
      if (!carried(a) && (!settled(a) || yields(a))) {
        keep(a, dt * 3);
        if (constrain && (!pass || a.bumped)) constrain(a, pass);
      }
    if (pass && !moved) break;
  }
}
// The last word each frame. When there is no room to separate two people, they
// stay where they were instead of being squeezed into each other.
export function halt(actors, part = 0.74) {
  const near = actors.filter((a) => !a.gone && !a.boating && !a.riding && a.was).sort((a, b) => a.y - b.y);
  for (let pass = 0, moved = true; moved && pass < 8; pass++) {
    moved = false;
    for (let i = 0; i < near.length; i++)
      for (let j = i + 1; j < near.length && near[j].y - near[i].y < 1.1; j++) {
        const a = near[i],
          b = near[j];
        if (!touching(a, b, part)) continue;
        if (Math.hypot(a.x - b.x, a.z - b.z) >= Math.hypot(a.was[0] - b.was[0], a.was[1] - b.was[1]) - 1e-6) continue;
        [a.x, a.z] = a.was;
        [b.x, b.z] = b.was;
        moved = true;
      }
  }
}
// Finds a free place close to where someone was meant to stand.
export function clear(actors, a, seats = [], fits = () => true) {
  const others = actors
      .filter((b) => b !== a && !b.gone && settled(b) && Math.abs(b.y - a.y) < 1.1)
      .concat(seats.map((s) => ({ x: s.x, z: s.z, y: a.y }))),
    { x, z } = a;
  for (let n = 0; n < 150; n++) {
    const r = 0.27 * Math.sqrt(n),
      t = n * 2.4,
      p = { ...a, x: x + r * Math.cos(t), z: z + r * Math.sin(t) };
    if (Math.abs(p.x) < 4.3 && p.z < -0.4 && fits(p.x, p.z) && !others.some((b) => touching(p, b)))
      return Object.assign(a, { x: p.x, z: p.z });
  }
  return a;
}
