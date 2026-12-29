// The things that make you look up: rare guests, weather, golden moments,
// secrets, the year's events, and what happened while you were away.
// All of it is plain data in `g.wonders`, changed only by these rules.
const { guests, blends, pairs, helpers, places } = require("./content");
const life = require("./life");
const rules = () => require("./game");
const put = (list, i, v) => list.map((x, j) => (j === i ? v : x));
const local = (g) => g.life.homes[g.house];

// --- Rare guests -------------------------------------------------------------
// In the order of `rarities` in scenes/tea/rares.mjs, after every other guest.
// Name, what they are, the hint beside their outline, what they say, their story,
// and the clue they leave while you are away.
const rares = [
  ["Wick", "Candle sprite", "Follows the first lantern anybody lights.", "I saw your light. I came as fast as I could without going out.", "Wick used to want to burn brighter and louder than anyone. Then one quiet night they found out that just being here, and being a candle, was good too.", "A drop of warm wax sat on the front step."],
  ["Puddle", "Rain frog", "Only goes out in bad weather.", "Lovely out! Has everyone gone in?", "Puddle just likes to enjoy life. Rain is nice. Tea is nice. Sitting in a puddle with tea is the nicest of all.", "Somebody left small wet footprints by the door."],
  ["Hush", "Moon bat", "Wakes up when it gets dark.", "Good morning. It is morning, isn't it?", "Hush really, really likes to sleep. They wake up for tea, say how lovely it was, and are asleep again before the cup is empty.", "The curtains were found neatly folded upside down."],
  ["Pit", "Plum sprite", "Cannot resist a tea made with plum.", "I can smell my cousins. Is that strange?", "Pit fell off a tree one spring and simply kept rolling. Every plum tea smells to them like home.", "Something round had rolled the whole length of the hall."],
  ["Rattle", "Paper tiger", "Likes a room with a lucky cat in it.", "Grr. Was that too much? I can do a smaller one.", "Rattle used to be angry and very loud about it. Then somebody gave them a cup of tea. It is hard to roar with a mouthful of tea, and tea is good.", "A scrap of striped paper lay beside the cushions."],
  ["Sable", "Mole painter", "Turns up when the sky is worth painting.", "Hold still. Not you. The sky.", "Sable cannot see very far, so they paint what everyone says it looks like. The pictures are better than the sky.", "There was a thumbprint of gold paint on the railing."],
  ["Fawnlight", "Cloud deer", "Visits the tower when the treetops turn pink.", "I only step where petals have already landed.", "Fawnlight walks a little above the ground so as not to bruise the blossom. Where they stop, the next flower opens.", "Petals had settled in the shape of small hooves."],
  ["Flurry", "Snow owl", "Visits the lodge when snow is falling hard.", "I am not lost. The mountain moved.", "Flurry delivers the first snow to each valley, by hand, one flake at a time. The lodge is the last stop and has the best soup.", "One white feather would not melt."],
  ["Pearl", "Moon otter", "Visits the island house at high tide.", "I brought my own stone. Everyone should.", "Pearl floats in on the tide with the same smooth stone under one arm. They have never said where it is from, only that it is very good.", "A round stone had been warmed and put back."],
  ["Tailwind", "Comet hare", "Visits the Spirit Inn on clear nights.", "I come by every seventy-six years. Or whenever I like.", "Tailwind has run around the whole sky and says the best part is slowing down. Their tail takes a minute to catch up.", "A faint bright line ran across the floor and out of the window."],
];
const raining = (g) => g.wonders.rain > g.stamp || g.event?.kind === "storm";
const showing = (g) => !!g.wonders.moment && g.stamp < g.wonders.moment.until;
const comes = [
  () => true,
  raining,
  (g) => life.night(g),
  (g) => g.tea >= 0 && pairs[g.tea].includes(2),
  (g) => local(g).rooms.some((r) => r.items.includes(4)),
  showing,
  (g) => g.house === 0 && life.season(g) === 0,
  (g) => g.house === 1 && raining(g),
  (g) => g.house === 2 && life.high(g),
  (g) => g.house === 3 && life.night(g) && !raining(g),
];
const eligible = (g) => rares.flatMap((_, k) => (comes[k](g) ? [k] : []));
const present = (g) => (g.wonders.guest && g.stamp < g.wonders.guest.until ? g.wonders.guest : null);
const STAY = 100;
// Greeting a rare guest. They stay on afterwards, and pay only once a visit.
function welcome(g) {
  const at = present(g);
  if (!at || at.met) return g;
  const w = g.wonders, first = !w.rare[at.kind];
  return life.reward(
    { ...g, wonders: { ...w, rare: put(w.rare, at.kind, w.rare[at.kind] + 1), since: first ? put(w.since, at.kind, life.day(g)) : w.since, guest: { ...at, met: true } } },
    first ? 120 : 40,
    first ? 3 : 1,
  );
}
const met = (g) => g.wonders.rare.filter(Boolean).length;

