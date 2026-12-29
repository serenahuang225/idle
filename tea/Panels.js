import {TeaBench} from "./Atelier";
// The sheets that open above the dock.
import React, { useState } from "react";
import { Animated,View as V } from "react-native";
import { B, Bar, Button, Face, Icon, T, fmt, gold, ink, mid, red, row, shade, soft, teal, timeAway } from "./ui";
import { Cup, Custom, FloorSign, Ingredient, SideSign, Sign, Tile } from "./icons";
import { Hearts, Shelf } from "./Journal";
const game = require("./game");
const { met, rares, secrets } = require("./wonders");
const { cards } = require("./culture");
const { places, TIERS, MAX, helpers, guests, leaves, pairs, blends, moods, sideKinds, SIDE_MAX, talents, lessons } = require("./content");
const line = { borderTopWidth: 1.5, borderColor: "#4a242033", paddingVertical: 10 };
const card = { borderWidth: 2, borderColor: ink, borderRadius: 8, padding: 10, backgroundColor: "#ffe9bf", boxShadow: "inset 0 0 0 2px #e3b04e66" };
const wrap = { ...row, flexWrap: "wrap" };
const moodSigns = ["cozy", "bright", "calm", "lucky"];
// Something opens when this many floors are built at a teahouse, so say how to
// get the last of them.
function opener(g, at, h = 0) {
  const p = places[h], name = p.rooms[at - 1][0];
  if (h === g.house) return "Build the " + name;
  return game.levelsIn(g, h).length ? "Build the " + name + " at " + p.name : "Open " + p.name + " and build the " + name;
}
const Head = ({ children, note }) => (
  <V style={{ gap: 2, paddingTop: 4 }}>
    <T bold n={17} accessibilityRole="header">{children}</T>
    {note && <T n={14} c={soft}>{note}</T>}
  </V>
);
const Stat = ({ sign, label, value, warn }) => (
  <V style={{ ...mid, flex: 1, paddingVertical: 6, paddingHorizontal: 2, borderRadius: 7, borderWidth: 1.5, borderColor: warn ? red : "#c9a870", backgroundColor: warn ? "#ffd9c4" : shade }}>
    <Sign name={sign} size={26} />
    <T n={16} bold c={warn ? red : ink}>{value}</T>
    <T n={12} c={soft} style={{ textAlign: "center" }}>{label}</T>
  </V>
);
const percent = (n) => Math.round(n * 100);
const Go = ({ g, to, visit, ...rest }) => { const name = game.place(g).rooms[to][0]; return <Button quiet title="Go there" press={() => visit(to)} label={"Go to " + name} {...rest} />; };
// How full the waiting line is, and what the rating does to prices.
export function Rating({ g, act, visit }) {
  const { rooms } = game.place(g), late = game.behind(g), busy = game.crowded(g), gone = game.leaving(g), wait = game.bellWait(g), rung = game.ringing(g), extra = Math.round((g.stars - 3) * 10), name = rooms[late][0];
  const bellHelps = !busy || !game.crowded({ ...g, bell: g.stamp + game.bellTime(g) * 1000 });
  const news = gone ? "The line is full. About " + Math.max(1, Math.round(gone * 10)) + " in 10 new guests are going home, " + (game.falling(g) ? "and your rating is falling." : "so your rating can't climb.")
    : busy ? "More guests are arriving than the " + name + " can serve, so the line is growing. Your rating is fine until it is full. Then guests go home and it falls."
    : g.line > 0.02 ? "The line is getting shorter. Your rating climbs while there is room in it."
    : g.stars < 5 ? "Everyone gets a cup, so your rating is climbing." : "Everyone gets a cup. This is the best rating there is.";
  return (
    <V style={{ gap: 12 }}>
      <V style={{ ...card, ...mid, gap: 4 }}>
        <V style={{ ...row, gap: 4 }} accessible accessibilityLabel={g.stars.toFixed(1) + " stars out of 5"}>
          {[0, 1, 2, 3, 4].map((n) => {
            const part = Math.max(0, Math.min(1, g.stars - n));
            return <V key={n} style={{ width: 36, height: 36 }}><Sign name="star" size={36} fade />{part > 0 && <V style={{ position: "absolute", left: 0, top: 0, width: 36 * part, height: 36, overflow: "hidden" }}><Sign name="star" size={36} /></V>}</V>;
          })}
        </V>
        <T n={20} bold>{g.stars.toFixed(1)} stars</T>
        <T n={14} c={extra < 0 ? red : teal}>{extra ? (extra > 0 ? "+" : "−") + Math.abs(extra) + "% on all your prices" : "Your prices are normal"}</T>
      </V>
      <V style={{ gap: 5 }}>
        <V style={{ ...row, justifyContent: "space-between" }}><T bold>Guests waiting in line</T><T n={14} bold={!!gone} c={gone ? red : soft}>{gone ? "Full" : percent(g.line) + "% full"}</T></V>
        <Bar label="How full the waiting line is" style={{ height: 14 }} value={g.line} color={gone ? red : busy ? gold : teal} />
        <T n={14} c={gone ? red : ink}>{news}</T>
      </V>
      {busy && (
        <V style={row}>
          <Button style={{ flex: 1 }} title="Upgrade room" sub={name} press={() => visit(late)} label={"Go to " + name} />
          <Button style={{ flex: 1 }} quiet on={!wait && !rung} title="Ring the bell" sub={rung ? "Ringing now" : wait ? "Ready in " + timeAway(wait) : bellHelps ? "Helps clear the line" : "Only slows the rush"} press={act.ring} />
        </V>
      )}
      <T n={13} c={soft}>Three stars means normal prices. Each star above that adds 10%, and each star below takes 10% away. Your rating never falls while you are gone.</T>
    </V>
  );
}
// What a side room gives at a level, in words.
export function sideEffect(g, k, level) {
  const { rooms, sides } = game.place(g), [, floor, , kind] = sides[k], bonus = percent(sideKinds[kind][0] * level);
  // These sentences name floors of the first tower, so put in this one's names.
  return places[0].rooms.reduce((text, r, i) => text.replace(r[0], rooms[i][0]), sideKinds[kind][1](bonus, rooms[floor][0]));
}
const Pips = ({ n, of, label }) => (
  <V style={{ ...row, gap: 3 }} accessible accessibilityLabel={label}>
    {Array.from({ length: of }, (_, i) => <V key={i} style={{ flex: 1, maxWidth: 34, height: 10, borderRadius: 3, borderWidth: 1.5, borderColor: ink, backgroundColor: i < n ? gold : "#e9d3a4" }} />)}
  </V>
);
const states = ["Boarded up", "Patched together", "Lived in", "Good as new", "Lit with lanterns", "Finished in gold"];
export function SideRoom({ g, k, act, back }) {
  const { rooms, sides } = game.place(g), [, floor, , kind] = sides[k], l = g.sides[k], price = game.sideCost(g, k), full = l >= SIDE_MAX, shut = !g.levels[floor];
  return (
    <V style={{ gap: 10 }}>
      <V style={row}>
        <Tile size={60} dim={!l}><SideSign kind={kind} size={46} fade={!l} /></Tile>
        <V style={{ flex: 1, gap: 5 }}>
          <T n={14} c={soft}>A side room of the {rooms[floor][0]}</T>
          <T bold>{states[l]}</T>
          <Pips n={l} of={SIDE_MAX} label={"Level " + l + " of " + SIDE_MAX} />
        </V>
      </V>
      {!!l&&<Button quiet title="Decorate side room" press={()=>act.edit(k+10)}/>}
      <V style={{ ...card, gap: 6 }}>
        <T n={14} c={l ? teal : soft}><T n={14} bold c={l ? teal : soft}>Now: </T>{l ? sideEffect(g, k, l) : "nothing yet. It needs repairs"}.</T>
        {!full && <T n={14}><T n={14} bold>{l ? "Next: " : "Fixed up: "}</T>{sideEffect(g, k, l + 1)}.</T>}
      </V>
      {full ? <T bold c={teal} style={{ textAlign: "center" }}>This room is finished</T>
        : <Button title={l ? "Improve this room" : "Fix up this room"} price={price} cash={g.cash} on={!shut} press={() => act.fix(k)} label={(l ? "Improve " : "Fix up ") + sides[k][0] + " for " + fmt(price)} />}
      <Button quiet title={"Back to the " + rooms[floor][0]} press={back} />
    </V>
  );
}
export function Room({ g, i, act, show, visit, enter, inside, learn }) {
  const page = cards.findIndex((c) => c.house === g.house && c.floor === i), has = game.found(g).includes(page);
  const { rooms, sides, purpose, upgrades } = game.place(g), l = g.levels[i], tier = TIERS.findIndex((n) => l < n), at = TIERS[tier], from = tier > 0 ? TIERS[tier - 1] : 0;
  const late = game.slowest(g), slow = late === i, tea = i < 4, best = game.affordable(g, i), gap = at ? at - l : 0, step = game.bulk(g, i, gap), one = game.cost(g, i), j = game.helperIn(g, i);
  const full = !tea && game.rate(g, i) < game.flow(g);
  // The dock can bring in more guests than the other rooms can serve.
  const busy = i === 1 && game.crowded(g), over = i === 1 && !busy && l < MAX ? [1, gap, best.count].find((n) => n > 0 && game.overrun(g, n)) : 0, next = busy || over ? game.behind(g) : 0;
  return (
    <V style={{ gap: 10 }}>
      <V style={row}>
        <Tile size={46}><FloorSign kind={i} size={36} /></Tile>
        <V style={{ flex: 1, gap: 4 }}>
          <V style={row}>
            <T bold>Level {l}</T>
            <Bar label="Progress to the next big upgrade" style={{ flex: 1 }} value={at ? (l - from) / (at - from) : 1} color={gold} />
            {at ? <T bold>{at}</T> : <Sign name="star" size={20} />}
          </V>
          <T n={13} c={soft}>{at ? "Level " + at + " adds: " + upgrades[i][tier].toLowerCase() + ", and a big boost" : "Fully upgraded"}</T>
        </V>
      </V>
      <Button quiet title="Decorate room" press={()=>act.edit(i)}/>
      {(busy || over > 0) && (
        <V role="note" style={{ ...card, ...row, borderColor: red, backgroundColor: "#ffd9c4", boxShadow: undefined }}>
          <T n={14} style={{ flex: 1 }}>{busy ? "More guests land here than the " + rooms[next][0] + " can serve. Upgrade that room first, or they will leave." : (over === 1 ? "One more upgrade" : "Upgrading to level " + Math.min(MAX, l + over)) + " would bring more guests than the " + rooms[next][0] + " can serve. Upgrade that room first."}</T>
          <Go g={g} to={next} visit={visit} />
        </V>
      )}
      {l < MAX && (
        <V style={row}>
          <Button style={{ flex: 1, paddingHorizontal: 5 }} title="Upgrade" price={one} cash={g.cash} press={() => act.upgrade(i, 1)} label={"Upgrade " + rooms[i][0] + " for " + fmt(one)} />
          {gap > 1 && <Button style={{ flex: 1, paddingHorizontal: 5 }} quiet title={"To level " + at} price={step.price} cash={g.cash} press={() => act.upgrade(i, gap)} label={"Upgrade to level " + at + " for " + fmt(step.price)} />}
          {best.count > 1 && best.count !== gap && <Button style={{ flex: 1, paddingHorizontal: 5 }} quiet title={"Max, +" + best.count} price={best.price} cash={g.cash} press={() => act.upgrade(i, best.count)} label={"Buy " + best.count + " upgrades for " + fmt(best.price)} />}
        </V>
      )}
      {l<MAX&&one>g.cash&&<T c={soft} n={13}>Next upgrade in about {timeAway((one-g.cash)/game.income(g))} at this rate</T>}
      <V style={{ ...row, alignItems: "stretch" }}>
        <Stat sign="serve" label={i === 1 ? "guests let in a minute" : "guests served a minute"} value={fmt(game.rate(g, i) * 60)} warn={(tea && slow) || full} />
        {rooms[i][3] ? <Stat sign="coin" label="paid by each guest" value={fmt(game.fee(g, i))} /> : <Stat sign="coin" label="added to all prices" value={"+" + (l - (i < 2 ? 1 : 0)) + "%"} />}
        {rooms[i][3] ? <Stat sign="earn" label="earned a second" value={fmt(game.incomeOf(g, i))} /> : null}
      </V>
      {tea && slow && !over && <T n={14} c={red}>{i === 1 ? "The other rooms could serve more. Upgrade the dock to bring in more guests." : "Guests are waiting on this room. Upgrade it first to serve more everywhere."}</T>}
      {tea && !slow && !busy && !over && (
        <V style={row}>
          <T n={14} c={soft} style={{ flex: 1 }}>The {rooms[late][0]} is holding everyone up. Upgrade that one next.</T>
          <Go g={g} to={late} visit={visit} />
        </V>
      )}
      {full && <T n={14} c={red}>More guests want in than fit. Upgrade to seat them all.</T>}
      <T n={14} c={soft}>{purpose[i]}</T>
      {i > 0 && (
        <V style={{ ...line, gap: 8, paddingBottom: 0 }}>
          <Head note="Fix them up for extra bonuses.">Side rooms</Head>
          {sides.flatMap((s, k) => (s[1] === i ? [k] : [])).map((k) => (
            <B key={k} press={() => enter(k)} label={sides[k][0] + ", " + (g.sides[k] ? "level " + g.sides[k] : "boarded up")} style={{ ...row, justifyContent: "flex-start", minHeight: 50 }}>
              <Tile size={44} dim={!g.sides[k]}><SideSign kind={sides[k][3]} size={34} fade={!g.sides[k]} /></Tile>
              <V style={{ flex: 1, gap: 2 }}>
                <T bold>{sides[k][0]}</T>
                <T n={13} c={g.sides[k] ? teal : soft}>{g.sides[k] ? sideEffect(g, k, g.sides[k]) : "Boarded up. " + (g.cash >= game.sideCost(g, k) ? "You can fix it now" : "Repairs cost " + fmt(game.sideCost(g, k)))}</T>
              </V>
              {g.sides[k] < SIDE_MAX && g.cash >= game.sideCost(g, k) ? <Sign name="up" size={24} /> : <Icon name="next" size={20} c={soft} />}
            </B>
          ))}
        </V>
      )}
      {page >= 0 && (
        <B disabled={!has} press={() => learn(page)} label={has ? "Culture card: " + cards[page].title : "A culture card waits at level " + game.MENDED} style={{ ...row, ...line, justifyContent: "flex-start", paddingBottom: 0 }}>
          <Tile size={46} dim={!has}><Custom kind={page} size={36} fade={!has} /></Tile>
          <V style={{ flex: 1 }}>
            <T n={14} bold={has} c={has ? ink : soft}>{has ? cards[page].title : "Fully repair this floor, at level " + game.MENDED + ", to find its culture card"}</T>
            {has && <T n={13} c={soft}>Culture card: {cards[page].word}</T>}
          </V>
          {has && (game.unread(g).includes(page) ? <T n={13} bold c={red}>New</T> : <Icon name="next" size={20} c={soft} />)}
        </B>
      )}
      <V style={{ ...row, ...line, paddingBottom: 0 }}>
        {j >= 0 ? <Face of="helpers" kind={j} size={46} /> : <Tile size={46} dim><Sign name="helpers" size={30} fade /></Tile>}
        <T style={{ flex: 1 }} n={14}>{j >= 0 ? helpers[j][0] + " works here: " + (Math.round(game.help(g, i) * 100) - 100) + "% faster and higher prices" : "No helper here. One would make it faster and earn more."}</T>
        <Button quiet title={j >= 0 ? "Change" : "Add"} press={() => show("helpers")} label={j >= 0 ? "Change helper" : "Add a helper"} />
        <Button quiet title={inside ? "Step back" : "Step in"} press={() => act.look(i, inside ? 1 : 2.3)} />
      </V>
    </V>
  );
}
// What building a floor brings: leaves to mix and guests to meet.
function Unlocks({ g, floor, dim }) {
  const at = floor + 1, tea = leaves.flatMap((l, a) => (l[1] === at && (l[3] || 0) === g.house ? [a] : [])), folk = guests.flatMap((p, k) => (p[2] === at && (p[5] || 0) === g.house ? [k] : []));
  if (!tea.length && !folk.length) return null;
  const words = [...tea.map((a) => leaves[a][0].toLowerCase()), folk.length ? folk.length + (folk.length > 1 ? " new guests" : " new guest") : null].filter(Boolean);
  return (
    <V style={{ ...wrap, gap: 5 }}>
      {tea.map((a) => <Ingredient key={"t" + a} kind={a} size={24} fade={dim} />)}
      {folk.length > 0 && <Sign name="guests" size={24} fade={dim} />}
      <T n={13} c={dim ? soft : teal} style={{ flexShrink: 1 }}>Unlocks {words.join(", ")}</T>
    </V>
  );
}
// Compare the added income per coin, avoiding dock upgrades that would turn guests away.
function pickUpgrade(g){
 const now=game.income(g)
 let best=-1,top=0
 g.levels.forEach((l,i)=>{
 if(!l||l===MAX||g.cash<game.cost(g,i)||i===1&&game.overrun(g))return
 const gain=(game.income(game.upgrade(g,i))-now)/game.cost(g,i)
 if(gain>top){best=i;top=gain}
 })
 return best
}
function Nudge({still}){
 const anim=React.useRef(new Animated.Value(0)).current
 React.useEffect(()=>{
 if(still)return
 const bounce=Animated.loop(Animated.sequence([0,4].map(toValue=>Animated.timing(anim,{toValue,duration:540,useNativeDriver:false}))))
 bounce.start();return ()=>bounce.stop()
 },[still,anim])
 return <Animated.View style={{transform:[{translateX:anim}]}}><T n={12} bold c={teal}>Best return  →</T></Animated.View>
}
export function Floors({ g, act, pick, show }) {
  const { rooms, purpose, name, land } = game.place(g), n = game.open(g), next = rooms[n], late = game.slowest(g), best=pickUpgrade(g);
  return (
    <V>
      <B label={"Your teahouses. You are at " + name} press={() => show("travel")} style={{ ...row, justifyContent: "flex-start", minHeight: 52, marginBottom: 10 }}>
        <Tile size={46}><Sign name={"house" + g.house} size={38} /></Tile>
        <V style={{ flex: 1 }}><T n={13} c={soft}>{land}</T><T bold>{name}</T></V>
        <T n={13} c={soft}>All teahouses</T>
        <Icon name="next" size={20} c={soft} />
      </B>
      <V style={{...row,marginBottom:10}}><Button style={{flex:1}} quiet title="Decorate" press={()=>act.edit(1)}/><Button style={{flex:1}} quiet title="Local events" press={()=>show("events")}/></V>
      {next && (
        <V style={{ ...card, gap: 8, marginBottom: 12 }}>
          <V style={row}>
            <Tile size={54}><FloorSign kind={n} size={42} /></Tile>
            <V style={{ flex: 1 }}>
              <T n={13} c={red} bold>Next floor{g.cash<next[1]?" · about "+timeAway((next[1]-g.cash)/game.income(g)):""}</T>
              <T bold n={18}>{next[0]}</T>
              <T n={14} c={soft}>{purpose[n]}</T>
            </V>
          </V>
          <Unlocks g={g} floor={n} />
          {g.cash < next[1] && <Bar label={"Saving for " + next[0]} value={g.cash / next[1]} color={gold} />}
          <Button title={"Build for " + fmt(next[1])} sub={g.cash < next[1] ? "Need " + fmt(next[1] - g.cash) + " more" : undefined} on={g.cash >= next[1]} press={act.build} label={"Build " + next[0] + " for " + fmt(next[1])} />
        </V>
      )}
      <Head note="Tap a floor to look inside.">Your floors</Head>
      <V style={{ height: 8 }} />
      {rooms.slice(0, n).map((r, i) => i).reverse().map((i) => (
        <V key={i} style={{ ...row, ...line, paddingVertical: 6 }}>
          <B press={() => pick(i)} label={rooms[i][0] + ", level " + g.levels[i]} style={{ ...row, flex: 1, justifyContent: "flex-start", minHeight: 48 }}>
            <Tile size={44}><FloorSign kind={i} size={34} /></Tile>
            <V style={{ flex: 1 }}>
              <T bold>{rooms[i][0]}</T>
              {best===i&&<Nudge still={g.still}/>}
              <T n={13} c={late === i ? red : soft}>Level {g.levels[i]}, {late === i ? "guests are waiting here" : rooms[i][3] ? "earns " + fmt(game.incomeOf(g, i)) + " a second" : "helps every floor"}</T>
            </V>
          </B>
          {g.levels[i] < MAX ? <Button quiet={best!==i} title="Upgrade" price={game.cost(g, i)} cash={g.cash} press={() => act.upgrade(i, 1)} label={"Upgrade " + rooms[i][0] + " for " + fmt(game.cost(g, i))} style={{ minWidth: 104, paddingHorizontal: 6 }} /> : <Sign name="star" size={30} />}
        </V>
      ))}
      {n + 1 < rooms.length && <Head note="Floors are built in order, from the bottom up.">Still to come</Head>}
      <V style={{ height: 8 }} />
      {rooms.slice(n + 1).map((r, k) => (
        <V key={r[0]} style={{ ...row, ...line }}>
          <Tile size={44} dim><FloorSign kind={n + 1 + k} size={34} fade /></Tile>
          <V style={{ flex: 1, gap: 2 }}>
            <T bold c={soft}>{r[0]}</T>
            <Unlocks g={g} floor={n + 1 + k} dim />
          </V>
          <V style={{ ...row, gap: 4 }}><Sign name="lock" size={18} /><T n={14} c={soft}>{fmt(r[1])}</T></V>
        </V>
      ))}
    </V>
  );
}
const Slot = ({ kind }) => (
  <V style={{ ...mid, flex: 1, minHeight: 78, borderRadius: 8, borderWidth: 2, borderStyle: kind == null ? "dashed" : "solid", borderColor: kind == null ? "#a58b78" : ink, backgroundColor: kind == null ? "#fff8e6" : "#ffe6b4", padding: 4 }}>
    {kind == null ? <T n={26} c="#a58b78">?</T> : <Ingredient kind={kind} size={46} />}
    <T n={12} c={kind == null ? soft : ink} style={{ textAlign: "center" }}>{kind == null ? "Pick one" : leaves[kind][0]}</T>
  </V>
);
const Effect = ({ id }) => (
  <V style={{ ...row, gap: 6 }}>
    <Sign name={moodSigns[id % 4]} size={24} />
    <T n={14} c={teal} style={{ flex: 1 }}><T n={14} bold c={teal}>{moods[id % 4][0]}.</T> {moods[id % 4][2](percent(game.moodOf(id)))}</T>
  </V>
);
function Mixing({ g, act, mix, set, collect }) {
  const pair = [...mix].sort((a, b) => a - b), id = mix.length === 2 ? pairs.findIndex(([a, b]) => a === pair[0] && b === pair[1]) : -1, known = g.known.includes(id), price = game.blendCost(g);
  const fresh = (a) => mix.length === 1 && !mix.includes(a) && !g.known.includes(pairs.findIndex(([x, y]) => x === Math.min(a, mix[0]) && y === Math.max(a, mix[0])));
  const ready = leaves.flatMap((_, a) => (game.hasLeaf(g, a) ? [a] : [])), shut = leaves.flatMap((_, a) => (game.hasLeaf(g, a) ? [] : [a]));
  return (
    <V style={{ gap: 10 }}>
      <T n={14}>Put two ingredients together to find a new tea. Each new tea <T n={14} bold>raises all your prices</T> for good, and rarer ingredients raise them more.</T>
      <V style={row}>
        <Slot kind={mix[0]} />
        <T n={22} bold c={soft}>+</T>
        <Slot kind={mix[1]} />
        <T n={22} bold c={soft}>=</T>
        <V style={{ ...mid, flex: 1.1 }}>
          <Cup id={Math.max(0, id)} size={62} mystery={!known} />
          <T n={12} bold={known} style={{ textAlign: "center" }}>{known ? blends[id] : id >= 0 ? "New! +" + percent(game.worth(id)) + "%" : "Your tea"}</T>
        </V>
      </V>
      {known ? <Button quiet title="You already found this one" sub="See it in your teas" press={() => collect(id)} />
        : id < 0 ? <Button title={mix.length ? "Now pick one more" : "Pick two ingredients below"} sub={mix.length ? "New means you have not made that tea yet" : undefined} on={false} />
          : <Button title="Mix this tea" price={price} cash={g.cash} press={() => act.blend(pair[0], pair[1])} label={"Mix this tea for " + fmt(price)} />}
      <Head>Your ingredients</Head>
      <V style={{ ...wrap, gap: 6 }}>
        {ready.map((a) => {
          const on = mix.includes(a);
          return (
            <B key={a} aria-pressed={on} label={leaves[a][0]} press={() => set(on ? mix.filter((x) => x !== a) : [...mix.slice(-1), a])}
              style={{ width: "23%", minHeight: 82, borderRadius: 8, borderWidth: on ? 3 : 2, borderColor: on ? red : ink, backgroundColor: on ? "#ffd9a8" : shade, padding: 4, boxShadow: on ? undefined : "0 3px 0 #c9a870" }}>
              <Ingredient kind={a} size={42} />
              <T n={12} bold={on} style={{ textAlign: "center" }}>{leaves[a][0]}</T>
              {fresh(a) && <V style={{ position: "absolute", top: -5, right: -4, backgroundColor: red, borderRadius: 6, paddingHorizontal: 5 }}><T n={11} bold c="#fff6de">New</T></V>}
            </B>
          );
        })}
      </V>
      {shut.length > 0 && <Head note="New floors bring new ingredients.">Locked ingredients</Head>}
      {shut.map((a) => (
        <V key={a} style={row}>
          <Tile size={44} dim><Ingredient kind={a} size={32} fade /></Tile>
          <V style={{ flex: 1 }}>
            <T bold c={soft}>{leaves[a][0]}</T>
            <T n={13} c={soft}>{opener(g, leaves[a][1], leaves[a][3])} to unlock</T>
          </V>
          <Sign name="lock" size={22} />
        </V>
      ))}
    </V>
  );
}
function Collection({ g, act, picked, pick, brew }) {
  const id = picked ?? (g.tea >= 0 ? g.tea : 0), known = g.known.includes(id), can = game.canBlend(g, id), [a, b] = pairs[id], fan = guests.findIndex((p, k) => p[3] === id && game.friend(g, k) > 0);
  const missing = [a, b].filter((x) => !game.hasLeaf(g, x)).pop();
  return (
    <V style={{ gap: 10 }}>
      <T n={14}>Your house pours one tea at a time. Each tea has its own bonus, so pick the one that helps you most.</T>
      <V style={{ ...card, gap: 8 }}>
        <V style={row}>
          <Cup id={id} size={72} mystery={!known} />
          <V style={{ flex: 1, gap: 3 }}>
            <T bold n={18}>{known ? blends[id] : "Not found yet"}</T>
            {known ? <V style={{ ...wrap, gap: 4 }}><Ingredient kind={a} size={22} /><T n={13} c={soft}>{leaves[a][0]}</T><Ingredient kind={b} size={22} /><T n={13} c={soft}>{leaves[b][0]}</T></V>
              : <T n={14} c={soft}>{can ? "You have both ingredients. Try some new pairs to find it." : opener(g, leaves[missing][1], leaves[missing][3]) + " for the missing ingredient."}</T>}
            <T n={13} c={known ? teal : soft}>{known ? "Raises" : "Will raise"} all prices by {percent(game.worth(id))}%</T>
            {known && fan >= 0 && <T n={13} c={soft}>{guests[fan][0]}'s favorite</T>}
          </V>
        </V>
        {known && <Effect id={id} />}
        {known ? <Button title={g.tea === id ? "Pouring now" : "Pour this tea"} on={g.tea !== id} press={() => act.pour(id)} label={g.tea === id ? "Pouring " + blends[id] : "Pour " + blends[id]} /> : can ? <Button quiet title="Go and mix" press={brew} /> : null}
      </V>
      <Head>{g.known.length} of {blends.length} teas found</Head>
      <V style={{ ...wrap, gap: 6 }}>
        {blends.map((name, k) => {
          const has = g.known.includes(k), on = k === id;
          return (
            <B key={k} aria-pressed={on} label={has ? name : "Tea " + (k + 1) + ", not found"} press={() => pick(k)}
              style={{ width: "23%", minHeight: 84, borderRadius: 8, borderWidth: on ? 3 : 1.5, borderColor: on ? red : has ? ink : "#c9a870", backgroundColor: has ? "#ffe6b4" : "transparent", padding: 3 }}>
              <Cup id={k} size={44} mystery={!has} />
              <T n={11} c={has ? ink : soft} lines={2} style={{ textAlign: "center" }}>{has ? name : game.canBlend(g, k) ? "Ready to find" : "Locked"}</T>
              {g.tea === k && <V style={{ position: "absolute", top: -5, right: -4, backgroundColor: teal, borderRadius: 6, paddingHorizontal: 5 }}><T n={11} bold c="#fff6de">Pouring</T></V>}
            </B>
          );
        })}
      </V>
    </V>
  );
}
// `wish` is a blend somebody asked for: its two leaves start in the slots.
export function Tea({ g, act, show, wish }) {
  const [page, turn] = useState("mix"), [mix, set] = useState(wish >= 0 && game.canBlend(g, wish) ? pairs[wish] : []), [picked, pick] = useState(null);
  const { rooms } = game.place(g);
  if (!leaves.some((_, a) => game.hasLeaf(g, a))) return (
    <V style={{ ...mid, gap: 10 }}>
      <Tile size={84} dim><FloorSign kind={2} size={64} fade /></Tile>
      <T bold n={18} style={{ textAlign: "center" }}>Build the Leaf Pantry to mix tea</T>
      <T n={14} c={soft} style={{ textAlign: "center" }}>It is your next floor and costs {fmt(rooms[2][1])}. Then you can put ingredients together to make dozens of different teas.</T>
      <Bar label="Saving for the Leaf Pantry" value={g.cash / rooms[2][1]} color={gold} style={{ alignSelf: "stretch" }} />
      <Button title="Go to Floors" press={() => show("floors")} />
    </V>
  );
  return (
    <V style={{ gap: 12 }}>
      <V role="tablist" style={{ ...row, gap: 0, borderWidth: 2, borderColor: ink, borderRadius: 8, overflow: "hidden", backgroundColor: shade }}>
        {[["mix", "Mix a tea"], ["mine", "Your teas"],["brew","Brew"]].map(([k, name]) => (
          <B key={k} role="tab" aria-selected={page === k} label={name} press={() => turn(k)} style={{ flexGrow: 1, flexShrink: 1, paddingHorizontal: 6, minHeight: 44, backgroundColor: page === k ? red : "transparent" }}>
            <T bold lines={1} c={page === k ? "#fff6de" : ink}>{name}{k === "mine" ? " (" + g.known.length + ")" : ""}</T>
          </B>
        ))}
      </V>
      {page==="brew"?<TeaBench g={g} act={act}/>:page === "mix" ? <Mixing g={g} act={act} mix={mix} set={set} collect={(id) => { pick(id); turn("mine"); }} /> : <Collection g={g} act={act} picked={picked} pick={pick} brew={() => { set([]); turn("mix"); }} />}
    </V>
  );
}
// Training, and the two talents a helper learns along the way.
function Training({ g, j, act }) {
  const l = g.trained[j], full = l >= game.TRAIN_MAX, price = game.trainCost(g, j);
  return (
    <V style={{ ...card, gap: 8, marginTop: 8 }}>
      <V style={row}>
        <V style={{ flex: 1, gap: 4 }}>
          <T bold>Level {l} of {game.TRAIN_MAX}</T>
          <Pips n={l} of={game.TRAIN_MAX} label={"Level " + l + " of " + game.TRAIN_MAX} />
        </V>
        {full ? <Sign name="star" size={30} /> : <Button title="Train" price={price} cash={g.cash} press={() => act.train(j)} label={"Train " + helpers[j][0] + " for " + fmt(price)} style={{ minWidth: 108, paddingHorizontal: 6 }} />}
      </V>
      {!full && <T n={13} c={soft}>Each level makes their room 5% faster and 5% better paid.</T>}
      {lessons[j].map((t, n) => {
        const has = l >= 5 * (n + 1);
        return <V key={t} style={{ ...row, gap: 6 }}><Sign name={has ? "star" : "lock"} size={20} fade={!has} /><T n={13} c={has ? teal : soft} style={{ flex: 1 }}><T n={13} bold c={has ? teal : soft}>{has ? "" : "Level " + 5 * (n + 1) + ": "}{talents[t][0]}.</T> {talents[t][1]}</T></V>;
      })}
    </V>
  );
}
export function Helpers({ g, act }) {
  const { rooms } = game.place(g);
  const [moving, move] = useState(-1), [taught, teach] = useState(-1);
  const order = helpers.map((_, j) => j).sort((a, b) => game.hired(g, b) - game.hired(g, a) || helpers[a][2] - helpers[b][2]);
  return (
    <V>
      <T n={14} style={{ paddingBottom: 8 }}>Put a helper in a room and it <T n={14} bold>serves faster and charges more</T>. Each one works best in their favorite room, and improves the longer they work.</T>
      {order.map((j) => {
        const [name, what, price, home, says] = helpers[j], has = game.hired(g, j), post = game.post(g, j), at = post?.house === g.house ? post.room : -1, away = post && post.house !== g.house, skill = game.skill(g, j);
        return (
          <V key={j} style={line}>
            <V style={row}>
              <B label={"Visit "+name} disabled={!has||away||at<0} press={()=>act.helper(j)}><Face of="helpers" kind={j} dim={!has} />{has&&!away&&at>=0&&<T n={12} c={red}>Visit</T>}</B>
              <V style={{ flex: 1, gap: 2 }}>
                <T bold>{name}<T n={13} c={soft}>  {what}</T></T>
                <V style={{ ...row, gap: 4 }}><FloorSign kind={home} size={20} /><T n={13} c={soft} style={{ flex: 1 }}>Best in the {rooms[home][0]}{g.levels[home] ? "" : " (not built yet)"}</T></V>
                {has ? <T n={13} c={post ? teal : red}>{away ? "Working in the " + places[post.house].rooms[post.room][0] + " at " + places[post.house].name : at < 0 ? "Not working. Give them a room." : "Working in the " + rooms[at][0] + ", +" + (Math.round(game.help(g, at) * 100) - 100) + "%"}</T> : <T n={13} c={soft}>“{says}”</T>}
                {has && <V style={{ ...row, gap: 1 }} accessible accessibilityLabel={"Experience " + skill + " of 5"}>{[1, 2, 3, 4, 5].map((s) => <Sign key={s} name="star" size={16} fade={s > skill} />)}</V>}
              </V>
              {has ? (
                <V style={{ gap: 6 }}>
                  <Button quiet={g.trained[j] >= game.TRAIN_MAX || g.cash < game.trainCost(g, j)} title="Train" sub={"Level " + g.trained[j]} press={() => { teach(taught === j ? -1 : j); move(-1); }} label={"Train " + name + ", level " + g.trained[j]} style={{ minHeight: 44 }} />
                  <Button quiet title={moving === j ? "Done" : "Move"} press={() => { move(moving === j ? -1 : j); teach(-1); }} label={"Move " + name} style={{ minHeight: 44 }} />
                </V>
              ) : null}
            </V>
            {!has && <Button title="Hire" price={price} cash={g.cash} press={() => act.hire(j)} label={"Hire " + name + " for " + fmt(price)} style={{ marginTop: 8 }} />}
            {has && taught === j && <Training g={g} j={j} act={act} />}
            {moving === j && (
              <V style={{ ...wrap, paddingTop: 8 }}>
                <T n={14} c={soft} style={{ width: "100%" }}>Where should {name} work{away ? " here" : ""}?</T>
                {rooms.slice(0, game.open(g)).map((r, i) => (
                  <Button key={i} quiet title={r[0]} on={at !== i} sub={at === i ? "Here now" : i === home ? "Favorite room" : game.helperIn(g, i) >= 0 ? "Swap with " + helpers[game.helperIn(g, i)][0] : undefined} press={() => { act.assign(j, i); move(-1); }} />
                ))}
              </V>
            )}
          </V>
        );
      })}
    </V>
  );
}
export function Guests({ g, book, meet, culture, rare }) {
  const fresh = game.unread(g).length;
  const here = game.visitors(g), list = guests.map((_, k) => k).sort((a, b) => game.asks(g, b) - game.asks(g, a));
  return (
    <V>
      <Shelf g={g} pick={meet} />
      <Button quiet title="Guest book" sub={met(g) + " of " + rares.length + " rare guests, " + g.wonders.secrets.length + " of " + secrets.length + " secrets"} label={"Guest book. " + met(g) + " of " + rares.length + " rare guests met"} press={rare} style={{ marginBottom: 10 }} />
      <V style={{ ...row, alignItems: "stretch", marginBottom: 12 }}>
        <Button quiet title="Memory book" label="Open the memory book" press={book} style={{ flex: 1 }} />
        <Button quiet title="Culture cards" sub={fresh ? fresh + " new" : game.found(g).length + " of " + cards.length} label={"Culture cards, " + game.found(g).length + " of " + cards.length + " found" + (fresh ? ", " + fresh + " new" : "")} press={culture} style={{ flex: 1 }} />
      </V>
      <T n={14} style={{ paddingBottom: 8 }}>Guests fill their hearts as they keep visiting. <T n={14} bold>Every heart raises all your prices by 2%.</T> Tap a guest to hear their story.</T>
      {list.map((k) => {
        const [name, what, at, fave, , home] = guests[k], honored = game.HONORED.includes(k), met = honored ? g.hearts[k] > 0 : here.includes(k), n = game.friend(g, k), found = g.known.includes(fave), asks = game.asks(g, k);
        if (!met) return (
          <V key={k} style={{ ...row, ...line }}>
            <V><Face kind={k} dim size={46} /><V style={{ position: "absolute", right: -5, bottom: -5 }}><Sign name="lock" size={20} /></V></V>
            <V style={{ flex: 1, gap: 2 }}>
              <T bold c={soft}>{honored ? "Honored guest" : "A new guest"}</T>
              <T n={13} c={soft}>{honored ? "Drops by now and then once the Grand Tea Hall is built. Pour the tea they ask for." : opener(g, at, home) + " to meet them"}</T>
            </V>
          </V>
        );
        return (
          <B key={k} label={name + ", " + n + " of 5 hearts" + (asks ? ", asks a favor" : "")} press={() => meet(k)} style={{ ...row, ...line, justifyContent: "flex-start", alignItems: "center" }}>
            <Face kind={k} />
            <V style={{ flex: 1, gap: 3 }}>
              <T bold>{name}<T n={13} c={soft}>  {what}</T></T>
              {asks ? <T n={13} bold c={red}>{game.granted(g, k) ? "You did what they asked. Tell them!" : "Asks a favor"}</T>
                : n > 0 ? <V style={{ ...row, gap: 5 }}><Cup id={fave} size={22} mystery={!found} /><T n={13} c={teal} style={{ flex: 1 }} lines={1}>{g.tea === fave ? "Loves the tea you are pouring" : "Favorite: " + blends[fave]}</T></V>
                  : <T n={13} c={soft}>Earn one heart to learn their favorite tea</T>}
              <Hearts g={g} k={k} />
            </V>
            <Icon name="next" size={20} c={soft} />
          </B>
        );
      })}
    </V>
  );
}
