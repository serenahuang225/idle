import React, { useEffect, useRef, useState } from "react";
import { registerRootComponent } from "expo";
import { AccessibilityInfo, AppState, Platform, ScrollView, StatusBar, View as V, useWindowDimensions } from "react-native";
import { useAudioPlayer } from "expo-audio";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import Storage from "@react-native-async-storage/async-storage";
import Scene from "./Scene";
import ErrorBoundary from "./ErrorBoundary";
import useMusic from "./music";
import { Floors, Guests, Helpers, Room, Tea } from "./Panels";
import { B, Bar, Button, Coin, Dialog, Face, Icon, Paper, T, fill, fmt, gold, ink, mid, paper, red, row, shade, soft, timeAway, useBack } from "./ui";
const game = require("./game");
const { rooms, helpers, guests, blends, leaves, pairs, upgrades } = require("./content");
const { loadSave, writeSave } = require("./save");
const web = Platform.OS === "web";
// Everything the player decides. advance() keeps these references unchanged.
const choices = (g) => [g.levels, g.helpers, g.known, g.tea, g.goal, g.bells, g.honored, g.events, g.sound, g.music, g.haptics, g.still];
const same = (a, b) => a.every((v, i) => v === b[i]);
const tabs = [["floors", "tower", "Floors"], ["tea", "tea", "Tea"], ["helpers", "fan", "Helpers"], ["guests", "book", "Guests"]];
function Game() {
  const { width, height } = useWindowDimensions(), safe = useSafeAreaInsets(), wide = width >= 760;
  const [g, set] = useState(() => game.restore(game.initial));
  const [ready, load] = useState(false);
  const [panel, open] = useState(null);
  const [room, choose] = useState(1);
  const [view, move] = useState({ room: 1, zoom: 1, command: 0 });
  const [note, say] = useState(null);
  const [away, showAway] = useState(null);
  const [trouble, warn] = useState(null);
  const [vip, meet] = useState(false);
  const [settings, showSettings] = useState(false);
  const [cheer, celebrate] = useState(0);
  const [calm, setCalm] = useState(false);
  const [tall, measure] = useState(76);
  const latest = useRef(g), writable = useRef(false), saved = useRef([]), backup = useRef(0), timer = useRef();
  latest.current = g;
  const still = g.still || calm;
  const wake = useMusic(g.event?.kind === "festival", g.music && ready);
  const sounds = {
    tap: useAudioPlayer(require("./sounds/tap.wav")),
    coin: useAudioPlayer(require("./sounds/coin.wav")),
    bell: useAudioPlayer(require("./sounds/bell.wav")),
    cheer: useAudioPlayer(require("./sounds/cheer.wav")),
    build: useAudioPlayer(require("./sounds/build.wav")),
    pour: useAudioPlayer(require("./sounds/pour.wav")),
  };
  function play(name) {
    const big = name !== "tap";
    if (g.haptics) {
      if (web) navigator.vibrate?.(big ? 22 : 8);
      else (big ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => {});
    }
    if (!g.sound) return;
    const p = sounds[name];
    p.volume = 0.5;
    p.seekTo(0).catch(() => {});
    p.play();
  }
  function tell(n) {
    say(n);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(null), 3800);
  }
  const look = (r, zoom = 1, more) => move((v) => ({ room: r, zoom, command: v.command + 1, turns: v.turns, ...more }));
  const keep = (state = latest.current) => {
    if (!writable.current) return;
    const spare = Date.now() - backup.current > 60000;
    if (spare) backup.current = Date.now();
    saved.current = choices(state);
    writeSave(Storage, state, spare).catch(() => {});
  };
  // Runs a rule. Plays the sound only if it was allowed.
  function run(rule, sound, after) {
    const next = rule(game.advance(latest.current, Date.now(), true));
    if (same(choices(next), choices(latest.current)) && next.cash <= latest.current.cash && next.event === latest.current.event) return;
    const before = latest.current;
    latest.current = next;
    set(next);
    if (sound) play(sound);
    after?.(next, before);
  }
  const act = {
    look,
    build: () => run(game.build, "build", (n) => {
      const i = game.open(n) - 1;
      celebrate((c) => c + 1);
      choose(i);
      open(null);
      look(i, 1);
      tell({ title: rooms[i][0] + " is open", text: rooms[i][5] });
    }),
    upgrade: (i, n) => run((s) => game.upgrade(s, i, n), "coin", (s, was) => {
      const a = game.stage(s.levels[i]);
      if (a > game.stage(was.levels[i])) {
        play("cheer");
        celebrate((c) => c + 1);
        look(i, view.zoom && !view.all ? Math.max(1, view.zoom) : 1);
        tell({ title: upgrades[i][a - 1], text: "New in the " + rooms[i][0] + ". It serves faster and charges more." });
      }
    }),
    hire: (j) => run((s) => game.hire(s, j), "cheer", () => tell({ title: helpers[j][0] + " joins the house", text: "“" + helpers[j][4] + "”", of: "helpers", kind: j })),
    assign: (j, i) => run((s) => game.assign(s, j, i), "tap"),
    blend: (a, b) => run((s) => game.blend(s, a, b), "pour", (s) => tell({ title: "You found " + blends[s.known[s.known.length - 1]], text: leaves[a][0] + " and " + leaves[b][0].toLowerCase() + ". All tea is now 4% dearer." })),
    pour: (b) => run((s) => game.pour(s, b), "pour"),
    claim: () => run(game.claim, "cheer", () => celebrate((c) => c + 1)),
    ring: () => run(game.ring, "bell", () => { celebrate((c) => c + 1); tell({ title: "All hands!", text: "Everyone works three times as fast for " + game.BELL + " seconds." }); }),
    serve: () => {
      const k = g.vip?.kind;
      meet(false);
      run(game.serve, "cheer", () => { celebrate((c) => c + 1); tell({ title: guests[k][0] + " bows to you", text: "“" + guests[k][4] + "”", of: "guests", kind: k }); });
    },
  };
  useEffect(() => {
    loadSave(Storage).then(({ state, status, writable: ok }) => {
      writable.current = ok;
      if (state) {
        const now = Date.now(), gone = Math.floor((now - state.stamp) / 1000), next = game.advance(state, now);
        latest.current = next;
        saved.current = choices(next);
        set(next);
        const top = game.open(next) - 1;
        choose(Math.min(top, 3));
        look(Math.min(top, 3), 1);
        if (gone > 120 && next.cash > state.cash) showAway({ seconds: gone, cash: next.cash - state.cash });
      } else set((s) => ({ ...s, stamp: Date.now() }));
      if (status === "recovered") warn("Your last save was damaged, so we opened a backup from about a minute earlier.");
      if (status === "damaged") warn("Your save could not be read. We kept a copy of it and started a new tower.");
      if (status === "unavailable") warn("This device's storage is not available. You can play, but progress will not be saved.");
      load(true);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(setCalm).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setCalm);
    return () => sub?.remove();
  }, []);
  useEffect(() => {
    if (!ready) return;
    const shown = () => (web ? !document.hidden : AppState.currentState === "active");
    const tick = setInterval(() => shown() && set((s) => game.advance(s, Date.now(), true)), 1000);
    const write = setInterval(() => shown() && keep(), 10000);
    const sub = AppState.addEventListener("change", (s) => {
      if (s !== "active") return keep();
      const was = latest.current, now = Date.now(), gone = Math.floor((now - was.stamp) / 1000), next = game.advance(was, now);
      set(next);
      if (gone > 120) showAway({ seconds: gone, cash: next.cash - was.cash });
    });
    const bye = () => keep();
    if (web) window.addEventListener("pagehide", bye);
    return () => {
      clearInterval(tick);
      clearInterval(write);
      sub.remove();
      if (web) window.removeEventListener("pagehide", bye);
    };
  }, [ready]);
  useEffect(() => {
    if (ready && !same(choices(g), saved.current)) keep(g);
  }, [g, ready]);
  const event = g.event?.kind;
  useEffect(() => {
    if (!ready || !event) return;
    tell(event === "festival" ? { title: "Lantern festival!", text: "Catch the lanterns as they float past." } : { title: "A storm rolls in", text: "The roof is leaking. Tap each drip to patch it." });
  }, [event, ready]);
  const guest = g.vip ? g.vip.kind : -1;
  useEffect(() => {
    if (ready && guest >= 0) tell({ title: guests[guest][0] + " has arrived", text: "In the " + rooms[g.vip.room][0] + ", waiting for tea.", of: "guests", kind: guest });
    if (guest < 0) meet(false);
  }, [guest, ready]);
  useBack(() => {
    if (settings) return showSettings(false), true;
    if (vip) return meet(false), true;
    if (panel) return open(null), true;
    return false;
  });
  function heard(msg) {
    wake();
    if (msg.type === "build") g.cash >= rooms[game.open(g)]?.[1] ? act.build() : open("floors");
    else if (msg.type === "event") run((s) => game.answer(s, msg.id), "coin");
    else if (msg.type === "vip") meet(true);
    else if (msg.type === "sky") open(null);
    else if (msg.type === "room") {
      play("tap");
      if (msg.guest >= 0) {
        const staff = msg.guest < helpers.length, k = staff ? msg.guest : msg.guest - helpers.length, who = staff ? helpers[k] : guests[k];
        tell({ title: who[0], text: "“" + who[4] + "”", of: staff ? "helpers" : "guests", kind: k });
      }
      choose(msg.room);
      open("room");
      if (room !== msg.room || panel !== "room" || view.all || view.room !== msg.room) look(msg.room, view.all ? 1 : Math.max(1, view.zoom || 1));
    }
  }
  if (!ready) return <V style={[fill, mid, { backgroundColor: "#2b2440" }]}><T c={paper} n={18}>Warming the pot…</T></V>;
  const n = game.open(g), next = rooms[n], aim = game.goal(g), wait = game.bellWait(g), rung = game.ringing(g), rate = game.income(g) * (rung ? 3 : 1);
  const top = safe.top + 10, sheet = panel ? Math.min(height * 0.47, 430) : 0, base = safe.bottom + 10;
  const design = {
    stages: g.levels.map((l) => (l ? game.stage(l) : -1)),
    flow: game.flow(g), queue: game.backlog(g, 1), water: game.backlog(g, 0), leaf: game.backlog(g, 2),
    kinds: game.visitors(g).filter((k) => !game.HONORED.includes(k)),
    staff: g.helpers.flatMap((i, kind) => (i >= 0 && i !== null ? [{ kind, room: i }] : [])),
    pay: rooms.map((r, i) => (r[3] && g.levels[i] ? fmt(game.fee(g, i)) : null)),
    next: next ? { name: next[0], price: fmt(next[1]), ready: g.cash >= next[1] } : null,
    event: g.event ? { kind: g.event.kind, spots: g.event.spots } : null,
    vip: g.vip ? { kind: g.vip.kind, room: g.vip.room } : null,
    still, cheer, view, hour: Math.round(((g.stamp / 420000) % 1) * 500) / 500,
    inset: { top: wide ? 0 : top + tall, bottom: wide ? 0 : base + 62 + sheet },
  };
  const title = { room: rooms[room][0], floors: "Floors", tea: "Tea blends", helpers: "Helpers", guests: "Guest book" }[panel];
  const float = { width: 46, height: 46, borderRadius: 7, borderWidth: 2, borderColor: ink, backgroundColor: paper, boxShadow: "0 3px 0 #7a2622" };
  const busy = !!(away || trouble || vip || settings);
  return (
    <V style={{ flex: 1, backgroundColor: "#2b2440", overflow: "hidden" }}>
      <StatusBar barStyle="light-content" />
      <V style={fill} aria-hidden={busy}><Scene design={design} onMessage={heard} /></V>
      <V pointerEvents="box-none" aria-hidden={busy} style={{ position: "absolute", top, left: 12, right: 12, gap: 10, maxWidth: wide ? 380 : undefined }} onLayout={(e) => measure(Math.round(e.nativeEvent.layout.height))}>
        <V style={row} pointerEvents="box-none">
          <Paper style={{ ...row, flex: 1, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Coin size={30} />
            <V style={{ flex: 1 }}>
              <T n={23} bold lines={1} testID="cash">{fmt(g.cash)}</T>
              <T n={13} c={rung ? red : soft} lines={1}>{fmt(rate)} a second{g.tea >= 0 ? ", pouring " + blends[g.tea] : ""}</T>
            </V>
          </Paper>
          <B label="Settings" press={() => showSettings(true)} style={{ ...float, height: 52, width: 48 }}><Icon name="gear" /></B>
        </V>
        {aim && (
          <Paper style={{ ...row, paddingLeft: 12, paddingRight: 6, paddingVertical: 5, minHeight: 44 }}>
            <V style={{ flex: 1, gap: 3 }}>
              <T n={14} bold={aim.done} lines={1}>{aim.title}</T>
              {!aim.done && <Bar label={aim.title} value={aim.have / aim.need} color={gold} />}
            </V>
            {aim.done ? <Button title={"Collect " + fmt(aim.reward)} press={act.claim} style={{ minHeight: 44 }} /> : <T n={14} c={soft} style={{ paddingRight: 6 }}>{fmt(aim.have)}/{fmt(aim.need)}</T>}
          </Paper>
        )}
        {note && (
          <Paper role="status" aria-live="polite" style={{ ...row, padding: 8, backgroundColor: "#ffe6ae" }}>
            {note.of && <Face of={note.of} kind={note.kind} size={46} />}
            <V style={{ flex: 1, paddingHorizontal: 4 }}>
              <T bold c={red}>{note.title}</T>
              <T n={14}>{note.text}</T>
            </V>
          </Paper>
        )}
      </V>
      <V pointerEvents="box-none" aria-hidden={busy} style={{ position: "absolute", left: 12, right: wide ? undefined : 12, width: wide ? 400 : undefined, bottom: base, gap: 10 }}>
        <V style={{ ...row, justifyContent: "flex-end", alignSelf: "flex-end", flexDirection: panel || height < 640 ? "row" : "column" }} pointerEvents="box-none">
          {g.vip && !vip && <B label={"Meet " + guests[g.vip.kind][0]} press={() => { look(g.vip.room, 1.6); meet(true); }} style={{ borderRadius: 7, boxShadow: "0 3px 0 #7a2622" }}><Face kind={g.vip.kind} size={46} /></B>}
          {g.event && <B label={(event === "storm" ? "Patch a leak" : "Catch a lantern") + ", " + g.event.spots.length + " left"} press={() => run((s) => game.answer(s, g.event.spots[0].id), "coin")} style={{ ...float, backgroundColor: "#ffe6ae" }}><T bold>{g.event.spots.length}</T></B>}
          <B label="Turn the tower" press={() => { play("tap"); move((v) => ({ ...v, turns: (v.turns || 0) + 1 })); }} style={float}><Icon name="turn" /></B>
          <B label={view.shut ? "Open the front" : "Close the front"} press={() => { play("tap"); open(null); look(null, 1, { all: true, shut: !view.shut }); }} style={float}><Icon name={view.shut ? "open" : "shut"} /></B>
          <B label={view.all ? "Look at one floor" : "See the whole tower"} press={() => (view.all ? look(room, 1) : (open(null), look(null, 1, { all: true })))} style={float}><Icon name={view.all ? "near" : "far"} /></B>
        </V>
        {panel && (
          <Paper role="region" aria-label={title} style={{ height: sheet, overflow: "hidden" }}>
            <V style={{ ...row, paddingLeft: 14, minHeight: 46, backgroundColor: red, borderBottomWidth: 2, borderColor: ink }}>
              <T n={19} bold c="#fff6de" accessibilityRole="header" style={{ flex: 1 }} lines={1}>{title}</T>
              <B label={"Close " + title} press={() => open(null)} style={{ width: 46, height: 44 }}><Icon name="close" c="#fff6de" /></B>
            </V>
            <ScrollView contentContainerStyle={{ padding: 14 }} keyboardShouldPersistTaps="handled">
              {panel === "room" && <Room g={g} i={room} act={act} show={open} inside={!view.all && view.zoom > 2} />}
              {panel === "floors" && <Floors g={g} act={act} pick={(i) => { choose(i); open("room"); look(i, 1); }} />}
              {panel === "tea" && <Tea g={g} act={act} />}
              {panel === "helpers" && <Helpers g={g} act={act} />}
              {panel === "guests" && <Guests g={g} />}
            </ScrollView>
          </Paper>
        )}
        <Paper role="navigation" style={{ ...row, gap: 0, height: 60, paddingHorizontal: 4 }}>
          {[tabs[0], tabs[1], null, tabs[2], tabs[3]].map((t) => t ? (
            <B key={t[0]} label={t[2]} aria-expanded={panel === t[0]} press={() => { play("tap"); open(panel === t[0] ? null : t[0]); }} style={{ flex: 1, height: 52, borderRadius: 5, backgroundColor: panel === t[0] ? "#f0cf8c" : "transparent" }}>
              <Icon name={t[1]} c={panel === t[0] ? red : ink} />
              <T n={13} c={panel === t[0] ? red : ink}>{t[2]}</T>
            </B>
          ) : (
            <B key="bell" label={rung ? "The bell is ringing" : wait ? "Bell ready in " + timeAway(wait) : "Ring the bell"} disabled={!!wait || rung} press={act.ring}
              style={{ width: 70, height: 70, marginTop: -22, marginHorizontal: 2, borderRadius: 35, borderWidth: 3, borderColor: ink, backgroundColor: rung ? "#ffcf6a" : wait ? "#d8bf92" : red, boxShadow: "0 4px 0 #5f1b1c, inset 0 0 0 3px #e3b04e" }}>
              <Icon name="bell" size={wait || rung ? 24 : 32} c={wait || rung ? ink : "#fff6de"} />
              {(wait > 0 || rung) && <T n={13} bold>{rung ? Math.ceil((g.bell - g.stamp) / 1000) + "s" : timeAway(wait)}</T>}
            </B>
          ))}
        </Paper>
      </V>
      {settings && (
        <Dialog title="Settings">
          {[["music", "Music"], ["sound", "Sounds"], ["haptics", "Vibration"], ["still", "Less motion"]].map(([k, name]) => (
            <B key={k} role="switch" aria-checked={g[k]} label={name} press={() => set((s) => ({ ...s, [k]: !s[k] }))} style={{ ...row, minHeight: 46, justifyContent: "space-between" }}>
              <T n={17}>{name}</T>
              <V style={{ width: 54, height: 30, borderRadius: 6, borderWidth: 2, borderColor: ink, backgroundColor: g[k] ? red : shade, alignItems: g[k] ? "flex-end" : "flex-start", padding: 2 }}>
                <V style={{ width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: ink, backgroundColor: paper }} />
              </V>
            </B>
          ))}
          <Button title="Back to the tower" press={() => showSettings(false)} />
        </Dialog>
      )}
      {vip && g.vip && (
        <Dialog title={guests[g.vip.kind][0]}>
          <V style={mid}><Face kind={g.vip.kind} size={132} /></V>
          <T n={16} style={{ textAlign: "center" }}>{g.vip.want < 0 ? "“Anything warm will do.”" : "“A cup of " + blends[g.vip.want] + ", if you have it.”"}</T>
          {!game.canServe(g) && <T n={14} c={soft} style={{ textAlign: "center" }}>You have not found that blend yet. Try {leaves[pairs[g.vip.want][0]][0].toLowerCase()} with {leaves[pairs[g.vip.want][1]][0].toLowerCase()}.</T>}
          {game.canServe(g) ? <Button title="Pour it" sub={"They leave " + fmt(game.vipPrize(g))} press={act.serve} /> : <Button title="Go to the blending table" press={() => { meet(false); open("tea"); }} />}
          <Button quiet title={"Not yet (" + timeAway(Math.max(0, (g.vip.until - g.stamp) / 1000)) + " left)"} press={() => meet(false)} />
        </Dialog>
      )}
      {away && !trouble && (
        <Dialog title="Welcome back">
          <T n={16} style={{ textAlign: "center" }}>You were away for {timeAway(away.seconds)}.{away.seconds > game.AWAY ? " The house keeps earning for up to 8 hours." : " The house kept pouring."}</T>
          <V style={{ ...row, justifyContent: "center" }}><Coin size={34} /><T n={30} bold>{fmt(away.cash)}</T></V>
          <Button title="Thank you" press={() => { play("coin"); showAway(null); }} />
        </Dialog>
      )}
      {trouble && <Dialog title="About your save"><T n={16}>{trouble}</T><Button title="Carry on" press={() => warn(null)} /></Dialog>}
    </V>
  );
}
function App() {
  const [ok, failed] = useFonts({
    Regular: require("@expo-google-fonts/averia-serif-libre/400Regular/AveriaSerifLibre_400Regular.ttf"),
    Bold: require("@expo-google-fonts/averia-serif-libre/700Bold/AveriaSerifLibre_700Bold.ttf"),
  });
  if (!ok && !failed) return <V style={{ flex: 1, backgroundColor: "#2b2440" }} />;
  return <SafeAreaProvider><ErrorBoundary><Game /></ErrorBoundary></SafeAreaProvider>;
}
registerRootComponent(App);
