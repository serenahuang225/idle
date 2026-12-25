import React, { useState, useEffect, useRef } from "react";
import { registerRootComponent } from "expo";
import {
  View as V,
  Text,
  ScrollView,
  Pressable,
  PanResponder,
  StatusBar,
  useWindowDimensions,
  AccessibilityInfo,
  AppState,
  Animated,
  Image,
  Platform,
} from "react-native";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import Storage from "@react-native-async-storage/async-storage";
import Scene from "./Scene";
import ErrorBoundary from "./ErrorBoundary";
import Helper from "./Crew";
import Tour from "./Tour";
import Travel from "./Travel";
import useMusic from "./music";
import { Arrival, Banner, Friend, Guest, StarFlight, photos } from "./Moments";
import {
  B,
  Bar,
  Button,
  Dialog,
  Glass,
  Info,
  Place,
  Row,
  T,
  cream,
  fmt,
  gold,
  mid,
  mint,
  pill,
  pine,
  row,
  shadow,
  soft,
  timeAway,
  useBack,
} from "./ui";
const {
  design,
  ornaments,
  services,
  challenges,
  initial,
  restore,
  crew,
  supplies,
  guests,
  resorts,
  assign,
  speed,
  startRace,
  names,
  supplyCost,
  expand,
  visit,
  cost,
  fee,
  baseFee,
  hireCost,
  nextResort,
  bulk,
  buyMany,
  order,
  guideStep,
  nudge,
  addOrnament,
  CALM,
  advance,
  deal,
  claim,
  arrangement,
  bonuses,
  choose,
  collect: gather,
  crewLevel,
  friendLevel,
  given,
  greet,
  listed,
  offer,
  ornamentCost,
  present,
  unlocked,
  unwrap,
  wear,
} = require("./game");
const {
  events,
  gifts,
  hats,
  ornamentIcons,
  pairs,
  rewards,
  secondSkills,
  SKILLED,
  training,
} = require("./delights");
const { loadSave, writeSave } = require("./save");
const { levels: tiers, upgrades } = require("./transformations");
const backgrounds = [
  "#b5e6c5",
  "#83e0ef",
  "#daedff",
  "#f7dbea",
  "#ffdb9e",
  "#78cddd",
  "#dad6ff",
  "#b3b0ea",
];
const supplyIcons = ["🧺", "♨️", "🪻", "⚡", "🍙", "🍃"];
const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
// Everything the player decides. advance() keeps these references unchanged.
const choices = (g) => [
  g.levels,
  g.staff,
  g.capacity,
  g.positions,
  g.decor,
  g.place,
  g.round,
  g.selected,
  g.sound,
  g.music,
  g.haptics,
  g.still,
  g.guide,
  g.hearts,
  g.hats,
  g.hired,
  g.daily,
  g.choice,
];
// A short panel above the dock. Swipe its title down to close it.
function Tray({ title, extra, close, still, hidden, children }) {
  const enter = useRef(new Animated.Value(still ? 1 : 0)).current;
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (still) return;
    Animated.timing(enter, {
      toValue: 1,
      duration: 190,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, []);
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, s) =>
        s.dy > 8 && s.dy > Math.abs(s.dx),
      onPanResponderRelease: (_, s) => s.dy > 24 && latest.current(),
    }),
  ).current;
  return (
    <Animated.View
      role="region"
      aria-label={title}
      pointerEvents={hidden ? "none" : "auto"}
      style={{
        opacity: hidden ? 0 : enter,
        transform: [
          {
            translateY: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [26, 0],
            }),
          },
        ],
      }}
    >
      <Glass style={{ paddingBottom: 10, overflow: "hidden" }}>
        <V
          {...pan.panHandlers}
          style={{
            ...row,
            paddingLeft: 18,
            paddingRight: 6,
            minHeight: 48,
            touchAction: "none",
          }}
        >
          <T n={18} bold accessibilityRole="header" style={{ flex: 1 }}>
            {title}
          </T>
          {extra}
          <B
            label={"Close " + title}
            press={close}
            style={{ width: 44, height: 44 }}
          >
            <T>✕</T>
          </B>
        </V>
        {children}
      </Glass>
    </Animated.View>
  );
}
// Tiles slide sideways on phones and wrap on wide screens.
function Strip({ wide, tall, children }) {
  return (
    <ScrollView
      horizontal={!wide}
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0, maxHeight: wide ? tall : undefined }}
      contentContainerStyle={{
        flexDirection: "row",
        flexWrap: wide ? "wrap" : "nowrap",
        justifyContent: wide ? "center" : undefined,
        gap: 8,
        paddingHorizontal: 12,
        paddingBottom: 2,
      }}
    >
      {children}
    </ScrollView>
  );
}
function Tile({ icon, name, sub, on, dim, progress, press, end, width = 126 }) {
  return (
    <V
      style={{
        width,
        padding: 8,
        gap: 6,
        borderRadius: 22,
        backgroundColor: on ? "#98dfbd80" : "#ffffff80",
        justifyContent: "space-between",
      }}
    >
      <Pressable
        accessibilityRole={press ? "button" : undefined}
        accessibilityLabel={press ? name + ", " + sub : undefined}
        disabled={!press}
        onPress={press}
        style={{ ...mid, gap: 2 }}
      >
        <Text style={{ fontSize: 26, opacity: dim ? 0.5 : 1 }}>{icon}</Text>
        <T n={14} bold>
          {name}
        </T>
        <T n={12} c={soft}>
          {sub}
        </T>
        {progress != null && (
          <Bar value={progress} style={{ width: "100%", marginTop: 2 }} />
        )}
      </Pressable>
      {end}
    </V>
  );
}
function Game() {
  const { width, height } = useWindowDimensions(),
    safe = useSafeAreaInsets(),
    wide = width >= 700,
    compact = height < 700;
  const [g, set] = useState(() => restore(initial)),
    [message, say] = useState(""),
    [ready, load] = useState(false),
    [pulse, tap] = useState(0);
  const [camera, move] = useState({ view: "all", command: 0 });
  // One of: station, build, crew, supplies, decorate, arrange, package, looks, spa
  const [panel, open] = useState(null);
  const [travel, traveling] = useState(false);
  const [tour, touring] = useState(null);
  const [size, resize] = useState(1);
  const [away, showAway] = useState(null);
  const [settings, showSettings] = useState(false);
  const [confirming, confirm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [moved, setMoved] = useState(false);
  const [stack, setStack] = useState(0);
  const [picked, pickHelper] = useState(null);
  const [held, hold] = useState(null);
  const [systemStill, setSystemStill] = useState(false);
  // Celebrations: a count that sets off the map, a flying star, a resort's name,
  // a guest reaching a new stage of friendship, and today's present.
  const [cheer, celebrate] = useState(0);
  const [flight, fly] = useState(0);
  const [arrival, arrive] = useState(null);
  const [friend, thank] = useState(null);
  const [parcel, openParcel] = useState(null);
  const finger = useRef(new Animated.ValueXY()).current,
    scene = useRef(null),
    lastDrag = useRef(0),
    empty = useRef({ place: 0, ticks: [] });
  const bump = useRef(new Animated.Value(1)).current;
  const pop = useAudioPlayer(require("./sounds/pop.wav"));
  const coin = useAudioPlayer(require("./sounds/coin.wav"));
  const chirp = useAudioPlayer(require("./sounds/chirp.wav"));
  const sparkle = useAudioPlayer(require("./sounds/sparkle.wav"));
  const fanfare = useAudioPlayer(require("./sounds/cheer.wav"));
  const still = g.still || systemStill;
  function effect(reward, player = reward ? coin : pop) {
    if (g.haptics) {
      if (Platform.OS === "web") navigator.vibrate?.(reward ? 24 : 9);
      else
        (reward
          ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        ).catch(() => {});
    }
    if (!g.sound) return;
    player.volume = 0.45;
    player.seekTo(0).catch(() => {});
    player.play();
  }
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setSystemStill)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setSystemStill,
    );
    return () => sub?.remove();
  }, []);
  function closeSettings() {
    showSettings(false);
    confirm(false);
  }
  function show(name) {
    pickHelper(null);
    open(name);
  }
  useBack(() => {
    if (tour !== null) return false;
    if (settings) closeSettings();
    else if (away) showAway(null);
    else if (friend) thank(null);
    else if (parcel) openParcel(null);
    else if (travel) traveling(false);
    else if (editing) {
      cameraTo("cancel");
      setEditing(false);
    } else if (panel) show(null);
    else return false;
    return true;
  });
  function cameraTo(view) {
    move((v) => ({ view, command: v.command + 1 }));
  }
  function pick(j) {
    set((g) => (g.levels[j] ? { ...g, selected: j } : g));
  }
  // The card changes how much of the map is free, so aim again once it's sized.
  useEffect(() => {
    if (panel === "station") cameraTo("focus");
  }, [panel, stack]);
  const timer = useRef(),
    last = useRef(),
    canSave = useRef(false),
    lastBackup = useRef(0),
    lastSave = useRef({ time: 0, parts: [] }),
    latest = useRef(g),
    hidden = useRef(false);
  latest.current = g;
  const [paused, pause] = useState(false);
  const wake = useMusic(g.place, ready && g.music && !paused);
  function save(state) {
    if (!canSave.current) return;
    const now = Date.now(),
      backup = now - lastBackup.current > 60000;
    if (backup) lastBackup.current = now;
    lastSave.current = { time: now, parts: choices(state) };
    writeSave(Storage, state, backup).catch(() => notify("Save unavailable"));
  }
  function welcome(old, next) {
    const seconds = Math.floor((Date.now() - old.stamp) / 1000);
    if (seconds >= 60 && next.cash > old.cash)
      showAway({
        seconds,
        cash: next.cash - old.cash,
        served: next.served - old.served,
      });
  }
  useEffect(() => {
    if (!ready) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background" && !hidden.current) {
        hidden.current = true;
        pause(true);
        save(latest.current);
      } else if (state === "active" && hidden.current) {
        hidden.current = false;
        pause(false);
        const next = advance(latest.current, Date.now());
        welcome(latest.current, next);
        set(next);
      }
    });
    return () => sub.remove();
  }, [ready]);
  function notify(msg, duration = 1600) {
    clearTimeout(timer.current);
    say(msg);
    timer.current = setTimeout(() => say(""), duration);
  }
  useEffect(() => {
    let mounted = true;
    loadSave(Storage).then(({ state, status, writable }) => {
      if (!mounted) return;
      const old = state || restore({ ...initial, stamp: Date.now() }),
        next = advance(old, Date.now());
      canSave.current = writable;
      if (status === "recovered") notify("Save restored from backup", 5000);
      else if (status === "damaged")
        notify("Save damaged. Starting a new spa", 5000);
      else if (status === "unavailable")
        notify("Can't load your save. Progress won't be kept", 8000);
      if (state) welcome(old, next);
      last.current = next.cash;
      set(next);
      load(true);
    });
    const clock = setInterval(
      () =>
        hidden.current ||
        set((x) => (x.active[0] ? advance(x, Date.now()) : x)),
      1000,
    );
    return () => {
      mounted = false;
      clearInterval(clock);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (last.current < g.cash && !still) {
      bump.setValue(1.1);
      Animated.timing(bump, {
        toValue: 1,
        duration: 260,
        useNativeDriver: Platform.OS !== "web",
      }).start();
    }
    last.current = g.cash;
    // Income is worked out from timestamps, so ticks can wait. Choices can't.
    const { time, parts } = lastSave.current;
    if (
      Date.now() - time >= 10000 ||
      choices(g).some((v, k) => v !== parts[k])
    )
      save(g);
  }, [g, ready]);
  if (!ready) return null;
  if (tour !== null)
    return (
      <Tour
        start={tour}
        highest={g.highest}
        still={still}
        safe={safe}
        exit={() => {
          cameraTo("all");
          touring(null);
        }}
      />
    );
  const i = g.selected,
    d = deal(g);
  function soothe() {
    if (!g.calm) {
      notify("Soothe is recharging");
      return;
    }
    effect(false);
    tap((x) => x + 1);
    set((x) => advance(x, Date.now(), true));
  }
  // A guest who just reached a new stage says thank you.
  function closer(after) {
    const kind = after.hearts.findIndex(
      (_, k) => friendLevel(after, k) > friendLevel(g, k),
    );
    if (kind >= 0) thank({ kind, level: friendLevel(after, kind) });
  }
  function hello(j) {
    const after = greet(g, j);
    if (after === g) return false;
    const { kind } = g.visitor;
    effect(true, kind === 1 ? sparkle : chirp);
    set((x) => greet(x, j));
    notify(
      guests[kind][1] + " +3 ♥ and " + fmt(after.cash - g.cash) + " coins",
      2200,
    );
    closer(after);
    return true;
  }
  function pickUp(index) {
    const after = gather(g, index);
    if (after === g) return;
    effect(!after.event, after.event ? pop : fanfare);
    set((x) => gather(x, index));
    if (after.event) return;
    celebrate((n) => n + 1);
    notify(rewards[events[g.place].reward] + "!", 2400);
  }
  function openPresent() {
    const gift = present(g, Date.now()),
      after = unwrap(g, Date.now());
    if (!gift) return;
    effect(true, sparkle);
    set(after);
    openParcel(gift);
    closer(after);
  }
  const next = nextResort(g);
  const starText =
    next && g.place === g.highest ? next.stars + "/" + next.goal : g.stars;
  const rating = g.served ? Math.round(g.ratings / g.served) : 100;
  const active = g.levels.filter(Boolean).length;
  const queue = (j) => g.walkers.filter((w) => w.to === j && !w.left).length;
  function see(j) {
    pick(j);
    cameraTo("focus");
    show("station");
  }
  // Placing happens on the map, so everything else gets out of the way.
  function place(view) {
    show(null);
    cameraTo(view);
  }
  function arrange(change, done) {
    if (change(g) === g) {
      notify("No free space there");
      return;
    }
    effect(false);
    set(change);
    notify(done);
  }
  function upgrade(j, amount = 1) {
    const { n, price } = bulk(g, j, amount);
    if (g.cash < price) {
      notify("Need " + fmt(price - g.cash) + " more coins");
      return;
    }
    if (!n) return;
    effect(true);
    set((x) => buyMany(x, j, n));
    const milestone = tiers.findLastIndex(
      (l) => l > g.levels[j] && l <= g.levels[j] + n,
    );
    if (milestone >= 0)
      notify(upgrades(j, g.place)[milestone] + " unlocked!", 2400);
  }
  // Used by dragging, by tapping and by the button in the crew tray.
  function station(worker, j) {
    if (!crew[worker] || g.staff[worker] === j) return;
    const hiring = g.staff[worker] < 0,
      name = crew[worker][0];
    if (assign(g, worker, j) === g) {
      notify(
        hiring && g.cash < hireCost(g, worker)
          ? "Need " + fmt(hireCost(g, worker) - g.cash) + " more coins"
          : "New staff need a free station",
      );
      return;
    }
    effect(hiring);
    set((x) => assign({ ...x, selected: j }, worker, j));
    pickHelper(null);
    notify(name + (hiring ? " joined " : " moved to ") + names(g, j));
  }
  function mapAction(j, msg) {
    if (!Number.isInteger(j) || j < 0 || j >= g.levels.length) return;
    if (msg.action !== "editing" && msg.action !== "camera") wake();
    if (msg.action === "collect") {
      pickUp(msg.index);
      return;
    }
    if (msg.action === "visitor") {
      const v = g.visitor;
      if (!v || hello(j)) return;
      pick(v.want);
      cameraTo("focus");
      notify("Now tap " + names(g, v.want));
      return;
    }
    if (
      msg.action === "decorate" &&
      !(g.decor[msg.index]) &&
      g.cash < ornamentCost(g)
    ) {
      notify("Need " + fmt(ornamentCost(g) - g.cash) + " more coins");
      return;
    }
    if (["place", "decorate", "remove"].includes(msg.action)) {
      const building = msg.action === "place" && !g.levels[j];
      if (building && g.cash < cost(g, j)) {
        notify("Need " + fmt(cost(g, j) - g.cash) + " more coins");
        return;
      }
      if (building) effect(true);
      set((x) => design(x, j, msg));
      if (msg.action === "place") show("station");
      return;
    }
    if (msg.action === "editing") {
      setEditing(!!msg.on);
      if (msg.on) show(null);
      return;
    }
    if (msg.action === "camera") {
      setMoved(!!msg.away);
      return;
    }
    if (msg.action === "close") {
      show(null);
      return;
    }
    if (!g.levels[j]) return;
    if (msg.action === "assign") {
      station(msg.worker, j);
      return;
    }
    if (picked !== null) {
      station(picked, j);
      return;
    }
    if (hello(j)) return;
    pick(j);
    if (msg.action === "soothe") soothe();
    else {
      effect(false, chirp);
      show("station");
    }
  }
  // Stock flickers around zero, so keep warnings up for a while.
  if (empty.current.place !== g.place)
    empty.current = { place: g.place, ticks: [] };
  g.stock.forEach((n, j) => {
    if (!n && active > j && active > 1) empty.current.ticks[j] = g.tick;
  });
  const isLow = (j) => g.tick - empty.current.ticks[j] < 20;
  const lowest = supplies.findIndex((_, j) => isLow(j));
  const lacks = (j) => (isLow(services[j][5]) ? services[j][5] : isLow(0) ? 0 : -1);
  const visits = d.alt
      ? d.progress
      : d.ids.reduce((n, j) => n + Math.min(d.target, g.visits[j]), 0),
    goal = d.target * (d.alt ? 1 : d.ids.length);
  const unmet = (j) =>
    d.ids.includes(j) && (g.visits[j] < d.target || g.levels[j] < d.tier);
  const frame = { top: safe.top + 108, bottom: safe.bottom + 88 };
  const inset = editing
    ? { top: safe.top + 62, bottom: safe.bottom + 70 }
    : panel && held === null
      ? { top: compact ? safe.top + 60 : frame.top, bottom: Math.max(stack, frame.bottom) }
      : frame;
  const visitor = g.visitor,
    event = g.event && events[g.place],
    friends = arrangement(g).pairs;
  const viewProps = {
    positions: g.positions,
    decor: g.decor,
    ornaments: ornaments.map((name, k) => (unlocked(g, k) ? name : null)),
    ornamentCost: fmt(ornamentCost(g)),
    hats: g.hats,
    paired: friends.flat(),
    moods: g.moods,
    cheer,
    event: g.event,
    eventInfo: event && { icon: event.icon, task: event.task },
    visitor: visitor && {
      ...visitor,
      text:
        guests[visitor.kind][1] +
        (visitor.want < 0 ? " 👋" : " → " + services[visitor.want][1]),
      label:
        guests[visitor.kind][0] +
        (visitor.want < 0
          ? " is saying hello"
          : " would like " + names(g, visitor.want)),
    },
    cash: g.cash,
    prices: g.levels.map((_, j) => cost(g, j)),
    labels: g.levels.map((_, j) => fmt(cost(g, j))),
    titles: g.levels.map((_, j) => names(g, j)),
    ...camera,
    levels: g.levels,
    selected: i,
    staff: g.staff,
    place: g.place,
    active: g.active,
    walkers: g.walkers,
    stock: g.stock,
    tick: g.tick,
    // Rings fill between ticks at the speed each station is working.
    progress: g.levels.map((l, j) => (l ? g.clocks[j] / services[j][3] : 0)),
    rate: g.levels.map((l, j) => (l ? speed(g, j) / services[j][3] : 0)),
    needs: g.levels.map((l, j) =>
      l && isLow(services[j][5])
        ? supplyIcons[services[j][5]]
        : !j && isLow(0)
          ? supplyIcons[0]
          : "",
    ),
    goals: g.levels.map((l, j) => !!l && unmet(j)),
    card: panel === "station",
    inset,
    frame,
    safe: { top: safe.top, bottom: safe.bottom },
    pulse,
    still,
    paused: paused || travel,
  };
  const tip = guideStep(g);
  const gift = present(g, Date.now());
  // The most pressing thing going on, if any.
  const banner = event
    ? {
        icon: event.icon,
        title: event.name + (event.slow ? " is slowing care" : ""),
        sub:
          event.task +
          " • " +
          g.event.spots.length +
          " left • " +
          (g.event.until - g.tick) +
          "s",
        action: "Do one",
        label: event.task + ", " + g.event.spots.length + " left",
        press: () => pickUp(0),
      }
    : visitor
      ? {
          icon: guests[visitor.kind][1],
          title:
            guests[visitor.kind][0] +
            (visitor.want < 0
              ? " dropped by!"
              : " wants " + names(g, visitor.want)),
          sub:
            (visitor.want < 0 ? "Say hello for a tip" : "Tap it on the map") +
            " • " +
            (visitor.until - g.tick) +
            "s",
          action: visitor.want < 0 ? "Hello!" : "Take there",
          press: () => hello(visitor.want < 0 ? visitor.at : visitor.want),
        }
      : gift
        ? {
            icon: "🎁",
            title: guests[gift.kind][0] + " brought a present",
            sub: "One guest visits each day",
            action: "Open",
            press: openPresent,
          }
        : g.buff
          ? {
              icon: "✨",
              title: g.buff.kind === "fees" ? "Double fees" : "Faster care",
              sub: g.buff.until - g.tick + "s left",
            }
          : null;
  const locked = order.filter((j) => !g.levels[j]);
  const shown = order.filter(
    (j) => g.levels[j] || locked.indexOf(j) < 3 || d.ids.includes(j),
  );
  const dragHelper = (j) => ({
    start(x, y) {
      pickHelper(null);
      hold(j);
      finger.setValue({ x: x - 32, y: y - 48 });
      cameraTo("all");
    },
    move(x, y) {
      finger.setValue({ x: x - 32, y: y - 48 });
      if (Date.now() - lastDrag.current < 30) return;
      lastDrag.current = Date.now();
      scene.current?.send("drag", x, y, canTake(j));
    },
    end(drop, x, y) {
      scene.current?.send("drag", drop ? x : -999, drop ? y : -999, canTake(j));
      scene.current?.send("drop", j);
      hold(null);
    },
  });
  const canTake = (j) =>
    g.levels.map((l, k) => !!l && g.staff[j] !== k && assign(g, j, k) !== g);
  const amounts = (
    <V style={{ ...row, gap: 4 }}>
      {[1, 10, Infinity].map((n) => (
        <B
          key={n}
          label={n === Infinity ? "Buy max" : "Buy " + n}
          aria-pressed={n === size}
          press={() => resize(n)}
          style={{
            minWidth: width < 360 ? 34 : 42,
            height: 36,
            borderRadius: 18,
            paddingHorizontal: width < 360 ? 5 : 8,
            backgroundColor: n === size ? mint : "#ffffff90",
          }}
        >
          <T n={13}>{n === Infinity ? "Max" : "×" + n}</T>
        </B>
      ))}
    </V>
  );
  const batch = bulk(g, i, size),
    worker = g.staff.indexOf(i),
    looks = upgrades(i, g.place),
    pending = tiers.findIndex((l) => l > g.levels[i]),
    from = pending > 0 ? tiers[pending - 1] : 0,
    lack = lacks(i),
    extra = bonuses(g, i),
    raised = Math.round(
      baseFee(g, i) * (g.levels[i] + Math.max(1, batch.n)) * (1 + extra.total),
    );
  const percent = (x) => "+" + Math.round(x * 100) + "%";
  const goalXp = picked === null ? 0 : training[crewLevel(g, picked) - 1];
  const list = { paddingHorizontal: 10, maxHeight: height * 0.34 };
  const giver = (kind) =>
    guests[gifts.findIndex((x) => x.ornament === kind)][0];
  const trays = {
    station: () => ({
      title: services[i][1] + " " + names(g, i),
      extra: (
        <Button
          quiet
          title={(width < 360 ? "+" : "✨ +") + Math.round(extra.total * 100) + "%"}
          label={"Bonuses, plus " + Math.round(extra.total * 100) + " percent"}
          press={() => show("bonus")}
          style={{ minHeight: 38 }}
        />
      ),
      body: (
        <V style={{ paddingHorizontal: 12, gap: 8 }}>
          <T n={14} c={soft} style={{ paddingHorizontal: 6, marginTop: -8 }}>
            {"Lv. " +
              g.levels[i] +
              " • +" +
              fmt(fee(g, i)) +
              " / " +
              services[i][3] +
              "s • " +
              guests[g.active[i].kind][0] +
              (g.moods[i] >= 85 ? " 😊" : g.moods[i] && g.moods[i] < 55 ? " 😠" : "") +
              (queue(i) ? " • " + queue(i) + " waiting" : "")}
          </T>
          {lack >= 0 ? (
            <Button
              title={supplyIcons[lack] + " " + supplies[lack] + " ran out • Restock"}
              press={() => show("supplies")}
              style={{ backgroundColor: "#ffd9cd" }}
            />
          ) : (
            <B
              label={
                "Looks, " +
                (pending >= 0
                  ? "next " + looks[pending] + " at level " + tiers[pending]
                  : "all built")
              }
              press={() => show("looks")}
              style={{
                alignItems: "stretch",
                gap: 5,
                minHeight: 40,
                paddingHorizontal: 6,
              }}
            >
              <T n={14}>
                {pending >= 0
                  ? "Next look: " + looks[pending] + " at Lv. " + tiers[pending] + " ›"
                  : "Fully transformed ›"}
              </T>
              <Bar
                value={
                  pending >= 0
                    ? (g.levels[i] - from) / (tiers[pending] - from)
                    : 1
                }
              />
            </B>
          )}
          <V style={row}>
            <Button
              title={
                g.levels[i] >= 50
                  ? "Max level"
                  : "↑" + (batch.n > 1 ? batch.n : "") + " " + fmt(batch.price)
              }
              sub={
                g.levels[i] >= 50 ? null : "+" + fmt(fee(g, i)) + " → +" + fmt(raised)
              }
              label={
                g.levels[i] >= 50
                  ? "Max level"
                  : "Upgrade " +
                    batch.n +
                    " for " +
                    fmt(batch.price) +
                    ", fee goes from " +
                    fmt(fee(g, i)) +
                    " to " +
                    fmt(raised)
              }
              on={g.levels[i] < 50 && g.cash >= batch.price}
              press={() => upgrade(i, batch.n)}
              style={{ flex: 1.3 }}
            />
            <Button
              quiet
              title={width < 360 ? "Soothe " + g.calm : "Soothe " + g.calm + "/" + CALM}
              label={"Soothe, " + g.calm + " of " + CALM + " left"}
              on={g.calm > 0}
              press={soothe}
              style={{ flex: 1 }}
            />
          </V>
          <V style={{ ...row, justifyContent: "space-between" }}>
            {amounts}
            <V style={{ ...row, gap: 6 }}>
              <Button
                quiet
                title={
                  worker < 0
                    ? "＋ Crew"
                    : crew[worker][1] + (width < 360 ? "" : " " + crew[worker][0])
                }
                label={worker >= 0 ? "Crew, " + crew[worker][0] + " on duty" : "Add crew"}
                press={() => show("crew")}
              />
              <Button
                quiet
                title="Move"
                press={() => place("place" + i)}
              />
            </V>
          </V>
        </V>
      ),
    }),
    bonus: () => ({
      title: names(g, i) + " bonuses",
      body: (
        <ScrollView style={list}>
          {[
            ["🌷", "Pretty surroundings", arrangement(g).pretty[i] + "/5 kinds of decoration close by", extra.decor],
            ["🧩", "Matching sets", arrangement(g).sets.length + " sets of three at this resort", extra.sets],
            ["🎓", "Crew experience", worker < 0 ? "Nobody on duty here" : crew[worker][0] + " is level " + crewLevel(g, worker), extra.crew],
            ["💞", "Good friends", extra.pair ? "Working near a friend" : pairs.map((p) => p.map((j) => crew[j][0]).join(" & ")).join(", "), extra.pair],
            ["🏆", "Grand rating", "From every resort, on the travel map", extra.grand],
          ].map(([icon, name, sub, value]) => (
            <Row
              key={name}
              icon={icon}
              name={name}
              sub={sub}
              end={
                <T bold={value > 0} style={{ paddingRight: 8 }}>
                  {percent(value)}
                </T>
              }
            />
          ))}
        </ScrollView>
      ),
    }),
    build: () => ({
      title: "Build",
      extra: amounts,
      body: (
        <Strip wide={wide} tall={height * 0.4}>
          {shown.map((j) => {
            const [, icon, , duration] = services[j],
              l = g.levels[j],
              buying = l ? bulk(g, j, size) : null,
              price = l ? buying.price : cost(g, j);
            return (
              <Tile
                key={j}
                icon={icon}
                name={names(g, j)}
                dim={!l}
                on={i === j}
                sub={
                  l
                    ? "Lv. " + l + " • +" + fmt(fee(g, j))
                    : "New • +" + fmt(baseFee(g, j)) + " / " + duration + "s"
                }
                press={l ? () => see(j) : null}
                end={
                  <Button
                    title={
                      l >= 50
                        ? "Max"
                        : (l
                            ? "↑" + (buying.n > 1 ? buying.n : "") + " "
                            : "🔑 ") + fmt(price)
                    }
                    label={
                      l >= 50
                        ? names(g, j) + " is at max level"
                        : (l ? "Upgrade " : "Build ") + names(g, j) + ", " + fmt(price)
                    }
                    on={l < 50 && g.cash >= price}
                    press={() => {
                      if (!l) return place("place" + j);
                      upgrade(j, buying.n);
                      cameraTo("focus");
                    }}
                  />
                }
              />
            );
          })}
          {services.length > shown.length && (
            <V style={{ ...mid, width: 110 }}>
              <T n={13} c={soft}>
                {"🔒 " + (services.length - shown.length) + " more"}
              </T>
            </V>
          )}
        </Strip>
      ),
    }),
    crew: () => ({
      title: "Crew",
      body: (
        <V style={{ paddingHorizontal: 10, gap: 4 }}>
          <V style={{ flexDirection: "row" }}>
            {crew.map(([name, icon], j) => (
              <Helper
                key={j}
                name={name}
                icon={icon}
                price={g.staff[j] < 0 ? hireCost(g, j) : null}
                level={g.hired[j] ? crewLevel(g, j) : 0}
                hat={g.hats[j] >= 0 ? hats[g.hats[j]][1] : null}
                on={picked === j}
                press={() => pickHelper(picked === j ? null : j)}
                drag={dragHelper(j)}
              />
            ))}
          </V>
          {picked === null ? (
            <Info style={{ textAlign: "center" }}>
              Drag someone onto a station, or tap them to read more.
            </Info>
          ) : (
            <V style={{ gap: 6 }}>
            <V style={{ paddingHorizontal: 4, gap: 3 }}>
              <T n={13}>
                {(crewLevel(g, picked) >= SKILLED ? "✓ " : "🔒 Lv. " + SKILLED + ": ") +
                  secondSkills[picked]}
              </T>
              <T n={13} c={soft}>
                {"💞 " +
                  pairs
                    .filter((p) => p.includes(picked))
                    .map((p) => crew[p.find((j) => j !== picked)][0])
                    .join(" and ") +
                  " nearby earns +20%"}
              </T>
              <T n={13} c={soft}>
                {"Lv. " +
                  crewLevel(g, picked) +
                  " • +5% a level" +
                  (goalXp
                    ? " • " + fmt(g.crewXp[picked]) + "/" + fmt(goalXp) + " treatments"
                    : " • Fully trained")}
              </T>
              <Bar value={goalXp ? g.crewXp[picked] / goalXp : 1} />
            </V>
            {hats.some((_, k) => given(g, "hat", k)) && (
              <V style={{ ...row, gap: 6, paddingHorizontal: 4 }}>
                {[-1, 0, 1, 2]
                  .filter((k) => k < 0 || given(g, "hat", k))
                  .map((k) => (
                    <Button
                      key={k}
                      quiet={g.hats[picked] !== k}
                      title={k < 0 ? "No hat" : hats[k][1]}
                      label={(k < 0 ? "No hat" : hats[k][0]) + " for " + crew[picked][0]}
                      press={() => {
                        effect(false);
                        set((x) => wear(x, picked, k));
                      }}
                      style={{ minWidth: 50 }}
                    />
                  ))}
              </V>
            )}
            <V style={{ ...row, paddingHorizontal: 4 }}>
              <V style={{ flex: 1 }}>
                <T n={14} bold>
                  {crew[picked][0] + " • " + crew[picked][3]}
                </T>
                <T n={13} c={soft}>
                  {g.staff[picked] >= 0
                    ? "At " + names(g, g.staff[picked]) + ". Tap a station to move."
                    : g.hired[picked]
                      ? "Tap a free station to start."
                      : "Tap a free station to hire."}
                </T>
              </V>
              {g.staff[picked] !== i && (
                <Button
                  title={
                    g.staff[picked] < 0
                      ? g.hired[picked]
                        ? "Start here"
                        : "Hire " + fmt(hireCost(g, picked))
                      : worker >= 0
                        ? "Swap here"
                        : "Move here"
                  }
                  label={
                    (g.staff[picked] >= 0 ? "Move " : g.hired[picked] ? "Start " : "Hire ") +
                    crew[picked][0] +
                    " to " +
                    names(g, i)
                  }
                  on={assign(g, picked, i) !== g}
                  press={() => station(picked, i)}
                />
              )}
            </V>
            </V>
          )}
        </V>
      ),
    }),
    supplies: () => ({
      title: "Supplies",
      body: (
        <Strip wide={wide} tall={height * 0.4}>
          {supplies.map((s, j) => (
            <Tile
              key={j}
              width={118}
              icon={supplyIcons[j]}
              name={s}
              dim={j >= active}
              on={j === lowest}
              sub={
                j >= active
                  ? "At " + (j + 1) + " stations"
                  : g.stock[j] + "/" + 12 * g.capacity[j] + " • +" + g.capacity[j] + "/4s"
              }
              progress={g.stock[j] / (12 * g.capacity[j])}
              end={
                <Button
                  title={"↑ " + fmt(supplyCost(g, j))}
                  label={"Expand " + s + " for " + fmt(supplyCost(g, j))}
                  on={j < active && g.cash >= supplyCost(g, j)}
                  press={() => {
                    effect(true);
                    set((x) => expand(x, j));
                  }}
                />
              }
            />
          ))}
        </Strip>
      ),
    }),
    decorate: () => ({
      title: "Decorate",
      extra: (
        <Button
          quiet
          title="Use a list"
          press={() => show("arrange")}
          style={{ minHeight: 38 }}
        />
      ),
      body: (
        <>
          <Strip wide={wide} tall={height * 0.4}>
            {ornaments.map((name, kind) => {
              const open = unlocked(g, kind),
                placed = g.decor.filter((o) => o.kind === kind).length;
              return (
                <Tile
                  key={name}
                  width={104}
                  icon={open ? ornamentIcons[kind] : "🎁"}
                  name={name}
                  dim={!open}
                  on={placed >= 3}
                  sub={
                    !open
                      ? "From " + giver(kind)
                      : placed >= 3
                        ? "Set of " + placed + " ✓"
                        : placed + "/3 for a set"
                  }
                  press={
                    open && g.decor.length < 60 && g.cash >= ornamentCost(g)
                      ? () => place("decor" + kind)
                      : null
                  }
                />
              );
            })}
          </Strip>
          <Info style={{ textAlign: "center" }}>
            {g.decor.length < 60
              ? fmt(ornamentCost(g)) +
                " coins each. Up to 5 kinds near a station earn +3% each, and every set of three earns +2%."
              : "You've placed all 60. Tap one on the map to change it."}
          </Info>
        </>
      ),
    }),
    // Everything the map does by touch, as buttons.
    arrange: () => ({
      title: "Arrange",
      body: (
        <ScrollView style={list}>
          <Info>{"Move " + names(g, i) + ", or add decorations near it for " +
              fmt(ornamentCost(g)) + " each."}</Info>
          <V style={{ ...row, gap: 5, paddingBottom: 6 }}>
            {[
              ["Up", 0, -1],
              ["Down", 0, 1],
              ["Left", -1, 0],
              ["Right", 1, 0],
            ].map(([way, dx, dz]) => (
              <Button
                key={way}
                quiet
                title={way}
                label={"Move " + names(g, i) + " " + way.toLowerCase()}
                press={() => arrange((x) => nudge(x, i, dx, dz), "Moved")}
                style={{ flex: 1 }}
              />
            ))}
          </V>
          {ornaments.map((name, kind) => {
            if (!unlocked(g, kind)) return null;
            const at = g.decor.findLastIndex((o) => o.kind === kind);
            return (
              <Row
                key={name}
                icon={ornamentIcons[kind]}
                name={name}
                sub={g.decor.filter((o) => o.kind === kind).length + " placed"}
                end={
                  <V style={{ ...row, gap: 5 }}>
                    <Button
                      quiet
                      title="−"
                      label={"Remove " + name}
                      on={at >= 0}
                      press={() =>
                        arrange(
                          (x) => design(x, 0, { action: "remove", index: at }),
                          "Removed",
                        )
                      }
                      style={{ width: 44 }}
                    />
                    <Button
                      quiet
                      title="＋"
                      label={"Add " + name + " for " + fmt(ornamentCost(g))}
                      on={g.decor.length < 60 && g.cash >= ornamentCost(g)}
                      press={() => arrange((x) => addOrnament(x, kind), "Added")}
                      style={{ width: 44 }}
                    />
                  </V>
                }
              />
            );
          })}
        </ScrollView>
      ),
    }),
    package: () => ({
      title: d.title,
      body: (
        <ScrollView style={list}>
          <V style={{ ...row, paddingBottom: 4 }}>
            {[listed(g), offer(g)].map((x, k) => (
              <B
                key={k}
                label={
                  (k === g.choice ? "Doing " : "Switch to ") + x.title
                }
                aria-pressed={k === g.choice}
                disabled={k !== g.choice && !!g.deadline}
                press={() => {
                  if (k === g.choice) return;
                  effect(false);
                  set((y) => choose(y, k));
                }}
                style={{
                  flex: 1,
                  gap: 2,
                  minHeight: 54,
                  borderRadius: 20,
                  paddingHorizontal: 8,
                  backgroundColor: k === g.choice ? mint : "#ffffff90",
                }}
              >
                <T n={14} bold>
                  {x.title}
                </T>
                <T n={12} c={soft}>
                  {k
                    ? "⭐ + 3 ♥ " + guests[x.friend][1]
                    : "⭐ + " + fmt(x.bonus) + " 🪙"}
                </T>
              </B>
            ))}
          </V>
          <Info>
            {d.alt ? d.text + ": " + d.progress + " of " + d.target + "." + (d.ready ? "" : " Switching starts the count over.") : d.target +
              " visits at each station, at level " +
              d.tier +
              " or higher" +
              (d.limit ? ", within 90 seconds." : ".")}
          </Info>
          {d.ids.map((j) => (
            <Row
              key={j}
              icon={services[j][1]}
              name={names(g, j)}
              sub={
                (g.levels[j] ? "Level " + g.levels[j] : "Not built") +
                " • " +
                Math.min(d.target, g.visits[j]) +
                "/" +
                d.target
              }
              progress={g.visits[j] / d.target}
              end={
                <Button
                  quiet
                  title={g.levels[j] ? "Show" : "Build"}
                  label={(g.levels[j] ? "Show " : "Build ") + names(g, j)}
                  press={() => (g.levels[j] ? see(j) : place("place" + j))}
                />
              }
            />
          ))}
          <Row
            icon="⭐"
            name="Reward"
            sub={
              "1 star, " +
              fmt(d.bonus) +
              " coins" +
              (d.alt ? " and 3 ♥ from " + guests[d.friend][0] : "")
            }
            progress={d.alt ? d.progress / d.target : null}
            end={
              d.ready ? (
                <Button title="Claim" press={collect} />
              ) : d.limit ? (
                <Button
                  title={g.deadline ? g.deadline - g.tick + "s" : "Start 90s"}
                  on={!g.deadline}
                  press={() => set(startRace)}
                />
              ) : null
            }
          />
        </ScrollView>
      ),
    }),
    looks: () => ({
      title: names(g, i) + " looks",
      body: (
        <Strip wide={wide} tall={height * 0.4}>
          {tiers.map((n, j) => (
            <Tile
              key={n}
              width={112}
              icon={g.levels[i] >= n ? services[i][1] : "🔒"}
              name={looks[j]}
              sub={g.levels[i] >= n ? "Built ✓" : "Level " + n}
              on={j === pending}
            />
          ))}
        </Strip>
      ),
    }),
    spa: () => ({
      title: resorts[g.place][1] + " " + resorts[g.place][0],
      extra: (
        <Button
          quiet
          title="Settings"
          press={() => showSettings(true)}
          style={{ minHeight: 38 }}
        />
      ),
      body: (
        <>
          <Info style={{ paddingHorizontal: 18 }}>
            {challenges[g.place] +
              " " +
              rating +
              "% satisfaction over " +
              fmt(g.served) +
              (g.served === 1 ? " treatment." : " treatments.")}
          </Info>
          <Strip wide={wide} tall={height * 0.4}>
            {guests.map(([name], j) => (
              <Guest key={name} g={g} kind={j} />
            ))}
          </Strip>
        </>
      ),
    }),
  };
  function collect() {
    effect(true, fanfare);
    set(claim);
    celebrate((n) => n + 1);
    if (!still) fly((n) => n + 1);
    closer(claim(g));
    notify("⭐ +1 star and " + fmt(d.bonus) + " coins", 2400);
    if (panel === "package") show(null);
  }
  const tray = panel && !editing ? trays[panel]() : null;
  const dock = [
    ["build", "🔨", "Build", locked.length && g.cash >= cost(g, locked[0])],
    [
      "crew",
      "🐾",
      "Crew",
      // Someone who came along has nothing to do yet.
      g.hired.some((h, j) => h && g.staff[j] < 0) &&
        g.levels.some((l, j) => l && !g.staff.includes(j)),
    ],
    ["supplies", "🧺", "Supplies", lowest >= 0],
    ["decorate", "🌷", "Decorate", false],
    ["travel", "🗺️", "Travel", next?.earned && g.cash >= next.price],
  ];
  const across = { width: "100%", maxWidth: wide ? 640 : 460, alignSelf: "center" };
  return (
    <Place.Provider value={g.place}>
      <V
        style={{
          flex: 1,
          backgroundColor: backgrounds[g.place],
          overflow: "hidden",
        }}
      >
        <StatusBar barStyle="dark-content" />
        <V style={fill} pointerEvents={held === null ? "auto" : "none"}>
          <Scene
            design={viewProps}
            pulse={pulse}
            onPick={mapAction}
            handle={scene}
          />
        </V>
        <V
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top: safe.top + 10,
            left: safe.left + 12,
            right: safe.right + 12,
            gap: 7,
          }}
        >
          {!editing && (
            <V
              pointerEvents="box-none"
              style={{ ...row, justifyContent: "space-between" }}
            >
              <Glass style={{ borderRadius: 24, flexShrink: 1 }}>
                <B
                  label={resorts[g.place][0] + ", " + starText + " stars. Spa details and settings"}
                  aria-expanded={panel === "spa"}
                  press={() => show(panel === "spa" ? null : "spa")}
                  style={{ ...row, height: 45, paddingHorizontal: 14, gap: 7 }}
                >
                  <Text style={{ fontSize: 18 }}>{resorts[g.place][1]}</Text>
                  {width >= 360 && (
                    <T bold style={{ flexShrink: 1 }}>
                      {resorts[g.place][0]}
                    </T>
                  )}
                  <T n={15}>★ {starText}</T>
                </B>
              </Glass>
              <Glass
                accessible
                accessibilityLabel={fmt(g.cash) + " coins"}
                style={{
                  ...row,
                  gap: 6,
                  height: 48,
                  borderRadius: 24,
                  paddingHorizontal: 14,
                }}
              >
                <Text style={{ fontSize: 17 }}>🪙</Text>
                <Animated.View style={{ transform: [{ scale: bump }] }}>
                  <T n={19} bold>
                    {fmt(g.cash)}
                  </T>
                </Animated.View>
              </Glass>
            </V>
          )}
          {!editing && !(compact && panel) && (
            <Glass
              style={{
                alignSelf: "flex-start",
                borderRadius: 22,
                maxWidth: "100%",
                ...(d.ready && { backgroundColor: gold }),
              }}
            >
              <B
                label={
                  d.ready
                    ? "Claim reward for " + d.title
                    : "Package, " + d.title + ", " + visits + " of " + goal
                }
                aria-expanded={panel === "package"}
                press={() =>
                  d.ready ? collect() : show(panel === "package" ? null : "package")
                }
                style={{ height: 43, paddingHorizontal: 14, gap: 4, minWidth: 176 }}
              >
                <T n={14} bold={d.ready}>
                  {d.ready
                    ? "⭐ Claim " + d.title
                    : "🎁 " +
                      d.title +
                      "  " +
                      (g.deadline ? g.deadline - g.tick + "s" : visits + "/" + goal)}
                </T>
                {!d.ready && (
                  <Bar
                    value={visits / goal}
                    style={{ height: 5, alignSelf: "stretch" }}
                  />
                )}
              </B>
            </Glass>
          )}
          {banner && !editing && !panel && <Banner {...banner} />}
          {tip && !banner && !editing && !panel && (
            <Glass
              style={{
                ...row,
                alignSelf: "flex-start",
                maxWidth: 330,
                borderRadius: 22,
                paddingLeft: 14,
                backgroundColor: "#ffeec9f0",
              }}
            >
              <Info style={{ flexShrink: 1, paddingHorizontal: 0, color: pine }}>
                {tip}
              </Info>
              <B
                label="Hide tips"
                press={() => set((x) => ({ ...x, guide: false }))}
                style={{ width: 44, height: 44 }}
              >
                <T n={14}>✕</T>
              </B>
            </Glass>
          )}
          {/* Always mounted so screen readers announce changes. */}
          <V
            pointerEvents="none"
            aria-live="polite"
            style={{
              alignSelf: "center",
              maxWidth: "100%",
              marginTop: editing ? 62 : 0,
            }}
          >
            {message ? (
              <V
                style={{
                  ...shadow,
                  backgroundColor: "#15483dee",
                  borderRadius: 22,
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                }}
              >
                <T n={15} c={cream}>
                  {message}
                </T>
              </V>
            ) : null}
          </V>
        </V>
        {!editing && (
          <V
            pointerEvents="box-none"
            onLayout={(e) => setStack(Math.round(e.nativeEvent.layout.height))}
            style={{
              position: "absolute",
              left: safe.left + 10,
              right: safe.right + 10,
              bottom: 0,
              gap: 8,
              paddingBottom: safe.bottom + 10,
            }}
          >
            {moved && !panel && (
              <Glass style={{ alignSelf: "flex-end", borderRadius: 24 }}>
                <B
                  label="Recenter map"
                  press={() => cameraTo("all")}
                  style={{ width: 45, height: 45 }}
                >
                  <Text style={{ fontSize: 20 }}>🧭</Text>
                </B>
              </Glass>
            )}
            {tray && (
              <V style={across}>
                <Tray
                  key={panel}
                  title={tray.title}
                  extra={tray.extra}
                  close={() => show(null)}
                  still={still}
                  hidden={held !== null}
                >
                  {tray.body}
                </Tray>
              </V>
            )}
            <Glass
              role="toolbar"
              aria-label="Spa controls"
              style={{
                ...row,
                ...across,
                maxWidth: 460,
                gap: 0,
                height: 64,
                borderRadius: 32,
                paddingHorizontal: 6,
              }}
            >
              {dock.map(([key, icon, name, alert]) => {
                const on = key === panel;
                return (
                  <B
                    key={key}
                    label={name + (alert ? ", needs attention" : "")}
                    aria-expanded={key === "travel" ? undefined : on}
                    press={() => {
                      if (key === "travel") {
                        show(null);
                        traveling(true);
                        return;
                      }
                      if (key === "crew" && !on) cameraTo("all");
                      show(on ? null : key);
                    }}
                    style={{
                      flex: 1,
                      height: 52,
                      borderRadius: 26,
                      backgroundColor: on ? "#98dfbdb0" : "transparent",
                    }}
                  >
                    <Text style={{ fontSize: 21 }}>{icon}</Text>
                    <T n={12}>{name}</T>
                    {alert ? (
                      <V
                        style={{
                          position: "absolute",
                          top: 5,
                          right: "24%",
                          width: 11,
                          height: 11,
                          borderRadius: 6,
                          borderWidth: 1.5,
                          borderColor: "#fff",
                          backgroundColor: "#ef6a4c",
                        }}
                      />
                    ) : null}
                  </B>
                );
              })}
            </Glass>
          </V>
        )}
        {held !== null && (
          <Animated.View
            pointerEvents="none"
            style={{
              ...mid,
              ...pill,
              ...shadow,
              position: "absolute",
              top: 0,
              left: 0,
              width: 64,
              height: 64,
              borderRadius: 32,
              backgroundColor: gold,
              transform: finger.getTranslateTransform(),
            }}
          >
            <Text style={{ fontSize: 34 }}>{crew[held][1]}</Text>
          </Animated.View>
        )}
        {travel && (
          <Travel
            g={g}
            safe={safe}
            width={width}
            still={still}
            close={() => traveling(false)}
            tour={(j) => {
              traveling(false);
              touring(j);
            }}
            go={(j) => {
              const first = j > g.highest;
              effect(first, first ? fanfare : undefined);
              arrive({ place: j, first });
              if (first) celebrate((n) => n + 1);
              set((x) => visit(x, j));
              cameraTo("all");
              traveling(false);
            }}
          />
        )}
        {arrival && (
          <Arrival
            key={arrival.place}
            {...arrival}
            still={still}
            done={() => arrive(null)}
          />
        )}
        {flight > 0 && (
          <StarFlight
            key={flight}
            from={{ x: width / 2, y: height * 0.4 }}
            to={{ x: safe.left + 100, y: safe.top + 34 }}
            done={() => fly(0)}
          />
        )}
        {friend && !parcel && !flight && (
          <Friend {...friend} close={() => thank(null)} />
        )}
        {parcel && (
          <Dialog title={"From " + guests[parcel.kind][0]}>
            <Image
              source={photos[parcel.kind]}
              accessibilityLabel={"Photo of " + guests[parcel.kind][0]}
              style={{ ...pill, width: 150, height: 150, borderRadius: 28, alignSelf: "center" }}
            />
            <T n={26} bold style={{ textAlign: "center" }}>
              {"🪙 " + fmt(parcel.cash)}
            </T>
            <T n={14} c={soft} style={{ textAlign: "center" }}>
              +3 ♥ • Someone new visits tomorrow
            </T>
            <Button title="Thank you!" press={() => openParcel(null)} />
          </Dialog>
        )}
        {away && (
          <Dialog title="Welcome back!">
            <T style={{ textAlign: "center" }}>
              {"You were away for " + timeAway(away.seconds)}
            </T>
            <T n={30} bold style={{ textAlign: "center" }}>
              {"🪙 +" + fmt(away.cash)}
            </T>
            <T n={14} c={soft} style={{ textAlign: "center" }}>
              {fmt(away.served) + " treatments finished"}
            </T>
            {away.seconds > 28800 && (
              <T n={14} c={soft} style={{ textAlign: "center" }}>
                Your spa earns for up to 8 hours
              </T>
            )}
            <Button title="Back to the spa" press={() => showAway(null)} />
          </Dialog>
        )}
        {settings && (
          <Dialog title="Settings">
            {[
              ["sound", "Sound effects"],
              ["music", "Music"],
              ["haptics", "Vibration"],
              ["still", "Reduce motion"],
              ["guide", "Beginner tips"],
            ].map(([key, name]) => (
              <Pressable
                key={key}
                accessibilityRole="switch"
                aria-checked={g[key]}
                aria-label={name}
                onPress={() => set((x) => ({ ...x, [key]: !x[key] }))}
                style={{ ...row, height: 44, justifyContent: "space-between" }}
              >
                <T>{name}</T>
                <V
                  style={{
                    ...mid,
                    width: 58,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: g[key] ? mint : "#e6e6da",
                  }}
                >
                  <T n={14}>{g[key] ? "On" : "Off"}</T>
                </V>
              </Pressable>
            ))}
            <Button
              quiet
              title={confirming ? "Tap again to erase everything" : "Start over"}
              style={confirming && { backgroundColor: "#ffc7b5" }}
              press={() => {
                if (!confirming) {
                  confirm(true);
                  return;
                }
                set((x) => ({
                  ...restore({ ...initial, stamp: Date.now() }),
                  sound: x.sound,
                  music: x.music,
                  haptics: x.haptics,
                  still: x.still,
                }));
                closeSettings();
                show(null);
                cameraTo("all");
              }}
            />
            <Button title="Done" press={closeSettings} />
          </Dialog>
        )}
      </V>
    </Place.Provider>
  );
}
function App() {
  const [loaded] = useFonts({
    Regular: require("@expo-google-fonts/quicksand/400Regular/Quicksand_400Regular.ttf"),
    Medium: require("@expo-google-fonts/quicksand/500Medium/Quicksand_500Medium.ttf"),
    Bold: require("@expo-google-fonts/quicksand/700Bold/Quicksand_700Bold.ttf"),
  });
  return loaded ? (
    <SafeAreaProvider>
      <ErrorBoundary>
        <Game />
      </ErrorBoundary>
    </SafeAreaProvider>
  ) : null;
}
registerRootComponent(App);
