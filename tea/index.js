import {Studio,studioSize,Events,HelperVisit} from "./Atelier";
const life=require("./life");
import React, { useEffect, useRef, useState } from "react";
import { registerRootComponent } from "expo";
import { AccessibilityInfo, AppState, PanResponder, Platform, ScrollView, StatusBar, View as V, useWindowDimensions } from "react-native";
import { useAudioPlayer } from "expo-audio";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import Storage from "@react-native-async-storage/async-storage";
import Scene from "./Scene";
import ErrorBoundary from "./ErrorBoundary";
import useMusic from "./music";
import { Book, PhotoMode, useMemories } from "./Book";
import { Floors, Guests, Helpers, Rating, Room, SideRoom, Tea, sideEffect } from "./Panels";
import Brew from "./Brew";
import { Away, Caller, GuestBook, Opening, Repair } from "./Surprises";
import { Card, Culture, Friend, Goals, Houses, Today } from "./Journal";
import { Cup, Custom, FloorSign, Ingredient, Keep, SideSign, Sign, Tile } from "./icons";
import { B, Bar, Button, Coin, Dialog, Face, Icon, Paper, T, fill, fmt, gold, ink, mid, paper, red, row, shade, soft, teal, timeAway, useBack, useBig } from "./ui";
const game = require("./game");
const { cards } = require("./culture");
const { places, helpers, guests, blends, leaves, pairs, talents, lessons, keepsakes, tales } = require("./content");
const wonders = require("./wonders");
const { tip, close } = require("./tips");
const { loadSave, writeSave } = require("./save");
const web = Platform.OS === "web";
// Everything the player decides. advance() keeps these references unchanged.
const choices = (g) => [g.life,g.house, g.levels, g.helpers, g.trained, g.sides, g.known, g.tea, g.done, g.favors, g.shown, g.read, g.daily, g.counts.tipped, g.bells, g.honored, g.events, g.sound, g.music, g.haptics, g.still, g.tips, g.sheet, g.wonders.opened, g.wonders.pictured, g.wonders.rare, g.wonders.secrets, g.wonders.feasts, g.wonders.moments, g.wonders.perfect];
const same = (a, b) => a.every((v, i) => v === b[i]);
const earnings = (was, next, seconds) => ({ seconds, cash: next.cash - was.cash, others: next.houses.flatMap((x, h) => (x && was.houses[h] ? [{ h, cash: x.cash - was.houses[h].cash }] : [])) });
// How much of the screen a panel may cover, and the size its button returns to.
const SHORT = 0.16, TALL = 0.74, HALF = 0.4, FULL = 0.62;
const tabs = [["floors", "tower", "Floors"], ["tea", "tea", "Tea"], ["helpers", "helpers", "Helpers"], ["guests", "guests", "Guests"]];
function Game() {
  const { width, height } = useWindowDimensions(), safe = useSafeAreaInsets(), wide = width >= 760, big = useBig(), land = big && width > height;
  const [g, set] = useState(() => game.restore(game.initial));
  const [ready, load] = useState(false);
  const [panel, open] = useState(null);
  const [room, choose] = useState(1);
  const [side, enter] = useState(0); // which side room the "side" panel shows
  const [who, know] = useState(0); // whose story the "friend" panel shows
  const [page, turn] = useState(0); // the culture card the "card" panel shows
  const [pull, drag] = useState(null); // the panel's height while a finger moves it
  const [voyage, sail] = useState(null); // the teahouse the whale is carrying us to
  const [view, move] = useState({ room: 1, zoom: 1, command: 0 });
  const [note, say] = useState(null);
  const [away, showAway] = useState(null);
  const [trouble, warn] = useState(null);
  const [vip, meet] = useState(false);
  const [reader, hear] = useState(false); // a screen reader is on
  const [settings, showSettings] = useState(false);
  const [cheer, celebrate] = useState(0);
  const [calm, setCalm] = useState(false);
  const [tall, measure] = useState(76);
  const [knobs, sizeKnobs] = useState({ width: 0, height: 0 }), [low, sizeHint] = useState(0); // the round buttons and the tip
  const [more, unfold] = useState(false); // the tools a short screen folds away
  const [scene, stage] = useState(null); // null, "photo" or "book"
  const [flash, blink] = useState(false);
  const [wish, ask] = useState(-1); // a blend an honored guest asked for
  const [lit, light] = useState(false); // the lantern has been lit, and the opening is playing
  const [shot, develop] = useState(null); // the before-and-after picture of the first repair
  const [caller, greetRare] = useState(false); // a rare guest is being welcomed
  const [making, make] = useState(false); // tea is being made by hand
  const [leafed, leafTo] = useState("rare"); // the guest book's open page
  const [erasing, erase] = useState(false);
  const [round, restart] = useState(0);
  const handle = useRef(), memories = useMemories((n) => tell(n));
  const saveFailed = useRef(false);
  const latest = useRef(g), writable = useRef(false), saved = useRef([]), backup = useRef(0), timer = useRef();
  latest.current = g;
  const { rooms, sides, purpose, upgrades } = game.place(g);
  const still = g.still || calm;
  const weather = wonders.raining(g);
  const wake = useMusic(g.house, g.event?.kind === "festival", g.music && ready, weather, !g.wonders.opened && !lit);
  const sounds = {
    tap: useAudioPlayer(require("./sounds/tap.wav")),
    coin: useAudioPlayer(require("./sounds/coin.wav")),
    bell: useAudioPlayer(require("./sounds/bell.wav")),
    cheer: useAudioPlayer(require("./sounds/cheer.wav")),
    build: useAudioPlayer(require("./sounds/build.wav")),
    pour: useAudioPlayer(require("./sounds/pour.wav")),
    chime: useAudioPlayer(require("./sounds/chime.wav")),
    whistle: useAudioPlayer(require("./sounds/whistle.wav")),
    whisk: useAudioPlayer(require("./sounds/whisk.wav")),
    lamp: useAudioPlayer(require("./sounds/lamp.wav")),
    wonder: useAudioPlayer(require("./sounds/wonder.wav")),
  };
  function play(name) {
    const big = name !== "tap" && name !== "whisk";
    // A chime means something began by itself, so the phone stays still in your hand.
    if (g.haptics && name !== "chime") {
      if (web) navigator.vibrate?.(big ? 22 : 8);
      else (big ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)).catch(() => {});
    }
    if (!g.sound) return;
    const p = sounds[name];
    p.volume = 0.5;
    p.seekTo(0).catch(() => {});
    p.play();
  }
  const notices=useRef([]),[draft,change]=useState(null),[helper,setHelper]=useState(0)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  function tell(n){
    if(timer.current){if(notices.current.length<4&&!notices.current.some(m=>m.title===n.title))notices.current.push(n);return}
    say(n)
    timer.current=setTimeout(()=>{timer.current=null;const next=notices.current.shift();if(next)tell(next);else say(null)},3200)
  }
  const look = (r, zoom = 1, more) => move((v) => ({ room: r, zoom, fit: zoom === 1, command: v.command + 1, turns: v.turns, zooms: v.zooms, ...more }));
  const keep = (state = latest.current) => {
    if (!writable.current) return;
    const spare = Date.now() - backup.current > 60000;
    if (spare) backup.current = Date.now();
    saved.current = choices(state);
    writeSave(Storage, state, spare).then(() => {
      if (saveFailed.current) tell({ title: "Progress saved", text: "Saving is working again." });
      saveFailed.current = false;
    }).catch(() => {
      if (spare) backup.current = 0;
      if (!saveFailed.current) warn("Saving failed. Keep the game open and check your device storage. We’ll try again automatically.");
      saveFailed.current = true;
    });
  };
  // Runs a rule. Plays the sound only if it was allowed.
  function run(rule, sound, after) {
    const before = game.advance(latest.current, Date.now(), true);
    const next = rule(before);
    latest.current = next;
    set(next);
    // A passive payout on the same tick is not a successful player action.
    if (next === before) return;
    if (sound) play(sound);
    after?.(next, before);
  }
  function edit(i){
   const wing=i>=10?sides[i-10]:null;
   change({room:i,tab:0,slot:-1,r:life.local(g).rooms[i],unlock:[],locked:0})
   open(null);stage("design");look(wing?wing[1]:i,1,wing?{side:wing[2]}:{})
  }
  function leaveStudio(){change(null);stage(null)}
  function storeRoom(){
   run(x=>{
    let s=draft.unlock.reduce((v,id)=>life.purchase(v,id),x)
    for(const k of life.types)s=life.decorate(s,draft.room,k,draft.r[k])
    s=life.arrange(s,draft.room,draft.r)
    return s
   },"build")
   leaveStudio()
  }
  function doLife(rule){
   run(rule,"cheer",(s,was)=>{
    let title=life.local(s).perfect>life.local(was).perfect?"Perfect brew!":life.local(s).brew>life.local(was).brew?"Tea is served":"A little kindness"
    if(s.cash>was.cash)tell({title,text:"+"+fmt(s.cash-was.cash)+" coins · +"+(s.life.tokens-was.life.tokens)+" stamps"})
   })
  }
  const act = {
    edit,doLife,team:()=>open("helpers"),helper:j=>{setHelper(j);open("helper")},
    find:a=>{if(reader)return doLife(s=>life.discover(s,a.t));open(null);look(a.i,1);tell({title:a.title,text:"Tap the gold marker in the room."})},
    collect:()=>run(s=>game.goalsNow(s).filter(x=>x.done).reduce((v,x)=>game.claim(v,x.id),s),"cheer"),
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
        tell({ title: upgrades[i][a - 1], text: "New in the " + rooms[i][0] + ". It serves faster and charges more." + (game.found(s).length > game.found(was).length ? " You found a culture card, too." : ""), floor: i });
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
    claim: (id) => run((s) => game.claim(s, id), "cheer", () => celebrate((c) => c + 1)),
    finish: (n) => run((s) => game.finish(s, n), "cheer", (s, was) => {
      if (s.days > was.days) { celebrate((c) => c + 1); tell({ title: "All three done", text: "Your prices are up for good. New requests come in the morning.", sign: "today" }); }
    }),
    favor: (k) => run((s) => game.favor(s, k), "cheer", () => { celebrate((c) => c + 1); tell({ title: guests[k][0] + " thanks you", text: "That is a fourth heart. They will not forget it.", of: "guests", kind: k }); }),
    show: (k) => run((s) => game.show(s, k), "tap"),
    read: (id) => run((s) => game.reading(s, id)),
    greet: () => run(game.greet, "coin"),
    travel: (h) => {
      if (!game.canTravel(g, h) || h === g.house) return;
      const first = !game.levelsIn(g, h).length;
      sail(h);
      play("bell");
      open(null);
      // The page behind the clouds is swapped once they have closed.
      setTimeout(() => run((s) => game.travel(s, h), null, () => {
        choose(1);
        move({ room: 1, zoom: 1, command: 0 });
        tell({ title: first ? "Welcome to " + places[h].name : "Back at " + places[h].name, text: first ? "Start from the ground up. Your other teahouses keep earning." : "Everyone kept your cushion warm.", sign: "house" + h });
      }), still ? 0 : 500);
      setTimeout(() => sail(null), still ? 900 : 3200);
    },
    welcome: () => {
      const at = wonders.present(g);
      greetRare(false);
      if (at) run(wonders.welcome, "wonder", (s, was) => {
        celebrate((c) => c + 1);
        tell({ title: wonders.rares[at.kind][0] + (was.wonders.rare[at.kind] ? " is glad to be back" : " signed the guest book"), text: "+" + fmt(s.cash - was.cash) + " coins", of: "rares", kind: at.kind });
      });
    },
    secret: (id) => {
      const [name, , , found] = wonders.secrets[id];
      // They answer every time. Only the first one counts.
      if (g.wonders.secrets.includes(id)) return play(["tap", "chime", "whistle", "tap", "tap", "tap"][id]);
      run((s) => wonders.secret(s, id), id === 1 ? "chime" : id === 2 ? "whistle" : "wonder", (s, was) => tell({ title: "A secret! " + name, text: found + " +" + fmt(s.cash - was.cash) + " coins.", sign: "star" }));
    },
    celebrate: () => run(wonders.celebrate, "wonder", (s, was) => {
      const k = wonders.feast(was), full = wonders.feasted(s, k);
      celebrate((c) => c + 1);
      tell({ title: full ? wonders.feasts[k][0] + " is complete" : wonders.feasts[k][3], text: "+" + fmt(s.cash - was.cash) + " coins." + (full ? " See you again next year." : " Come back tomorrow for the next one."), sign: "star" });
    }),
    // Clears the screen and steps back to look at the sky.
    watch: () => {
      run(wonders.watch, "wonder", (s, was) => s.wonders.secrets.length > was.wonders.secrets.length && tell({ title: "A secret! " + wonders.secrets[7][0], text: wonders.secrets[7][3], sign: "star" }));
      open(null);
      stage("quiet");
      look(null, 1, { all: true });
    },
    ring: () => run(game.ring, "bell", (s, was) => { celebrate((c) => c + 1); tell(s.wonders.secrets.length > was.wonders.secrets.length ? { title: "A secret! " + wonders.secrets[6][0], text: wonders.secrets[6][3], sign: "bell" } : { title: "All hands!", text: "Everyone works three times as fast for " + game.bellTime(g) + " seconds.", sign: "bell" }); }),
    serve: (score = 1) => {
      const k = g.vip?.kind;
      meet(false);
      make(false);
      run((s) => game.serve(s, score), "cheer", () => { celebrate((c) => c + 1); tell({ title: guests[k][0] + " bows to you", text: "“" + guests[k][4] + "”", of: "guests", kind: k }); });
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
        if (gone > 120 && next.cash > state.cash) showAway({ ...earnings(state, next, gone), visits: wonders.visits(state, next, gone) });
      } else set((s) => ({ ...s, stamp: Date.now() }));
      if (status === "recovered") warn("Your last save was damaged, so we opened a backup from about a minute earlier.");
      if (status === "damaged") warn("Your save could not be read. We kept a copy of it and started a new tower.");
      if (status === "unavailable") warn("This device's storage is not available. You can play, but progress will not be saved.");
      load(true);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(setCalm).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setCalm);
    // Browsers never say, and the web version of this always answers yes.
    if (!web) AccessibilityInfo.isScreenReaderEnabled().then(hear).catch(() => {});
    const voice = web ? null : AccessibilityInfo.addEventListener("screenReaderChanged", hear);
    return () => { sub?.remove(); voice?.remove(); };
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
      if (gone > 120 && next.cash > was.cash) showAway({ ...earnings(was, next, gone), visits: wonders.visits(was, next, gone) });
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
    if (to === "whale") return tell({ title: "Watch for the sky whale", text: "It comes by every few minutes. Tap its guests as they float down, and each one leaves a tip.", sign: "whale" });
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
  // Opens a culture card.
  function learn(id) {
    play("tap");
    turn(id);
    open("card");
  }
  // Moves one room over. An open room panel comes along.
  function step(to) {
    const k = sides.findIndex((s) => s[1] === to.room && s[2] === to.side);
    if (panel) return k < 0 ? go(to.room) : visit(k);
    play("tap");
    choose(to.room);
    if (k >= 0) enter(k);
    look(to.room, 1, k < 0 ? {} : { side: to.side });
  }
  // Takes you to something that needs doing. You still have to do it yourself.
  function attend(task, to) {
    play("tap");
    unfold(false);
    open(null);
    const there = view.at || view, floor = to ?? Math.min(there.room ?? room, game.open(g) - 1);
    choose(floor);
    look(floor, 1, task === "whale" ? { x: -6.8 } : to == null && there.side ? { side: there.side } : {}); // the whale lands them left of the dock
  }
  // The next leaking room above this one, or the lowest.
  function leak() {
    const from = (view.at || view).room ?? -1, leaks = g.event.spots.map((s) => s.room).sort((a, b) => a - b);
    return leaks.find((r) => r > from) ?? leaks[0];
  }
  // For testing: a new tower. Photos and settings stay.
  function startOver() {
    const { sound, music, haptics, still: slow, sheet: size } = latest.current;
    const next = game.restore({ ...game.initial, stamp: Date.now(), sound, music, haptics, still: slow, sheet: size });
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
    light(false);
    restart((n) => n + 1);
  }
  // Dragging a panel by its top edge sets how tall it is. Dragging it right down closes it.
  const grip = useRef({}), hold = useRef(null);
  hold.current ||= PanResponder.create({
    // Taken hold of on the press, because a quick mouse leaves the bar before it counts as a drag.
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, d) => Math.abs(d.dy) > 5 && Math.abs(d.dy) > Math.abs(d.dx),
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { drag((grip.current.from = grip.current.sheet / grip.current.height)); },
    onPanResponderMove: (_, d) => drag(Math.min(TALL, Math.max(0.05, grip.current.from - d.dy / grip.current.height))),
    onPanResponderRelease: (_, d) => {
      const size = grip.current.from - d.dy / grip.current.height;
      drag(null);
      if (Math.abs(d.dy) < 4) return;
      if (size < SHORT) open(null);
      else set((s) => ({ ...s, sheet: Math.round(Math.min(TALL, size) * 1000) / 1000 }));
    },
    onPanResponderTerminate: () => drag(null),
  });
  const event = g.event?.kind;
  useEffect(() => {
    if (!ready || !event) return;
    tell(event === "festival" ? { title: "Lantern festival!", text: "Catch the lanterns as they float past." } : { title: "A storm rolls in", text: "Rooms are leaking. Find each drip and tap it to patch it." });
  }, [event, ready]);
  // Say so when guests start going home, but not every time the line fills again.
  const turned = game.leaving(g) > 0, warned = useRef(0);
  useEffect(() => {
    if (!ready || !turned || Date.now() - warned.current < 180000) return;
    warned.current = Date.now();
    tell({ title: "Guests are going home", text: "The line is full. Upgrade the " + rooms[game.behind(g)][0] + ", or ring the bell.", sign: "guests" });
  }, [turned, ready]);
  // Friends say when they have something new to tell.
  const hearts = useRef(null), close5 = guests.map((_, k) => game.friend(g, k)).join("");
  useEffect(() => {
    const was = hearts.current;
    hearts.current = ready ? close5 : null;
    if (!ready || !was) return;
    const k = [...close5].findIndex((n, i) => n > was[i]);
    if (k < 0) return;
    const n = +close5[k];
    if (n === 5) tell({ title: guests[k][0] + " left you a keepsake", text: keepsakes[k][0] + ". Find it under Guests.", keep: keepsakes[k][2] });
    else if (n === 1 || n === 3) tell({ title: guests[k][0] + " gave you a heart", text: n === 3 ? "They told you more of their story, and have a favor to ask." : tales[k][0], of: "guests", kind: k });
  }, [close5, ready]);
  // The fog lifts. If the scene never says so, the game starts anyway.
  function dawn() {
    if (latest.current.wonders.opened) return;
    const next = wonders.begin({ ...latest.current, stamp: Date.now() });
    latest.current = next;
    set(next);
    look(1, 1);
  }
  useEffect(() => {
    if (!lit) return;
    const id = setTimeout(dawn, still ? 4000 : 17000);
    return () => clearTimeout(id);
  }, [lit]);
  const odd = wonders.present(g), rarity = odd ? odd.kind : -1, sight = wonders.showing(g) ? g.wonders.moment.kind : -1, festive = wonders.feast(g);
  useEffect(() => {
    if (ready && rarity >= 0) {
      const known = g.wonders.rare[rarity];
      play("chime");
      tell({ title: known ? wonders.rares[rarity][0] + " is back" : "Somebody rare is here", text: "In the " + rooms[odd.room][0] + ". Go and say hello.", of: known ? "rares" : "shades", kind: rarity });
    }
    if (rarity < 0) greetRare(false);
  }, [rarity, ready]);
  useEffect(() => {
    if (!ready || sight < 0) return;
    play("chime");
    tell({ title: wonders.moments[sight][0], text: wonders.moments[sight][1], sign: ["bright", "calm", "whale"][sight] });
  }, [sight, ready]);
  useEffect(() => { if (ready && weather && event !== "storm") tell({ title: wonders.rains[g.house], text: "Listen to it on the roof. Some guests only come out in this.", sign: "calm" }); }, [weather, ready]);
  const guest = g.vip ? g.vip.kind : -1;
  useEffect(() => {
    if (ready && guest >= 0) tell({ title: guests[guest][0] + " has arrived", text: "In the " + rooms[g.vip.room][0] + ", waiting for tea.", of: "guests", kind: guest });
    if (guest < 0) { meet(false); make(false); }
  }, [guest, ready]);
  useBack(() => {
    if (erasing) return erase(false), true;
    if (settings) return showSettings(false), true;
    if (making) return make(false), true;
    if (caller) return greetRare(false), true;
    if (shot) return develop(null), true;
    if (vip) return meet(false), true;
    if (scene) return leaveStudio(), true;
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
    if (msg.type === "lantern") return lit ? undefined : (play("lamp"), light(true));
    if (msg.type === "dawn") return dawn();
    if (msg.type === "repair") {
      set(wonders.picture);
      return msg.uri ? develop({ uri: msg.uri, width: msg.width, height: msg.height, room: msg.room }) : undefined;
    }
    // The player dragged the view to another room.
    if (msg.type === "here") return move((v) => ({ ...v, at: { room: msg.room, side: msg.side } }));
    if(scene==="design"&&msg.type==="layout"){
      change(d=>{
       if(!d||msg.room!==d.room||msg.key!==JSON.stringify([d.r.items,d.r.poses,d.r.floor,d.slot]))return d
       const poses=d.r.poses.map((p,i)=>msg.poses[i]||p)
       const r={...d.r,poses}
       return {...d,r,checked:JSON.stringify([r.items,r.poses,r.floor]),missing:msg.missing}
      })
      return
    }
    if(scene==="design"&&msg.type==="trade"){
      change(d=>{
        if(!d||msg.room!==d.room||!d.r.items[msg.slot]||!d.r.items[msg.other])return d
        return {...d,slot:msg.slot,swap:false,locked:0,r:life.trade(d.r,msg.slot,msg.other)}
      });return
    }
    if(scene==="design"&&msg.type==="piece"){
      change(d=>{
        if(!d||msg.room!==d.room||!Number.isInteger(msg.slot)||!d.r.items[msg.slot])return d
        const poses=d.r.poses.slice()
        if(msg.pose)poses[msg.slot]=life.pose({...msg.pose,rank:life.capacity},msg.slot,d.room>=10)
        return {...d,slot:msg.slot,swap:false,locked:0,r:{...d.r,poses}}
      });return
    }
    if (scene || !g.wonders.opened) return;
    if (msg.type === "secret") return act.secret(msg.id);
    if (msg.type === "rare") return odd && !odd.met ? greetRare(true) : undefined;
    if(msg.type==="discover"){
      const a=life.surprise(g)
      return run(s=>life.discover(s,msg.t),"cheer",(s,was)=>{
        celebrate(n=>n+1)
        tell({title:["Wide awake!","Pastry saved","Spotless floor","Golden cup found","Lantern lit","Guest back home","A rare visitor"][a.kind],text:"+"+fmt(s.cash-was.cash)+" coins and 20% more income for 30 seconds."})
      })
    }
    if(msg.type==="person"){
      if(!Number.isInteger(msg.id)||msg.id<0)return
      const j=msg.id-helpers.length
      if(j<0){
        if(game.post(g,msg.id)?.house===g.house)return act.helper(msg.id)
        open("helpers");return
      }
      if(j>=0&&guests[j]&&game.visitors(g).includes(j)){know(j);open("friend");play("tap")}
      return
    }
    if (msg.type === "whale") {
      set((s) => game.land(s));
      tell({ title: "The sky whale is coming", text: "Tap its guests as they float down. Each one leaves a tip.", sign: "whale" });
    } else if (msg.type === "greet") act.greet();
    else if (msg.type === "build") g.cash >= rooms[game.open(g)]?.[1] ? act.build() : open("floors");
    else if (msg.type === "event") run((s) => game.answer(s, msg.id), "coin");
    else if (msg.type === "vip") meet(true);
    else if (msg.type === "goto") attend(msg.task, msg.room);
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
  const n = game.open(g), next = rooms[n], wait = game.bellWait(g), rung = game.ringing(g), rate = game.income(g) * (rung ? 3 : 1);
  const rated = game.judged(g), gone = game.leaving(g) > 0, slim = width < 360;
  const top = safe.top + (big ? 10 : 6), base = safe.bottom + (big ? 16 : 10);
  // On a tablet the bar sits in the middle. Held sideways, panels open beside the tower.
  // A new game starts with nothing but the tower. Each menu joins in once it has something to offer.
  const opening = !g.wonders.opened, shown = wonders.reveals(g), menu = tabs.map((t) => (shown[t[0]] ? t : null)), any = shown.bell || menu.some(Boolean);
  const bar = !any ? 0 : big ? 78 : 60, span = big ? Math.min(width - 24, 700) : wide ? 400 : undefined, column = land ? Math.min(420, width * 0.4) : span;
  // The player sets how tall panels are, so they can watch the room they upgrade.
  const size = pull ?? g.sheet, limit = height - base - bar - top - 150;
  const sheet = !panel ? 0 : land ? Math.min(height - top - tall - base - bar - 34, 640) : Math.max(Math.min(150, limit), Math.min(height * size, limit));
  Object.assign(grip.current, { height, sheet });
  const joining = shown.guests && wonders.canJoin(g), gaze = sight >= 0 && !g.wonders.moment.seen, calling = odd && !odd.met;
  const calls = [g.vip, g.event, g.whale, game.canTravel(g, 1), joining, gaze, calling].filter(Boolean).length, stack = land || (!panel && height >= 640 + calls * 58);
  const hint = panel || scene || view.all || g.event || opening || shot || (!stack && (g.vip || calling)) ? null : tip(g), nudge = hint && !land ? low + 10 : 0; // tips wait while something needs doing, or on short screens where they would push the buttons over a visitor
  // The arrows between rooms: along the floor to the side rooms, and up and down.
  const rail = !scene && !opening && !view.all && (!panel || panel === "room" || panel === "side") ? (big ? 60 : 50) : 0;
  const spot = view.at || view, floor = Math.min(spot.room ?? room, n - 1), has = (r, s) => !s || sides.some((x) => x[1] === r && x[2] === s), here = has(floor, spot.side) ? spot.side || 0 : 0;
  const called = ({ room: r, side: s }) => (s ? sides.find((x) => x[1] === r && x[2] === s) : rooms[r])[0];
  // Going up or down keeps to the same side when that floor has a room there.
  const climb = (r) => { let s = here; while (!has(r, s)) s -= Math.sign(s); return { room: r, side: s }; };
  const ways = [
    ["back", "left", has(floor, here - 1) && { room: floor, side: here - 1 }], ["next", "right", has(floor, here + 1) && { room: floor, side: here + 1 }],
    ["up", "up", floor + 1 < n && climb(floor + 1)], ["down", "down", floor > 0 && climb(floor - 1)],
  ];
  // They sit beside the round buttons, or under them on a short screen.
  const beside = stack || !!panel, perch = beside ? Math.max(stack ? 0 : knobs.height, rail) : knobs.height + (rail && rail + 10), lift = !panel && !hint ? 8 : 0;
  // The space no menu covers, where festival lanterns can float.
  const aside = wide && !big, under = base + bar + 10 + (hint ? low + 10 : 0);
  const clear = aside ? { top: 0, bottom: rail && base + rail + 8, left: span + 24, right: 0 } : land ? { top: 0, bottom: base + bar + 16 + (rail && rail + 24), left: column + 24, right: knobs.width + 24 }
    : { top: top + tall, bottom: under + sheet + (perch && perch + 10 + lift), left: 0, right: stack ? knobs.width + 18 : 0 };
  const editing=scene==="design"&&draft,find=life.surprise(g),home=life.local(g)
  const preview=editing?{...draft.r,items:[],poses:[],editing:true}:null
  const studio=studioSize(width,height,top,base)
  const design = {
    interiors:home.rooms.slice(0,10).map((r,i)=>editing&&i===draft.room?preview:r),
    season:life.season(g),festive:life.holiday(g),night:life.night(g),editor:editing?{room:draft.room<10?draft.room:sides[draft.room-10][1],side:draft.room<10?0:sides[draft.room-10][2],slot:draft.slot,quiet:draft.tab>0,index:draft.room,finish:draft.r.floor,items:draft.r.items,poses:draft.r.poses}:null,
    find:!scene&&!opening&&shown.local&&!panel&&!find.done&&!view.all&&!view.shut?find:null,
    clear,
    // Before the lantern is lit you see all ten floors, as ruined as they are.
    stages: opening ? g.levels.map(() => 0) : g.levels.map((l) => (l ? game.stage(l) : -1)),
    begin: opening ? (lit ? 1 : 0) : undefined, picture: !opening && !g.wonders.pictured, rain: weather, feast: opening ? -1 : festive,
    moment: sight >= 0 ? { kind: sight } : null, rare: odd && !opening ? { kind: odd.kind, room: odd.room, met: odd.met } : null, secrets: shown.tools,
    sides: rooms.map((_, i) => sides.flatMap((s, k) => (s[1] === i ? [{ place: s[2], level: g.sides[k], kind: s[3],decor:g.sides[k]?(editing&&draft.room===k+10?preview:home.rooms[k+10]):null }] : []))),
    flow: game.flow(g), queue: game.backlog(g, 1), water: game.backlog(g, 0), leaf: game.backlog(g, 2),
    // Guests who live nearby come more often.
    kinds: game.visitors(g).filter((k) => !game.HONORED.includes(k)).flatMap((k) => (g.house && guests[k][5] === g.house ? [k, k, k] : [k])),
    staff: helpers.flatMap((_, kind) => { const at = game.post(g, kind); return at?.house === g.house ? [{ kind, room: at.room, rank: g.trained[kind],costume:g.life.outfits[kind] }] : []; }),
    tips: g.whale?.left || 0,
    leaving: Math.round(game.leaving(g) * 20) / 20,
    pay: rooms.map((r, i) => (r[3] && g.levels[i] ? fmt(game.fee(g, i)) : null)),
    next: next && !panel&&!scene&&!opening&&shown.floors ? { name: next[0], price: fmt(next[1]), ready: g.cash >= next[1] } : null,
    event: g.event ? { kind: g.event.kind, spots: g.event.spots } : null,
    vip: g.vip ? { kind: g.vip.kind, room: g.vip.room } : null,
    still, cheer, view, photo: scene === "photo"||scene==="quiet", hour: Math.round(((g.stamp / 420000) % 1) * 500) / 500,
    inset: editing?(studio.side?{top:0,bottom:0,left:studio.width+16}:{top:top+68,bottom:base+studio.height+8}):scene==="quiet"||scene === "photo" ? { top: 0, bottom: 0 } : big ? { top: land ? 0 : top + tall, bottom: base + bar + (land ? 0 : sheet) + nudge + (rail && rail + 16), left: land && panel ? column + 12 : 0 } : { top: wide ? 0 : top + tall, bottom: wide ? 0 : base + 62 + sheet + nudge + (rail && rail + 10) },
  };
  const title = {events:life.theme(g).event,helper:helpers[helper][0],room: rooms[room][0], side: sides[side]?.[0], floors: "Floors", tea: "Tea", helpers: "Helpers", guests: "Guests", friend: guests[who][0], culture: "Culture cards", card: "Culture card", today: "Today's requests", book: "Guest book", travel: "Your teahouses", rating: "Your rating" }[panel];
  const float = { width: big ? 62 : 50, height: big ? 62 : 50, borderRadius: 7, borderWidth: 2, borderColor: ink, backgroundColor: paper, boxShadow: "0 3px 0 #7a2622" };
  const busy = !!(away || trouble || vip || settings || erasing || shot || caller || making || voyage != null), covered = busy || !!scene || opening, hide = scene || opening ? { display: "none" } : null;
  const place = big ? { width: column, alignSelf: land ? "flex-start" : "center" } : null;
  // An open panel on a phone leaves the view to the room, apart from what cannot wait.
  const tools = (big || !panel) && shown.tools;
  // A short screen folds the tools behind one button, so they don't cover whoever needs you.
  const folds = tools && !big && !stack && !aside, spread = tools && (!folds || more), pick = (fn) => () => { unfold(false); fn(); };
  const floats = (
    <V style={{ ...row, justifyContent: "flex-end", alignSelf: "flex-end", flexWrap: stack ? "nowrap" : "wrap", flexShrink: 1, flexDirection: stack ? "column" : "row" }} pointerEvents="box-none" onLayout={(e) => { const { width, height } = e.nativeEvent.layout; sizeKnobs({ width, height }); }}>
      {/* These lead to what needs doing. With a screen reader on they do it, because it can't tap the scene. */}
      {g.vip && !vip && <B label={(reader ? "Meet " : "Go to ") + guests[g.vip.kind][0]} press={() => { attend("vip", g.vip.room); if (reader) meet(true); }} style={{ borderRadius: 7, boxShadow: "0 3px 0 #7a2622" }}><Face kind={g.vip.kind} size={46} /></B>}
      {calling && <B label={(reader ? "Welcome " : "Go to ") + (g.wonders.rare[odd.kind] ? wonders.rares[odd.kind][0] : "the rare guest")} press={() => { attend("rare", odd.room); if (reader) greetRare(true); }} style={{ borderRadius: 7, boxShadow: "0 3px 0 #7a2622, 0 0 0 3px #ffd672" }}><Face of={g.wonders.rare[odd.kind] ? "rares" : "shades"} kind={odd.kind} size={46} /></B>}
      {gaze && <B label={"Watch: " + wonders.moments[sight][0]} press={act.watch} style={{ ...float, backgroundColor: "#ffd672" }}><Sign name={["bright", "calm", "whale"][sight]} size={26} /><T n={11} bold>Watch</T></B>}
      {joining && tools && <B label={wonders.feasts[festive][0] + ": " + wonders.feasts[festive][3]} press={() => { leafTo("year"); go("book"); }} style={{ ...float, backgroundColor: "#ffe6ae" }}><Sign name="gift" size={26} /><T n={11} bold>Today</T></B>}
      {g.event && <B label={(event === "storm" ? (reader ? "Patch a leak" : "Go to the next leak") : reader ? "Catch a lantern" : "Go to the lanterns") + ", " + g.event.spots.length + " left"} press={() => (reader ? run((s) => game.answer(s, g.event.spots[0].id), "coin") : event === "storm" ? attend("storm", leak()) : attend("festival"))} style={{ ...float, backgroundColor: "#ffe6ae" }}><T bold>{g.event.spots.length}</T></B>}
      {g.whale && <B label={(reader ? "Greet a guest from the whale, " : "Go to the whale's guests, ") + g.whale.left + " left"} press={() => (reader ? act.greet() : attend("whale", 1))} style={{ ...float, backgroundColor: "#ffe6ae" }}><Sign name="whale" size={26} /><T n={11} bold>{g.whale.left}</T></B>}
      {spread && game.canTravel(g, 1) && <B label="Your teahouses" press={pick(() => go("travel"))} style={float}><Sign name={"house" + g.house} size={26} /><T n={11}>Travel</T></B>}
      {spread && shown.photo && <B label="Take a photo" press={pick(() => { play("tap"); open(null); stage("photo"); })} style={float}><Icon name="camera" size={22} /><T n={11}>Photo</T></B>}
      {spread && <B label="Turn the tower" press={spinTower} style={float}><Icon name="turn" size={22} /><T n={11}>Spin</T></B>}
      {spread && <B label={view.shut ? "Open the front" : "Close the front"} press={pick(closeUp)} style={float}><Icon name={view.shut ? "open" : "shut"} size={22} /><T n={11}>{view.shut ? "Open" : "Close"}</T></B>}
      {spread && <B label={view.all ? "Look at one floor" : "See the whole tower"} press={pick(() => (view.all ? look(room, 1) : (open(null), look(null, 1, { all: true }))))} style={float}><Icon name={view.all ? "near" : "far"} size={22} /><T n={11}>{view.all ? "Room" : "Tower"}</T></B>}
      {folds && <B label={more ? "Fewer buttons" : "More buttons"} aria-expanded={more} press={() => { play("tap"); unfold(!more); }} style={float}><Icon name={more ? "down" : "up"} size={22} /><T n={11}>{more ? "Less" : "More"}</T></B>}
    </V>
  );
  const arrow = ([icon, way, to]) => (
    <B key={way} label={to ? "Go " + way + " to the " + called(to) : "No room " + (way === "up" ? "above" : way === "down" ? "below" : "to the " + way)} disabled={!to} press={() => step(to)} style={{ width: big ? 54 : 44, height: "100%" }}>
      <Icon name={icon} size={big ? 30 : 26} c={to ? red : "#d3b98e"} />
    </B>
  );
  const arrows = rail > 0 && (
    <Paper role="group" aria-label="Move between rooms" style={{ ...row, gap: 0, height: rail, flexShrink: 0, ...(panel ? {} : { width: big ? 400 : aside ? 300 : "100%" }) }}>
      {arrow(ways[0])}
      {!panel && <B label={"Open the " + called({ room: floor, side: here })} press={() => (here ? visit(sides.findIndex((x) => x[1] === floor && x[2] === here)) : go(floor))} style={{ flex: 1, height: "100%" }}><T n={14} bold lines={2} style={{ textAlign: "center" }}>{called({ room: floor, side: here })}</T></B>}
      {arrow(ways[1])}
      <V style={{ width: 2, height: "60%", backgroundColor: "#e0c593" }} />
      {arrow(ways[2])}
      {arrow(ways[3])}
    </Paper>
  );
  return (
    <V style={{ flex: 1, backgroundColor: "#2b2440", overflow: "hidden" }}>
      <StatusBar barStyle="light-content" />
      <V style={fill} aria-hidden={busy || scene === "book"}><Scene key={round + ":" + g.house} house={g.house} design={design} onMessage={heard} handle={handle} /></V>
      {/* On the web the scene would swallow the end of a drag that lets go over it. */}
      {pull != null && <V style={fill} />}
      <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", top, left: big && !land ? (width - span) / 2 : 12, right: big || wide ? undefined : 12, width: big ? column : wide ? 380 : undefined, gap: big ? 10 : 6, ...hide }} onLayout={(e) => e.nativeEvent.layout.height && measure(Math.round(e.nativeEvent.layout.height))}>
        <V style={row} pointerEvents="box-none">
          <Paper style={{ ...row, flex: 1, paddingHorizontal: slim ? 7 : 10, paddingVertical: big ? 6 : 0, gap: slim ? 5 : 8 }}>
            {shown.local ? <B label="Local activities" press={()=>go("events")} style={{minWidth:36,minHeight:44}}><Coin size={big?30:22}/><T n={10} bold c={red}>{home.bonus>g.stamp?"+20%":"Play"}</T></B> : <V style={{ ...mid, minWidth: 30, minHeight: 44 }}><Coin size={big ? 30 : 24} /></V>}
            <V style={{ flex: 1 }}>
              <T n={big ? 23 : 19} bold lines={1} testID="cash">{fmt(g.cash)}</T>
              <T n={big ? 13 : 12} c={rung ? red : soft} lines={1}>{fmt(rate)} a second</T>
            </V>
            {g.tea >= 0 && <B label={"Pouring " + blends[g.tea] + ". Change it"} press={() => go("tea")} style={{ minHeight: 44, minWidth: slim ? 34 : 44, maxWidth: slim ? 34 : rated ? 78 : 96 }}><Cup id={g.tea} size={big ? 30 : 26} />{!slim && <T n={11} c={soft} lines={1}>{blends[g.tea]}</T>}</B>}
            {rated && (
              <B label={"Your rating is " + g.stars.toFixed(1) + " stars. " + (gone ? "The line is full and guests are leaving" : "The line is " + Math.round(g.line * 100) + "% full")} aria-expanded={panel === "rating"} press={() => (panel === "rating" ? open(null) : go("rating"))} style={{ minHeight: 44, width: big ? 64 : 50, gap: 3 }}>
                <V style={{ ...row, gap: 2 }}><Sign name="star" size={big ? 22 : 18} /><T n={16} bold c={gone ? red : ink}>{g.stars.toFixed(1)}</T></V>
                <V style={{ ...row, gap: 3, alignSelf: "stretch" }}><Sign name="guests" size={big ? 18 : 15} /><Bar label="How full the waiting line is" value={g.line} color={gone ? red : game.crowded(g) ? gold : teal} style={{ flex: 1, height: 8 }} /></V>
              </B>
            )}
          </Paper>
          <B label="Settings" press={() => showSettings(true)} style={{ ...float, height: big ? 52 : 48, width: big ? 48 : 44 }}><Sign name="gear" size={big ? 30 : 26} /></B>
        </V>
        <Goals key={round} g={g} brief={!!panel} go={go} claim={act.claim} collect={act.collect} />
        {note && (
          <Paper role="status" aria-live="polite" style={{ ...row, padding: 8, backgroundColor: "#ffe6ae" }}>
            {note.of && <Face of={note.of} kind={note.kind} size={46} />}
            {note.cup != null && <Cup id={note.cup} size={50} />}
            {note.floor != null && <FloorSign kind={note.floor} size={44} />}
            {note.side != null && <SideSign kind={note.side} size={44} />}
            {note.sign && <Sign name={note.sign} size={40} />}
            {note.keep != null && <Keep kind={note.keep} size={42} />}
            <V style={{ flex: 1, paddingHorizontal: 4 }}>
              <T bold c={red}>{note.title}</T>
              <T n={14}>{note.text}</T>
            </V>
          </Paper>
        )}
      </V>
      <V pointerEvents="box-none" aria-hidden={covered} style={{ ...hide, position: "absolute", left: 12, right: wide && !big ? undefined : 12, width: wide && !big ? span : undefined, bottom: base, gap: big ? 14 : 10 }}>
        {!land && (
          <V pointerEvents="box-none" style={{ flexDirection: beside && !aside ? "row" : "column", alignItems: "flex-end", gap: 10, marginBottom: lift }}>
            {beside && !aside && <V pointerEvents="box-none" style={{ flexGrow: 1, flexShrink: panel ? 0 : 1, flexBasis: panel ? "auto" : 0, alignItems: big || panel ? "center" : "stretch" }}>{arrows}</V>}
            {floats}
            {!beside && !aside && <V pointerEvents="box-none" style={{ alignSelf: "stretch", alignItems: "center" }}>{arrows}</V>}
          </V>
        )}
        {hint && (
          <Paper role="note" aria-label="Tip" onLayout={(e) => sizeHint(e.nativeEvent.layout.height)} style={{ ...row, ...place, padding: 10, backgroundColor: "#ffe6ae" }}>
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
            <V {...(land ? {} : hold.current.panHandlers)} style={{ ...row, paddingLeft: 10, minHeight: 50, ...(web && !land && { touchAction: "none", cursor: "ns-resize", userSelect: "none" }), backgroundColor: red, borderBottomWidth: 2, borderColor: ink, boxShadow: "inset 0 -3px 0 #e3b04e, inset 0 2px 0 #c95a4a" }}>
              {!land && <V pointerEvents="none" style={{ position: "absolute", top: 4, left: 0, right: 0, ...mid }}><V style={{ width: 44, height: 4, borderRadius: 2, backgroundColor: "#fff6deaa" }} /></V>}
              <V style={{ ...mid, width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: gold, backgroundColor: paper }}>{panel === "room" ? <FloorSign kind={room} size={27} /> : panel === "side" ? <SideSign kind={sides[side][3]} size={27} /> : panel === "card" || panel === "culture" ? <Custom kind={panel === "card" ? page : 0} size={28} /> : <Sign name={{events:"today",helper:"helpers", book: "guests", friend: "guests", today: "today", travel: "whale", rating: "star" }[panel] || tabs.find((t) => t[0] === panel)[1]} size={27} />}</V>
              <T n={19} bold c="#fff6de" accessibilityRole="header" style={{ flex: 1 }} lines={1}>{title}</T>
              {!land && <B label={size > (HALF + FULL) / 2 ? "Make this panel shorter" : "Make this panel taller"} press={() => { play("tap"); set((s) => ({ ...s, sheet: size > (HALF + FULL) / 2 ? HALF : FULL })); }} style={{ width: 44, height: 44 }}><Icon name={size > (HALF + FULL) / 2 ? "down" : "up"} c="#fff6de" /></B>}
              <B label={"Close " + title} press={() => open(null)} style={{ width: 46, height: 44 }}><Icon name="close" c="#fff6de" /></B>
            </V>
            <ScrollView key={panel + (panel === "side" ? side : panel === "room" ? room : panel === "friend" ? who : panel === "card" ? page : panel === "book" ? leafed : "")} contentContainerStyle={{ padding: 14 }} keyboardShouldPersistTaps="handled">
              {panel==="events"&&<Events g={g} act={act}/>}
              {panel==="helper"&&<HelperVisit g={g} j={helper} act={act}/>}
              {panel === "room" && <Room g={g} i={room} act={act} show={open} visit={go} enter={visit} learn={learn} inside={!view.all && view.zoom > 2} />}
              {panel === "side" && sides[side] && <SideRoom key={side} g={g} k={side} act={act} back={() => go(sides[side][1])} />}
              {panel === "floors" && <Floors g={g} act={act} show={open} pick={(i) => { choose(i); open("room"); look(i, 1); }} />}
              {panel === "tea" && <Tea key={wish} g={g} act={act} show={open} wish={wish} />}
              {panel === "helpers" && <Helpers g={g} act={act} />}
              {panel === "guests" && <Guests g={g} book={() => stage("book")} meet={(k) => { play("tap"); know(k); open("friend"); }} culture={() => go("culture")} rare={() => { leafTo("rare"); go("book"); }} />}
              {panel === "book" && <GuestBook g={g} act={act} page={leafed} turn={(k) => { play("tap"); leafTo(k); }} reader={reader} />}
              {panel === "culture" && <Culture g={g} pick={learn} />}
              {panel === "card" && <Card g={g} id={page} act={act} pick={learn} back={() => go("culture")} />}
              {panel === "friend" && <Friend g={g} k={who} act={act} back={() => { play("tap"); open("guests"); }} />}
              {panel === "today" && <Today g={g} act={act} />}
              {panel === "travel" && <Houses g={g} act={act} />}
              {panel === "rating" && <Rating g={g} act={act} visit={go} />}
            </ScrollView>
          </Paper>
        )}
        {any && <Paper role="navigation" style={{ ...row, gap: 0, height: bar, paddingHorizontal: big ? 10 : 4, ...(big && { width: span, alignSelf: "center" }) }}>
          {[menu[0], menu[1], "bell", menu[2], menu[3]].map((t, n) => !t || (t === "bell" && !shown.bell) ? <V key={"later" + n} style={t ? { width: big ? 116 : 74 } : { flex: 1 }} /> : t !== "bell" ? (
            <B key={t[0]} label={t[2]} aria-expanded={panel === t[0]} press={() => { play("tap"); ask(-1); open(panel === t[0] ? null : t[0]); }} style={{ flex: 1, height: bar - 8, borderRadius: 5, backgroundColor: panel === t[0] ? "#f0cf8c" : "transparent" }}>
              <Sign name={t[1]} size={big ? 40 : 30} />
              <T n={13} bold={panel === t[0]} c={panel === t[0] ? red : ink}>{t[2]}</T>
              {t[0] === "guests" && game.unread(g).length > 0 && <V style={{ position: "absolute", top: 5, right: "22%", width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: ink, backgroundColor: red }} />}
            </B>
          ) : (
            <B key="bell" label={rung ? "The bell is ringing" : wait ? "Bell ready in " + timeAway(wait) : "Ring the bell"} disabled={!!wait || rung} press={act.ring}
              style={{ width: big ? 92 : 70, height: big ? 92 : 70, marginTop: big ? -30 : -22, marginHorizontal: big ? 12 : 2, borderRadius: 46, borderWidth: 3, borderColor: ink, backgroundColor: rung ? "#ffcf6a" : wait ? "#d8bf92" : red, boxShadow: "0 4px 0 #5f1b1c, inset 0 0 0 3px #e3b04e" }}>
              <Sign name="bell" size={(wait || rung ? 28 : 42) * (big ? 1.3 : 1)} fade={!!wait} />
              {(wait > 0 || rung) && <T n={13} bold>{rung ? Math.ceil((g.bell - g.stamp) / 1000) + "s" : timeAway(wait)}</T>}
            </B>
          ))}
        </Paper>}
      </V>
      {land && !scene && <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", right: 16, bottom: base + bar + 16 }}>{floats}</V>}
      {land && rail > 0 && <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", left: panel ? column + 24 : 100, right: 100, bottom: base + bar + 30, alignItems: "center" }}>{arrows}</V>}
      {aside && rail > 0 && <V pointerEvents="box-none" aria-hidden={covered} style={{ position: "absolute", right: 12, bottom: base }}>{arrows}</V>}
      {editing&&<Studio top={top} base={base} g={g} draft={draft} change={change} save={storeRoom} cancel={leaveStudio}/>}
      {scene==="quiet"&&<V style={{position:"absolute",right:12,top,opacity:.75}}><Button quiet title="Return" press={()=>{stage(null);look(Math.min(room,n-1),1)}}/></V>}
      {opening && <Opening lit={lit} light={() => { play("lamp"); light(true); }} skip={dawn} bottom={base} still={still} />}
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
          <Button quiet title="Peaceful view" press={()=>{showSettings(false);open(null);stage("quiet")}}/>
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
          {game.canServe(g) ? <><Button title="Make it by hand" sub="Up to 50% more" press={() => { meet(false); make(true); }} /><Button quiet title="Pour it" sub={"They leave " + fmt(game.vipPrize(g))} press={() => act.serve(1)} /></> : <Button title="Mix it now" press={() => { meet(false); ask(g.vip.want); open("tea"); }} />}
          <Button quiet title={"Not yet (" + timeAway(Math.max(0, (g.vip.until - g.stamp) / 1000)) + " left)"} press={() => meet(false)} />
        </Dialog>
      )}
      {making && g.vip && <Brew blend={g.vip.want} name={guests[g.vip.kind][0]} still={still} play={play} done={act.serve} helper={() => act.serve(1)} cancel={() => make(false)} />}
      {caller && <Caller g={g} press={act.welcome} close={() => greetRare(false)} />}
      {shot && !trouble && <Repair shot={shot} name={rooms[shot.room][0]} full={memories.full} close={() => develop(null)} keep={() => { const s = shot; develop(null); developed(s); }} />}
      {away && !trouble && away.visits.list.length > 0 && <Away away={away} still={still} close={() => { play("coin"); showAway(null); }} />}
      {away && !trouble && !away.visits.list.length && (
        <Dialog title="Welcome back">
          <T n={16} style={{ textAlign: "center" }}>You were away for {timeAway(away.seconds)}.{away.seconds > game.AWAY ? " The house keeps earning for up to 8 hours." : " The house kept pouring."}</T>
          <V style={{ ...row, justifyContent: "center" }}><Coin size={34} /><T n={30} bold>{fmt(away.cash)}</T></V>
          {away.others.map((x) => <V key={x.h} style={{ ...row, justifyContent: "center" }}><Sign name={"house" + x.h} size={26} /><T n={14} c={soft}>{places[x.h].name} made {fmt(x.cash)}</T></V>)}
          <Button title="Thank you" press={() => { play("coin"); showAway(null); }} />
        </Dialog>
      )}
      {voyage != null && (
        <V role="status" aria-live="polite" style={[fill, mid, { zIndex: 8, gap: 12, padding: 30, backgroundColor: "#e9c3c4" }]}>
          <Sign name="whale" size={120} />
          <T n={22} bold style={{ textAlign: "center" }}>The sky whale is carrying you to {places[voyage].name}</T>
          <T n={15} style={{ textAlign: "center" }}>{places[voyage].about}</T>
        </V>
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