// --- Weather and golden moments ----------------------------------------------
// What bad weather is called at each teahouse.
const rains = ["Rain", "Heavy snow", "A sun shower", "Star rain"];
// Name, what to say, and what is remembered.
const moments = [
  ["A golden sunset", "The whole sky is on fire. Come and see."],
  ["Shooting stars", "Dozens of them. Make a wish."],
  ["The whale swims by", "So close you could touch it."],
];
const RAIN = 110, SHOW = 45;
// Each kind belongs to one part of the seven-minute day.
function fitting(g) {
  const h = (g.stamp % 420000) / 420000;
  return h > 0.92 || h < 0.13 ? 0 : h > 0.27 && h < 0.66 ? 1 : 2;
}
// Watching one pays a little, once.
function watch(g) {
  if (!showing(g) || g.wonders.moment.seen) return g;
  const w = g.wonders, k = w.moment.kind, seen = put(w.moments, k, w.moments[k] + 1);
  const next = life.reward({ ...g, wonders: { ...w, moments: seen, moment: { ...w.moment, seen: true } } }, 20, 1);
  return seen.every(Boolean) ? secret(next, 7) : next;
}

// --- Secrets -----------------------------------------------------------------
// Name, hint, the floor it is on (or null), and what you find. The first six are
// things to tap, drawn in this order in scenes/tea/wonders.mjs.
const secrets = [
  ["The little door", "Someone very small lives in the cellar wall.", 0, "A light came on inside, and somebody shut the door again."],
  ["The wind chime", "The dock has a voice, if you touch it.", 1, "It rang once for every boat that ever came home."],
  ["The singing teapot", "One teapot in the pantry is only pretending to be asleep.", 2, "It whistled the first line of a song nobody has finished."],
  ["The heavy sleeper", "Look up in the third room. Somebody has been napping there.", 3, "They opened one eye, sighed, and went back to sleep."],
  ["Behind the screen", "In the quiet rooms, one small screen is not quite shut.", 4, "Two eyes looked out. Two eyes looked away."],
  ["The last bun", "The kitchen always keeps one back.", 5, "It was warm. It was also looking at you."],
  ["The midnight bell", "The bell sounds different after dark.", null, "Every lamp in the house flickered at once."],
  ["Sky watcher", "Three things happen in the sky here. See them all.", null, "Sunset, stars and whale. You did look up."],
];
function secret(g, id) {
  if (!secrets[id] || g.wonders.secrets.includes(id) || (secrets[id][2] != null && !g.levels[secrets[id][2]])) return g;
  return life.reward({ ...g, wonders: { ...g.wonders, secrets: [...g.wonders.secrets, id] } }, 30, 1);
}

// --- The year ----------------------------------------------------------------
// Name, first and last day (month and day), what you do each day, how the house looks.
const feasts = [
  ["First Lamps", [12, 26], [1, 15], "Light a lamp", "New year lamps drift past every window."],
  ["Plum Snow", [2, 1], [2, 28], "Shake a plum branch", "Plum blossom falls with the last of the snow."],
  ["Blossom Picnic", [3, 20], [4, 30], "Spread a mat", "Petals everywhere, and nobody minds."],
  ["Firefly Nights", [6, 1], [7, 10], "Count the fireflies", "The dark is full of small green lights."],
  ["Moon Viewing", [9, 5], [10, 10], "Set out a dumpling", "The moon is close enough to talk to."],
  ["Maple Walk", [10, 25], [11, 30], "Pick up a leaf", "Red and gold leaves blow through the eaves."],
];
const STEPS = 7;
// The yearly event on this date, or -1.
function feast(g) {
  const d = new Date(g.stamp), at = (d.getMonth() + 1) * 100 + d.getDate();
  return feasts.findIndex(([, a, b]) => { const from = a[0] * 100 + a[1], to = b[0] * 100 + b[1]; return from <= to ? at >= from && at <= to : at >= from || at <= to; });
}
// January belongs to the event that began the December before.
const yearOf = (g) => { const d = new Date(g.stamp); return d.getFullYear() - (d.getMonth() === 0 ? 1 : 0); };
const feasted = (g, k = feast(g)) => k >= 0 && g.wonders.feasts[k].year === yearOf(g);
const canJoin = (g) => { const k = feast(g); return k >= 0 && !feasted(g, k) && g.wonders.feasts[k].day < rules().dayOf(g.stamp); };
// One small thing a day. Seven finish it, and any left over wait until next year.
function celebrate(g) {
  if (!canJoin(g)) return g;
  const k = feast(g), was = g.wonders.feasts[k], n = was.n + 1, full = n >= STEPS;
  const now = full ? { n: 0, day: rules().dayOf(g.stamp), done: was.done + 1, year: yearOf(g) } : { ...was, n, day: rules().dayOf(g.stamp) };
  return life.reward({ ...g, wonders: { ...g.wonders, feasts: put(g.wonders.feasts, k, now) } }, full ? 240 : 40, full ? 6 : 1);
}

