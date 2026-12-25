import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Platform, Modal, Animated } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { registerRootComponent } from "expo";
import {
  View as V,
  Text,
  Pressable,
  ScrollView,
  useWindowDimensions,
  StatusBar,
  AppState,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Storage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import Scene from "./Scene";

const navy = "#133760",
  green = "#008458",
  row = { flexDirection: "row", alignItems: "center" },
  center = { alignItems: "center", justifyContent: "center" };
const card = {
  backgroundColor: "white",
  borderRadius: 20,
  borderWidth: 3,
  borderColor: navy,
  borderBottomWidth: 6,
};
const initial = {
  rooms: {},
  rounds: [0, 0, 0, 0],
  automatic: 0,
  autoSeconds: 0,
  prestige: 0,
  album: [],
  display: -1,
  daily: "",
  visiting: 0,
  cash: 75,
  total: 0,
  taps: 0,
  owned: [0, 0, 0, 0, 0, 0],
  claims: [],
  branch: 0,
  time: Date.now(),
};
const items = [
  ["🪠", "Power Plunger", 25, 2],
  ["🧻", "Fancy Paper", 50, 2],
  ["🫧", "Bubble Blaster", 140, 6],
  ["🦆", "Duck Manager", 420, 21],
  ["🚽", "Smart Seat", 1500, 85],
  ["👑", "Royal Flush", 6500, 400],
];
const branches = [
  "Starter Stall",
  "Duck Palace",
  "Royal Restroom",
  "Porcelain Paradise",
  "Lava Loo",
  "Coral Cove",
  "Orbital Outhouse",
];
const collection = [
  ["💩", "Lil Nugget", 5],
  ["🍓", "Berry Bottom", 20],
  ["🪙", "Golden Poop", 45],
  ["🌈", "Rainbow Swirl", 80],
  ["🦄", "Mythic Unicorn", 150],
  ["🪐", "Cosmic Comet", 250],
];
const { mult, tapValue, levelOf, interval, payout } = require("./idle");
const { goalsFor, claimGoal } = require("./goals");
const day = () => new Date().toDateString();
const rate = (g) =>
  (1 + g.owned.reduce((s, n, i) => s + (i ? n * items[i][3] : 0), 0)) * mult(g);
const fmt = (n) =>
  n >= 1e6
    ? (n / 1e6).toFixed(2) + "M"
    : n >= 10000
      ? (n / 1000).toFixed(1) + "K"
      : Math.floor(n).toLocaleString("en-US");
function T({ children, size = 16, c = navy, style }) {
  return (
    <Text
      numberOfLines={1}
      adjustsFontSizeToFit
      style={[{ fontFamily: "Fred", fontSize: size, color: c }, style]}
    >
      {children}
    </Text>
  );
}
function Icon({ children, size = 27 }) {
  return <Text style={{ fontSize: size }}>{children}</Text>;
}
function Btn({ children, onPress, style, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        center,
        style,
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      {children}
    </Pressable>
  );
}
// Active progress stays at the top level for compatibility with existing saves.
function roomAt(g, index) {
  return index === g.visiting ? g : (g.rooms[index] ?? initial);
}

function visit(g, index, cost = 0) {
  const opening = index === g.branch + 1;
  if (
    opening !== cost > 0 ||
    index === g.visiting ||
    index > g.branch + 1 ||
    g.cash < cost
  )
    return g;
  const rooms = {
    ...g.rooms,
    [g.visiting]: { owned: g.owned, autoSeconds: g.autoSeconds },
  };
  const next = opening ? initial : roomAt(g, index);
  delete rooms[index];
  return {
    ...g,
    rooms,
    visiting: index,
    branch: opening ? index : g.branch,
    cash: g.cash - cost,
    owned: next.owned,
    autoSeconds: next.autoSeconds,
  };
}

function advance(g, now) {
  const { elapsed, amount, flushes, remainder } = payout(g, now, rate);
  if (!elapsed) return g;
  const taps = g.taps + flushes;
  const discoveries = flushes
    ? collection.flatMap(([, , threshold], i) =>
        taps >= threshold && !g.album.includes(i) ? [i] : [],
      )
    : [];
  return {
    ...g,
    time: g.time + elapsed * 1000,
    autoSeconds: remainder,
    automatic: g.automatic + flushes,
    taps,
    cash: g.cash + amount,
    total: g.total + amount,
    ...(discoveries.length
      ? {
          album: [...g.album, ...discoveries],
          display: discoveries[discoveries.length - 1],
        }
      : {}),
  };
}
function Game() {
  const { width, height } = useWindowDimensions(),
    wide = width >= 800,
    small = height < 740;
  const [g, set] = useState(initial),
    [tab, select] = useState(0),
    [note, say] = useState(""),
    [ready, load] = useState(false);
  const [confirm, ask] = useState(false);
  const pressScale = useRef(new Animated.Value(1)).current;
  const timer = useRef();
  const [settings, showSettings] = useState(false);
  const pop = useAudioPlayer(require("./music-0.6s-f8b403730db7.wav"));
  const coin = useAudioPlayer(require("./music-0.8s-11771657eb5f.wav"));
  const lastSound = useRef(0);
  function effect(type) {
    if (g.vibrate !== false) {
      if (Platform.OS === "web")
        navigator.vibrate?.(type === "reward" ? 24 : 9);
      else
        (type === "reward"
          ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        ).catch(() => {});
    }
    if (type === "tab" || g.sound === false) return;
    if (type === "flush" && Date.now() - lastSound.current < 115) return;
    lastSound.current = Date.now();
    const player = type === "reward" ? coin : pop;
    player.volume = 0.48;
    player.seekTo(0).catch(() => {});
    player.play();
  }
  function toast(s) {
    say(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 1650);
  }
  useEffect(() => {
    Storage.getItem("tycoon1")
      .then((s) => {
        if (s) {
          let saved = JSON.parse(s),
            old = { ...initial, visiting: saved.branch, ...saved },
            next = advance(old, Date.now());
          set(next);
          if (next.time - old.time >= 5000)
            toast("Welcome back!  +$" + fmt(next.cash - old.cash));
        }
      })
      .catch(() => toast("Save unavailable"))
      .finally(() => load(true));
  }, []);
  useEffect(() => {
    if (!ready) return;
    function tick() {
      const now = Date.now();
      set((x) => advance(x, now));
    }

    let id = setInterval(tick, 1000),
      sub = AppState.addEventListener(
        "change",
        (s) => s === "active" && tick(),
      );
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [ready]);
  useEffect(() => {
    if (ready)
      Storage.setItem("tycoon1", JSON.stringify(g)).catch(() =>
        toast("Save unavailable"),
      );
  }, [g, ready]);
  const count = g.owned.reduce((a, b) => a + b, 0),
    level = levelOf(g),
    period = interval(level),
    tap = tapValue(g);
  const income = useRef(new Animated.Value(1)).current;
  const previous = useRef(g);
  const [receipt, showReceipt] = useState(null);
  useEffect(() => {
    const before = previous.current;
    previous.current = g;
    if (!ready || before.time === g.time || before.prestige !== g.prestige)
      return;
    const { amount, flushes, elapsed } = payout(before, g.time, rate);
    if (!elapsed || elapsed >= 5) return;
    if (flushes && before.album.length < g.album.length)
      toast("New! " + collection[g.display][1] + " 💩");
    showReceipt({ amount, flushes });
    income.setValue(0);
    Animated.timing(income, {
      toValue: 1,
      duration: 940,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [g, ready]);
  const nativePulse = income.interpolate({
    inputRange: [0, 0.15, 0.45, 1],
    outputRange: [1, 1.15, 1, 1],
  });

  const goals = goalsFor(g);
  function flush() {
    pressScale.setValue(0.92);
    Animated.spring(pressScale, {
      toValue: 1,
      stiffness: 380,
      damping: 13,
      mass: 0.6,
      useNativeDriver: Platform.OS !== "web",
    }).start();
    effect("flush");
    const found = collection.findIndex(
      ([, , n], i) =>
        !g.album.includes(i) && (g.taps + 1 >= n || Math.random() < 0.4 / n),
    );
    set((x) => ({
      ...x,
      taps: x.taps + 1,
      cash: x.cash + tap,
      total: x.total + tap,
      ...(found < 0 ? {} : { album: [...x.album, found], display: found }),
    }));
    toast(
      found < 0
        ? "+$" + fmt(tap) + "  💦"
        : "New! " + collection[found][1] + " 💩",
    );
  }
  const costs = [1200, 12000, 120000, 800000, 5000000, 25000000];
  const available = g.daily !== day();
  function gift() {
    let prize = Math.max(
      150,
      rate(g) * [60, 120, 300][Math.floor(Math.random() * 3)],
    );
    set((x) =>
      x.daily === day() ? x : { ...x, daily: day(), cash: x.cash + prize },
    );
    toast("Mystery roll! +$" + fmt(prize));
  }
  function ascend() {
    set((x) => ({
      ...initial,
      time: Date.now(),
      daily: x.daily,
      sound: x.sound,
      vibrate: x.vibrate,
      album: x.album,
      display: x.display,
      taps: x.taps,
      prestige: x.prestige + 1,
    }));
    ask(false);
    select(0);
    toast("Porcelain Throne! 2× income");
  }
  const staff = ["Quack • Manager", "Bill • Accountant", "Daisy • Director"];
  const action = (label, ok, fn) => (
    <Btn
      disabled={!ok}
      onPress={() => {
        effect("reward");
        fn();
      }}
      style={{
        ...card,
        borderWidth: 2,
        borderBottomWidth: 4,
        borderRadius: 14,
        width: 91,
        height: 45,
        backgroundColor: ok ? "#76ed7e" : "#dce7ee",
        borderColor: ok ? "#135c50" : "#a2b8cb",
      }}
    >
      <T size={17} c={ok ? "#074938" : "#57728c"}>
        {label}
      </T>
    </Btn>
  );
  function line(icon, title, sub, button, i) {
    return (
      <V
        key={i}
        style={{
          ...row,
          gap: 10,
          paddingVertical: tab === 1 ? 4 : 8,
          borderBottomColor: "#deedf6",
          borderBottomWidth: 2,
        }}
      >
        <V
          style={{
            ...center,
            width: 50,
            height: 50,
            borderRadius: 16,
            backgroundColor: [
              "#ffe4c2",
              "#dceaff",
              "#d1f8f6",
              "#fff0b1",
              "#ffdbe1",
              "#edddff",
            ][i % 6],
          }}
        >
          <Icon size={30}>{icon}</Icon>
        </V>
        <V style={{ flex: 1 }}>
          <T size={18}>{title}</T>
          <T size={14} c="#527598">
            {sub}
          </T>
        </V>
        {button}
      </V>
    );
  }
  if (!ready) return null;
  return (
    <V
      style={{
        flex: 1,
        backgroundColor: [
          "#72dbff",
          "#76ebda",
          "#c4acff",
          "#ffc391",
          "#632447",
          "#087aa5",
          "#0c1031",
        ][g.visiting],
      }}
    >
      <StatusBar
        barStyle={g.visiting >= 4 ? "light-content" : "dark-content"}
        translucent
        backgroundColor="transparent"
      />
      {Array.from({ length: 26 }, (_, i) => {
        let d = [4, 6].includes(g.visiting)
          ? 2 + (i % 3)
          : 12 + ((i * 23) % 66);
        return (
          <V
            key={i}
            style={{
              position: "absolute",
              top: ((i * 37) % 100) + "%",
              left: ((i * 53) % 100) + "%",
              width: d,
              height: d,
              borderRadius: 50,
              borderWidth: 2,
              borderColor:
                g.visiting === 6
                  ? "#cccaff"
                  : g.visiting === 4
                    ? "#ff9932"
                    : "#ffffff55",
              backgroundColor: "#ffffff15",
            }}
          >
            <V
              style={{
                margin: d * 0.15,
                width: d * 0.23,
                height: d * 0.12,
                borderRadius: 20,
                backgroundColor: "#ffffff88",
              }}
            />
          </V>
        );
      })}
      <SafeAreaView
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1140,
          alignSelf: "center",
          paddingHorizontal: wide ? 26 : 12,
        }}
      >
        <V
          style={{
            ...row,
            justifyContent: "space-between",
            paddingVertical: wide ? 23 : 8,
          }}
        >
          <V style={{ transform: [{ rotate: "-5deg" }], alignItems: "center" }}>
            {["TOILET", "TYCOON"].map((s, i) => {
              let f = wide ? 39 : 25;
              return (
                <V key={s} style={{ height: f * 1.05 }}>
                  {[
                    [0, 4],
                    [2, 2],
                    [-2, 2],
                    [0, -2],
                    [2, -1],
                    [-2, -1],
                    [0, 0],
                  ].map(([x, y], j) => (
                    <T
                      key={j}
                      size={f}
                      c={j === 6 ? (i ? "#ffda37" : "white") : navy}
                      style={{
                        position: j === 6 ? "relative" : "absolute",
                        left: x,
                        top: y,
                        lineHeight: f * 1.12,
                      }}
                    >
                      {s}
                    </T>
                  ))}
                </V>
              );
            })}
          </V>
          <V
            style={{
              ...row,
              ...card,
              paddingHorizontal: 12,
              height: wide ? 72 : 56,
              gap: 9,
              borderRadius: 30,
            }}
          >
            <Animated.View
              style={{
                ...center,
                transform: [{ scale: nativePulse }],
                width: 32,
                height: 32,
                borderRadius: 20,
                backgroundColor: "#ffda32",
                borderWidth: 3,
                borderColor: "#f39b08",
              }}
            >
              <T size={21} c="#b96a00">
                $
              </T>
            </Animated.View>
            <V style={{ maxWidth: width * 0.29 }}>
              <T size={wide ? 27 : 21}>${fmt(g.cash)}</T>
              <T size={14} c={green}>
                +${fmt(rate(g))}/sec
              </T>
            </V>
          </V>
          <Btn
            style={{ ...card, width: 49, height: 51, borderRadius: 17 }}
            onPress={() => showSettings(true)}
          >
            <Icon>⚙️</Icon>
          </Btn>
          <Modal
            visible={settings}
            transparent
            animationType="fade"
            onRequestClose={() => showSettings(false)}
          >
            <V style={{ flex: 1, ...center, backgroundColor: "#10205099" }}>
              <V
                style={{
                  ...card,
                  width: "86%",
                  maxWidth: 360,
                  padding: 18,
                  gap: 14,
                }}
              >
                <T size={24}>Game settings</T>
                {["sound", "vibrate"].map((key, i) => (
                  <Btn
                    key={key}
                    style={{
                      ...row,
                      justifyContent: "space-between",
                      padding: 14,
                      borderRadius: 15,
                      backgroundColor: "#dfedff",
                    }}
                    onPress={() =>
                      set((x) => ({ ...x, [key]: x[key] === false }))
                    }
                  >
                    <T>{i ? "Vibration" : "Sound effects"}</T>
                    <T c={green}>{g[key] === false ? "Off" : "On"}</T>
                  </Btn>
                ))}
                <Btn
                  style={{ ...card, padding: 10, backgroundColor: "#ffda37" }}
                  onPress={() => showSettings(false)}
                >
                  <T>Done</T>
                </Btn>
              </V>
            </V>
          </Modal>
        </V>
        <V
          style={{
            flex: 1,
            flexDirection: wide ? "row" : "column",
            gap: wide ? 28 : 12,
            paddingBottom: 10,
          }}
        >
          <V style={{ flex: wide ? 1 : 1.24, alignItems: "center" }}>
            <V style={{ ...row, gap: 9, marginTop: wide ? 12 : 1 }}>
              <T c={g.visiting >= 4 ? "white" : navy} size={wide ? 23 : 16}>
                {branches[g.visiting]}
              </T>
              <V
                style={{
                  backgroundColor: navy,
                  borderRadius: 14,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <T c="white" size={13}>
                  LVL {level} • {count % 5}/5
                </T>
              </V>
            </V>
            <Pressable onPress={flush} style={{ flex: 1, width: "100%" }}>
              <V pointerEvents="none" style={{ flex: 1 }}>
                <Scene
                  design={{
                    branch: g.visiting,
                    owned: g.owned,
                    display: g.display,
                    prestige: g.prestige,
                  }}
                  pulse={g.taps}
                />
              </V>
            </Pressable>
            {receipt && (
              <Animated.View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  right: 3,
                  top: 58,
                  backgroundColor: receipt.flushes ? "#164397" : "#00684c",
                  borderRadius: 18,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderWidth: 2,
                  borderColor: "white",
                  opacity: income.interpolate({
                    inputRange: [0, 0.09, 0.7, 1],
                    outputRange: [0, 1, 1, 0],
                  }),
                  transform: [
                    {
                      translateY: income.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, -29],
                      }),
                    },
                  ],
                }}
              >
                <T size={15} c="#fff67c">
                  {receipt.flushes ? "💦 Auto  " : "🪙 "}+${fmt(receipt.amount)}
                </T>
              </Animated.View>
            )}
            {note ? (
              <V
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: "17%",
                  paddingHorizontal: 16,
                  paddingVertical: 7,
                  backgroundColor: navy,
                  borderRadius: 24,
                }}
              >
                <T size={20} c="#ffdf4e">
                  {note}
                </T>
              </V>
            ) : null}
            <Animated.View
              style={{
                width: "100%",
                alignItems: "center",
                transform: [{ scale: pressScale }],
              }}
            >
              <Btn
                onPress={flush}
                style={{
                  ...card,
                  width: "86%",
                  maxWidth: 370,
                  height: wide ? 84 : small ? 56 : 66,
                  backgroundColor: "#ffcb20",
                  borderRadius: 26,
                  borderBottomWidth: 8,
                }}
              >
                <V
                  style={{
                    position: "absolute",
                    top: 3,
                    left: "7%",
                    width: "86%",
                    height: 5,
                    backgroundColor: "#fff079",
                    borderRadius: 10,
                  }}
                />
                <V style={{ ...row, gap: 12 }}>
                  <Icon>💦</Icon>
                  <T size={wide ? 34 : 27}>FLUSH!</T>
                  <V
                    style={{
                      backgroundColor: "#ffeb84",
                      paddingHorizontal: 10,
                      paddingVertical: 3,
                      borderRadius: 15,
                    }}
                  >
                    <T size={18}>+${fmt(tap)}</T>
                  </V>
                </V>
              </Btn>
            </Animated.View>
            <V style={{ ...row, gap: 7, marginTop: 5 }}>
              <T size={13} c={g.visiting >= 4 ? "white" : navy}>
                {period
                  ? "Auto-flush  •  +$" + fmt(tap) + " every " + period + "s"
                  : "Auto-flush unlocks at Lv. 2"}
              </T>
              {Array.from({ length: period || 5 }, (_, i) => (
                <V
                  key={i}
                  style={{
                    width: 10,
                    height: 8,
                    borderRadius: 5,
                    backgroundColor:
                      i < (period ? g.autoSeconds : count)
                        ? "#ffdf41"
                        : "#ffffff88",
                    borderColor: navy,
                    borderWidth: 1,
                  }}
                />
              ))}
            </V>
          </V>
          <V
            style={{
              ...card,
              flex: wide ? undefined : 1,
              width: wide ? "40%" : "100%",
              padding: 10,
              borderRadius: 25,
              maxHeight: wide ? 576 : undefined,
              alignSelf: wide ? "center" : "stretch",
              height: wide ? "96%" : undefined,
            }}
          >
            <V
              style={{
                ...row,
                backgroundColor: "#e4f3fc",
                borderRadius: 15,
                padding: 4,
              }}
            >
              {["Upgrades", "Goals", "Empire", "Loot"].map((s, i) => (
                <Btn
                  key={s}
                  onPress={() => {
                    ask(false);
                    effect("tab");
                    select(i);
                  }}
                  style={{
                    flex: 1,
                    height: 42,
                    borderRadius: 12,
                    backgroundColor: i === tab ? "#2069db" : "transparent",
                  }}
                >
                  <T
                    size={width < 380 ? 12 : 15}
                    c={i === tab ? "white" : navy}
                  >
                    {s}
                    {i === 1 &&
                    (available || goals.some(([, , n, m]) => n >= m))
                      ? " •"
                      : ""}
                  </T>
                </Btn>
              ))}
            </V>
            <ScrollView
              key={tab}
              style={{ flex: 1 }}
              contentContainerStyle={{
                paddingHorizontal: 3,
                paddingBottom: 12,
              }}
            >
              {tab === 0 ? (
                items.map(([icon, name, base, bonus], i) => {
                  let n = g.owned[i],
                    price = Math.ceil(base * 1.48 ** n);
                  return line(
                    icon,
                    i === 3 && n < 3
                      ? "Hire " + staff[n].split(" ")[0] + " 🦆"
                      : name,
                    "Lv. " +
                      n +
                      "   •   +$" +
                      fmt(bonus * mult(g)) +
                      (i ? "/sec" : "/tap"),
                    action("$" + fmt(price), g.cash >= price, () => {
                      set((x) => ({
                        ...x,
                        cash: x.cash - price,
                        owned: x.owned.map((v, j) => v + Number(i === j)),
                      }));
                      toast(
                        count % 5 === 4 && level <= 4
                          ? level === 1
                            ? "Auto-flush unlocked! 💦"
                            : "Auto-flush every " + interval(level + 1) + "s 💦"
                          : i === 3 && n < 3
                            ? staff[n]
                            : count % 5 === 4
                              ? "Level up! ⭐"
                              : name + " +1",
                      );
                    }),
                    i,
                  );
                })
              ) : tab === 1 ? (
                <>
                  {goals.map(([id, name, n, m, reward], slot) =>
                    line(
                      ["💦", "🔧", "💰", "🏆"][slot],
                      name,
                      fmt(Math.min(n, m)) + " / " + fmt(m),
                      action(
                        (n >= m ? "✓ " : "") + "$" + fmt(reward),
                        n >= m,
                        () => {
                          set((x) => claimGoal(x, slot, id));
                          toast("Claimed! +$" + fmt(reward));
                        },
                      ),
                      slot,
                    ),
                  )}
                  {line(
                    "🎁",
                    "Mystery roll",
                    "Daily cash surprise",
                    action(available ? "Open" : "Claimed", available, gift),
                    7,
                  )}
                </>
              ) : tab === 2 ? (
                <>
                  {branches.map((name, i) =>
                    line(
                      ["🏠", "🦆", "🏰", "🌈", "🌋", "🐠", "🚀"][i],
                      name,
                      i <= g.branch
                        ? "Lv. " +
                            levelOf(roomAt(g, i)) +
                            " • " +
                            mult(g) +
                            "× earnings"
                        : "Start Lv. 1 • " + 2 ** (i + g.prestige) + "×",
                      i <= g.branch
                        ? action(
                            i === g.visiting ? "Here" : "Visit",
                            i !== g.visiting,
                            () => set((x) => visit(x, i)),
                          )
                        : action(
                            "$" + fmt(costs[i - 1]),
                            i === g.branch + 1 && g.cash >= costs[i - 1],
                            () => {
                              set((x) => visit(x, i, costs[i - 1]));
                              toast("Level 1 • Empire multiplier doubled!");
                            },
                          ),
                      i,
                    ),
                  )}
                  <T size={13} c={green}>
                    Only the active room earns • 8h offline pay
                  </T>
                  {line(
                    "👑",
                    "Porcelain Throne",
                    "Prestige " +
                      g.prestige +
                      " • " +
                      2 ** g.prestige +
                      "× forever",
                    action("Prestige", g.branch === 6 && !confirm, () =>
                      ask(true),
                    ),
                    4,
                  )}
                  {confirm ? (
                    <>
                      <Text style={{ fontFamily: "Fred", color: navy }}>
                        Ascend for another permanent 2× bonus and a halo? Cash,
                        shops, locations and goals reset. Keep loot, flushes and
                        daily status.
                      </Text>
                      <V style={{ ...row, justifyContent: "space-around" }}>
                        <Btn style={{ padding: 12 }} onPress={() => ask(false)}>
                          <T>Cancel</T>
                        </Btn>
                        {action("Ascend", true, ascend)}
                      </V>
                    </>
                  ) : (
                    <T size={14}>Open Orbital Outhouse to ascend.</T>
                  )}
                </>
              ) : (
                <>
                  <T size={15} style={{ marginTop: 8 }}>
                    Poop collection • {g.album.length}/6 • {g.taps} flushes
                  </T>
                  {collection.map(([icon, name, n], i) =>
                    line(
                      icon,
                      name,
                      g.album.includes(i)
                        ? g.display === i
                          ? "On trophy shelf"
                          : "Collected"
                        : "Find by flush " + n,
                      action(
                        !g.album.includes(i)
                          ? "Locked"
                          : g.display === i
                            ? "Hide"
                            : "Show",
                        g.album.includes(i),
                        () =>
                          set((x) => ({
                            ...x,
                            display: x.display === i ? -1 : i,
                          })),
                      ),
                      i,
                    ),
                  )}
                  <T>Duck employees</T>
                  {staff.map((name, i) =>
                    line(
                      "🦆",
                      name,
                      "Duck Manager Lv. " + (i + 1),
                      g.owned[3] > i ? (
                        <T c={green}>Hired ✓</T>
                      ) : (
                        action("Shop", true, () => select(0))
                      ),
                      i,
                    ),
                  )}
                </>
              )}
            </ScrollView>
          </V>
        </V>
      </SafeAreaView>
    </V>
  );
}
function App() {
  const [loaded] = useFonts({
    Fred: require("@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.ttf"),
  });
  return loaded ? (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  ) : null;
}
registerRootComponent(App);
