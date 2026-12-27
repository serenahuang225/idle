import React, { useEffect, useRef, useState } from "react";
import { Text, View as V } from "react-native";
import { B, Button, Glass, Icon, T, gold, mid, mint, pine, row, soft } from "./ui";

// A repeatable random number source, so a puzzle keeps its shape while it's open.
const dice = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const shuffle = (list, rand) =>
  list.map((x) => [rand(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
const Note = ({ children }) => (
  <T n={15} style={{ textAlign: "center" }}>
    {children}
  </T>
);

// Tower of Hanoi, with towels. The first has four and each win adds one, up to seven.
const dyes = ["#ef6a6a", "#f5a04c", "#f4cf5b", "#77c27a", "#57bdc4", "#6f95e6", "#a986dd"];
function Towels({ level, finish, say, width }) {
  const n = Math.min(7, 4 + level),
    best = 2 ** n - 1;
  const [shelves, put] = useState([Array.from({ length: n }, (_, k) => n - k), [], []]);
  const [held, hold] = useState(null);
  const [past, keep] = useState([]);
  const moves = past.length;
  const done = shelves[2].length === n;
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => finish(moves <= best * 1.25 ? 3 : moves <= best * 2 ? 2 : 1), 700);
    return () => clearTimeout(id);
  }, [done]);
  function touch(j) {
    if (done) return;
    if (held === null) {
      if (shelves[j].length) {
        say(true);
        hold(j);
      }
      return;
    }
    hold(null);
    if (held === j) return;
    const towel = shelves[held].at(-1),
      under = shelves[j].at(-1);
    if (under && under < towel) {
      say(false);
      return;
    }
    say(true);
    keep([...past, shelves]);
    put(shelves.map((s, k) => (k === held ? s.slice(0, -1) : k === j ? [...s, towel] : s)));
  }
  const wide = (width - 44) / 3;
  return (
    <>
      <V style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}>
        {shelves.map((pile, j) => (
          <B
            key={j}
            label={
              "Shelf " + (j + 1) + ", " + (pile.length ? pile.length + " towels, top one size " + pile.at(-1) : "empty") + (held === j ? ", holding its top towel" : "")
            }
            press={() => touch(j)}
            style={{
              width: wide,
              height: 270,
              borderRadius: 24,
              justifyContent: "flex-end",
              paddingBottom: 12,
              backgroundColor: held === j ? "#fff3c9" : "#ffffffb0",
              borderWidth: 2,
              borderColor: j === 2 ? gold : "#ffffff",
            }}
          >
            <V style={{ position: "absolute", bottom: 16, width: 7, height: 225, borderRadius: 4, backgroundColor: "#c99a6b66" }} />
            {[...pile].reverse().map((size, k) => (
              <V
                key={size}
                style={{
                  width: wide * (0.34 + (0.56 * size) / n),
                  height: 25,
                  borderRadius: 11,
                  marginTop: 2,
                  backgroundColor: dyes[size - 1],
                  borderWidth: 2,
                  borderColor: "#ffffffb0",
                  justifyContent: "center",
                  transform: [{ translateY: held === j && k === 0 ? -20 : 0 }],
                }}
              >
                <V style={{ height: 3, marginHorizontal: 10, borderRadius: 2, backgroundColor: "#ffffff90" }} />
              </V>
            ))}
            <V style={{ width: wide - 14, height: 8, borderRadius: 4, marginTop: 3, backgroundColor: "#a9744c" }} />
          </B>
        ))}
      </V>
      <Note>{done ? "Beautifully stacked!" : moves + " moves • the fewest is " + best}</Note>
      <Button
        quiet
        title="Undo"
        on={!!moves && !done}
        press={() => {
          hold(null);
          put(past.at(-1));
          keep(past.slice(0, -1));
        }}
      />
    </>
  );
}

// Set, with tea tins. Three features at first, and a fourth, how many, later on.
const paints = [["#ef7f6b", "red"], ["#4fb3a6", "green"], ["#8f86dd", "purple"]],
  shapes = ["round", "square", "leaf"],
  fills = ["plain", "striped", "outlined"];
