// The sheets that open above the dock.
import React, { useState } from "react";
import { ScrollView, View as V } from "react-native";
import { B, Bar, Button, Face, Icon, T, fmt, gold, ink, mid, red, row, shade, soft, teal } from "./ui";
const game = require("./game");
const { rooms, TIERS, MAX, upgrades, helpers, guests, BEFRIEND, leaves, pairs, blends, moods } = require("./content");
const line = { borderTopWidth: 1.5, borderColor: "#4a242033", paddingVertical: 10 };
const Stat = ({ label, value, warn }) => (
  <V style={{ flex: 1 }}>
    <T n={13} c={soft}>{label}</T>
    <T n={17} bold c={warn ? red : ink}>{value}</T>
  </V>
);
export function Room({ g, i, act, show, inside, close }) {
  const l = g.levels[i], tier = TIERS.findIndex((n) => l < n), at = TIERS[tier], from = tier > 0 ? TIERS[tier - 1] : 0;
  const slow = game.slowest(g) === i, tea = i < 4, best = game.affordable(g, i), gap = at ? at - l : 0, step = game.bulk(g, i, gap), one = game.cost(g, i), j = game.helperIn(g, i);
  const names = ["the boiler", "the dock", "the pantry", "the tea hall"];
  return (
    <V style={{ gap: 10 }}>
      <T c={soft}>{rooms[i][5]}</T>
      <V style={row}>
        <Stat label="Can serve" value={fmt(game.rate(g, i) * 60) + "/min"} warn={slow} />
        {rooms[i][3] ? <Stat label="Each guest pays" value={fmt(game.fee(g, i))} /> : <Stat label="Lifts every price" value={"+" + l + "%"} />}
        {rooms[i][3] ? <Stat label="Earning" value={fmt(game.incomeOf(g, i)) + "/s"} /> : null}
      </V>
      {tea && <T n={14} c={slow ? red : soft}>{slow ? "This is the slowest step. Upgrade it and every room serves more." : "Waiting on " + names[game.slowest(g)] + "."}</T>}
      {!tea && game.rate(g, i) < game.flow(g) && <T n={14} c={red}>More guests want in than fit. Upgrade to seat them all.</T>}
      <V style={{ gap: 4 }}>
        <V style={{ ...row, justifyContent: "space-between" }}>
          <T bold>Level {l}</T>
          <T n={14} c={soft}>{at ? upgrades[i][tier] + " at " + at : "Fully grown"}</T>
        </V>
        <Bar label="Progress to the next change" value={at ? (l - from) / (at - from) : 1} color={gold} />
      </V>
      {l < MAX && (
        <V style={row}>
          <Button style={{ flex: 1 }} title="Upgrade" sub={fmt(one)} on={g.cash >= one} press={() => act.upgrade(i, 1)} label={"Upgrade " + rooms[i][0] + " for " + fmt(one)} />
          {gap > 1 && <Button style={{ flex: 1 }} quiet title={"To " + at} sub={fmt(step.price)} on={g.cash >= step.price} press={() => act.upgrade(i, gap)} label={"Upgrade to level " + at + " for " + fmt(step.price)} />}
          <Button style={{ flex: 1 }} quiet title={"Most, +" + best.count} sub={fmt(best.price)} on={best.count > 0} press={() => act.upgrade(i, best.count)} label={"Buy " + best.count + " upgrades for " + fmt(best.price)} />
        </V>
      )}
      <V style={{ ...row, ...line, paddingBottom: 0 }}>
        {j >= 0 ? <Face of="helpers" kind={j} size={44} /> : <V style={{ ...mid, width: 44, height: 44, borderRadius: 6, borderWidth: 2, borderStyle: "dashed", borderColor: soft }}><Icon name="fan" size={22} c={soft} /></V>}
        <T style={{ flex: 1 }} n={14}>{j >= 0 ? helpers[j][0] + " works here: " + (Math.round(game.help(g, i) * 100) - 100) + "% faster and dearer" : "No helper here yet"}</T>
        <Button quiet title={j >= 0 ? "Change" : "Send one"} press={() => show("helpers")} />
        <Button quiet title={inside ? "Step back" : "Step in"} press={() => act.look(i, inside ? 1 : 2.3)} />
      </V>
    </V>
  );
}
export function Floors({ g, act, pick }) {
  const n = game.open(g), next = rooms[n];
  return (
    <V>
      {next && (
        <V style={{ ...row, paddingBottom: 10 }}>
          <V style={{ flex: 1 }}>
            <T bold n={17}>{next[0]}</T>
            <T n={14} c={soft}>{next[5]}</T>
          </V>
          <Button title="Build" sub={fmt(next[1])} on={g.cash >= next[1]} press={act.build} label={"Build " + next[0] + " for " + fmt(next[1])} />
        </V>
      )}
      {rooms.slice(0, n).map((r, i) => i).reverse().map((i) => (
        <V key={i} style={{ ...row, ...line, paddingVertical: 6 }}>
          <B press={() => pick(i)} label={rooms[i][0] + ", level " + g.levels[i]} style={{ flex: 1, alignItems: "flex-start", minHeight: 46 }}>
            <T bold>{rooms[i][0]}</T>
            <T n={13} c={i < 4 && game.slowest(g) === i ? red : soft}>
              Level {g.levels[i]}, {rooms[i][3] ? fmt(game.incomeOf(g, i)) + "/s" : fmt(game.rate(g, i) * 60) + " guests/min"}{i < 4 && game.slowest(g) === i ? ", slowest step" : ""}
            </T>
          </B>
          <Button quiet title={fmt(game.cost(g, i))} on={g.levels[i] < MAX && g.cash >= game.cost(g, i)} press={() => act.upgrade(i, 1)} label={"Upgrade " + rooms[i][0] + " for " + fmt(game.cost(g, i))} style={{ minWidth: 92 }} />
        </V>
      ))}
    </V>
  );
}
export function Tea({ g, act }) {
  const [mix, set] = useState([]);
  const id = mix.length === 2 ? pairs.findIndex(([a, b]) => a === Math.min(...mix) && b === Math.max(...mix)) : -1, known = g.known.includes(id), price = game.blendCost(g);
  if (!g.levels[2]) return <T>Open the Leaf Pantry to start blending tea.</T>;
  return (
    <V style={{ gap: 10 }}>
      <T n={14} c={soft}>Mix two leaves. Every blend you discover makes all tea 4% dearer, for good.</T>
      <V style={{ ...row, flexWrap: "wrap" }}>
        {leaves.map(([name, at, color], a) => {
          const have = game.hasLeaf(g, a), on = mix.includes(a);
          return (
            <B key={a} disabled={!have} aria-pressed={on} label={have ? name : name + ", opens with floor " + at} press={() => set(on ? mix.filter((x) => x !== a) : [...mix.slice(-1), a])}
              style={{ ...row, minHeight: 42, paddingHorizontal: 10, borderRadius: 6, borderWidth: 2, borderColor: on ? red : have ? ink : "#b69a80", backgroundColor: on ? "#ffd9a8" : have ? shade : "transparent" }}>
              <V style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: ink, backgroundColor: have ? color : "#d8c4a0" }} />
              <T n={14} c={have ? ink : "#7d6355"}>{have ? name : "Floor " + at}</T>
            </B>
          );
        })}
      </V>
      <Button title={id < 0 ? "Pick two leaves" : known ? blends[id] + ", already known" : "Try this mix"} sub={id >= 0 && !known ? fmt(price) : undefined} on={id >= 0 && !known && g.cash >= price} press={() => act.blend(mix[0], mix[1])} />
      <T bold n={17} accessibilityRole="header">House tea ({g.known.length} of {blends.length} found)</T>
      {!g.known.length && <T n={14} c={soft}>Your first blend becomes the house tea.</T>}
      {[...g.known].reverse().map((b) => (
        <V key={b} style={{ ...row, ...line, paddingVertical: 6 }}>
          <V style={{ flex: 1 }}>
            <T bold>{blends[b]}</T>
            <T n={13} c={soft}>{leaves[pairs[b][0]][0]} and {leaves[pairs[b][1]][0].toLowerCase()}</T>
            <T n={13} c={teal}>{moods[b % 4][0]}: {moods[b % 4][1].toLowerCase()}</T>
          </V>
          <Button quiet title={g.tea === b ? "Pouring" : "Pour"} on={g.tea !== b} press={() => act.pour(b)} label={"Pour " + blends[b]} style={{ minWidth: 88 }} />
        </V>
      ))}
    </V>
  );
}
export function Helpers({ g, act }) {
  const [moving, move] = useState(-1);
  const order = helpers.map((_, j) => j).sort((a, b) => game.hired(g, b) - game.hired(g, a) || helpers[a][2] - helpers[b][2]);
  return (
    <V>
      <T n={14} c={soft} style={{ paddingBottom: 8 }}>A helper speeds up a room and raises its prices. They do best in the room they know, and get better with time.</T>
      {order.map((j) => {
        const [name, what, price, home, says] = helpers[j], has = game.hired(g, j), at = g.helpers[j];
        return (
          <V key={j} style={line}>
            <V style={row}>
              <Face of="helpers" kind={j} dim={!has} />
              <V style={{ flex: 1 }}>
                <T bold>{name}</T>
                <T n={13} c={soft}>{what}, knows the {rooms[home][0]}</T>
                <T n={13} c={has ? teal : soft}>{has ? (at < 0 ? "Resting" : "In the " + rooms[at][0]) + ", skill " + game.skill(g, j) + " of 5" : "“" + says + "”"}</T>
              </V>
              {has ? <Button quiet title={moving === j ? "Done" : "Move"} press={() => move(moving === j ? -1 : j)} label={"Move " + name} /> : <Button title="Hire" sub={fmt(price)} on={g.cash >= price} press={() => act.hire(j)} label={"Hire " + name + " for " + fmt(price)} />}
            </V>
            {moving === j && (
              <V style={{ ...row, flexWrap: "wrap", paddingTop: 8 }}>
                {rooms.slice(0, game.open(g)).map((r, i) => (
                  <Button key={i} quiet title={r[0]} on={at !== i} sub={i === home ? "Knows it best" : game.helperIn(g, i) >= 0 && at !== i ? "Swap with " + helpers[game.helperIn(g, i)][0] : undefined} press={() => { act.assign(j, i); move(-1); }} />
                ))}
              </V>
            )}
          </V>
        );
      })}
    </V>
  );
}
export function Guests({ g }) {
  const here = game.visitors(g);
  return (
    <V>
      <T n={14} c={soft} style={{ paddingBottom: 8 }}>Guests warm to you each time they visit. Every heart raises all prices by 2%. Pouring a guest's favorite blend wins them over three times as fast.</T>
      {guests.map(([name, what, at, fave, says], k) => {
        const honored = game.HONORED.includes(k), met = honored ? g.hearts[k] > 0 : here.includes(k), n = game.friend(g, k), from = n ? BEFRIEND[n - 1] : 0;
        return (
          <V key={k} style={{ ...row, ...line, alignItems: "flex-start" }}>
            <Face kind={k} dim={!met} />
            <V style={{ flex: 1, gap: 2 }}>
              <T bold>{met ? name : "Not met yet"}</T>
              <T n={13} c={soft}>{met ? what : honored ? "Comes by now and then. Offer the tea they ask for." : "Visits when you have " + (at - 1) + " floors"}</T>
              {met && <T n={13}>“{says}”</T>}
              {met && n > 0 && <T n={13} c={teal}>Favorite: {blends[fave]}{g.known.includes(fave) ? "" : " (not found yet)"}</T>}
              {met && (
                <V style={{ ...row, gap: 3 }} accessible accessibilityLabel={n + " of 5 hearts"}>
                  {BEFRIEND.map((_, h) => <Icon key={h} name="heart" size={16} solid={h < n} c={h < n ? red : "#b4917a"} />)}
                  {n < 5 && <Bar label={"Next heart with " + name} style={{ flex: 1, marginLeft: 6 }} color={red} value={(g.hearts[k] - from) / (BEFRIEND[n] - from)} />}
                </V>
              )}
            </V>
          </V>
        );
      })}
    </V>
  );
}
