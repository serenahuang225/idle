import React, { useEffect, useState } from "react";
import { View as V } from "react-native";
import Scene from "./Scene";
import { B, Button, Glass, Place, T, mid, pine, cream, row, soft, useBack } from "./ui";
const { advance, initial, names, resorts, restore, services } =
  require("./game");
const { levels: tiers, upgrades } = require("./transformations");

const upgradesBuilt = (level) => {
  const n = tiers.filter((t) => level >= t).length;
  return n ? n + " of 7 looks built" : "Just opened";
};
// Resorts the player has opened, plus a preview of the next one.
export default function Tour({ exit, highest, start = 0, guest, still, safe }) {
  const count = Math.min(resorts.length, highest + 2);
  useBack(() => {
    exit();
    return true;
  });
  // `guest` is a friend's spa from a postcard, shown as they built it.
  const [demo, setDemo] = useState(() => {
    if (guest) return guest;
    const now = Date.now();
    const g = restore({
      ...initial,
      place: start,
      staff: [0, 1, 3, 2, 4],
      levels: services.map((_, j) => [50, 5, 20, 10, 30, 40, 2][j % 7]),
      stamp: now - 47000,
    });
    return advance(g, now);
  });
  const [camera, setCamera] = useState({ view: "all", command: 0 });
  const [stage, setStage] = useState(0);
  const pick = (j) => setDemo((x) => (x.levels[j] ? { ...x, selected: j } : x));
  const move = (view) =>
    setCamera((x) => ({ view, command: x.command + 1 }));
  useEffect(() => {
    const id = setInterval(() => setDemo((x) => advance(x, Date.now())), 1000);
    return () => clearInterval(id);
  }, []);
  function travel(step) {
    setDemo((x) => ({ ...x, place: (x.place + count + step) % count }));
    move("all");
  }
  const j = demo.selected;
  const preview = guest ? demo.levels : demo.levels.map(() => (stage ? tiers[stage - 1] : 1));
  const inset = { top: safe.top + 110, bottom: safe.bottom + 140 };
  const arrow = { width: 46, height: 44 };
  return (
    <Place.Provider value={demo.place}>
      <V style={{ flex: 1 }}>
        <V style={{ position: "absolute", inset: 0 }}>
          <Scene
            design={{
              ...camera,
              tick: demo.tick,
              active: demo.active,
              levels: preview,
              positions: demo.positions,
              decor: demo.decor,
              hats: demo.hats,
              moons: demo.moons[demo.place],
              lit: true,
              walkers: demo.walkers,
              staff: demo.staff,
              selected: j,
              place: demo.place,
              pulse: 0,
              still,
              inset,
              frame: inset,
            }}
            pulse={0}
            onPick={(station, msg) => msg.action === "select" && pick(station)}
          />
        </V>
        <V
          pointerEvents="box-none"
          style={{
            flex: 1,
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: safe.top + 10,
            paddingBottom: safe.bottom + 12,
            paddingHorizontal: 12,
          }}
        >
          <V
            pointerEvents="box-none"
            style={{ width: "100%", maxWidth: 440, gap: 8 }}
          >
            <Glass style={{ ...row, height: 47, borderRadius: 24 }}>
              {!guest && <B label="Previous resort" press={() => travel(-1)} style={arrow}>
                <T n={22}>‹</T>
              </B>}
              <T bold style={{ flex: 1, textAlign: "center" }}>
                {(guest ? "Visiting " : "") + resorts[demo.place][0]}
              </T>
              {!guest && <B label="Next resort" press={() => travel(1)} style={arrow}>
                <T n={22}>›</T>
              </B>}
            </Glass>
            <Glass style={{ alignSelf: "flex-end", borderRadius: 22 }}>
              <B press={exit} style={{ height: 41, paddingHorizontal: 16 }}>
                <T>Back to my spa</T>
              </B>
            </Glass>
          </V>
          <Glass
            style={{ width: "100%", maxWidth: 440, padding: 10, gap: 9 }}
          >
            {!guest && <V style={{ ...row, gap: 3 }}>
              {[1, ...tiers].map((n, k) => (
                <B
                  key={n}
                  label={"Preview level " + n}
                  aria-pressed={stage === k}
                  press={() => setStage(k)}
                  style={{
                    ...mid,
                    flex: 1,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: stage === k ? pine : "#ffffffa0",
                  }}
                >
                  <T n={15} c={stage === k ? cream : pine}>
                    {n}
                  </T>
                </B>
              ))}
            </V>}
            <V style={row}>
              <B
                press={() => move("focus")}
                style={{ flex: 1, alignItems: "flex-start", paddingLeft: 8 }}
              >
                <T bold>
                  {names(demo, j)} • Lv. {preview[j]}
                </T>
                <T c={soft} n={13}>
                  {guest ? upgradesBuilt(preview[j]) : stage
                    ? upgrades(j, demo.place)[stage - 1]
                    : "Original station"}
                </T>
              </B>
              <Button
                title="Next →"
                press={() => {
                  // Friends may not have built every station.
                  let k = (j + 1) % services.length;
                  while (!preview[k]) k = (k + 1) % services.length;
                  pick(k);
                  move("focus");
                }}
              />
            </V>
          </Glass>
        </V>
      </V>
    </Place.Provider>
  );
}