const third = (a, b) => a.map((v, k) => (6 - v - b[k]) % 3);
const isSet = (a, b, c) => third(a, b).every((v, k) => v === c[k]);
const same = (a, b) => a.every((v, k) => v === b[k]);
function findSet(cards) {
  for (let a = 0; a < cards.length; a++)
    for (let b = a + 1; b < cards.length; b++) {
      const want = third(cards[a], cards[b]),
        c = cards.findIndex((x, k) => k > b && same(x, want));
      if (c >= 0) return [a, b, c];
    }
  return null;
}
function Mark({ card, size }) {
  const [c, s, f] = card,
    [paint] = paints[c],
    radius = [size / 2, 6, 0][s];
  return (
    <V
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        ...(s === 2 && { borderTopLeftRadius: size, borderBottomRightRadius: size }),
        borderWidth: 3.5,
        borderColor: paint,
        overflow: "hidden",
        backgroundColor: f === 0 ? paint : "#ffffff",
        justifyContent: "space-evenly",
      }}
    >
      {f === 1 && [0, 1, 2, 3].map((k) => <V key={k} style={{ height: size / 11, backgroundColor: paint }} />)}
    </V>
  );
}
function Tins({ seed, level, finish, say, width }) {
  const four = level > 1,
    goal = Math.min(9, 5 + level),
    show = four ? 12 : 9;
  const rand = useRef(null);
  rand.current ||= dice(seed);
  // Deals until there's always at least one set to find.
  const fill = (kept, deck) => {
    for (let n = 0; ; n++) {
      const pool = shuffle(deck.filter((x) => !kept.some((k) => k && same(k, x))), rand.current);
      const next = kept.map((x) => x || pool.pop());
      if (findSet(next) || n > 200) return next;
    }
  };
  const [deck] = useState(() => {
    const all = [];
    for (let k = 0; k < (four ? 81 : 27); k++) all.push([k % 3, Math.floor(k / 3) % 3, Math.floor(k / 9) % 3, Math.floor(k / 27)]);
    return all;
  });
  const [cards, deal] = useState(() => fill(Array(show).fill(null), deck));
  const [picked, pick] = useState([]);
  const [found, find] = useState(0);
  const [hints, hint] = useState(0);
  const [slips, slip] = useState(0);
  const [note, tell] = useState("");
  function touch(j) {
    if (found >= goal) return;
    const now = picked.includes(j) ? picked.filter((x) => x !== j) : [...picked, j];
    if (now.length < 3) {
      say(true);
      pick(now);
      return;
    }
    pick([]);
    const three = now.map((k) => cards[k]);
    if (isSet(...three)) {
      say(true);
      tell("That's a match!");
      find(found + 1);
      deal(fill(cards.map((x, k) => (now.includes(k) ? null : x)), deck));
      if (found + 1 >= goal) setTimeout(() => finish(hints + slips < 3 ? 3 : hints + slips < 7 ? 2 : 1), 800);
      return;
    }
    say(false);
    slip(slips + 1);
    // Say which feature broke the rule, so it can be learned by playing.
    const wrong = [0, 1, 2, 3].find((k) => new Set(three.map((x) => x[k])).size === 2);
    tell("Two share a " + ["color", "shape", "pattern", "number"][wrong] + ", and one doesn't");
  }
  const wide = Math.floor((Math.min(width, 420) - 42) / 3);
  return (
    <>
      <V style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
        {cards.map((card, j) => (
          <B
            key={j}
            label={(four ? card[3] + 1 + " " : "") + fills[card[2]] + " " + paints[card[0]][1] + " " + shapes[card[1]]}
            aria-pressed={picked.includes(j)}
            press={() => touch(j)}
            style={{
              ...row,
              gap: 4,
              width: wide,
              height: four ? 74 : 92,
              borderRadius: 20,
              backgroundColor: picked.includes(j) ? gold : "#fffdf5",
              borderWidth: 2,
              borderColor: picked.includes(j) ? "#e09a25" : "#ffffff",
            }}
          >
            {Array.from({ length: four ? card[3] + 1 : 1 }, (_, k) => (
              <Mark key={k} card={card} size={four ? 26 : 48} />
            ))}
          </B>
        ))}
      </V>
      <Note>{note || "Pick three tins"}</Note>
      <V style={{ ...row, justifyContent: "space-between" }}>
        <T bold>{found + " of " + goal + " found"}</T>
        <Button
          quiet
          title="Hint"
          press={() => {
            hint(hints + 1);
            pick(findSet(cards).slice(0, 2));
            tell("These two belong together. Find the third.");
          }}
        />
      </V>
    </>
  );
}

