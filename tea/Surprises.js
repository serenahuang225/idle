// Screens for the surprises: the opening, the first repair, the guest book, rare
// guests and what happened while you were away. The rules are in wonders.js.
import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, View as V, useWindowDimensions } from "react-native";
import { Sign, Tile } from "./icons";
import { B, Button, Coin, Dialog, Face, Paper, T, fmt, gold, ink, mid, paper, red, row, shade, soft, teal, timeAway } from "./ui";
const game = require("./game");
const wonders = require("./wonders");
const { guests, places } = require("./content");
const card = { borderWidth: 2, borderColor: ink, borderRadius: 8, padding: 10, backgroundColor: "#ffe9bf", boxShadow: "inset 0 0 0 2px #e3b04e66" };
const center = { textAlign: "center" };
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = ([m, d]) => months[m - 1] + " " + d;
// Fades something in, once, after `wait` milliseconds.
function Arrive({ wait = 0, still, children, style }) {
  const [v] = useState(() => new Animated.Value(still ? 1 : 0));
  useEffect(() => {
    if (still) return;
    const run = Animated.timing(v, { toValue: 1, delay: wait, duration: 420, useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, []);
  return <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }, style]}>{children}</Animated.View>;
}
// The first thing anyone sees: a dark tower, one lantern and one thing to do.
export function Opening({ lit, light, skip, bottom, still }) {
  return (
    <V pointerEvents="box-none" style={{ position: "absolute", left: 16, right: 16, bottom: bottom + 14, alignItems: "center" }}>
      {!lit ? (
        <Arrive wait={500} still={still} style={{ width: "100%", maxWidth: 420 }}>
          <Paper style={{ padding: 18, gap: 12 }}>
            <T n={25} bold c={red} accessibilityRole="header" style={center}>Restore the teahouse</T>
            <T n={16} style={center}>It has stood in the fog for years. The spirits still pass by, looking for a light.</T>
            <Button title="Light the lantern" press={light} style={{ minHeight: 54 }} />
          </Paper>
        </Arrive>
      ) : <V style={{ alignSelf: "flex-end" }}><Button quiet title="Skip" press={skip} /></V>}
    </V>
  );
}
// Before and after, kept from the very first room you put right.
export function Repair({ shot, name, keep, close, full }) {
  const { height } = useWindowDimensions();
  return (
    <Dialog title="Your first room restored">
      <Image source={{ uri: shot.uri }} accessibilityLabel={"The " + name + " before and after"} resizeMode="contain" style={{ width: "100%", maxHeight: Math.min(420, height * 0.46), aspectRatio: shot.width / shot.height, alignSelf: "center" }} />
      <T n={15} style={center}>{full ? "Your memory book is full, so this one can't be added." : "Keep it in your memory book, where you can save it or share it."}</T>
      {!full && <Button title="Keep the picture" press={keep} />}
      <Button quiet title="Carry on" press={close} />
    </Dialog>
  );
}
// Meeting a rare guest.
export function Caller({ g, press, close }) {
  const at = wonders.present(g);
  if (!at) return null;
  const [name, what, , says, story] = wonders.rares[at.kind], first = !g.wonders.rare[at.kind];
  return (
    <Dialog title={name}>
      <V style={mid}><Face of="rares" kind={at.kind} size={132} /></V>
      <T n={14} c={soft} style={center}>{what}{first ? ", new to your guest book" : ", visit " + (g.wonders.rare[at.kind] + 1)}</T>
      <T n={17} style={center}>“{says}”</T>
      {first && <T n={15} style={center}>{story}</T>}
      <Button title={first ? "Welcome them in" : "Welcome back"} press={press} />
      <Button quiet title="In a moment" press={close} />
    </Dialog>
  );
}
// Who came by while you were gone, what they did, and what they paid.
export function Away({ away, still, close }) {
  const { list, clue } = away.visits;
  return (
    <Dialog title="While you were away" foot={
      <V style={{ gap: 10 }}>
        <V style={{ ...row, justifyContent: "center" }}><Coin size={32} /><T n={28} bold>{fmt(away.cash)}</T></V>
        <Button title="Thank you" press={close} />
      </V>
    }>
      <T n={14} c={soft} style={center}>{timeAway(away.seconds)}{away.seconds > game.AWAY ? ". The house earns for up to 8 hours." : ""}</T>
      <V style={{ gap: 8 }}>
        {list.map((v, i) => (
          <Arrive key={v.kind} wait={250 + i * 650} still={still} style={{ ...row, ...card, padding: 8 }}>
            <Face kind={v.kind} size={52} />
            <T n={14} style={{ flex: 1 }}>{v.text}</T>
            <V style={mid}><Coin size={18} /><T n={13} bold>{fmt(v.cash)}</T></V>
          </Arrive>
        ))}
        {clue >= 0 && (
          <Arrive wait={250 + list.length * 650} still={still} style={{ ...row, ...card, padding: 8, backgroundColor: "#ddd3ea" }}>
            <Face of="shades" kind={clue} size={52} />
            <T n={14} style={{ flex: 1 }}>{wonders.rares[clue][5]} You just missed somebody.</T>
          </Arrive>
        )}
      </V>
      {away.others.map((x) => <V key={x.h} style={{ ...row, justifyContent: "center" }}><Sign name={"house" + x.h} size={24} /><T n={14} c={soft}>{places[x.h].name} made {fmt(x.cash)}</T></V>)}
    </Dialog>
  );
}
const Entry = ({ picture, title, text, note, done }) => (
  <V style={{ ...row, ...card, alignItems: "flex-start", ...(done ? {} : { backgroundColor: "#ead9b4", boxShadow: undefined }) }}>
    {picture}
    <V style={{ flex: 1, gap: 2 }}>
      <T bold c={done ? ink : soft}>{title}</T>
      <T n={14} c={done ? ink : soft}>{text}</T>
      {!!note && <T n={13} bold c={teal}>{note}</T>}
    </V>
  </V>
);
const pages = [["rare", "Guests"], ["secrets", "Secrets"], ["sky", "Sky"], ["year", "Seasons"]];
export function GuestBook({ g, act, page, turn, reader }) {
  const w = g.wonders, now = wonders.feast(g), visiting = wonders.present(g);
  return (
    <V style={{ gap: 10 }}>
      <V role="tablist" style={{ ...row, gap: 0, borderWidth: 2, borderColor: ink, borderRadius: 8, overflow: "hidden", backgroundColor: shade }}>
        {pages.map(([k, name]) => (
          <B key={k} role="tab" aria-selected={page === k} label={name} press={() => turn(k)} style={{ flex: 1, minHeight: 44, backgroundColor: page === k ? red : "transparent" }}>
            <T n={14} bold lines={1} c={page === k ? "#fff6de" : ink}>{name}</T>
          </B>
        ))}
      </V>
      {page === "rare" && (
        <>
          <T n={14}>Some guests come only when things are just right. <T n={14} bold>You have met {wonders.met(g)} of {wonders.rares.length}.</T></T>
          {wonders.rares.map(([name, what, hint, , story], k) => {
            const n = w.rare[k], here = visiting?.kind === k;
            return <Entry key={k} done={n > 0} picture={<Face of={n ? "rares" : "shades"} kind={k} size={62} />} title={n ? name : "Somebody new"} text={n ? what + ". " + story : hint} note={here ? "Here now, in the " + game.place(g).rooms[visiting.room][0] : n ? n + (n === 1 ? " visit" : " visits") : ""} />;
          })}
        </>
      )}
      {page === "secrets" && (
        <>
          <T n={14}>Small things around the house answer if you touch them. <T n={14} bold>You have found {w.secrets.length} of {wonders.secrets.length}.</T></T>
          {wonders.secrets.map(([name, hint, room, found], id) => {
            const has = w.secrets.includes(id), open = room == null || !!g.levels[room];
            return (
              <V key={id} style={{ gap: 6 }}>
                <Entry done={has} picture={<Tile size={52} dim={!has}><Sign name={has ? "star" : "lock"} size={36} fade={!has} /></Tile>} title={has ? name : "A secret"} text={has ? found : open ? hint : "Somewhere you have not opened yet."} />
                {/* The scene can't be explored with a screen reader, so these are pressed here. */}
                {reader && !has && room != null && open && <Button quiet title="Look closer" label={"Look closer: " + hint} press={() => act.secret(id)} />}
              </V>
            );
          })}
        </>
      )}
      {page === "sky" && (
        <>
          <T n={14}>Every so often the sky puts on a show. It lasts less than a minute, and it always comes round again.</T>
          {wonders.moments.map(([name, text], k) => <Entry key={k} done={w.moments[k] > 0} picture={<Tile size={52} dim={!w.moments[k]}><Sign name={["bright", "calm", "whale"][k]} size={36} fade={!w.moments[k]} /></Tile>} title={w.moments[k] ? name : "Not seen yet"} text={w.moments[k] ? text : ["Look up around dusk.", "Look up in the middle of the night.", "Look up when the day is turning."][k]} note={w.moments[k] ? "Watched " + (w.moments[k] === 1 ? "once" : w.moments[k] + " times") : ""} />)}
          {w.perfect > 0 && <T n={14} c={teal} bold style={center}>{w.perfect} perfect {w.perfect === 1 ? "cup" : "cups"} made by hand</T>}
        </>
      )}
      {page === "year" && (
        <>
          <T n={14}>Six small celebrations come round every year. Do one thing a day, on any seven days. If you run out of days, the rest wait for next year.</T>
          {[...wonders.feasts.keys()].sort((a, b) => (b === now) - (a === now)).map((k) => {
            const [name, from, to, step, text] = wonders.feasts[k], f = w.feasts[k], on = k === now, full = wonders.feasted(g, k);
            return (
              <V key={k} style={{ ...card, gap: 8, ...(on ? {} : { backgroundColor: "#ead9b4", boxShadow: undefined }) }}>
                <V style={row}>
                  <V style={{ flex: 1, gap: 2 }}><T bold c={on ? red : ink}>{name}</T><T n={13} c={soft}>{date(from)} to {date(to)}</T></V>
                  {f.done > 0 && <V style={{ ...row, gap: 2 }} accessible accessibilityLabel={"Finished " + f.done + (f.done === 1 ? " time" : " times")}><Sign name="star" size={22} /><T bold>{f.done}</T></V>}
                </V>
                <T n={14}>{text}</T>
                {(on || f.n > 0) && (
                  <V style={{ ...row, gap: 4 }} accessible accessibilityLabel={(full ? wonders.STEPS : f.n) + " of " + wonders.STEPS + " days"}>
                    {Array.from({ length: wonders.STEPS }, (_, i) => <V key={i} style={{ flex: 1, height: 11, borderRadius: 4, borderWidth: 1.5, borderColor: ink, backgroundColor: full || i < f.n ? gold : paper }} />)}
                  </V>
                )}
                {on && (full ? <T n={14} bold c={teal}>Finished for this year. See you next time.</T> : <Button title={step} on={wonders.canJoin(g)} sub={wonders.canJoin(g) ? "Day " + (f.n + 1) + " of " + wonders.STEPS : "Done for today"} press={act.celebrate} />)}
              </V>
            );
          })}
        </>
      )}
    </V>
  );
}
