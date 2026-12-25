// Every guest and helper. Guests are numbered as in `guests` in game.js, with
// Nana Plum as 10. Helpers are drawn when `job` is 0 or more.
import { cream, dark, gold, leaf, pink, tau, white, wood } from "./kit.mjs";
export const NANA = 10;
export function animals({ put, origin, ball, box, ring }, hat) {
  // `bare` leaves off towels and hats, and `awake` keeps eyes wide open.
  const crew = { tick: 1, hats: [], night: false, bare: false, awake: false };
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
          0xe8753a,
          0x8d6b55,
        ][kind];
  // `walking` can be a part of 1, to ease between standing and walking.
  const pace = Number(walking),
    step = Math.sin(t * 0.0075) * pace,
    swing = Math.cos(t * 0.0075) * pace,
    // Small habits, so nobody sits perfectly still: a blink every few seconds, a
    // stretch or a look around now and then, and naps after dark.
    habit = t ? (t * 0.00007 + kind * 0.13) % 1 : 0.5,
    blink = t && (t + kind * 700) % 3600 < 130,
    idle = !staff && !walking && t,
    asleep = idle && (kind === 4 || (crew.night && kind % 3 === 0)),
    stretch = idle && !asleep && habit < 0.08 ? Math.sin((habit / 0.08) * Math.PI) : 0,
    peek = idle && !asleep && habit > 0.4 && habit < 0.6 ? 0.5 * Math.sin(((habit - 0.4) / 0.2) * tau) : 0,
    bob = 0.1 * step * step + (1 - pace) * 0.045 * Math.sin(t * (asleep ? 0.0016 : 0.003));
  origin(x, y + bob + stretch * 0.16, z, a + peek + 0.07 * swing, size);
  if (asleep)
    for (let j = 0; j < 3; j++) {
      const up = (t * 0.0003 + j / 3) % 1;
      ball(0.75 + up * 0.5, 2 + up * 1.3, 0, 0.13 * (1 - up) + 0.03, 0.13 * (1 - up) + 0.03, 0.05, white);
    }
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
    if (kind === 9) {
      // Marlo: white bib, green scarf and a big tail.
      ball(0, 0.72, 0.36, 0.34, 0.4, 0.17, white);
      ring(0, 1.02, 0.03, 0.5, 0x3d8f7a);
      ball(0.24, 0.82, 0.47, 0.12, 0.27, 0.07, 0x3d8f7a);
      ball(0, 0.62, -0.72, 0.27, 0.3, 0.52, body, -0.6);
      ball(0, 0.92, -1.08, 0.19, 0.2, 0.26, white, -0.6);
    }
    if (kind === 10) {
      // Nana Plum: plum shawl, round glasses and a silver bun.
      ball(0, 0.78, 0, 0.63, 0.4, 0.55, 0x8d5aa8);
      ball(0, 0.88, 0.5, 0.1, 0.1, 0.07, gold);
      ball(0, 2.02, -0.12, 0.27, 0.23, 0.25, 0xe5dfe8);
      ball(0, 1.83, 0.02, 0.5, 0.2, 0.46, 0xe5dfe8);
      for (const s of [-1, 1]) put(3, s * 0.3, 1.44, 0.6, 0.2, 0.2, 0.2, gold);
      ball(0, 0.3, -0.75, 0.17, 0.13, 0.52, body);
      for (const s of [-1, 1]) {
        ball(s * 0.17, 1.14, 0.6, 0.2, 0.15, 0.13, cream);
        for (const k of [0, 1]) ball(s * 0.42, 1.16 - k * 0.09, 0.62, 0.17, 0.012, 0.012, dark, 0, 0, s * (0.15 - k * 0.3));
      }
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
    if ((staff && job === 1) || (!staff && kind === 9)) put(4, 0.44 * s, 1.94, 0, 0.23, 0.52, 0.22, body);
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
      blink || asleep ? 0.016 : walking || staff || peek || crew.awake ? 0.098 : 0.045,
      0.058,
      staff && job === 0 ? white : dark,
    );
    if (!staff && [5, 9].includes(station))
      ball(s * 0.298, eyeY, 0.61, 0.17, 0.175, 0.05, 0xa6cf53);
    ball(s * 0.43, 1.25, 0.45, 0.093, 0.047, 0.049, 0xf38881);
    ball(
      s * 0.29,
      // Each foot lifts only while it moves forward.
      0.19 + 0.17 * Math.max(0, -s * step) - bob * 0.8,
      0.1 * (1 - pace) + 0.27 * s * swing,
      0.21,
      0.19,
      0.26,
      ear,
    );
    if (staff) {
      const wave =
        job === 1 && crew.tick % 6 === 0 ? 0 : Math.sin(t * 0.006 + s);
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
        walking ? -s * 0.55 * swing : station === 12 || stretch ? Math.PI * 0.77 * (station === 12 ? 1 : stretch) : 0,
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
    if (station === -1 && size > 0.9) hat(crew.hats?.[job]);
    box(0, 0.74, 0.492, 0.54, 0.33, 0.055, cream);
    box(0, 0.75, 0.526, 0.19, 0.066, 0.03, leaf);
    box(0, 0.75, 0.53, 0.07, 0.19, 0.03, leaf);
  } else if (!walking && !crew.bare) {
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
  return { animal, crew };
}