// --- What the first minutes hold back ------------------------------------------
// Each menu waits until it has something to offer. The other teahouses open the lot.
function reveals(g) {
  const all = g.house > 0 || g.houses.some(Boolean), n = g.levels.filter(Boolean).length, dock = g.levels[1];
  const pantry = all || n > 2;
  return {
    floors: all || dock > 1,
    bell: all || dock > 2 || g.bells > 0,
    tea: pantry,
    helpers: pantry && (all || n > 3 || g.earned >= 9000 || g.helpers.some((x) => x !== null)),
    guests: met(g) > 0 || (pantry && (all || n > 3 || g.known.length > 0)),
    photo: pantry || g.wonders.pictured,
    tools: pantry,
    local: pantry,
  };
}
const begin = (g) => (g.wonders.opened ? g : { ...g, wonders: { ...g.wonders, opened: true } });
const picture = (g) => (g.wonders.pictured ? g : { ...g, wonders: { ...g.wonders, pictured: true } });

// --- Time --------------------------------------------------------------------
const next = (seed) => (seed * 16807) % 2147483647;
// Runs only while someone is watching, so nothing is ever missed by being away.
function live(g, seconds) {
  let w = g.wonders;
  if (!w.opened) return g;
  let { seed, rain, nextRain, moment, nextMoment, guest, nextRare } = w;
  const rnd = (n) => ((seed = next(seed)), Math.floor((seed / 2147483647) * n));
  if (rain && g.stamp >= rain) rain = 0;
  if (moment && g.stamp >= moment.until) moment = null;
  if (guest && g.stamp >= guest.until) guest = null;
  const at = () => ({ ...g, wonders: { ...w, rain, moment, guest } });
  const arrive = (kind) => {
    guest = { kind, room: 1 + rnd(g.levels.filter(Boolean).length - 1), until: g.stamp + STAY * 1000, met: false };
    nextRare = 330 + rnd(240);
  };
  if (g.levels[2]) {
    if (!rain && (nextRain -= seconds) <= 0 && !moment) {
      rain = g.stamp + RAIN * 1000;
      nextRain = 480 + rnd(300);
      // Bad weather brings whoever was promised with it.
      const due = !w.rare[1] ? 1 : g.house === 1 && !w.rare[7] ? 7 : -1;
      if (!guest && due >= 0) arrive(due);
    }
    if (!moment && (nextMoment -= seconds) <= 0) {
      const kind = fitting(g);
      // Waits for the right hour while there is a kind of sky you have never seen.
      if ((!w.moments[kind] || w.moments.every(Boolean)) && (kind === 2 || !raining(at()))) {
        moment = { kind, until: g.stamp + SHOW * 1000, seen: false };
        nextMoment = 600 + rnd(360);
        if (!guest && !w.rare[5] && w.moments.some(Boolean)) arrive(5);
      }
    }
  }
  // Wick doesn't wait for a second floor: the first few minutes need company.
  if (g.levels[2] || !w.rare[0]) {
    if (!guest && (nextRare -= seconds) <= 0) {
      // Wick is always the first. After that, new faces come before old friends.
      const can = eligible(at()), fresh = can.filter((k) => !w.rare[k]), from = fresh.length ? fresh : can;
      arrive(w.rare[0] ? from[rnd(from.length)] : 0);
    }
  }
  return { ...g, wonders: { ...w, played: w.played + seconds, seed, rain, nextRain, moment, nextMoment, guest, nextRare } };
}
// Time away ends whatever was going on.
const quiet = (g) => ({ ...g, wonders: { ...g.wonders, rain: 0, moment: null, guest: null } });

