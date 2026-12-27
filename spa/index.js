import React, { useState, useEffect, useRef } from "react";
import { registerRootComponent } from "expo";
import {
  View as V,
  ScrollView,
  Pressable,
  PanResponder,
  StatusBar,
  useWindowDimensions,
  AccessibilityInfo,
  AppState,
  Animated,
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
import useMusic, { useNature } from "./music";
import { allow, canRemind, clear, plan } from "./notify";
import { Arrival, Banner, Clouds, News, StarFlight, thanks } from "./Moments";
import Story, { Ending, Meet } from "./Telling";
import Journal, { Games } from "./Journal";
import Home, { callers } from "./Home";
import Play from "./Play";
import Share, { sharePhoto } from "./Share";
import {
  B,
  Bar,
  Button,
  Dialog,
  Glass,
  Icon,
  Info,
  Place,
  Row,
  Strip,
  T,
  Tile,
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
  stationIcon,
  timeAway,
  useBack,
} from "./ui";
const {
  design,
  ornaments,
  services,
  initial,
  restore,
  crew,
  guests,
  resorts,
  assign,
  speed,
  startRace,
  names,
  visit,
  cost,
  fee,
  baseFee,
  hireCost,
  nextResort,
  bulk,
  buyMany,
  order,
  nudge,
  addOrnament,
  care,
  carePay,
  cares,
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
  SEASONAL,
  brew,
  canReopen,
  canTell,
  claimWeek,
  condition,
  features,
  moonLevel,
  months,
  monthOf,
  nextScene,
  nextStars,
  reopen,
  reward: gameReward,
  spendTicket,
  tell,
  treasures,
  turnPage,
  weekly,
} = require("./game");
const {
  events,
  gifts,
  hats,
  pairs,
  rewards,
  secondSkills,
  SKILLED,
  training,
} = require("./delights");
const { loadSave, writeSave } = require("./save");
const { ALONE } = require("./care");
const { aims, chapters, recaps, tales } = require("./story");
const { games, gameAt } = require("./games");
const { reminders } = require("./reminders");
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
const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
// Everything the player decides. advance() keeps these references unchanged.
const choices = (g) => [
  g.cared,
  g.met,
  g.levels,
  g.staff,
  g.positions,
  g.decor,
  g.place,
  g.round,
  g.selected,
  g.sound,
  g.music,
  g.nature,
  g.haptics,
  g.still,
  g.guide,
  g.reminders,
  g.hearts,
  g.hats,
  g.hired,
  g.daily,
  g.choice,
  g.pages,
  g.tales,
  g.book,
  g.teas,
  g.plays,
  g.owned,
  g.tickets,
  g.weekDone,
  g.moons,
  g.home,
];
// A short panel above the dock. Swipe its title down to close it.
function Tray({ title, icon, extra, close, still, hidden, grow, children }) {
  const enter = useRef(new Animated.Value(still ? 1 : 0)).current;
  const latest = useRef(close);
  latest.current = close;
  useEffect(() => {
    if (still) return;
    Animated.timing(enter, {
      toValue: 1,
      duration: grow ? 260 : 190,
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
              outputRange: [grow ? -40 : 26, 0],
            }),
          },
          // A station's card grows out of the station.
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [grow ? 0.55 : 1, 1] }) },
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
          {icon && <Icon name={icon} size={34} />}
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
// Games made of ordinary screens. The scene draws the others.
const flat = (kind) => kind === "tea" || !!games[kind].puzzle;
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
  // Full pages over the map: the journal (with the tab to open), and home.
  const [journal, openJournal] = useState(null);
  const [home, goHome] = useState(false);
  // A mini game being played, and how it went.
  const [play, startPlay] = useState(null);
  // What the last guest cared for paid, shown rising from them.
  const [paid, showPaid] = useState(null);
  const [result, setResult] = useState(null);
  // A scene being told: a page of the story, a guest's tale, or one read again.
  const [story, tellStory] = useState(null);
  const [ending, showEnding] = useState(false);
  const [meeting, meet] = useState(false);
  const [photo, takePhoto] = useState(false);
  const [sharing, share] = useState(false);
  const [friendSpa, visitFriend] = useState(null);
  const [trip, embark] = useState(null);
  const [sure, askReopen] = useState(false);
  const [tour, touring] = useState(null);
  // Stations can be dragged only while this is on, so touching one can't move it.
  const [arranging, arrangeMap] = useState(false);
  const [arcade, openArcade] = useState(false);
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
  // and news that slides past without interrupting.
  const [cheer, celebrate] = useState(0);
  const [flight, fly] = useState(0);
  const [arrival, arrive] = useState(null);
  const [news, announce] = useState(null);
  const finger = useRef(new Animated.ValueXY()).current,
    scene = useRef(null),
    lastDrag = useRef(0),
    seenButtons = useRef(null);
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
    arrangeMap(false);
    pickHelper(null);
    askReopen(false);
    open(name);
  }
  useBack(() => {
    if (tour !== null) return false;
    if (settings) closeSettings();
    else if (arcade) openArcade(false);
    else if (arranging) arrangeMap(false);
    else if (away) showAway(null);
    else if (sharing) share(false);
    else if (photo) takePhoto(false);
    else if (story) finishStory();
    else if (play) leaveGame();
    else if (home) goHome(false);
    else if (journal) openJournal(null);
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
  const [wake, awake] = useMusic(g.place, ready && g.music && !paused);
  const hear = useNature(ready && g.nature && !paused, awake);
  function save(state) {
    if (!canSave.current) return;
    const now = Date.now(),
      backup = now - lastBackup.current > 60000;
    if (backup) lastBackup.current = now;
    lastSave.current = { time: now, parts: choices(state) };
    writeSave(Storage, state, backup).catch(() => notify("Save unavailable"));
  }
  // Nobody needs reminding while they're playing.
  useEffect(() => {
    if (ready && g.reminders && !paused) clear();
  }, [ready, g.reminders, paused]);
  const [blocked, block] = useState(false);
  async function toggle(key) {
    if (key === "reminders" && !g.reminders) {
      const ok = await allow();
      block(!ok);
      if (!ok) return;
    }
    if (key === "reminders" && g.reminders) clear();
    set((x) => ({ ...x, [key]: !x[key] }));
  }
  function welcome(old, next) {
    const seconds = Math.floor((Date.now() - old.stamp) / 1000);
    if (seconds >= 60 && next.cash > old.cash)
      showAway({
        seconds,
        cash: next.cash - old.cash,
        served: next.served - old.served,
        who: next.tally.slice(0, 9).map((n, k) => [n - old.tally[k], k]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).slice(0, 2),
        helper: next.staff.findIndex((i) => i >= 0),
      });
  }
  useEffect(() => {
    if (!ready) return;
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background" && !hidden.current) {
        hidden.current = true;
        pause(true);
        save(latest.current);
        if (latest.current.reminders) plan(reminders(latest.current, Date.now()));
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
  // Chapters open and close by themselves. Pages between wait to be tapped.
  const scenePage = ready ? nextScene(g) : null,
    busy =
      !ready || !g.met || story || arrival || flight || trip || away || play || travel || home || journal || settings || photo || editing || arranging || arcade || ending || tour !== null;
  useEffect(() => {
    if (busy || !scenePage || ![0, 3].includes(scenePage.part) || (!g.pages && g.cared < 2)) return;
    const id = setTimeout(() => openPage(), g.pages ? 500 : 900);
    return () => clearTimeout(id);
  }, [!!busy, g.pages, !!scenePage, g.cared > 1]);
  // Say so when a button opens, and where it is.
  useEffect(() => {
    if (!ready) return;
    const now = features(g),
      was = seenButtons.current;
    seenButtons.current = now;
    if (!was) return;
    const fresh = [
      ["games", "play", "Games are open", "Puzzles and more, at the bottom of the screen"],
      ["decorate", "decorate", "You can decorate now", "Look in Build, under Decor"],
      ["travel", "travel", "Travel is open", "See where Nana went, at the bottom of the screen"],
    ].find(([key]) => now[key] && !was[key]);
    if (fresh) announce({ id: Date.now(), icon: fresh[1], title: fresh[2], sub: fresh[3] });
  }, [ready, g.stars, g.highest, g.levels]);
  if (!ready) return null;
  if (tour !== null || friendSpa)
    return (
      <Tour
        start={tour ?? 0}
        guest={friendSpa}
        highest={g.highest}
        still={still}
        safe={safe}
        exit={() => {
          cameraTo("all");
          touring(null);
          visitFriend(null);
        }}
      />
    );
  const i = g.selected,
    d = deal(g);
  // Look after a guest who asked. The map plays it out and sends the score.
  function tend(j, score) {
    const after = care(g, j, score);
    if (after === g) return;
    effect(true, score > 2 ? sparkle : coin);
    set((x) => care(x, j, score));
    showPaid({
      id: Date.now(),
      i: j,
      score,
      text: ["", "Good", "Lovely", "Perfect!"][score] + (after.streak > 1 ? " ×" + after.streak : "") + " :coin: +" + fmt(after.cash - g.cash),
    });
    closer(after);
  }
  // A guest who just reached a new stage says thank you.
  function closer(after) {
    const kind = after.hearts.findIndex(
      (_, k) => friendLevel(after, k) > friendLevel(g, k),
    );
    if (kind < 0) return;
    const level = friendLevel(after, kind);
    announce({
      id: Date.now(),
      icon: "g" + kind,
      title: ["You met " + guests[kind][0], guests[kind][0] + " is a friend", guests[kind][0] + " is a good friend", guests[kind][0] + " is a close friend", guests[kind][0] + " is a friend for good"][level - 1],
      sub: thanks(kind, level),
    });
  }
  function openPage() {
    const page = nextScene(latest.current);
    if (!page) return;
    show(null);
    tellStory({
      ...page,
      chapter: page.part ? null : page.chapter + 1,
      before: page.chapter ? recaps[page.chapter - 1] : null,
      aim: aims[page.chapter],
      kind: "page",
    });
  }
  function hearTale(kind) {
    openJournal(null);
    show(null);
    tellStory({ title: guests[kind][0], lines: tales[kind][g.tales[kind]], kind: "tale", guest: kind });
  }
  function finishStory() {
    const { kind, guest, part, back } = story;
    tellStory(null);
    if (kind === "tale") {
      set((x) => tell(x, guest));
      effect(true, sparkle);
    }
    if (back) openJournal(back);
    if (kind !== "page") return;
    set((x) => turnPage(x));
    if (part !== 3) return;
    effect(true, fanfare);
    celebrate((n) => n + 1);
    cameraTo("all");
    if (g.pages === chapters.length * 4 - 1) showEnding(true);
    else announce({ id: Date.now(), icon: "lantern", title: "The lantern is lit", sub: g.pages + 1 + " pages of Nana's story" });
  }
  function startGame(kind) {
    openArcade(false);
    show(null);
    setResult(null);
    effect(false);
    startPlay({ kind, key: Date.now(), guest: (g.active[games[kind].station] || g.active[g.selected])?.kind ?? 0 });
  }
  function leaveGame() {
    startPlay(null);
    setResult(null);
    cameraTo("all");
  }
  function finishGame(score, tea, picked) {
    if (!play || result) return;
    const brewed = tea == null ? g : brew(g, ...picked),
      after = gameReward(brewed, play.guest, score, games[play.kind].puzzle && play.kind);
    effect(true, score > 2 ? fanfare : sparkle);
    set(after);
    setResult({
      score,
      tea,
      fresh: tea != null && !g.teas[tea],
      hearts: after.hearts[play.guest] - g.hearts[play.guest],
      coins: tea == null ? after.cash - g.cash : 0,
      found: after.book.findIndex((n, k) => n > g.book[k]),
    });
    closer(after);
  }
  function hello(j) {
    const after = greet(g, j);
    if (after === g) return false;
    const { kind } = g.visitor;
    effect(true, kind === 1 ? sparkle : chirp);
    set((x) => greet(x, j));
    notify(
      guests[kind][0] + " +3 ♥ and " + fmt(after.cash - g.cash) + " coins",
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
    const found = after.book.findIndex((n, k) => n > g.book[k]);
    if (found >= 0)
      announce({
        id: Date.now(),
        icon: "t" + found,
        title: "You found: " + treasures[found][0],
        sub: rewards[events[g.place].reward],
      });
    else notify(rewards[events[g.place].reward] + "!", 2400);
  }
  function openPresent() {
    const gift = present(g, Date.now()),
      after = unwrap(g, Date.now());
    if (!gift) return;
    effect(true, sparkle);
    set(after);
    announce({
      id: Date.now(),
      icon: "g" + gift.kind,
      title: guests[gift.kind][0] + " brought " + fmt(gift.cash) + " coins",
      sub: "+3 ♥ • Someone new visits tomorrow",
    });
  }
  const next = nextResort(g);
  const starText =
    next && g.place === g.highest ? next.stars + "/" + next.goal : g.stars;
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
    if (msg.action === "ear") {
      hear(msg.levels);
      return;
    }
    if (!Number.isInteger(j) || j < 0 || j >= g.levels.length) return;
    if (!["editing", "camera", "beat", "score", "photo"].includes(msg.action)) wake();
    if (msg.action === "beat") {
      effect(false, msg.good ? chirp : pop);
      return;
    }
    if (msg.action === "score") {
      if (play && msg.key === play.key) finishGame(msg.score);
      return;
    }
    if (msg.action === "photo") {
      sharePhoto(msg.image, notify);
      return;
    }
    if (msg.action === "lift") {
      effect(true, pop);
      return;
    }
    if (msg.action === "blocked") {
      notify("No room there. Try some open ground.");
      return;
    }
    if (msg.action === "care") {
      tend(j, msg.score);
      return;
    }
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
      if (msg.dragged) effect(false, chirp);
      else if (msg.action === "place") show("station");
      return;
    }
    if (msg.action === "editing") {
      setEditing(!!msg.on);
      if (msg.on && !arranging) show(null);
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
    effect(false, chirp);
    show("station");
  }
  const visits = d.alt
      ? d.progress
      : d.ids.reduce((n, j) => n + Math.min(d.target, g.visits[j]), 0),
    goal = d.target * (d.alt ? 1 : d.ids.length);
  const unmet = (j) =>
    d.ids.includes(j) && (g.visits[j] < d.target || g.levels[j] < d.tier);
  const frame = { top: safe.top + 108, bottom: safe.bottom + 88 };
  const inset = editing || arranging
    ? { top: safe.top + 62, bottom: safe.bottom + 70 }
    : panel && held === null
      ? { top: safe.top + 60, bottom: Math.max(stack, frame.bottom) }
      : frame;
  const visitor = g.visitor,
    event = g.event && events[g.place],
    on = features(g),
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
    eventInfo: event && { icon: ":event" + g.place + ":", task: event.task },
    visitor: visitor && !photo && !story && {
      ...visitor,
      text:
        ":g" +
        visitor.kind +
        ": " +
        (visitor.want < 0 ? "Hello!" : "→ :" + stationIcon(g, visitor.want) + ":"),
      label:
        guests[visitor.kind][0] +
        (visitor.want < 0
          ? " is saying hello"
          : " would like " + names(g, visitor.want)),
    },
    arranging,
    asks: photo || story || arranging || picked !== null ? null : g.asks.map((j) => ({ i: j, how: cares[j][0], text: cares[j][1], icon: stationIcon(g, j) })),
    paid,
    cash: g.cash,
    prices: g.levels.map((_, j) => cost(g, j)),
    labels: photo || story || arranging ? null : g.levels.map((_, j) => fmt(cost(g, j))),
    building: panel === "build",
    lit: g.pages >= g.place * 4 + 4,
    moons: g.moons[g.place],
    nana: g.pages >= chapters.length * 4,
    stage: play && !flat(play.kind)
      ? { kind: play.kind, key: play.key, guest: play.guest, place: g.place, moons: g.moons[g.place], top: safe.top + 100, bottom: safe.bottom + (result ? 290 : 130) }
      : home
        ? { kind: "home", key: 0, home: g.home, friends: callers(g, g.stamp), nana: g.pages >= chapters.length * 4, lanterns: Math.floor(g.pages / 4), place: g.place, moons: g.moons[g.place], top: safe.top + 60, bottom: safe.bottom + 260 }
        : null,
    titles: g.levels.map((_, j) => names(g, j)),
    ...camera,
    levels: g.levels,
    selected: i,
    staff: g.staff,
    place: g.place,
    active: g.active,
    walkers: g.walkers,
    tick: g.tick,
    // Rings fill between ticks at the speed each station is working.
    progress: g.levels.map((l, j) => (l ? g.clocks[j] / services[j][3] : 0)),
    rate: g.levels.map((l, j) => (l ? speed(g, j) / services[j][3] : 0)),
    goals: g.levels.map((l, j) => !!l && unmet(j)),
    card: panel === "station",
    inset,
    frame,
    safe: { top: safe.top, bottom: safe.bottom },
    pulse,
    still,
    paused: paused || travel || arcade || !!journal || (play && flat(play.kind)),
  };
  // Why stars matter: the next page of the story, the lantern, or the next spa.
  const need = nextStars(g);
  const quest = !need
    ? next
      ? "then " + resorts[next.j][0]
      : "look after everyone"
    : need.stars + (need.stars === 1 ? " star to " : " stars to ") + ["", "the next page", "the next page", "light the lantern"][need.part];
  const gift = present(g, Date.now());
  // One thing to do next. Whatever can't wait comes first, and the package last.
  const teller = guests.findIndex((_, k) => canTell(g, k, Date.now()));
  // The goal, as the one thing that moves it along now.
  const todo = d.alt
    ? -1
    : (d.ids.find((j) => !g.levels[j]) ?? d.ids.find((j) => g.levels[j] < d.tier) ?? d.ids.find((j) => g.visits[j] < d.target) ?? -1);
  // Where a guest is waiting, at a station the goal needs if there is one.
  const asker = g.asks.includes(todo) ? todo : (g.asks.find(unmet) ?? g.asks[0]);
  function goTo(j) {
    show(null);
    pick(j);
    cameraTo("focus");
  }
  function goalStep() {
    const base = { icon: d.alt ? "g" + d.friend : "star", sub: visits + "/" + goal + " • " + quest, value: visits / goal };
    if (d.limit && !g.deadline && d.ids.every((j) => g.levels[j] >= d.tier))
      return { ...base, title: d.title, sub: "Each station twice in 90 seconds", action: "Start", label: "Start " + d.title, press: () => set(startRace) };
    if (todo >= 0 && g.levels[todo] < d.tier) {
      const built = g.levels[todo],
        price = cost(g, todo),
        name = names(g, todo);
      base.icon = stationIcon(g, todo);
      base.title = built ? "Upgrade " + name : "Build " + name;
      if (g.cash >= price)
        return {
          ...base,
          sub: built ? "Level " + d.tier + " • " + quest : "For the next star • " + quest,
          action: built ? "Upgrade" : "Build",
          label: "Next step, " + base.title,
          press: () => (built ? (goTo(todo), upgrade(todo)) : place("place" + todo)),
        };
      base.sub = "Care for guests to earn " + fmt(price - g.cash) + " more";
      base.value = g.cash / price;
    } else base.title = d.alt ? d.text : "Care for guests at " + names(g, todo);
    return asker == null
      ? base
      : { ...base, action: "Go", label: "Next step, go to " + guests[g.active[asker].kind][0], press: () => goTo(asker) };
  }
  const step = event
    ? {
        icon: "event" + g.place,
        title: event.name + (event.slow ? " is slowing care" : ""),
        sub: g.event.spots.length + " left • " + event.task,
        action: "Do one",
        label: event.task + ", " + g.event.spots.length + " left",
        press: () => pickUp(0),
      }
    : visitor
      ? {
          icon: "g" + visitor.kind,
          title:
            guests[visitor.kind][0] +
            (visitor.want < 0
              ? " dropped by!"
              : " wants " + names(g, visitor.want)),
          sub: visitor.want < 0 ? "Say hello for a tip" : "Tap it on the map",
          action: visitor.want < 0 ? "Hello!" : "Take there",
          press: () => hello(visitor.want < 0 ? visitor.at : visitor.want),
        }
      : !g.pages && g.cared < 2
        ? {
            icon: "g" + (g.active[0]?.kind ?? 0),
            title: guests[g.active[0]?.kind ?? 0][0] + " needs you",
            sub: "Press and hold on the orange tub",
            action: "Care",
            label: "Care for your first guest",
            press: () => tend(g.asks[0], 2),
          }
      : d.ready
        ? {
            icon: "star",
            title: d.title + " is done",
            sub: "+1 star and " + fmt(d.bonus) + " coins",
            action: "Claim",
            label: "Claim reward for " + d.title,
            tone: gold,
            press: collect,
          }
        : scenePage
          ? {
              icon: scenePage.part ? "journal" : "letter",
              title: "The story goes on",
              sub: scenePage.title,
              action: "Listen",
              press: openPage,
            }
          : gift
            ? {
                icon: "gift",
                title: guests[gift.kind][0] + " brought a present",
                sub: "One guest visits each day",
                action: "Open",
                press: openPresent,
              }
            : next?.earned && g.cash >= next.price && on.travel
              ? {
                  icon: "travel",
                  title: "Follow Nana to " + resorts[next.j][0],
                  sub: "Chapter " + (next.j + 1) + " is waiting",
                  action: "Travel",
                  press: () => traveling(true),
                }
                  : {
                      ...goalStep(),
                      ...((g.buff || g.deadline) && {
                        sub: g.buff
                          ? (g.buff.kind === "fees" ? "Double fees • " : "Faster care • ") + (g.buff.until - g.tick) + "s"
                          : g.deadline - g.tick + "s left • " + visits + "/" + goal,
                      }),
                    };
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
  const batch = bulk(g, i, 1),
    most = bulk(g, i, Infinity),
    worker = g.staff.indexOf(i),
    looks = upgrades(i, g.place),
    pending = tiers.findIndex((l) => l > g.levels[i]),
    from = pending > 0 ? tiers[pending - 1] : 0,
    extra = bonuses(g, i),
    raised = Math.round(
      baseFee(g, i) * (g.levels[i] + Math.max(1, batch.n)) * (1 + extra.total),
    );
  const other = g.choice ? listed(g) : offer(g);
  const percent = (x) => "+" + Math.round(x * 100) + "%";
  const goalXp = picked === null ? 0 : training[crewLevel(g, picked) - 1];
  const list = { paddingHorizontal: 10, maxHeight: height * 0.34 };
  const giver = (kind) =>
    guests[gifts.findIndex((x) => x.ornament === kind)][0];
  const trays = {
    station: () => ({
      title: names(g, i),
      icon: stationIcon(g, i),
      body: (
        <V style={{ paddingHorizontal: 12, gap: 8 }}>
          <T n={14} c={soft} numberOfLines={2} style={{ paddingHorizontal: 6, marginTop: -8 }}>
            {"Lv. " +
              g.levels[i] +
              " • Care pays +" +
              fmt(carePay(g, i, 2)) +
              " • Alone +" +
              fmt(fee(g, i) * ALONE) +
              " / " +
              services[i][3] +
              "s"}
          </T>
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
            {most.n > 2 && (
              <Button
                quiet
                title={"↑" + most.n}
                sub={fmt(most.price)}
                label={"Upgrade " + most.n + " times for " + fmt(most.price)}
                press={() => upgrade(i, most.n)}
                style={{ flex: 0.7 }}
              />
            )}
          </V>
          {(on.crew || g.asks.includes(i) || gameAt(i)) && (
            <V style={{ ...row, gap: 6 }}>
              {g.asks.includes(i) && (
                <Button
                  quiet
                  title="Care"
                  icon="heart"
                  label={"Care for " + guests[g.active[i].kind][0]}
                  press={() => tend(i, 2)}
                  style={{ flex: 1 }}
                />
              )}
              {on.crew && (
                <Button
                  quiet
                  title={worker < 0 ? "Add helper" : crew[worker][0]}
                  icon={worker < 0 ? null : "c" + worker}
                  label={worker >= 0 ? "Crew, " + crew[worker][0] + " on duty" : "Add crew"}
                  press={() => show("crew")}
                  style={{ flex: 1 }}
                />
              )}
              {gameAt(i) && on.games && (
                <Button
                  quiet
                  title="Play"
                  icon="play"
                  label={"Play " + games[gameAt(i)].name}
                  press={() => startGame(gameAt(i))}
                  style={{ flex: 1 }}
                />
              )}
            </V>
          )}
        </V>
      ),
    }),
    bonus: () => ({
      title: names(g, i) + " bonuses",
      body: (
        <ScrollView style={list}>
          {[
            ["decorate", "Pretty surroundings", arrangement(g).pretty[i] + "/5 kinds of decoration close by", extra.decor],
            ["o3", "Matching sets", arrangement(g).sets.length + " sets of three at this resort", extra.sets],
            ["crew", "Crew experience", worker < 0 ? "Nobody on duty here" : crew[worker][0] + " is level " + crewLevel(g, worker), extra.crew],
            ["heart", "Good friends", extra.pair ? "Working near a friend" : pairs.map((p) => p.map((j) => crew[j][0]).join(" & ")).join(", "), extra.pair],
            ["trophy", "Grand rating", "From every resort, on the travel map", extra.grand],
            ["compass", condition(g)[0], condition(g)[1], extra.mood],
            ["journal", "Treasures and teas", "1% for each kind you've found", extra.book],
            ["g0", "Friends for good", "2% for each guest with a gold frame", extra.friends],
            ["moon", "Moonlit resorts", "20% each time you reopen one", extra.moon],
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
      tabs: true,
      body: (
        <Strip wide={wide} tall={height * 0.4}>
          {shown.map((j) => {
            const duration = services[j][3],
              l = g.levels[j],
              buying = l ? bulk(g, j, 1) : null,
              price = l ? buying.price : cost(g, j);
            return (
              <Tile
                key={j}
                icon={stationIcon(g, j)}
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
                        : (l ? "↑ " : "") + fmt(price)
                    }
                    icon={l ? null : "key"}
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
                {services.length - shown.length + " more"}
              </T>
            </V>
          )}
        </Strip>
      ),
    }),
    crew: () => ({
      title: "Build",
      tabs: true,
      body: (
        <V style={{ paddingHorizontal: 10, gap: 4 }}>
          <V style={{ flexDirection: "row" }}>
            {crew.map(([name], j) => (
              <Helper
                key={j}
                name={name}
                icon={"c" + j}
                price={g.staff[j] < 0 ? hireCost(g, j) : null}
                level={g.hired[j] ? crewLevel(g, j) : 0}
                hat={g.hats[j] >= 0 ? "hat" + g.hats[j] : null}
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
                {(crewLevel(g, picked) >= SKILLED ? "✓ " : "At Lv. " + SKILLED + ": ") +
                  secondSkills[picked]}
              </T>
              <T n={13} c={soft}>
                {"Friends with " +
                  pairs
                    .filter((p) => p.includes(picked))
                    .map((p) => crew[p.find((j) => j !== picked)][0])
                    .join(" and ") +
                  ", +20% when close by"}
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
                      title={k < 0 ? "No hat" : ""}
                      icon={k < 0 ? null : "hat" + k}
                      label={(k < 0 ? "No hat" : hats[k]) + " for " + crew[picked][0]}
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
    decorate: () => ({
      title: "Build",
      tabs: true,
      body: (
        <>
          <Strip wide={wide} tall={height * 0.4}>
            {ornaments.map((name, kind) => {
              const open = unlocked(g, kind),
                placed = g.decor.filter((o) => o.kind === kind).length;
              // Another month's decorations stay out of sight until they're owned.
              if (!open && kind >= SEASONAL && kind !== SEASONAL + (monthOf(g.stamp) % 12)) return null;
              return (
                <Tile
                  key={name}
                  width={104}
                  icon={"o" + kind}
                  name={name}
                  dim={!open}
                  on={placed >= 3}
                  sub={
                    !open
                      ? kind >= SEASONAL && kind < SEASONAL + 12
                        ? months[kind - SEASONAL]
                        : "From " + giver(kind)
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
                icon={"o" + kind}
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
      title: "Goal: " + d.title,
      body: (
        <ScrollView style={list}>
          <Info>
            {d.alt ? d.text + ": " + d.progress + " of " + d.target + "." + (d.ready ? "" : " Switching starts the count over.") : d.target +
              " guests at each station, at level " +
              d.tier +
              " or higher" +
              (d.limit ? ", within 90 seconds." : ".")}
          </Info>
          {d.ids.map((j) => (
            <Row
              key={j}
              icon={stationIcon(g, j)}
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
          {!g.deadline && (
            <Row
              icon="gift"
              name="Not in the mood?"
              sub={"Try “" + other.title + "” for the same star"}
              end={
                <Button
                  quiet
                  title="Swap"
                  label={"Switch to " + other.title}
                  press={() => {
                    effect(false);
                    set((x) => choose(x, g.choice ? 0 : 1));
                  }}
                />
              }
            />
          )}
          <Row
            icon="star"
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
      extra: extra.total >= 0.005 && (
        <Button
          quiet
          title={"+" + Math.round(extra.total * 100) + "%"}
          icon="sparkle"
          label={"Bonuses, plus " + Math.round(extra.total * 100) + " percent"}
          press={() => show("bonus")}
          style={{ minHeight: 38 }}
        />
      ),
      body: (
        <Strip wide={wide} tall={height * 0.4}>
          {tiers.map((n, j) => (
            <Tile
              key={n}
              width={112}
              icon={g.levels[i] >= n ? stationIcon(g, i) : "lock"}
              name={looks[j]}
              sub={g.levels[i] >= n ? "Built ✓" : "Level " + n}
              on={j === pending}
            />
          ))}
        </Strip>
      ),
    }),
    spa: () => ({
      title: "Menu",
      body: (
        <>
          <ScrollView style={{ paddingHorizontal: 10, maxHeight: height * 0.4 }}>
            {[
              ["compass", "Settings", "Sound, motion and backup", () => showSettings(true)],
              ["lantern", "How to play", "Who's who, and what to do", () => meet(true)],
            ].map(([icon, name, sub, press]) => (
              <Row
                key={name}
                icon={icon}
                name={name}
                sub={sub}
                end={
                  <Button
                    quiet
                    title="Open"
                    label={name}
                    press={() => {
                      show(null);
                      press();
                    }}
                  />
                }
              />
            ))}
            <Row
              icon="camera"
              name="Photo mode"
              sub="Take a picture of your spa"
              end={
                <Button
                  quiet
                  title="Open"
                  label="Open photo mode"
                  press={() => {
                    show(null);
                    takePhoto(true);
                  }}
                />
              }
            />
            {(g.place < g.highest || g.highest === resorts.length - 1) && g.moons[g.place] < 4 && (
              <Row
                icon="moon"
                name="Reopen by moonlight"
                sub={
                  canReopen(g)
                    ? "Stations start again. Every fee gains 20% for good"
                    : "Every station at level " + moonLevel(g) + ", with all its stars"
                }
                end={
                  <Button
                    title={sure ? "Tap again" : "Reopen"}
                    on={canReopen(g)}
                    press={() => {
                      if (!sure) {
                        askReopen(true);
                        return;
                      }
                      effect(true, fanfare);
                      set(reopen);
                      show(null);
                      cameraTo("all");
                      arrive({ place: g.place, note: "Reopened by moonlight" });
                    }}
                  />
                }
              />
            )}
          </ScrollView>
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
    if (panel === "package") show(null);
  }
  function land(j) {
    const first = j > g.highest;
    effect(first, first ? fanfare : undefined);
    arrive({ place: j, first });
    if (first) celebrate((n) => n + 1);
    set((x) => visit(x, j));
    cameraTo("all");
  }
  const tray = panel && !editing ? trays[panel]() : null;
  // The same four buttons from the first minute, so nothing has to be looked for.
  const dock = [
    [
      "build",
      "Build",
      (locked.length && g.cash >= cost(g, locked[0])) ||
        // Someone who came along has nothing to do yet.
        (g.hired.some((h, j) => h && g.staff[j] < 0) && g.levels.some((l, j) => l && !g.staff.includes(j))),
    ],
    ["games", "Games", false, !on.games && "Games open with your second station"],
    ["story", "Story", teller >= 0 || g.tickets > 0 || weekly(g).ready],
    ["travel", "Travel", next?.earned && g.cash >= next.price, !on.travel && "Travel opens at 4 stars"],
  ];
  // The four parts of Build. Each stays in its place, open or not.
  const tabs = [
    ["build", "Stations"],
    ["crew", "Helpers", !on.crew && "Helpers come with your second station"],
    ["decorate", "Decor", !on.decorate && "Decorations open at 2 stars"],
    ["move", "Move", !on.crew && "Build a second station first"],
  ];
  const covered = !g.met || meeting || story || play || home || photo || ending || journal || arcade || travel;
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
          {!editing && !arranging && !covered && (
            <V
              pointerEvents="box-none"
              style={{ ...row, gap: 7 }}
            >
              <Glass style={{ borderRadius: 24 }}>
                <B
                  label={resorts[g.place][0] + ", " + starText + " stars. Your goal"}
                  aria-expanded={panel === "package"}
                  press={() => show(panel === "package" ? null : "package")}
                  style={{ ...row, height: 45, paddingHorizontal: 14, gap: 7 }}
                >
                  <Icon name={g.pages >= g.place * 4 + 4 ? "lantern" : "unlit"} size={30} />
                  <T n={17} bold>
                    {"★ " + starText}
                  </T>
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
                <Icon name="coin" size={26} />
                <Animated.View style={{ transform: [{ scale: bump }] }}>
                  <T n={19} bold>
                    {fmt(g.cash)}
                  </T>
                </Animated.View>
              </Glass>
              <V style={{ flex: 1 }} />
              <Glass style={{ borderRadius: 24 }}>
                <B
                  label="Menu"
                  aria-expanded={panel === "spa"}
                  press={() => show(panel === "spa" ? null : "spa")}
                  style={{ ...mid, width: 48, height: 45, gap: 4 }}
                >
                  {[0, 1, 2].map((k) => (
                    <V key={k} style={{ width: 20, height: 3, borderRadius: 2, backgroundColor: pine }} />
                  ))}
                </B>
              </Glass>
            </V>
          )}
          {/* News waits until the map is back in view. */}
          {news && !covered ? (
            <News key={news.id} {...news} still={still} done={() => announce(null)} />
          ) : (
            !editing &&
            !arranging &&
            !panel &&
            !covered && (
              <Banner
                {...step}
                action={step.action}
                label={step.label}
                press={step.press}
              />
            )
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
        {arranging && !covered && (
          <Glass
            style={{ ...across, ...row, position: "absolute", left: 12, right: 12, marginHorizontal: "auto", width: "auto", bottom: safe.bottom + 14, padding: 10, paddingLeft: 18, borderRadius: 30 }}
          >
            <V style={{ flex: 1, gap: 1 }}>
              <T bold>Move stations</T>
              <T n={13} c={soft}>
                Drag one to a new spot
              </T>
            </V>
            <Button quiet title="Use buttons" press={() => show("arrange")} />
            <Button title="Done" label="Done moving" press={() => arrangeMap(false)} />
          </Glass>
        )}
        {!editing && !arranging && !covered && (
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
                  <Icon name="compass" size={30} />
                </B>
              </Glass>
            )}
            {tray && (
              <V style={across}>
                <Tray
                  key={panel}
                  title={tray.title}
                  icon={tray.icon}
                  grow={panel === "station"}
                  extra={tray.extra}
                  close={() => show(null)}
                  still={still}
                  hidden={held !== null}
                >
                  {tray.tabs && (
                    <V role="tablist" style={{ ...row, gap: 4, paddingHorizontal: 12, paddingBottom: 8 }}>
                      {tabs.map(([key, name, why]) => (
                        <B
                          key={key}
                          role="tab"
                          aria-selected={panel === key}
                          label={name + (why ? ". " + why : "")}
                          press={() => {
                            if (why) return notify(why, 2200);
                            if (key === "crew" || key === "move") cameraTo("all");
                            show(key === "move" ? null : key);
                            if (key === "move") arrangeMap(true);
                          }}
                          style={{ flex: 1, height: 40, borderRadius: 20, backgroundColor: panel === key ? pine : "#ffffffa0", opacity: why ? 0.45 : 1 }}
                        >
                          <T n={14} c={panel === key ? cream : pine}>
                            {name}
                          </T>
                        </B>
                      ))}
                    </V>
                  )}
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
              {dock.map(([key, name, alert, why]) => {
                const on = key === "build" && tray?.tabs;
                return (
                  <B
                    key={key}
                    label={name + (why ? ". " + why : alert ? ", needs attention" : "")}
                    aria-expanded={key === "build" ? !!on : undefined}
                    press={() => {
                      if (why) return notify(why, 2200);
                      show(key === "build" && !on ? "build" : null);
                      if (key === "travel") traveling(true);
                      if (key === "story") openJournal("story");
                      if (key === "games") openArcade(true);
                    }}
                    style={{
                      flex: 1,
                      height: 52,
                      borderRadius: 26,
                      backgroundColor: on ? "#98dfbdb0" : "transparent",
                      opacity: why ? 0.42 : 1,
                    }}
                  >
                    <Icon name={{ games: "play", story: "journal" }[key] || key} size={31} />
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
            <Icon name={"c" + held} size={56} />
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
            home={
              on.home
                ? () => {
                    traveling(false);
                    goHome(true);
                  }
                : null
            }
            go={(j) => {
              traveling(false);
              if (still) land(j);
              else embark(j);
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
        {trip !== null && (
          <Clouds change={() => land(trip)} done={() => embark(null)} />
        )}
        {arcade && (
          <Games g={g} safe={safe} close={() => openArcade(false)} play={startGame} />
        )}
        {journal && (
          <Journal
            g={g}
            safe={safe}
            wide={wide}
            start={journal}
            close={() => openJournal(null)}
            read={(x) => {
              openJournal(null);
              tellStory({ ...x, kind: "again", back: x.title === chapters.find(([t]) => t === x.title)?.[0] ? "story" : "guests" });
            }}
            listen={hearTale}
            quest={quest}
            who={() => {
              openJournal(null);
              meet(true);
            }}
            claim={() => {
              effect(true, fanfare);
              set(claimWeek);
            }}
            spend={(kind) => {
              effect(true, sparkle);
              set((x) => spendTicket(x, kind));
            }}
            travel={() => {
              openJournal(null);
              traveling(true);
            }}
            home={
              on.home
                ? () => {
                    openJournal(null);
                    goHome(true);
                  }
                : null
            }
          />
        )}
        {home && (
          <Home
            g={g}
            safe={safe}
            wide={wide}
            say={notify}
            set={(change) => {
              effect(false);
              set(change);
            }}
            close={() => {
              goHome(false);
              cameraTo("all");
            }}
          />
        )}
        {play && (
          <Play
            g={g}
            play={play}
            result={result}
            safe={safe}
            send={(...args) => scene.current?.send(...args)}
            finish={finishGame}
            width={width}
            say={(good) => effect(false, good ? pop : chirp)}
            again={() => startGame(play.kind)}
            close={leaveGame}
          />
        )}
        {photo && (
          <V pointerEvents="box-none" style={{ ...fill, borderWidth: 12, borderColor: "#fffdf5", justifyContent: "flex-end" }}>
            <V style={{ ...row, alignSelf: "center", paddingBottom: safe.bottom + 14 }}>
              <Button title="Share photo" icon="camera" press={() => scene.current?.send("photo")} />
              <Button quiet title="Close" label="Close photo mode" press={() => takePhoto(false)} />
            </V>
          </V>
        )}
        {story && (
          <Story key={story.title + story.lines[0]} {...story} still={still} safe={safe} done={finishStory} />
        )}
        {(!g.met || meeting) && (
          <Meet
            safe={safe}
            still={still}
            again={g.met}
            done={() => {
              meet(false);
              set((x) => ({ ...x, met: true }));
            }}
          />
        )}
        {ending && <Ending close={() => showEnding(false)} />}
        {away && (
          <Dialog title="Welcome back!">
            <V style={{ ...row, justifyContent: "center", gap: 0 }}>
              {away.who.map(([, k]) => (
                <Icon key={k} name={"g" + k} size={76} />
              ))}
              {away.helper >= 0 && <Icon name={"c" + away.helper} size={76} />}
            </V>
            <Info style={{ textAlign: "center", fontSize: 16, lineHeight: 23, color: pine }}>
              {(away.helper >= 0 ? crew[away.helper][0] + " looked after things for " : "You were away for ") +
                timeAway(away.seconds) +
                "." +
                (away.who.length
                  ? " " + away.who.map(([, k]) => guests[k][0]).join(" and ") + " came by most, and " + fmt(away.served) + " guests went home happy."
                  : "")}
            </Info>
            <V style={{ ...row, justifyContent: "center" }}>
              <Icon name="coin" size={36} />
              <T n={30} bold>
                {"+" + fmt(away.cash)}
              </T>
            </V>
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
              ["nature", "Nature sounds"],
              ["haptics", "Vibration"],
              ["still", "Reduce motion"],
              ...(canRemind ? [["reminders", "Reminders"]] : []),
            ].map(([key, name]) => (
              <Pressable
                key={key}
                accessibilityRole="switch"
                aria-checked={g[key]}
                aria-label={name}
                onPress={() => toggle(key)}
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
            {canRemind && (blocked || g.reminders) && (
              <Info style={{ textAlign: "center" }}>
                {blocked
                  ? "Allow notifications for this app in your phone's settings first."
                  : "Two quiet notes after you leave, never at night."}
              </Info>
            )}
            <Button
              quiet
              title="Share and back up"
              icon="letter"
              press={() => {
                closeSettings();
                share(true);
              }}
            />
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
                  nature: x.nature,
                  haptics: x.haptics,
                  still: x.still,
                  reminders: x.reminders,
                }));
                closeSettings();
                show(null);
                cameraTo("all");
              }}
            />
            <Button title="Done" press={closeSettings} />
          </Dialog>
        )}
        {sharing && (
          <Share
            g={g}
            say={notify}
            close={() => share(false)}
            visit={(x) => {
              share(false);
              visitFriend(x);
            }}
            load={(x) => {
              share(false);
              show(null);
              set(advance(x, Date.now()));
              cameraTo("all");
            }}
          />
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