const middle = (size) => Math.floor(size / 2) * (size + 1);
// Every pipe joins one network. Turning them all the right way warms it up.
const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function layPipes(size, rand) {
  const links = Array.from({ length: size * size }, () => [false, false, false, false]),
    seen = new Set([middle(size)]),
    trail = [...seen];
  while (trail.length) {
    // Mostly winding, with some branches.
    const at = rand() < 0.75 ? trail.length - 1 : Math.floor(rand() * trail.length),
      k = trail[at],
      x = k % size,
      y = Math.floor(k / size);
    const ways = shuffle([0, 1, 2, 3], rand).filter((d) => {
      const X = x + sides[d][0],
        Y = y + sides[d][1];
      return X >= 0 && Y >= 0 && X < size && Y < size && !seen.has(Y * size + X);
    });
    if (!ways.length) {
      trail.splice(at, 1);
      continue;
    }
    const d = ways[0],
      to = k + sides[d][0] + sides[d][1] * size;
    links[k][d] = links[to][(d + 2) % 4] = true;
    seen.add(to);
    trail.push(to);
  }
  return links;
}
const turned = (link, n) => link.map((_, d) => link[(d - (n % 4) + 4) % 4]);
function warmed(pipes, size) {
  const start = middle(size),
    warm = new Set([start]),
    todo = [start];
  for (const k of todo)
    sides.forEach(([dx, dy], d) => {
      const x = (k % size) + dx,
        y = Math.floor(k / size) + dy,
        to = y * size + x;
      if (!pipes[k][d] || x < 0 || y < 0 || x >= size || y >= size || warm.has(to) || !pipes[to][(d + 2) % 4]) return;
      warm.add(to);
      todo.push(to);
    });
  return warm;
}
function Pipes({ seed, level, finish, say, width }) {
  const size = Math.min(9, 6 + level);
  const [links] = useState(() => layPipes(size, dice(seed)));
  const [turns, turn] = useState(() => {
    const rand = dice(seed + 5);
    return links.map(() => Math.floor(rand() * 4));
  });
  const [pinned, pin] = useState([]);
  const [helped, help] = useState(0);
  const pipes = links.map((l, k) => turned(l, turns[k])),
    warm = warmed(pipes, size),
    done = warm.size === size * size;
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => finish(helped < 2 ? 3 : helped < 6 ? 2 : 1), 900);
    return () => clearTimeout(id);
  }, [done]);
  const cell = Math.floor((Math.min(width, 430) - 26) / size),
    thick = Math.round(cell * 0.3);
  const solved = (k) => turned(links[k], turns[k]).every((v, d) => v === links[k][d]);
  return (
    <>
      <Glass style={{ alignSelf: "center", padding: 6, borderRadius: 22, backgroundColor: "#e8f6fb" }}>
        {Array.from({ length: size }, (_, y) => (
          <V key={y} style={{ flexDirection: "row" }}>
            {Array.from({ length: size }, (_, x) => {
              const k = y * size + x,
                hot = warm.has(k),
                c = hot ? "#ff9a5c" : "#8fbcd4",
                source = k === middle(size),
                open = ["up", "right", "down", "left"].filter((_, d) => pipes[k][d]);
              return (
                <B
                  key={x}
                  label={"Row " + (y + 1) + ", column " + (x + 1) + ", opens " + open.join(" and ") + (hot ? ", warm" : ", cold")}
                  press={() => {
                    if (done || pinned.includes(k)) return;
                    say(true);
                    turn(turns.map((n, j) => (j === k ? n + 1 : n)));
                  }}
                  style={{ width: cell, height: cell, minWidth: 0, minHeight: 0, borderRadius: 7, borderWidth: 1, borderColor: "#ffffff", backgroundColor: pinned.includes(k) ? "#d5f0e2" : "#f6fcff" }}
                >
                  {pipes[k].map(
                    (on, d) =>
                      on && (
                        <V
                          key={d}
                          pointerEvents="none"
                          style={{
                            position: "absolute",
                            backgroundColor: c,
                            width: d % 2 ? cell / 2 : thick,
                            height: d % 2 ? thick : cell / 2,
                            left: d === 3 ? -1 : d === 1 ? cell / 2 - 1 : (cell - thick) / 2 - 1,
                            top: d === 0 ? -1 : d === 2 ? cell / 2 - 1 : (cell - thick) / 2 - 1,
                          }}
                        />
                      ),
                  )}
                  <V style={{ width: thick * (source ? 2 : open.length === 1 ? 1.6 : 1), height: thick * (source ? 2 : open.length === 1 ? 1.6 : 1), borderRadius: thick, backgroundColor: source ? "#ef6a4c" : c }} />
                </B>
              );
            })}
          </V>
        ))}
      </Glass>
      <Note>{done ? "Warm all the way through!" : warm.size + " of " + size * size + " pipes are warm"}</Note>
      <Button
        quiet
        title="Fix one for me"
        on={!done}
        press={() => {
          const wrong = links.map((_, k) => k).filter((k) => !solved(k));
          if (!wrong.length) return;
          const near = wrong.find((k) => warm.has(k)) ?? wrong[0];
          help(helped + 1);
          pin([...pinned, near]);
          turn(turns.map((n, j) => (j === near ? 0 : n)));
        }}
      />
    </>
  );
}
const views = { towels: Towels, tins: Tins, pipes: Pipes };
export default function Puzzle({ g, play, finish, say, width }) {
  const View = views[play.kind];
  // The level is fixed when the puzzle opens, since winning raises it.
  const [level] = useState(g.skills[play.kind] || 0);
  return (
    <V style={{ gap: 12 }}>
      <V style={{ ...row, justifyContent: "center" }}>
        <Icon name={"g" + play.guest} size={54} />
        <T n={14} c={soft}>
          {"Level " + (level + 1)}
        </T>
      </V>
      <View seed={(play.key % 2147483000) + 1} level={level} finish={finish} say={say} width={width} />
    </V>
  );
}
