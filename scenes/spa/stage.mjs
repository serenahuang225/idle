// A small scene of its own, shown instead of the map: Nana's bungalow and the
// mini games. Games take one gesture and report a score from 1 to 3.
import * as T from "three";
import { createKit, cream, gold, honey, leaf, pink, sea, tau, white, wood } from "./kit.mjs";
import { NANA, animals } from "./animals.mjs";
import { delights } from "./delights.mjs";
import { furniture } from "./furniture.mjs";
import { paletteOf } from "./palette.mjs";
const css = (hex) => "#" + hex.toString(16).padStart(6, "0");
export function createStage(r, send) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 200),
    sun = new T.DirectionalLight(0xffe0b8, 2.4),
    sky = new T.HemisphereLight(0xfffbeb, 0xb9a5e0, 1.9);
  sun.position.set(9, 15, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sky);
  const kit = createKit(scene, 1, 1100),
    { put, box, ball, cyl, ring, origin, flower } = kit,
    extras = delights(kit),
    { animal, crew } = animals(kit, extras.hat),
    pieces = furniture(kit);
  kit.live.forEach((m) => (m.castShadow = true));
  crew.bare = crew.awake = true;
  const orb = (x, y, z, s, c) => ball(x, y, z, s, s, s, c);
  let show = null,
    game = null,
    began = 0,
    was = 0,
    over = false,
    yaw = 0.7,
    pitch = 0.6,
    middle = 1.6,
    tall = 11,
    broad = 9;
  const finish = (score) => {
    if (over) return;
    over = true;
    setTimeout(() => game && send(0, "score", { score, key: show.key }), 900);
  };
  const hit = (good) => send(0, "beat", { good });
  // Rises and fades where something went well.
  const sparks = [];
  const spark = (x, y, z, c = gold) => sparks.push({ x, y, z, c, at: null });

  // A round floating garden that most games sit on.
  function island(size = 3.6) {
    const { tones, land } = paletteOf(show.place, show.moons);
    cyl(0, -0.3, 0, size, 0.6, land);
    cyl(0, -0.8, 0, size * 0.92, 0.7, tones[5]);
    put(4, 0, -2.1, 0, size * 0.8, 2, size * 0.8, tones[6], Math.PI);
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4 + 0.5,
        d = size * 0.86;
      if (Math.cos(a - yaw) > 0.55) continue;
      if (j % 3) flower(d * Math.sin(a), 0.12, d * Math.cos(a), j % 2 ? pink : white);
      else kit.tree(d * Math.sin(a), d * Math.cos(a), 1.7, tones[1]);
    }
  }
  const smile = (x, y, z, s) => extras.heart(x, y, z, s);

  const games = {
    // Drop each swinging stone onto the pile.
    stones() {
      const sizes = [1.5, 1.42, 1.34, 1.26, 1.18, 1.1, 1.02, 0.95, 0.88, 0.8],
        stack = [{ x: 0, y: 0.35, w: 1.7 }];
      let falling = null,
        lost = [],
        x = 0;
      const top = () => stack.at(-1),
        next = () => sizes[stack.length - 1];
      return {
        view: { yaw: 0.35, pitch: 0.35, middle: 3.8, tall: 13.4, broad: 8.4 },
        down() {
          if (!falling && next() && lost.length < 3) falling = { x, y: top().y + 2.9, w: next(), v: 0 };
        },
        draw(t, dt) {
          island(3.2);
          const pace = 0.0019 + stack.length * 0.0002;
          x = 2.3 * Math.sin(t * pace);
          if (falling) {
            falling.v += dt * 22;
            falling.y -= falling.v * dt;
            const base = top(),
              off = falling.x - base.x;
            if (falling.y <= base.y + 0.62) {
              if (Math.abs(off) < base.w * 0.5) {
                const good = Math.abs(off) < base.w * 0.16;
                stack.push({ x: good ? base.x + off * 0.4 : falling.x, y: base.y + 0.62, w: falling.w });
                spark(falling.x, base.y + 0.9, 0.6, good ? gold : white);
                hit(true);
              } else {
                lost.push({ ...falling, v: 0, dir: Math.sign(off) });
                hit(false);
              }
              falling = null;
              if (!next()) finish(3);
              else if (lost.length > 2) finish(stack.length > 6 ? 2 : 1);
            }
          }
          const sway = 0.02 * stack.length * Math.sin(t * 0.002);
          stack.forEach((s, j) => ball(s.x + sway * j * 0.3, s.y, 0, s.w * 0.62, 0.34, s.w * 0.55, [0x7d8a96, 0xa9b3bb, 0x8b7f8f, 0xc9c1b5][j % 4]));
          for (const s of lost) {
            s.v += dt * 18;
            s.y -= s.v * dt;
            s.x += s.dir * dt * 2;
            if (s.y > -9) ball(s.x, s.y, 0, s.w * 0.62, 0.34, s.w * 0.55, 0x8b7f8f, 0, 0, -s.x);
          }
          if (falling) ball(falling.x, falling.y, 0, falling.w * 0.62, 0.34, falling.w * 0.55, 0xd9a45f);
          else if (next() && !over) {
            ball(x, top().y + 2.9, 0, next() * 0.62, 0.34, next() * 0.55, 0xd9a45f);
            cyl(x, top().y + 3.7, 0, 0.03, 1.2, wood);
          }
          animal(show.guest, -2.2, 0.05, 0.9, 0.7, t, 0.85);
        },
      };
    },
    // Hold to pour, and let go at the gold line.
    bath() {
      const goals = [0.62, 0.45, 0.78, 0.35, 0.86, 0.55, 0.7];
      let level = 0,
        held = false,
        turn = 0,
        good = 0,
        rest = 0;
      const settle = () => {
        const off = Math.abs(level - goals[turn]),
          well = off < 0.04;
        if (well) {
          good++;
          spark(0, 1 + level * 2.6, 1.6);
        }
        hit(well);
        rest = 1.1;
        held = false;
      };
      return {
        view: { yaw: 0.3, pitch: 0.42, middle: 1.7, tall: 10, broad: 7.6 },
        down() {
          if (!rest && turn < goals.length) held = true;
        },
        up() {
          if (held) settle();
        },
        draw(t, dt) {
          island(3.4);
          if (held) level += dt * (0.32 + turn * 0.075);
          if (level >= 1 && held) settle();
          if (rest) {
            rest -= dt;
            if (rest <= 0) {
              rest = level = 0;
              if (++turn >= goals.length) finish(good > 5 ? 3 : good > 3 ? 2 : 1);
            }
          }
          const goal = goals[Math.min(goals.length - 1, turn)],
            warm = new T.Color(0x5fbfe8).lerp(new T.Color(0xff9a5c), Math.min(1, level / goal)).getHex();
          cyl(0, 0.12, 0, 1.75, 0.24, wood);
          // Only the back of the tub, so the water shows.
          for (let j = 0; j < 26; j++) {
            const a = (j * tau) / 26;
            if (Math.cos(a - yaw) < 0.25) box(1.75 * Math.sin(a), 1.55, 1.75 * Math.cos(a), 0.4, 2.9, 0.2, j % 2 ? honey : 0xf3b677, 0, a);
          }
          if (level > 0.01) cyl(0, 0.24 + level * 1.3, 0, 1.62, level * 2.6, warm);
          put(3, 0, 0.24 + goal * 2.6, 0, 1.7, 1.7, 3.2, gold, Math.PI / 2);
          cyl(0, 4, -1.9, 0.16, 1.5, 0xb9c4cc);
          box(0, 4.6, -1.1, 0.3, 0.3, 1.8, 0xb9c4cc);
          if (held) cyl(0, (4.4 + level * 2.6) / 2, -0.3, 0.17, 4.2 - level * 2.6, warm);
          if (rest)
            for (let j = 0; j < 6; j++) orb(Math.sin(j * 2) * 0.9, 0.6 + level * 2.6 + ((t * 0.001 + j * 0.3) % 1), 0.4 * Math.cos(j * 3), 0.13, white);
          const near = Math.abs(level - goal) < 0.04 && rest;
          animal(show.guest, 2.35, 0.05 + (near ? 0.5 * Math.abs(Math.sin(t * 0.009)) : 0), 1.1, -0.2, t, 0.9);
          for (let j = 0; j < goals.length; j++) orb((j - 3) * 0.42, 5.6, -1.1, 0.16, j < turn ? gold : white);
        },
      };
    },
    // Tap as each ring closes on a sore spot.
    rhythm() {
      // Four verses that quicken, with pairs and rests between the steady beats.
      const notes = [];
      let when = 1.8;
      for (let verse = 0; verse < 4; verse++) {
        const beat = 1 - verse * 0.1;
        for (const n of [1, 1, 1, 0.5, 0.5, 1, 1.5, 0.5, 1, 1, 0.5, 0.5, 2]) {
          notes.push({ at: when, x: [-0.75, 0.75, 0][notes.length % 3], done: false });
          when += n * beat;
        }
      }
      let now = 0,
        good = 0,
        push = 0;
      return {
        view: { yaw: 0.2, pitch: 0.85, middle: 0.9, tall: 9, broad: 6.8 },
        down() {
          const note = notes.find((n) => !n.done && Math.abs(n.at - now) < 0.25);
          push = 1;
          if (!note) return;
          note.done = true;
          const well = Math.abs(note.at - now) < 0.15;
          if (well) {
            good++;
            spark(note.x, 1.7, 0.2);
          }
          hit(well);
        },
        draw(t, dt) {
          now += dt;
          push = Math.max(0, push - dt * 5);
          island(3.3);
          box(0, 0.55, 0.1, 4, 0.7, 2.5, honey);
          box(0, 0.98, 0.1, 3.8, 0.24, 2.3, cream);
          // The guest lies face down with a towel on.
          const body = [0xc7824d, gold, 0x364458, pink, 0xbd986e, 0xf4b85f, 0x7ecf61, 0x95705d, 0x76e798, 0xe8753a][show.guest];
          ball(0.1, 1.3 - push * 0.08, 0.1, 1.55, 0.42, 0.85, body);
          ball(-1.55, 1.42, 0.1, 0.55, 0.45, 0.55, body);
          for (const s of [-1, 1]) orb(-1.6, 1.78, 0.1 + s * 0.38, 0.17, body);
          box(1.05, 1.42, 0.1, 1.1, 0.5, 1.75, sea);
          for (const s of [-1, 1]) ball(s * 0.45, 1.95 - push * 0.35, 1.05, 0.24, 0.2, 0.5, cream);
          animal(0, 0, 0.1, 2.25, Math.PI, t, 0.9, false, 0);
          origin();
          for (const n of notes) {
            const left = n.at - now;
            if (n.done || left > 1 || left < -0.3) continue;
            ring(n.x, 1.85, 0.1, 0.42 + Math.max(0, left) * 1.7, Math.abs(left) < 0.2 ? gold : white);
            ring(n.x, 1.84, 0.1, 0.42, pink);
          }
          if (now > notes.at(-1).at + 0.6) finish(good > notes.length * 0.8 ? 3 : good > notes.length * 0.5 ? 2 : 1);
        },
      };
    },
    // Wait for the float to dip, then tap.
    koi() {
      let now = 0,
        bite = 2.2,
        turn = 0,
        caught = 0,
        nibble = 1.1,
        leap = null;
      const total = 9;
      const next = () => {
        bite = now + 2 + ((turn * 1.37) % 3.1);
        // Small nibbles come first. Only the deep dip is a bite.
        nibble = bite - 0.9 - ((turn * 0.61) % 0.8);
        if (++turn >= total) finish(caught > 7 ? 3 : caught > 4 ? 2 : 1);
      };
      return {
        view: { yaw: 0.5, pitch: 0.7, middle: 0.6, tall: 9.5, broad: 7.8 },
        down() {
          if (turn >= total) return;
          if (now >= bite) {
            caught++;
            leap = now;
            spark(0.6, 1.4, 0.4);
            hit(true);
            next();
          } else if (bite - now < 1.6) {
            // Too soon. The koi swim off for a moment.
            hit(false);
            bite = now + 1.8;
          }
        },
        draw(t, dt) {
          now += dt;
          if (now > bite + 0.8 - turn * 0.03 && turn < total) {
            hit(false);
            next();
          }
          const on = now >= bite && turn < total;
          island(3.5);
          cyl(0, 0.05, 0, 2.6, 0.16, sea);
          for (let j = 0; j < 15; j++) {
            const a = (j * tau) / 15;
            ball(2.65 * Math.sin(a), 0.14, 2.65 * Math.cos(a), 0.4, 0.26, 0.4, j % 2 ? 0x8f9aa3 : 0xb7bfc4);
          }
          for (let j = 0; j < 4; j++) {
            const a = t * 0.0007 * (j % 2 ? 1 : -1.2) + j * 1.7,
              d = on && j === 0 ? 0.7 : 1.1 + j * 0.28;
            const x = d * Math.cos(a),
              z = d * Math.sin(a),
              face = -a + (j % 2 ? 0 : Math.PI);
            const c = [0xff7a3c, white, gold, 0xe0574a][j];
            ball(x, 0.15, z, 0.16, 0.05, 0.42, c, 0, face);
            ball(x, 0.17, z, 0.09, 0.05, 0.14, j % 2 ? 0xff7a3c : white, 0, face);
          }
          for (const [x, z] of [[-1.5, 0.9], [-1.1, 1.4], [1.6, -0.9]]) cyl(x, 0.16, z, 0.36, 0.05, leaf);
          flower(-1.5, 0.3, 0.9, pink);
          const dip = on ? -0.16 + 0.1 * Math.sin(t * 0.03) : now > nibble && now < nibble + 0.35 ? -0.07 : 0.04 * Math.sin(t * 0.004);
          orb(0.6, 0.28 + dip, 0.4, 0.17, 0xe0574a);
          orb(0.6, 0.4 + dip, 0.4, 0.13, white);
          if (on) {
            ring(0.6, 0.2, 0.4, 0.4 + ((t * 0.0015) % 0.8), white);
            cyl(0.6, 1.75, 0.4, 0.09, 0.6, gold);
            orb(0.6, 1.25, 0.4, 0.11, gold);
          }
          if (leap != null && now - leap < 0.9) {
            const u = (now - leap) / 0.9;
            ball(0.6 - u, 0.2 + 5 * u * (1 - u), 0.4, 0.2, 0.2, 0.5, 0xff7a3c, 1.4 * (2 * u - 1), -1.57);
          }
          animal(show.guest, -2.1, 0.05, -1.7, 0.9, t, 0.9);
          for (let j = 0; j < total; j++) orb((j - 4) * 0.4, 3.6, -2, 0.13, j < caught ? gold : white);
        },
      };
    },
    // A path in pieces, whole from just one side. Turn the garden to find it.
    garden() {
      const lift = 0.62,
        rounds = [
          { goal: 2.35, shifts: [0, 3.4, -2.8, 1.6] },
          { goal: -0.95, shifts: [2.2, -3.2, 3.6, -1.4] },
          { goal: 1.2, shifts: [-3.4, 1.8, -1.2, 3.1] },
          { goal: -2.4, shifts: [3.1, 0.6, -3.5, 2.4] },
          { goal: 0.1, shifts: [-1.6, 3.7, 1.1, -3.3] },
        ];
      const steps = [[-3, 2], [-2, 2], [-1, 2], [0, 2], [0, 1], [0, 0], [0, -1], [1, -1], [2, -1], [2, -2], [2, -3], [3, -3]];
      let round = 0,
        found = null,
        now = 0,
        angle = 0.7;
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      return {
        view: { yaw: 0.7, pitch: lift, middle: 0.4, tall: 13, broad: 9.6 },
        drag(dx) {
          if (found == null) angle -= dx * 0.009;
        },
        act(name) {
          if (found == null) angle += name === "left" ? -0.12 : 0.12;
        },
        draw(t, dt) {
          now += dt;
          const { goal, shifts } = rounds[Math.min(rounds.length - 1, round)],
            off = wrap(goal - angle);
          if (found == null && Math.abs(off) < 0.055 && now > 0.6) {
            found = now;
            hit(true);
          }
          if (found != null) angle += off * Math.min(1, dt * 9);
          yaw = angle;
          // Moving a piece along the line of sight can't be seen from that side.
          const to = [Math.sin(goal) * Math.cos(lift), Math.sin(lift), Math.cos(goal) * Math.cos(lift)];
          const at = (k) => {
            const s = shifts[Math.min(3, Math.floor(k / 3))],
              [x, z] = steps[k];
            return [x * 0.95 + to[0] * s, to[1] * s, z * 0.95 + to[2] * s];
          };
          const { tones } = paletteOf(show.place, show.moons);
          steps.forEach((_, k) => {
            const [x, y, z] = at(k);
            box(x, y - 0.2, z, 0.95, 0.4, 0.95, k % 2 ? cream : white);
            if (k % 3 === 1) {
              box(x, y - 1.1, z, 0.7, 1.5, 0.7, tones[5]);
              put(4, x, y - 2.3, z, 0.5, 1, 0.5, tones[6], Math.PI, 0.78);
            }
          });
          const gate = (k, c) => {
            const [x, y, z] = at(k);
            for (const s of [-1, 1]) box(x + s * 0.5, y + 0.8, z, 0.2, 1.6, 0.3, tones[5]);
            box(x, y + 1.68, z, 1.35, 0.24, 0.4, tones[6]);
            orb(x, y + 1.95, z, 0.3, c);
          };
          gate(0, sea);
          gate(11, gold);
          const u = found == null ? 0 : Math.min(1, Math.max(0, (now - found - 0.4) / 2.6)),
            k = Math.min(10, Math.floor(u * 11)),
            f = u * 11 - k,
            a = at(k),
            b = at(k + 1),
            here = f < 0.5 ? a : b,
            [dx, dz] = [steps[k + 1][0] - steps[k][0], steps[k + 1][1] - steps[k][1]],
            part = f < 0.5 ? f : f - 1;
          animal(show.guest, here[0] + dx * 0.95 * part, here[1], here[2] + dz * 0.95 * part, Math.atan2(dx, dz), t, 0.52, u > 0 && u < 1);
          origin();
          if (u >= 1) {
            const [x, y, z] = at(11);
            smile(x, y + 2.7, z, 1.2);
            if (now - found > 3.9) {
              round++;
              if (round >= rounds.length) finish(3);
              else {
                found = null;
                now = 0;
              }
            }
          }
          for (let j = 0; j < 10; j++) orb(5 * Math.cos(j * 2.4), -3 + ((t * 0.0003 + j * 0.61) % 6), 5 * Math.sin(j * 2.4), 0.06, white);
        },
      };
    },
    home() {
      const spots = [
        [-1.95, -1.5, 0],
        [0.9, 0.9, 0],
        [-3.1, 0.75, 0],
        [1.15, 0.75, 0],
        [2.9, -2.9, 0],
        [0.55, -3.05, 0],
      ];
      return {
        view: { yaw: 0.72, pitch: 0.55, middle: 1.4, tall: 12.5, broad: 11.6 },
        draw(t) {
          const dark = crew.night;
          box(0, -0.2, 0, 8, 0.4, 8, 0xf3cf9d);
          for (let j = 0; j < 8; j++) box(-3.5 + j, 0.012, 0, 0.96, 0.03, 8, j % 2 ? 0xf0c78f : 0xf7d6a8);
          box(0, 2, -4.1, 8.2, 4.4, 0.24, 0xfbe6d3);
          box(-4.1, 2, 0, 0.24, 4.4, 8.2, 0xf7d8c6);
          box(0, 4.25, -4.05, 8.4, 0.22, 0.45, wood);
          box(-4.05, 4.25, 0, 0.45, 0.22, 8.4, wood);
          cyl(0, -0.75, 0, 4.4, 0.7, paletteOf(show.place, show.moons).tones[5]);
          put(4, 0, -2.5, 0, 3.8, 2.8, 3.8, paletteOf(show.place, show.moons).tones[6], Math.PI);
          // A round window, and a row of lanterns, one for each chapter finished.
          put(2, -1.4, 2.55, -3.95, 0.95, 0.1, 0.95, dark ? 0x3c4f94 : 0xa9def0, Math.PI / 2);
          put(3, -1.4, 2.55, -3.88, 0.97, 0.97, 2.4, wood);
          box(-1.4, 2.55, -3.88, 1.85, 0.09, 0.09, wood);
          box(-1.4, 2.55, -3.88, 0.09, 1.85, 0.09, wood);
          for (let j = 0; j < 8; j++) {
            const lit = j < show.lanterns;
            cyl(-3.9, 3.75, -3.1 + j * 0.88, 0.02, 0.5, wood);
            ball(-3.85, 3.35, -3.1 + j * 0.88, 0.22, 0.28, 0.22, lit ? gold : 0xcdbfb8);
          }
          show.home.forEach((style, room) => {
            const [x, z, a] = spots[room];
            origin(x, 0.03, z, a, room === 1 ? 1.15 : 0.92);
            if (style >= 0) pieces[room * 3 + style](t);
            else if (room !== 1) {
              ring(0, 0.05, 0, 0.75, 0xffffff);
            }
          });
          origin();
          animal(0, 2.9, 0.03, 1.1, -0.5, t, 0.9, false, 0);
          show.friends.forEach((kind, j) => {
            const [x, z, a] = [[0.2, 2.6, 0.5], [2.2, 2.9, 0], [-1.6, 2.6, 0.9], [3, -0.9, -0.4]][j];
            animal(kind, x, 0.03, z, a, t + j * 900, 0.85);
            if (j === Math.floor(t / 4000) % show.friends.length) smile(x, 2.35, z, 1);
          });
          if (show.nana) animal(NANA, -0.4, 0.03, 0.9, 0.7, t, 0.95);
          origin();
        },
      };
    },
  };
  function resize() {
    const aspect = innerWidth / innerHeight,
      room = Math.max(0.35, 1 - ((show?.top || 0) + (show?.bottom || 0)) / innerHeight),
      h = Math.max(tall / room, broad / aspect),
      // Centers the stage in the space the controls leave free.
      lift = (((show?.bottom || 0) - (show?.top || 0)) / 2 / innerHeight) * h;
    Object.assign(cam, { left: (-h * aspect) / 2, right: (h * aspect) / 2, top: h / 2 - lift, bottom: -h / 2 - lift });
    cam.position.set(60 * Math.sin(yaw) * Math.cos(pitch), middle + 60 * Math.sin(pitch), 60 * Math.cos(yaw) * Math.cos(pitch));
    cam.lookAt(0, middle, 0);
    cam.updateProjectionMatrix();
  }
  return {
    get on() {
      return !!game;
    },
    set(next, night) {
      crew.night = night;
      if (!next) {
        show = game = null;
        return;
      }
      const fresh = !show || show.kind !== next.kind || show.key !== next.key;
      show = next;
      const { far, land } = paletteOf(next.place, next.moons);
      document.body.style.background =
        "linear-gradient(" + (night ? "#2c2f66,#6a5a9e" : css(far) + "," + css(land)) + ")";
      sun.intensity = night ? 1.3 : 2.4;
      sky.intensity = night ? 1.5 : 1.9;
      if (!fresh || !games[next.kind]) return;
      game = games[next.kind]();
      ({ yaw, pitch, middle, tall, broad } = game.view);
      over = false;
      began = was = 0;
      sparks.length = 0;
    },
    draw(real, still) {
      began ||= real;
      const t = real - began,
        dt = Math.min(0.05, (t - was) / 1000);
      was = t;
      kit.begin(kit.live);
      // The bungalow only decorates, so it can hold still. Games have to move.
      game.draw(still && show.kind === "home" ? 0 : t, dt);
      origin();
      for (const s of sparks) {
        s.at ??= t;
        const p = (t - s.at) / 900;
        if (p < 1 && !still)
          for (let j = 0; j < 9; j++) put(5, s.x + 1.3 * p * Math.cos(j * 0.7), s.y + 1.4 * p + 0.3 * Math.sin(j * 2), s.z + 1.3 * p * Math.sin(j * 0.7), 0.12 * (1 - p), 0.18 * (1 - p), 0.12 * (1 - p), s.c);
      }
      kit.commit();
      resize();
      r.shadowMap.needsUpdate = true;
      r.render(scene, cam);
    },
    down: () => !over && game.down?.(),
    up: () => !over && game.up?.(),
    drag: (dx) => !over && game.drag?.(dx),
    act: (name) => !over && (name === "down" || name === "up" ? game[name]?.() : game.act?.(name)),
  };
}
