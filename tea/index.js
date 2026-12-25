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
import { Book, PhotoMode, useMemories } from "./Book";
import { Floors, Guests, Helpers, Room, SideRoom, Tea, sideEffect } from "./Panels";
import { Cup, FloorSign, Ingredient, SideSign, Sign, Tile } from "./icons";
import { B, Bar, Button, Coin, Dialog, Face, Icon, Paper, T, fill, fmt, gold, ink, mid, paper, red, row, shade, soft, timeAway, useBack, useBig } from "./ui";
const game = require("./game");
const { rooms, sides, purpose, helpers, guests, blends, leaves, pairs, upgrades, talents, lessons } = require("./content");
const { tip, close } = require("./tips");
const { loadSave, writeSave } = require("./save");
const web = Platform.OS === "web";
// Everything the player decides. advance() keeps these references unchanged.
const choices = (g) => [g.levels, g.helpers, g.trained, g.sides, g.known, g.tea, g.goal, g.bells, g.honored, g.events, g.sound, g.music, g.haptics, g.still, g.tips];
const same = (a, b) => a.every((v, i) => v === b[i]);
const tabs = [["floors", "tower", "Floors"], ["tea", "tea", "Tea"], ["helpers", "helpers", "Helpers"], ["guests", "guests", "Guests"]];
function Game() {
  const { width, height } = useWindowDimensions(), safe = useSafeAreaInsets(), wide = width >= 760, big = useBig(), land = big && width > height;
  const [g, set] = useState(() => game.restore(game.initial));
  const [ready, load] = useState(false);
  const [panel, open] = useState(null);
  const [room, choose] = useState(1);
  const [side, enter] = useState(0); // which side room the "side" panel shows
  const [view, move] = useState({ room: 1, zoom: 1, command: 0 });
  const [note, say] = useState(null);
  const [away, showAway] = useState(null);
  const [trouble, warn] = useState(null);
  const [vip, meet] = useState(false);
  const [settings, showSettings] = useState(false);
  const [cheer, celebrate] = useState(0);
  const [calm, setCalm] = useState(false);
  const [tall, measure] = useState(76);
  const [scene, stage] = useState(null); // null, "photo" or "book"
  const [flash, blink] = useState(false);
  const [wish, ask] = useState(-1); // a blend an honored guest asked for
  const [erasing, erase] = useState(false);
  const [round, restart] = useState(0);
  const handle = useRef(), memories = useMemories((n) => tell(n));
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
  const look = (r, zoom = 1, more) => move((v) => ({ room: r, zoom, command: v.command + 1, turns: v.turns, zooms: v.zooms, ...more }));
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
      tell({ title: rooms[i][0] + " is open", text: purpose[i], floor: i });
    }),
    upgrade: (i, n) => run((s) => game.upgrade(s, i, n), "coin", (s, was) => {
      const a = game.stage(s.levels[i]);
      if (a > game.stage(was.levels[i])) {
        play("cheer");
        celebrate((c) => c + 1);
        look(i, view.zoom && !view.all ? Math.max(1, view.zoom) : 1);
        tell({ title: upgrades[i][a - 1], text: "New in the " + rooms[i][0] + ". It serves faster and charges more.", floor: i });
      }
    }),
    fix: (k) => run((s) => game.fix(s, k), "build", (s) => {
      celebrate((c) => c + 1);
      tell({ title: s.sides[k] === 1 ? sides[k][0] + " is open again" : sides[k][0] + " is now level " + s.sides[k], text: sideEffect(s, k, s.sides[k]) + ".", side: sides[k][3] });
    }),
    train: (j) => run((s) => game.train(s, j), "cheer", (s) => {
      const l = s.trained[j], learned = l === 5 || l === 10 ? talents[lessons[j][l / 5 - 1]] : null;
      tell(learned ? { title: helpers[j][0] + " learned " + learned[0], text: learned[1] + ". Look out for a new " + (l === 5 ? "scarf" : "crown") + ".", of: "helpers", kind: j } : { title: helpers[j][0] + " is now level " + l, text: "Their room is faster and earns more.", of: "helpers", kind: j });
    }),
    hire: (j) => run((s) => game.hire(s, j), "cheer", () => tell({ title: helpers[j][0] + " joins the house", text: "“" + helpers[j][4] + "”", of: "helpers", kind: j })),
    assign: (j, i) => run((s) => game.assign(s, j, i), "tap"),
    blend: (a, b) => run((s) => game.blend(s, a, b), "pour", (s) => tell({ title: "You found " + blends[s.known[s.known.length - 1]], text: leaves[a][0] + " and " + leaves[b][0].toLowerCase() + ". All your prices went up.", cup: s.known[s.known.length - 1] })),
    pour: (b) => run((s) => game.pour(s, b), "pour"),
    claim: () => run(game.claim, "cheer", () => celebrate((c) => c + 1)),
    ring: () => run(game.ring, "bell", () => { celebrate((c) => c + 1); tell({ title: "All hands!", text: "Everyone works three times as fast for " + game.bellTime(g) + " seconds.", sign: "bell" }); }),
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
  // Opens the place a goal or a tip talks about.
  function go(to) {
    play("tap");
    ask(-1);
    if (to === "bell") return tell({ title: "Tap the red bell", text: "It is in the middle of the bar at the bottom.", sign: "bell" });
    if (typeof to === "string") return open(to);
    choose(to);
    open("room");
    look(to, 1);
  }
  // Opens a side room and slides it into view.
  function visit(k) {
    play("tap");
    enter(k);
    choose(sides[k][1]);
    open("side");
    look(sides[k][1], 1, { side: sides[k][2] });
  }
  // For testing: a new tower. Photos and settings stay.
  function startOver() {
    const { sound, music, haptics, still: slow } = latest.current;
    const next = game.restore({ ...game.initial, stamp: Date.now(), sound, music, haptics, still: slow });
    latest.current = next;
    backup.current = 0;
    set(next);
    keep(next);
    erase(false);
    showSettings(false);
    open(null);
    choose(1);
    ask(-1);
    move({ room: 1, zoom: 1, command: 0 });
    restart((n) => n + 1);
    tell({ title: "A brand new tower", text: "Your photos and settings are still here.", sign: "tower" });
  }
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
    if (erasing) return erase(false), true;
    if (settings) return showSettings(false), true;
    if (vip) return meet(false), true;
    if (scene) return stage(null), true;
    if (panel) return open(null), true;
    return false;
  });
  async function developed({ uri, width: w, height: h }) {
    const n = uri ? await memories.keep([{ uri, width: w, height: h }]) : 0;
    if (n) tell({ title: "Added to your memory book" });
    else if (!uri) tell({ title: "That didn't work", text: "The photo could not be taken." });
  }
  const spinTower = () => { play("tap"); move((v) => ({ ...v, turns: (v.turns || 0) + 1 })); };
  const closeUp = () => { play("tap"); open(null); look(null, 1, { all: true, shut: !view.shut }); };
  const photo = {
    leave: () => stage(null),
    turn: spinTower,
    shut: closeUp,
    zoom: (n) => move((v) => ({ ...v, zooms: (v.zooms || 0) + n })),
    book: () => stage("book"),
    snap: () => {
      if (memories.full) return tell({ title: "The book is full. Delete a photo first." });
      play("tap");
      if (!still) { blink(true); setTimeout(() => blink(false), 130); }
      handle.current?.snap();
    },
    add: async () => { if (await memories.pick()) tell({ title: "Added to your memory book" }); },
  };
  function heard(msg) {
    wake();
    if (msg.type === "photo") return developed(msg);
    if (scene) return;
    if (msg.type === "whale") tell({ title: "The sky whale is coming", text: "It has a crowd of guests on board. Watch the landing." });
    else if (msg.type === "build") g.cash >= rooms[game.open(g)]?.[1] ? act.build() : open("floors");
    else if (msg.type === "event") run((s) => game.answer(s, msg.id), "coin");
    else if (msg.type === "vip") meet(true);
    else if (msg.type === "sky") open(null);
    else if (msg.type === "room") {
      play("tap");
      if (msg.guest >= 0) {
        const staff = msg.guest < helpers.length, k = staff ? msg.guest : msg.guest - helpers.length, who = staff ? helpers[k] : guests[k];
        tell({ title: who[0], text: "“" + who[4] + "”", of: staff ? "helpers" : "guests", kind: k });
      }
      const k = msg.side ? sides.findIndex((s) => s[1] === msg.room && s[2] === msg.side) : -1;
      if (k >= 0) return visit(k);
      choose(msg.room);
      open("room");
      if (room !== msg.room || panel !== "room" || view.all || view.side || view.room !== msg.room) look(msg.room, view.all ? 1 : Math.max(1, view.zoom || 1));
    }
  }
  if (!ready) return <V style={[fill, mid, { backgroundColor: "#2b2440" }]}><T c={paper} n={18}>Warming the pot…</T></V>;
  const n = game.open(g), next = rooms[n], aim = game.goal(g), wait = game.bellWait(g), rung = game.ringing(g), rate = game.income(g) * (rung ? 3 : 1);
  const top = safe.top + 10, base = safe.bottom + (big ? 16 : 10);
  // On a tablet the bar sits in the middle. Held sideways, panels open beside the tower.
  const bar = big ? 78 : 60, span = big ? Math.min(width - 24, 700) : wide ? 400 : undefined, column = land ? Math.min(420, width * 0.4) : span;
  const sheet = !panel ? 0 : land ? Math.min(height - top - tall - base - bar - 34, 640) : Math.min(height * (panel === "tea" ? 0.58 : 0.5), big ? 620 : 500);
  const design = {
    stages: g.levels.map((l) => (l ? game.stage(l) : -1)),
    sides: rooms.map((_, i) => [-1, 1].map((s) => { const k = sides.findIndex((r) => r[1] === i && r[2] === s); return k < 0 ? null : { level: g.sides[k], kind: sides[k][3] }; })),
    flow: game.flow(g), queue: game.backlog(g, 1), water: game.backlog(g, 0), leaf: game.backlog(g, 2),
    kinds: game.visitors(g).filter((k) => !game.HONORED.includes(k)),
    staff: g.helpers.flatMap((i, kind) => (i >= 0 && i !== null ? [{ kind, room: i, rank: g.trained[kind] }] : [])),
    pay: rooms.map((r, i) => (r[3] && g.levels[i] ? fmt(game.fee(g, i)) : null)),
    next: next && !panel ? { name: next[0], price: fmt(next[1]), ready: g.cash >= next[1] } : null,
    event: g.event ? { kind: g.event.kind, spots: g.event.spots } : null,
    vip: g.vip ? { kind: g.vip.kind, room: g.vip.room } : null,
    still, cheer, view, photo: scene === "photo", hour: Math.round(((g.stamp / 420000) % 1) * 500) / 500,
    inset: scene === "photo" ? { top: 0, bottom: 0 } : big ? { top: land ? 0 : top + tall, bottom: base + bar + (land ? 0 : sheet), left: land && panel ? column + 12 : 0 } : { top: wide ? 0 : top + tall, bottom: wide ? 0 : base + 62 + sheet },
  };
  // Building is paid for in one go, so its goal shows the savings.
  const saving = !!aim && !!next && aim.to === "floors" && aim.need === n + 1;
  const hint = panel || scene || view.all ? null : tip(g);
  const title = { room: rooms[room][0], side: sides[side][0], floors: "Floors", tea: "Tea", helpers: "Helpers", guests: "Guests" }[panel];
  const float = { width: big ? 62 : 50, height: big ? 62 : 50, borderRadius: 7, borderWidth: 2, borderColor: ink, backgroundColor: paper, boxShadow: "0 3px 0 #7a2622" };
  const busy = !!(away || trouble || vip || settings || erasing), covered = busy || !!scene, hide = scene ? { display: "none" } : null;
  const place = big ? { width: column, alignSelf: land ? "flex-start" : "center" } : null;
  const stack = land || (!panel && height >= 640);
  const floats = (
    <V style={{ ...row, justifyContent: "flex-end", alignSelf: "flex-end", flexWrap: stack ? "nowrap" : "wrap", flexDirection: stack ? "column" : "row" }} pointerEvents="box-none">
      {g.vip && !vip && <B label={"Meet " + guests[g.vip.kind][0]} press={() => { look(g.vip.room, 1.6); meet(true); }} style={{ borderRadius: 7, boxShadow: "0 3px 0 #7a2622" }}><Face kind={g.vip.kind} size={46} /></B>}
      {g.event && <B label={(event === "storm" ? "Patch a leak" : "Catch a lantern") + ", " + g.event.spots.length + " left"} press={() => run((s) => game.answer(s, g.event.spots[0].id), "coin")} style={{ ...float, backgroundColor: "#ffe6ae" }}><T bold>{g.event.spots.length}</T></B>}
      <B label="Take a photo" press={() => { play("tap"); open(null); stage("photo"); }} style={float}><Icon name="camera" size={22} /><T n={11}>Photo</T></B>
      <B label="Turn the tower" press={spinTower} style={float}><Icon name="turn" size={22} /><T n={11}>Spin</T></B>
      <B label={view.shut ? "Open the front" : "Close the front"} press={closeUp} style={float}><Icon name={view.shut ? "open" : "shut"} size={22} /><T n={11}>{view.shut ? "Open" : "Close"}</T></B>
      <B label={view.all ? "Look at one floor" : "See the whole tower"} press={() => (view.all ? look(room, 1) : (open(null), look(null, 1, { all: true })))} style={float}><Icon name={view.all ? "near" : "far"} size={22} /><T n={11}>{view.all ? "Room" : "Tower"}</T></B>
    </V>
  );
  return (
    <V style={{ flex: 1, backgroundColor: "#2b2440", overflow: "hidden" }}>
      <StatusBar barStyle="light-content" />
      <V style={fill} aria-hidden={busy || scene === "book"}><Scene key={round} design={design} onMessage={heard} handle={handle} /></V>
      <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", top, left: big && !land ? (width - span) / 2 : 12, right: big || wide ? undefined : 12, width: big ? column : wide ? 380 : undefined, gap: 10, ...hide }} onLayout={(e) => e.nativeEvent.layout.height && measure(Math.round(e.nativeEvent.layout.height))}>
        <V style={row} pointerEvents="box-none">
          <Paper style={{ ...row, flex: 1, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Coin size={30} />
            <V style={{ flex: 1 }}>
              <T n={23} bold lines={1} testID="cash">{fmt(g.cash)}</T>
              <T n={13} c={rung ? red : soft} lines={1}>{fmt(rate)} a second</T>
            </V>
            {g.tea >= 0 && <B label={"Pouring " + blends[g.tea] + ". Change it"} press={() => go("tea")} style={{ minHeight: 44, maxWidth: 96 }}><Cup id={g.tea} size={30} /><T n={11} c={soft} lines={1}>{blends[g.tea]}</T></B>}
          </Paper>
          <B label="Settings" press={() => showSettings(true)} style={{ ...float, height: 52, width: 48 }}><Sign name="gear" size={30} /></B>
        </V>
        {aim && (
          <Paper style={{ ...row, paddingLeft: 12, paddingRight: 6, paddingVertical: 5, minHeight: 44 }}>
            <B label={"Goal: " + aim.title + ". Show me where"} press={() => go(aim.to)} style={{ ...row, flex: 1, justifyContent: "flex-start", minHeight: 44 }}>
              {typeof aim.to === "number" ? <FloorSign kind={aim.to} size={30} /> : <Sign name={aim.to === "floors" ? "tower" : aim.to} size={30} />}
              <V style={{ flex: 1, gap: 3 }}>
                <T n={12} bold c={red}>{aim.done ? "Goal done!" : "Your goal"}</T>
                <T n={14} bold={aim.done} lines={2}>{aim.title}</T>
                {!aim.done && <Bar label={aim.title} value={saving ? g.cash / next[1] : aim.have / aim.need} color={gold} />}
              </V>
            </B>
            {aim.done ? <Button title={"Collect " + fmt(aim.reward)} press={act.claim} style={{ minHeight: 44 }} /> : !saving && <T n={14} c={soft} style={{ paddingRight: 6 }}>{fmt(aim.have)}/{fmt(aim.need)}</T>}
          </Paper>
        )}
        {note && (
          <Paper role="status" aria-live="polite" style={{ ...row, padding: 8, backgroundColor: "#ffe6ae" }}>
            {note.of && <Face of={note.of} kind={note.kind} size={46} />}
            {note.cup != null && <Cup id={note.cup} size={50} />}
            {note.floor != null && <FloorSign kind={note.floor} size={44} />}
            {note.side != null && <SideSign kind={note.side} size={44} />}
            {note.sign && <Sign name={note.sign} size={40} />}
            <V style={{ flex: 1, paddingHorizontal: 4 }}>
              <T bold c={red}>{note.title}</T>
              <T n={14}>{note.text}</T>
            </V>
          </Paper>
        )}
      </V>
      <V pointerEvents="box-none" aria-hidden={covered} style={{ ...hide, position: "absolute", left: 12, right: wide && !big ? undefined : 12, width: wide && !big ? span : undefined, bottom: base, gap: big ? 14 : 10 }}>
        {!land && floats}
        {hint && (
          <Paper role="note" aria-label="Tip" style={{ ...row, ...place, padding: 10, backgroundColor: "#ffe6ae" }}>
            <Tile size={46}><Sign name={hint.sign} size={36} /></Tile>
            <V style={{ flex: 1, gap: 6 }}>
              <V><T bold c={red}>{hint.title}</T><T n={14}>{hint.text}</T></V>
              <V style={row}>
                {hint.go != null && <Button title={hint.button} press={() => go(hint.go)} style={{ minHeight: 44 }} />}
                <Button quiet title="Got it" press={() => { play("tap"); set((s) => close(s, hint.id)); }} style={{ minHeight: 44 }} />
              </V>
            </V>
          </Paper>
        )}
        {panel && (
          <Paper role="region" aria-label={title} style={{ ...place, height: sheet, overflow: "hidden" }}>
            <V style={{ ...row, paddingLeft: 10, minHeight: 50, backgroundColor: red, borderBottomWidth: 2, borderColor: ink, boxShadow: "inset 0 -3px 0 #e3b04e, inset 0 2px 0 #c95a4a" }}>
              <V style={{ ...mid, width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: gold, backgroundColor: paper }}>{panel === "room" ? <FloorSign kind={room} size={27} /> : panel === "side" ? <SideSign kind={sides[side][3]} size={27} /> : <Sign name={tabs.find((t) => t[0] === panel)[1]} size={27} />}</V>
              <T n={19} bold c="#fff6de" accessibilityRole="header" style={{ flex: 1 }} lines={1}>{title}</T>
              <B label={"Close " + title} press={() => open(null)} style={{ width: 46, height: 44 }}><Icon name="close" c="#fff6de" /></B>
            </V>
            <ScrollView key={panel + (panel === "side" ? side : panel === "room" ? room : "")} contentContainerStyle={{ padding: 14 }} keyboardShouldPersistTaps="handled">
              {panel === "room" && <Room g={g} i={room} act={act} show={open} visit={go} enter={visit} inside={!view.all && view.zoom > 2} />}
              {panel === "side" && <SideRoom key={side} g={g} k={side} act={act} back={() => go(sides[side][1])} />}
              {panel === "floors" && <Floors g={g} act={act} pick={(i) => { choose(i); open("room"); look(i, 1); }} />}
              {panel === "tea" && <Tea key={wish} g={g} act={act} show={open} wish={wish} />}
              {panel === "helpers" && <Helpers g={g} act={act} />}
              {panel === "guests" && <Guests g={g} book={() => stage("book")} />}
            </ScrollView>
          </Paper>
        )}
        <Paper role="navigation" style={{ ...row, gap: 0, height: bar, paddingHorizontal: big ? 10 : 4, ...(big && { width: span, alignSelf: "center" }) }}>
          {[tabs[0], tabs[1], null, tabs[2], tabs[3]].map((t) => t ? (
            <B key={t[0]} label={t[2]} aria-expanded={panel === t[0]} press={() => { play("tap"); ask(-1); open(panel === t[0] ? null : t[0]); }} style={{ flex: 1, height: bar - 8, borderRadius: 5, backgroundColor: panel === t[0] ? "#f0cf8c" : "transparent" }}>
              <Sign name={t[1]} size={big ? 40 : 30} />
              <T n={13} bold={panel === t[0]} c={panel === t[0] ? red : ink}>{t[2]}</T>
            </B>
          ) : (
            <B key="bell" label={rung ? "The bell is ringing" : wait ? "Bell ready in " + timeAway(wait) : "Ring the bell"} disabled={!!wait || rung} press={act.ring}
              style={{ width: big ? 92 : 70, height: big ? 92 : 70, marginTop: big ? -30 : -22, marginHorizontal: big ? 12 : 2, borderRadius: 46, borderWidth: 3, borderColor: ink, backgroundColor: rung ? "#ffcf6a" : wait ? "#d8bf92" : red, boxShadow: "0 4px 0 #5f1b1c, inset 0 0 0 3px #e3b04e" }}>
              <Sign name="bell" size={(wait || rung ? 28 : 42) * (big ? 1.3 : 1)} fade={!!wait} />
              {(wait > 0 || rung) && <T n={13} bold>{rung ? Math.ceil((g.bell - g.stamp) / 1000) + "s" : timeAway(wait)}</T>}
            </B>
          ))}
        </Paper>
      </V>
      {land && !scene && <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", right: 16, bottom: base + bar + 16 }}>{floats}</V>}
      {scene === "photo" && <V style={fill} pointerEvents="box-none" aria-hidden={busy}><PhotoMode memories={memories} shut={view.shut} act={photo} note={note} /></V>}
      {scene === "book" && <Book memories={memories} still={still} play={play} close={() => stage(null)} camera={() => stage("photo")} />}
      {scene === "book" && note && <V role="status" aria-live="polite" pointerEvents="none" style={{ position: "absolute", zIndex: 10, top: top + 50, left: 24, right: 24, ...mid }}><Paper style={{ padding: 10, maxWidth: 360 }}><T bold c={red}>{note.title}</T>{!!note.text && <T n={14}>{note.text}</T>}</Paper></V>}
      {flash && <V pointerEvents="none" style={[fill, { zIndex: 7, backgroundColor: "#fffaf0", opacity: 0.8 }]} />}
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
          {__DEV__ && <Button quiet title="Reset the game" sub="Only in test versions" press={() => { showSettings(false); erase(true); }} />}
        </Dialog>
      )}
      {__DEV__ && erasing && (
        <Dialog title="Reset the game?">
          <T n={16} style={{ textAlign: "center" }}>This erases your coins, floors, teas, helpers and hearts, and starts from the beginning. It cannot be undone. Your photos and settings stay.</T>
          <Button title="Yes, start over" press={startOver} />
          <Button quiet title="Keep my tower" press={() => erase(false)} />
        </Dialog>
      )}
      {vip && g.vip && (
        <Dialog title={guests[g.vip.kind][0]}>
          <V style={mid}><Face kind={g.vip.kind} size={132} /></V>
          <T n={16} style={{ textAlign: "center" }}>{g.vip.want < 0 ? "“Anything warm will do.”" : "“A cup of " + blends[g.vip.want] + ", if you have it.”"}</T>
          {game.canServe(g) && g.vip.want >= 0 && <V style={mid}><Cup id={g.vip.want} size={64} /></V>}
          {!game.canServe(g) && <V style={{ ...row, justifyContent: "center" }}>{pairs[g.vip.want].map((a, i) => <React.Fragment key={a}>{i > 0 && <T n={20} bold>+</T>}<V style={mid}><Ingredient kind={a} size={44} /><T n={13}>{leaves[a][0]}</T></V></React.Fragment>)}</V>}
          {!game.canServe(g) && <T n={14} c={soft} style={{ textAlign: "center" }}>You have not found this tea yet. Mix these two ingredients to make it.</T>}
          {game.canServe(g) ? <Button title="Pour it" sub={"They leave " + fmt(game.vipPrize(g))} press={act.serve} /> : <Button title="Mix it now" press={() => { meet(false); ask(g.vip.want); open("tea"); }} />}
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
