import React, { useState, useEffect, useRef } from "react";
import { registerRootComponent } from "expo";
import {
  View as V,
  Text,
  ScrollView,
  Pressable,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import Storage from "@react-native-async-storage/async-storage";
import Scene from "./Scene";
const {
  design,ornaments,services,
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
  advance,
  deal,
  buy,
  claim,
} = require("./game");
const pine = "#15483d",
  green = "#137658",
  cream = "#fffbec",
  mint = "#98dfbd",
  gold = "#ffbb55";
const row = { flexDirection: "row", alignItems: "center", gap: 8 },
  mid = { alignItems: "center", justifyContent: "center" };
const box = {
  borderRadius: 21,
  borderColor: pine,
  borderWidth: 2,
  borderBottomWidth: 5,
  backgroundColor: cream,
};
const fmt = (n) =>
  n >= 1e9
    ? (n / 1e9).toFixed(2) + "b"
    : n < 10000
      ? n.toLocaleString("en-US")
      : n < 1e6
        ? (n / 1e3).toFixed(1) + "k"
        : (n / 1e6).toFixed(2) + "m";
function T({ children, n = 16, c = pine, style }) {
  return (
    <Text
      adjustsFontSizeToFit
      numberOfLines={1}
      style={[
        {
          fontFamily: n >= 16 ? "Medium" : "Regular",
          letterSpacing: n >= 20 ? -0.85 : -0.2,
          fontSize: n,
          color: c,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
function B({ children, press, disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => [
        mid,
        style,
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      {children}
    </Pressable>
  );
}
const { levels: tiers, upgrades } = require("./transformations");
const backgrounds = [
  "#b5e6c5",
  "#83e0ef",
  "#daedff",
  "#f7dbea",
  "#ffdb9e",
  "#78cddd",
  "#dad6ff",
  "#a09de0",
];
function Tour({ exit }) {
  const [demo, setDemo] = useState(() => {
    const now = Date.now();
    const start = restore({
      ...initial,
      staff: [0, 1, 3, 2, 4],
      capacity: supplies.map(() => 12),
      levels: services.map((_, j) => [50, 5, 20, 10, 30, 40, 2][j % 7]),
      stamp: now - 47000,
    });
    return advance(start, now);
  });
  const [camera, setCamera] = useState({ view: "all", command: 0 });
  const pick = (j) => setDemo((x) => (x.levels[j] ? { ...x, selected: j } : x));
  function move(view) {
    setCamera((x) => ({ view, command: x.command + 1 }));
  }
  useEffect(() => {
    const id = setInterval(() => setDemo((x) => advance(x, Date.now())), 1000);
    return () => clearInterval(id);
  }, []);
  const j = demo.selected;
  const [stage, setStage] = useState(7);
  const preview = demo.levels.map(() => (stage ? tiers[stage - 1] : 1));
  function travel(step) {
    setDemo((x) => ({ ...x, place: (x.place + 8 + step) % 8 }));
    move("all");
  }
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: backgrounds[demo.place], padding: 10 }}
    >
      <V
        style={{ ...row, justifyContent: "space-between", paddingVertical: 8 }}
      >
        <T n={22}>Spa tour</T>
        <B press={exit} style={{ ...box, paddingHorizontal: 14, height: 45 }}>
          <T>Back to my spa</T>
        </B>
      </V>
      <V style={{ ...row, justifyContent: "center" }}>
        <B
          style={{
            backgroundColor: cream,
            borderRadius: 14,
            minWidth: 40,
            height: 40,
          }}
          press={() => travel(-1)}
        >
          <T>‹</T>
        </B>
        <B style={{ flex: 1, maxWidth: 230, ...mid }} press={() => travel(1)}>
          <T n={16}>{resorts[demo.place][0]}</T>
        </B>
        <B
          style={{
            backgroundColor: cream,
            borderRadius: 14,
            minWidth: 40,
            height: 40,
          }}
          press={() => travel(1)}
        >
          <T>›</T>
        </B>
      </V>
      <V style={{ ...row, justifyContent: "center", paddingTop: 6 }}>
        {["−", "All", "＋", "↻"].map((label, k) => (
          <B
            key={k}
            style={{
              backgroundColor: cream,
              width: 54,
              borderRadius: 14,
              height: 40,
            }}
            press={() => move(["out", "all", "in", "rotate"][k])}
          >
            <T n={18}>{label}</T>
          </B>
        ))}
      </V>
      <V style={{ flex: 1, marginHorizontal: -10 }}>
        <Scene
          design={{
            ...camera,
            tick: demo.tick,
            active: demo.active,
            levels: preview,
            walkers: demo.walkers,
            staff: demo.staff,
            selected: j,
            place: demo.place,
            pulse: 0,
          }}
          pulse={0}
          onPick={pick}
        />
      </V>
      <V style={{ ...row, justifyContent: "center", gap: 3, paddingBottom: 8 }}>
        {[1, ...tiers].map((n, k) => (
          <B
            key={n}
            press={() => setStage(k)}
            style={{
              flex: 1,
              maxWidth: 55,
              backgroundColor: stage === k ? pine : cream,
              borderRadius: 12,
              height: 37,
            }}
          >
            <T c={stage === k ? cream : pine}>{n}</T>
          </B>
        ))}
      </V>
      <V style={{ ...row, justifyContent: "center", paddingBottom: 10 }}>
        <B
          style={{ ...box, flex: 1, maxWidth: 320, height: 58 }}
          press={() => move("focus")}
        >
          <T>
            {names(demo, j)} • Lv. {preview[j]}
          </T>
          <T c={green} n={13}>
            {stage ? upgrades(j, demo.place)[stage - 1] : "Original station"}
          </T>
        </B>
        <B
          style={{
            ...box,
            backgroundColor: gold,
            height: 58,
            paddingHorizontal: 16,
          }}
          press={() => {
            pick((j + 1) % services.length);
            move("focus");
          }}
        >
          <T>Next →</T>
        </B>
      </V>
    </SafeAreaView>
  );
}

function Game() {
  const { width, height } = useWindowDimensions(),
    wide = width >= 800,
    compact = height < 730;
  const [g, set] = useState(() => restore(initial)),
    [tab, select] = useState(0),
    [message, say] = useState(""),
    [ready, load] = useState(false),
    [pulse, tap] = useState(0);
  const [camera, move] = useState({ view: "all", command: 0 });
  const [tour, touring] = useState(false);
  const [full, enlarge] = useState(false);
  const [section, choose] = useState(0);
  function cameraTo(view) {
    move((v) => ({ view, command: v.command + 1 }));
  }
  function pick(j) {
    set((g) => (g.levels[j] ? { ...g, selected: j } : g));
  }
  const timer = useRef(),
    last = useRef(),
    lastShown = useRef(0);
  function notify(msg) {
    clearTimeout(timer.current);
    say(msg);
    timer.current = setTimeout(() => say(""), 1300);
  }
  useEffect(() => {
    Storage.getItem("snooze1")
      .then((s) => {
        const old = s ? JSON.parse(s) : { ...initial, stamp: Date.now() },
          next = advance(restore(old), Date.now());
        if (next.cash > old.cash)
          notify("Welcome back! +" + fmt(next.cash - old.cash));
        last.current = next.cash;
        set(next);
      })
      .catch(() => notify("Save unavailable"))
      .finally(() => load(true));
    const clock = setInterval(
      () => set((x) => (x.active[0] ? advance(x, Date.now()) : x)),
      1000,
    );
    return () => {
      clearInterval(clock);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (last.current < g.cash && Date.now() - lastShown.current > 2600) {
      lastShown.current = Date.now();
      notify("+" + fmt(g.cash - last.current) + " coins");
    }
    last.current = g.cash;
    Storage.setItem("snooze1", JSON.stringify(g)).catch(() =>
      notify("Save unavailable"),
    );
  }, [g, ready]);
  if (!ready) return null;
  if (tour)
    return (
      <Tour
        exit={() => {
          cameraTo("all");
          touring(false);
        }}
      />
    );
  const i = g.selected,
    d = deal(g);
  function soothe() {
    tap((x) => x + 1);
    set((x) => advance(x, Date.now(), true));
  }
  function button(title, active, press) {
    return (
      <B
        press={press}
        disabled={!active}
        style={{
          ...box,
          width: 92,
          height: 46,
          borderRadius: 15,
          backgroundColor: active ? gold : "#e6e6da",
          borderColor: active ? pine : "#bdc6b9",
          borderBottomWidth: 4,
        }}
      >
        <T c={active ? pine : "#657c70"}>{title}</T>
      </B>
    );
  }
  function bar(value) {
    return (
      <V
        style={{
          height: 7,
          backgroundColor: "#d9e7d8",
          overflow: "hidden",
          borderRadius: 8,
        }}
      >
        <V
          style={{
            width: Math.min(100, value * 100) + "%",
            height: 7,
            borderRadius: 8,
            backgroundColor: "#39b585",
          }}
        />
      </V>
    );
  }
  const rating = g.served ? Math.round(g.ratings / g.served) : 100;
  const active = g.levels.filter(Boolean).length;
  const queue = (j) => g.walkers.filter((w) => w.to === j && !w.left).length;
  const tabs = ["Stations", "Packages", "Staff", "Spa"];
  const tierNames = upgrades(i, g.place);
  function info(text) {
    return (
      <Text
        style={{
          fontFamily: "Regular",
          fontSize: 15,
          lineHeight: 20,
          color: green,
          padding: 8,
        }}
      >
        {text}
      </Text>
    );
  }
  function listRow(j, icon, name, sub, end, press, highlight, progress) {
    return (
      <V
        key={j}
        style={{
          ...row,
          paddingHorizontal: 5,
          paddingVertical: 8,
          borderRadius: 14,
          backgroundColor: highlight ? "#e0f1d5" : "transparent",
          borderBottomWidth: 1,
          borderColor: "#e2e8d8",
        }}
      >
        <Pressable
          disabled={!press}
          onPress={press}
          style={{ ...row, flex: 1 }}
        >
          <V
            style={{
              ...mid,
              width: 37,
              height: 41,
              borderRadius: 13,
              backgroundColor: highlight ? mint : "#f2e8d6",
            }}
          >
            <Text style={{ fontSize: 22 }}>{icon}</Text>
          </V>
          <V style={{ flex: 1, gap: 2 }}>
            <T n={16}>{name}</T>
            <T n={13} c={green}>
              {sub}
            </T>
            {progress != null && bar(progress)}
          </V>
        </Pressable>
        {end}
      </V>
    );
  }
  function head(t) {
    return (
      <T n={19} style={{ marginVertical: 9, paddingHorizontal: 6 }}>
        {t}
      </T>
    );
  }
  const selectedWorker = g.staff.indexOf(i);
  const pending = tiers.findIndex((l) => l > g.levels[i]);
  const shortage = g.stock.findIndex((n, j) => !n && active > j);
  function see(j) {
    pick(j);
    cameraTo("focus");
  }
  function mapAction(j, msg) {
    if (!Number.isInteger(j) || j < 0 || j >= g.levels.length) return;
    if(["place","decorate","remove"].includes(msg.action)){
 if(msg.action==="place"&&!g.levels[j]&&g.cash<cost(g,j)){notify("Need "+fmt(cost(g,j)-g.cash)+" more coins");return}
 set(x=>design(x,j,msg));return
 }
 if (msg.action === "buy") {
      if (g.cash < cost(g, j)) {
        notify("Need " + fmt(cost(g, j) - g.cash) + " more coins");
        return;
      }
      set((x) => buy(x, j));
      return;
    }
    if (!g.levels[j]) return;
    if (
      msg.action === "assign" &&
      Number.isInteger(msg.worker) &&
      g.staff[msg.worker] >= 0
    ) {
      set((x) => assign({ ...x, selected: j }, msg.worker, j));
      return;
    }
    pick(j);
    if (msg.action === "soothe") soothe();
  }
  const viewProps = {positions:g.positions,decor:g.decor,ornaments,cash:g.cash,prices:g.levels.map((_,j)=>cost(g,j)),
    labels: g.levels.map((l, j) => fmt(cost(g, j))),
    titles: g.levels.map((l, j) => names(g, j)),
    ...camera,
    levels: g.levels,
    selected: i,
    staff: g.staff,
    place: g.place,
    active: g.active,
    walkers: g.walkers,
    stock: g.stock,
    tick: g.tick,
    pulse,
  };
  return (
    <V
      style={{
        flex: 1,
        backgroundColor: backgrounds[g.place],
        overflow: "hidden",
      }}
    >
      <StatusBar barStyle="dark-content" />
      <SafeAreaView
        style={{
          flex: 1,
          width: "100%",
          maxWidth: 1450,
          alignSelf: "center",
          paddingHorizontal: wide ? 18 : 9,
        }}
      >
        <V
          style={{
            ...row,
            justifyContent: "space-between",
            paddingVertical: compact ? 4 : 9,
          }}
        >
          <V style={{ flex: 1 }}>
            <T n={wide ? 32 : 24}>Bubble Bungalow</T>
            <T n={13} c={green}>
              {resorts[g.place][0]} • ★ {g.stars + 1} • ♥ {rating}%
            </T>
          </V>
          <V
            style={{
              ...box,
              ...row,
              borderRadius: 26,
              paddingHorizontal: 10,
              height: 47,
              maxWidth: "38%",
            }}
          >
            <Text>🪙</Text>
            <T n={19} style={{ flexShrink: 1 }}>
              {fmt(g.cash)}
            </T>
          </V>
        </V>
        <V
          style={{
            flex: 1,
            flexDirection: wide ? "row" : "column",
            gap: 8,
            paddingBottom: 7,
          }}
        >
          <V style={{ flex: wide || full ? 1 : 1.38, alignItems: "center" }}>
            <V
              style={{
                ...row,
                width: "100%",
                justifyContent: "center",
                gap: 5,
              }}
            >
              {["−", "All", "＋", full ? "Restore" : "Expand", "Tour", "↻"].map(
                (name, j) => (
                  <B
                    key={name}
                    press={() =>
                      j === 4
                        ? touring(true)
                        : j === 3
                          ? enlarge(!full)
                          : cameraTo(
                              ["out", "all", "in", "rotate"][Math.min(j, 3)],
                            )
                    }
                    style={{
                      backgroundColor: j === 4 ? gold : "#fff9e8ed",
                      minWidth: 35,
                      height: 38,
                      borderRadius: 14,
                      paddingHorizontal: 6,
                    }}
                  >
                    <T n={j === 0 || j === 2 || j === 5 ? 20 : 14}>{name}</T>
                  </B>
                ),
              )}
            </V>
            <V style={{ flex: 1, width: wide ? "100%" : width }}>
              <Scene design={viewProps} pulse={pulse} onPick={mapAction} />
              {message ? (
                <V
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    alignSelf: "center",
                    top: 6,
                    backgroundColor: pine,
                    borderRadius: 24,
                    paddingHorizontal: 14,
                    paddingVertical: 6,
                  }}
                >
                  <T n={15} c={cream}>
                    {message}
                  </T>
                </V>
              ) : null}
            </V>
            <V
              style={{
                ...row,
                width: "100%",
                maxWidth: 650,
                justifyContent: "space-between",
                paddingHorizontal: 5,
              }}
            >
              <B
                press={() => cameraTo("focus")}
                style={{ alignItems: "flex-start", flex: 1 }}
              >
                <T n={17}>
                  {names(g, i)} • Lv. {g.levels[i]}
                </T>
                <T c={green} n={13}>
                  {guests[g.active[i].kind][0]} •{" "}
                  {selectedWorker >= 0
                    ? crew[selectedWorker][0] + " on duty"
                    : "Self-serve"}
                  {queue(i) ? " • " + queue(i) + " waiting" : ""}
                </T>
              </B>
              <B
                press={soothe}
                style={{
                  ...box,
                  paddingHorizontal: 15,
                  height: compact ? 43 : 51,
                  backgroundColor: gold,
                }}
              >
                <T n={16}>Soothe +2s</T>
              </B>
            </V>
          </V>
          {!full && (
            <V
              style={{
                ...box,
                flex: wide ? undefined : 1,
                width: wide ? "38%" : "100%",
                height: wide ? "100%" : undefined,
                padding: 8,
              }}
            >
              <V
                style={{
                  ...row,
                  gap: 2,
                  borderRadius: 15,
                  backgroundColor: "#e3eddb",
                  padding: 3,
                }}
              >
                {tabs.map((t, j) => (
                  <B
                    key={t}
                    press={() => select(j)}
                    style={{
                      flex: 1,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: tab === j ? pine : "transparent",
                    }}
                  >
                    <T n={14} c={tab === j ? cream : pine}>
                      {t}
                      {(j === 1 && d.ready) || (j === 3 && shortage >= 0)
                        ? " •"
                        : ""}
                    </T>
                  </B>
                ))}
              </V>
              <ScrollView
                key={tab + "-" + section + "-" + g.place}
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                {tab === 0 ? (
                  <>
                    {services.map(([name, icon, price, duration], j) => {
                      const l = g.levels[j],
                        amount = cost(g, j),
                        worker = g.staff.indexOf(j);
                      return listRow(
                        j,
                        icon,
                        names(g, j),
                        l
                          ? "Lv. " +
                              l +
                              " • +" +
                              fmt(fee(g, j)) +
                              " • " +
                              (speed(g, j)
                                ? Math.ceil(
                                    (duration - g.clocks[j]) / speed(g, j),
                                  ) + "s"
                                : "Nap") +
                              (worker >= 0 ? " " + crew[worker][1] : "") +
                              (queue(j) ? " • Q" + queue(j) : "")
                          : "Open • +" +
                              fmt(services[j][4] * 2 ** g.highest) +
                              " / " +
                              duration +
                              "s",
                        button(
                          l >= 50 ? "Max" : (l ? "↑ " : "🔑 ") + fmt(amount),
                          l < 50 && g.cash >= amount,
                          () => {
if(!l){cameraTo("place"+j);return}
 set(x=>buy(x,j))
 const milestone=tiers.indexOf(l+1)
 if(milestone>=0){lastShown.current=Date.now();notify(upgrades(j,g.place)[milestone]+" unlocked!")}
 cameraTo("focus")
                          },
                        ),
                        l ? () => see(j) : null,
                        i === j,
                        l ? g.clocks[j] / duration : null,
                      );
                    })}
                    {info(
                      "All open stations earn while you are away for up to eight hours. Tap a station to zoom in.",
                    )}
                  </>
                ) : tab === 1 ? (
                  <>
                    {head(d.title)}
                    {info(
                      "Complete " +
                        d.target +
                        " visits at each station at level " +
                        d.tier +
                        " or higher. " +
                        (d.limit
                          ? "Finish within 90 seconds."
                          : "Move staff to the longest queue."),
                    )}
                    {d.ids.map((j) =>
                      listRow(
                        j,
                        services[j][1],
                        names(g, j),
                        "Level " +
                          g.levels[j] +
                          " • " +
                          Math.min(d.target, g.visits[j]) +
                          "/" +
                          d.target,
                        button(g.levels[j] ? "View" : "Shop", true, () =>
                          g.levels[j] ? see(j) : select(0),
                        ),
                        null,
                        false,
                        g.visits[j] / d.target,
                      ),
                    )}
                    {listRow(
                      "reward",
                      "⭐",
                      "Package reward",
                      "+1 spa star",
                      d.limit && !g.deadline && !d.ready
                        ? button("Start 90s", true, () => set(startRace))
                        : button(
                            g.deadline && !d.ready
                              ? g.deadline - g.tick + "s"
                              : "+" + fmt(d.bonus),
                            d.ready,
                            () => set(claim),
                          ),
                    )}
                  </>
                ) : tab === 2 ? (
                  <>
                    {info(
                      "Select a station on the map first. Assign a teammate here or swap two working staff.",
                    )}
                    {head(names(g, i))}
                    {crew.map(([name, icon, price, trait], j) => {
                      const here = g.staff[j] === i,
                        hired = g.staff[j] >= 0;
                      return (
                        <V key={j}>
                          {listRow(
                            j,
                            icon,
                            name,
                            hired ? names(g, g.staff[j]) : "Available",
                            button(
                              here
                                ? "On duty"
                                : !hired
                                  ? "Hire " + fmt(price)
                                  : selectedWorker >= 0
                                    ? "Swap"
                                    : "Assign",
                              !here &&
                                (hired ||
                                  (selectedWorker < 0 && g.cash >= price)),
                              () => set((x) => assign(x, j, i)),
                            ),
                            hired ? () => see(g.staff[j]) : null,
                            here,
                          )}
                          <T
                            n={13}
                            c={green}
                            style={{ paddingLeft: 8, paddingVertical: 3 }}
                          >
                            {trait}
                          </T>
                        </V>
                      );
                    })}
                    {info(
                      "Hire new staff at an empty station. Basil specializes in pools. Maple earns extra at Stone Massage.",
                    )}
                  </>
                ) : (
                  <>
                    <V style={{ ...row, gap: 2, marginVertical: 6 }}>
                      {["Supplies", "Guests", "Resorts", "Décor"].map(
                        (s, j) => (
                          <B
                            key={s}
                            press={() => choose(j)}
                            style={{
                              flex: 1,
                              height: 38,
                              backgroundColor: j === section ? mint : "#f2efdd",
                              borderRadius: 11,
                            }}
                          >
                            <T n={14}>{s}</T>
                          </B>
                        ),
                      )}
                    </V>
                    {section === 0 ? (
                      <>
                        {info(
                          "Low stock slows treatments and lowers tips. Upgrade storage to refill faster. Every service uses a towel.",
                        )}
                        {supplies.map((s, j) =>
                          listRow(
                            j,
                            ["🧺", "♨️", "🪻", "⚡", "🍙", "🍃"][j],
                            s,
                            j >= active
                              ? "At " + (j + 1) + " stations"
                              : g.stock[j] +
                                  "/" +
                                  12 * g.capacity[j] +
                                  " • +" +
                                  g.capacity[j] +
                                  " / 4s",
                            button(
                              "↑ " + fmt(supplyCost(g, j)),
                              j < active && g.cash >= supplyCost(g, j),
                              () => set((x) => expand(x, j)),
                            ),
                            null,
                            j === shortage,
                            g.stock[j] / (12 * g.capacity[j]),
                          ),
                        )}
                      </>
                    ) : section === 1 ? (
                      <>
                        {head(
                          "Guest book • " + g.seen.length + "/" + guests.length,
                        )}
                        {info(
                          g.served +
                            " treatments • " +
                            rating +
                            "% satisfaction. Short waits and good service earn tips.",
                        )}
                        {guests.map(([n, icon, desc], j) =>
                          listRow(
                            j,
                            icon,
                            n,
                            desc,
                            <T n={13}>
                              {g.seen.includes(j) ? "Met ✓" : "Unseen"}
                            </T>,
                          ),
                        )}
                      </>
                    ) : section === 2 ? (
                      <>
                        {info(
                          "Open a new resort at level 1 for a permanent 2× fee boost. Inactive resorts keep their progress.",
                        )}
                        {info(challenges[g.place])}
                        {resorts.map(([n, icon, special, price, need], j) =>
                          listRow(
                            j,
                            icon,
                            n,
                            special,
                            button(
                              g.place === j
                                ? "Here"
                                : j <= g.highest
                                  ? "Visit"
                                  : fmt(price),
                              j !== g.place &&
                                (j <= g.highest ||
                                  (j === g.highest + 1 && g.cash >= price)),
                              () => {
                                set((x) => visit(x, j));
                                cameraTo("all");
                                select(0);
                              },
                            ),
                          ),
                        )}
                        {info(
                          "Local pressure • " +
                            (g.place
                              ? supplies[resorts[g.place][4]] +
                                " drains faster here."
                              : "No extra supply drain."),
                        )}
                      </>
                    ) : (
                      <>
                        {head(names(g, i))}
                        {info(
                          pending >= 0
                            ? "Next transformation • " +
                                tierNames[pending] +
                                " at Lv. " +
                                tiers[pending]
                            : "Fully transformed!",
                        )}
                        {tiers.map((n, j) =>
                          listRow(
                            j,
                            services[i][1],
                            tierNames[j],
                            "Level " + n,
                            <T>{g.levels[i] >= n ? "Built ✓" : "Locked"}</T>,
                            null,
                            j === pending,
                          ),
                        )}
                      </>
                    )}
                  </>
                )}
              </ScrollView>
            </V>
          )}
        </V>
      </SafeAreaView>
    </V>
  );
}
function App() {
  const [loaded] = useFonts({
    Regular: require("@expo-google-fonts/quicksand/400Regular/Quicksand_400Regular.ttf"),
    Medium: require("@expo-google-fonts/quicksand/500Medium/Quicksand_500Medium.ttf"),
  });
  return loaded ? (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  ) : null;
}
registerRootComponent(App);
