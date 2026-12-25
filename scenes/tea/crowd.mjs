// Personal space. Nobody may stand inside anybody else.
const WIDE = { moss: 0.66, tortoise: 0.6, snail: 0.58, octopus: 0.5, stag: 0.48, potling: 0.32, heron: 0.34, cricket: 0.34 };
export const girth = (kind) => WIDE[kind] || 0.44;
// Riders, sailors and people floating down are placed by whatever carries them.
const carried = (a) => a.gone || a.boating || a.riding;
// People who hold their place: others walk around them.
export const settled = (a) => a.act === "watch" || a.act === "helper" || !!a.seat || !!a.hold || (!a.guest && a.act !== "serve" && a.act !== "carry");
export const touching = (a, b, part = 1) => Math.abs(a.y - b.y) < 1.1 && Math.hypot(a.x - b.x, a.z - b.z) < (girth(a.kind) + girth(b.kind)) * part;
// The floor someone may be pushed around on.
const within = (v, lo, hi, most) => (v < lo ? Math.min(lo, v + most) : v > hi ? Math.max(hi, v - most) : v);
function keep(a, most) {
  if (!a.guest) return void (a.z = within(a.z, -6.7, -0.2, most));
  const pier = a.floor === 1 && a.x < -4.7;
  a.x = within(a.x, a.floor === 1 ? -10.8 : -4.3, 4.8, most);
  a.z = within(a.z, pier ? -3.7 : -6.6, pier ? -0.65 : -0.2, most);
}
function part(a, b, most, slide) {
  if (Math.abs(a.y - b.y) >= 1.1) return;
  const need = girth(a.kind) + girth(b.kind), fa = settled(a), fb = settled(b);
  let dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz);
  if (d >= need || (fa && fb)) return;
  // Two people on the same spot still need a direction to go.
  if (d < 1e-4) { dx = Math.cos(a.seed * 6.28); dz = Math.sin(a.seed * 6.28); }
  else { dx /= d; dz /= d; }
  const push = Math.min(most, need - d), wa = fa ? 0 : fb ? 1 : 0.5, wb = 1 - wa;
  // Everyone passes on the same side, so nobody gets stuck face to face.
  const sa = slide * push * (a.turnaway || 1), sb = slide * push * (b.turnaway || 1);
  if (wa) { a.x += (dx * push - dz * sa) * wa; a.z += (dz * push + dx * sa) * wa; a.bumped = 1; }
  if (wb) { b.x -= (dx * push - dz * sb) * wb; b.z -= (dz * push + dx * sb) * wb; b.bumped = 1; }
}
export function space(actors, dt) {
  const near = actors.filter((a) => !carried(a));
  // Sorting by height means only people on the same floor are compared.
  near.sort((a, b) => a.y - b.y);
  for (const a of near) a.bumped = 0;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < near.length; i++)
      for (let j = i + 1; j < near.length && near[j].y - near[i].y < 1.1; j++) part(near[i], near[j], dt * 2.4, pass ? 0 : 0.7);
    for (const a of near) if (!settled(a)) keep(a, dt * 3);
  }
}
// Finds a free place close to where someone was meant to stand.
export function clear(actors, a) {
  const others = actors.filter((b) => b !== a && !b.gone && settled(b) && Math.abs(b.y - a.y) < 1.1), { x, z } = a;
  for (let n = 0; n < 40; n++) {
    const r = 0.27 * Math.sqrt(n), t = n * 2.4, p = { ...a, x: x + r * Math.cos(t), z: z + r * Math.sin(t) };
    if (Math.abs(p.x) < 4.3 && p.z < -0.4 && !others.some((b) => touching(p, b))) return Object.assign(a, { x: p.x, z: p.z });
  }
  return a;
}