// --- While you were away -----------------------------------------------------
const stories = [
  (n, t) => `${n} drank two cups of ${t} and forgot what day it was.`,
  (n) => `${n} fell asleep by the window. Nobody had the heart to wake them.`,
  (n, _, h) => `${n} followed ${h} around all evening, asking questions.`,
  (n) => `${n} came in for a minute and stayed until the lamps went out.`,
  (n, t) => `${n} said the ${t} tasted like somewhere they used to live.`,
  (n) => `${n} rearranged the cushions and then sat on the floor.`,
  (n, _, h) => `${n} taught ${h} a card game and lost every round.`,
  (n) => `${n} watched the boats and counted them out loud.`,
];
// Up to three guests who came by, what they did and what each one paid. The shares
// add up to exactly what the house made.
function visits(was, now, seconds) {
  const { visitors, HONORED } = rules(), made = Math.max(0, now.cash - was.cash), pool = visitors(now).filter((k) => !HONORED.includes(k)), who = [];
  let seed = 1 + (Math.floor(now.stamp / 1000) % 2147483000);
  const rnd = (n) => ((seed = next(seed)), Math.floor((seed / 2147483647) * n));
  rnd(9);
  while (who.length < 3 && pool.length) who.push(...pool.splice(rnd(pool.length), 1));
  const staff = helpers.filter((_, j) => now.helpers[j] >= 0 && now.helpers[j] != null && Math.floor(now.helpers[j] / 10) === now.house), tea = now.tea >= 0 ? blends[now.tea] : "plain tea", said = stories.map((_, i) => i).filter((i) => staff.length || stories[i].length < 3);
  const cuts = who.map(() => 2 + rnd(5)), sum = cuts.reduce((a, b) => a + b, 0);
  let left = made;
  const list = who.map((kind, i) => {
    const [line] = said.splice(rnd(said.length), 1), cash = i === who.length - 1 ? left : Math.floor((made * cuts[i]) / sum);
    left -= cash;
    return { kind, cash, text: stories[line](guests[kind][0], tea, staff.length ? staff[rnd(staff.length)][0] : "") };
  });
  // A trace of somebody rare who has not been met.
  const hidden = seconds > 1800 && now.levels[2] ? rares.flatMap((_, k) => (now.wonders.rare[k] || (k > 5 && k - 6 !== now.house) ? [] : [k])) : [];
  return { list, clue: hidden.length ? hidden[rnd(hidden.length)] : -1 };
}

// --- Saves -------------------------------------------------------------------
const whole = (v, max = 1e14) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
const real = (v, d, max) => (Number.isFinite(v) && v >= 0 && v <= max ? v : d);
const span = (v, ms) => (Number.isFinite(v) ? v : 0) || 0;
// Accepts anything. `g` is the rest of the save, already checked, so that older
// saves skip the opening and keep the rare visitors they had met.
function restore(raw, g) {
  const w = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}, stamp = g?.stamp || 0;
  const begun = !!g && (g.house > 0 || g.levels[1] > 1 || !!g.levels[2] || g.houses.some(Boolean));
  const rare = rares.map((_, k) => whole(w.rare?.[k]) || (k > 5 ? whole(g?.life.homes[k - 6].rare) : 0));
  const m = w.moment, v = w.guest;
  return {
    opened: w.opened === true || begun,
    pictured: w.pictured === true || (begun && !raw),
    played: real(w.played, 0, 1e12),
    rare,
    since: rares.map((_, k) => whole(w.since?.[k])),
    guest: v && typeof v === "object" && rares[v.kind] && g?.levels[v.room] && v.until > stamp && v.until <= stamp + STAY * 1000 ? { kind: v.kind, room: v.room, until: v.until, met: !!v.met } : null,
    nextRare: real(w.nextRare, 140, 3600),
    rain: span(w.rain) > stamp && w.rain <= stamp + RAIN * 1000 ? w.rain : 0,
    nextRain: real(w.nextRain, 320, 3600),
    moment: m && typeof m === "object" && moments[m.kind] && m.until > stamp && m.until <= stamp + SHOW * 1000 ? { kind: m.kind, until: m.until, seen: !!m.seen } : null,
    nextMoment: real(w.nextMoment, 190, 3600),
    moments: moments.map((_, k) => whole(w.moments?.[k])),
    secrets: Array.isArray(w.secrets) ? [...new Set(w.secrets)].filter((id) => Number.isInteger(id) && !!secrets[id]) : [],
    feasts: feasts.map((_, k) => ({ n: whole(w.feasts?.[k]?.n, STEPS - 1), day: whole(w.feasts?.[k]?.day, 1e6), done: whole(w.feasts?.[k]?.done), year: whole(w.feasts?.[k]?.year, 9999) })),
    perfect: whole(w.perfect),
    seed: Number.isInteger(w.seed) && w.seed > 0 && w.seed < 2147483647 ? w.seed : 11,
  };
}
module.exports = { STEPS, begin, canJoin, celebrate, comes, eligible, feast, feasted, feasts, live, met, moments, picture, present, quiet, raining, rains, rares, restore, reveals, secret, secrets, showing, visits, watch, welcome };
