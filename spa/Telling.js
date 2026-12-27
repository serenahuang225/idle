import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, Pressable, Text, View as V } from "react-native";
import { B, Button, Glass, Icon, T, cream, mid, pine, row, soft } from "./ui";
const { crew, guests } = require("./game");
const { line } = require("./story");
const native = Platform.OS !== "web";
export const portrait = (who) => {
  const j = crew.findIndex(([name]) => name === who),
    k = guests.findIndex(([name]) => name === who);
  return j >= 0 ? "c" + j : k >= 0 ? "g" + k : "g10";
};
// One scene, told over the map a line at a time. Tap anywhere to go on.
export default function Story({ title, chapter, before, aim, lines, still, safe, done }) {
  // Chapters open with a title page, shown before the first line.
  const [at, go] = useState(chapter ? -1 : 0);
  const show = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    if (still) return;
    show.setValue(0);
    Animated.timing(show, { toValue: 1, duration: 260, useNativeDriver: native }).start();
  }, [at]);
  const last = at === lines.length - 1,
    next = () => (last ? done() : go(at + 1));
  const { who, says } = line(lines[Math.max(0, at)]),
    letter = says.startsWith('"') && who === "Nana";
  const enter = {
    opacity: show,
    transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
  };
  return (
    <V
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      aria-label={title || "Story"}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 6 }}
    >
      <Pressable
        accessible={false}
        tabIndex={-1}
        onPress={next}
        style={{ flex: 1, backgroundColor: at < 0 ? "#2b2350b0" : "#2b235038" }}
      />
      {at < 0 ? (
        <Animated.View
          pointerEvents="box-none"
          style={{ ...mid, ...enter, position: "absolute", top: 0, left: 24, right: 24, bottom: 0, gap: 10 }}
        >
          <Icon name="unlit" size={92} />
          <T c={cream} n={16}>
            {"Chapter " + chapter}
          </T>
          <Text
            accessibilityRole="header"
            style={{ fontFamily: "Bold", fontSize: 31, lineHeight: 38, color: cream, textAlign: "center" }}
          >
            {title}
          </Text>
          {before && (
            <Text style={{ fontFamily: "Medium", fontSize: 15, lineHeight: 22, color: "#e9dfff", textAlign: "center", maxWidth: 330 }}>
              {"So far: " + before}
            </Text>
          )}
          {aim && (
            <Text style={{ fontFamily: "Bold", fontSize: 17, lineHeight: 24, color: "#ffe3a6", textAlign: "center", maxWidth: 330 }}>
              {aim}
            </Text>
          )}
          <Button title="Begin" press={next} style={{ marginTop: 14, minWidth: 130 }} />
        </Animated.View>
      ) : (
        <V
          pointerEvents="box-none"
          style={{
            position: "absolute",
            left: 12,
            right: 12,
            bottom: safe.bottom + 14,
            alignSelf: "center",
            maxWidth: 520,
            marginHorizontal: "auto",
          }}
        >
          <Animated.View style={enter}>
            <Icon
              name={letter ? "letter" : portrait(who)}
              size={letter ? 104 : 148}
              style={{ marginLeft: 16, marginBottom: letter ? -22 : -10 }}
            />
          </Animated.View>
          <Glass
            style={{
              padding: 18,
              paddingTop: 16,
              gap: 8,
              backgroundColor: letter ? "#fff4d8" : "#fffdf5f7",
            }}
          >
            <T n={14} bold c={soft}>
              {letter ? "A note from Nana Plum" : who === "Nana" ? "Nana Plum" : who}
            </T>
            {/* Longest lines take four rows, so the card doesn't jump about. */}
            <V aria-live="polite" style={{ minHeight: 78 }}>
              <Text
                style={{
                  fontFamily: "Medium",
                  fontSize: 18,
                  lineHeight: 26,
                  color: pine,
                  fontStyle: letter ? "italic" : "normal",
                }}
              >
                {says}
              </Text>
            </V>
            <V style={{ ...row, justifyContent: "space-between" }}>
              <V style={{ ...row, gap: 5 }}>
                {lines.map((_, j) => (
                  <V
                    key={j}
                    style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: j <= at ? "#39b585" : "#15483d2a" }}
                  />
                ))}
              </V>
              <V style={{ ...row, gap: 4 }}>
                {!last && (
                  <B label="Skip this scene" press={done} style={{ height: 44, paddingHorizontal: 12 }}>
                    <T n={14} c={soft}>
                      Skip
                    </T>
                  </B>
                )}
                <Button title={last ? "Done" : "Next"} press={next} style={{ minWidth: 84 }} />
              </V>
            </V>
          </Glass>
        </V>
      )}
    </V>
  );
}
// The opening: who everyone is, what happened, and what the player does.
const opening = [
  {
    cast: ["g10"],
    title: "Nana Plum is missing",
    says: "She looked after eight bathhouses, and kept a lantern lit in every one. Last winter she left without a word. Now all eight lanterns are dark.",
  },
  {
    cast: ["c0", "g0", "g3"],
    title: "You're looking after her spa",
    says: "Pip the panda folds the towels and knows Nana best. Guests like Coco and Flo come here to feel better. They need you.",
  },
  {
    title: "How to bring Nana home",
    steps: [
      ["s0", "Give guests what they ask for, by hand"],
      ["star", "Happy guests earn you stars"],
      ["lantern", "Stars turn the page and light the lantern"],
      ["letter", "Follow Nana's letters to the next spa"],
    ],
  },
];
export function Meet({ safe, still, again, done }) {
  const [at, go] = useState(0);
  const { cast, title, says, steps } = opening[at],
    last = at === opening.length - 1;
  return (
    <V
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      aria-label="Who's who"
      style={{ ...mid, position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 6, padding: 18, paddingBottom: safe.bottom + 18, backgroundColor: "#2b2350a0" }}
    >
      <Glass style={{ ...mid, width: "100%", maxWidth: 380, padding: 22, gap: 14, backgroundColor: "#fffdf5" }}>
        {cast && (
          <V style={{ ...row, justifyContent: "center", gap: 0 }}>
            {cast.map((k) => (
              <Icon key={k} name={k} size={cast.length > 1 ? 104 : 170} />
            ))}
          </V>
        )}
        <T n={23} bold accessibilityRole="header" style={{ textAlign: "center", lineHeight: 29 }}>
          {title}
        </T>
        {says && (
          <Text style={{ fontFamily: "Medium", fontSize: 17, lineHeight: 25, color: pine, textAlign: "center" }}>{says}</Text>
        )}
        {steps && (
          <V style={{ gap: 12, alignSelf: "stretch" }}>
            {steps.map(([icon, words], n) => (
              <V key={icon} style={{ ...row, gap: 12 }}>
                <Icon name={icon} size={50} />
                <Text style={{ flex: 1, fontFamily: "Medium", fontSize: 16, lineHeight: 22, color: pine }}>{words}</Text>
              </V>
            ))}
          </V>
        )}
        <V style={{ ...row, gap: 6 }}>
          {opening.map((_, j) => (
            <V key={j} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: j <= at ? "#39b585" : "#15483d2a" }} />
          ))}
        </V>
        <Button
          title={!last ? "Next" : again ? "Back to the spa" : "Meet your first guest"}
          press={() => (last ? done() : go(at + 1))}
          style={{ alignSelf: "stretch" }}
        />
      </Glass>
    </V>
  );
}
// Shown once, after the last page.
export function Ending({ close }) {
  return (
    <V
      role="dialog"
      aria-modal
      aria-label="The end"
      style={{ ...mid, position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 6, padding: 20, backgroundColor: "#2b2350c8" }}
    >
      <Glass style={{ ...mid, maxWidth: 380, padding: 22, gap: 12, backgroundColor: "#fff4d8" }}>
        <V style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center" }}>
          {["c0", "c1", "c2", "g10", "c3", "c4", "g0", "g3", "g6", "g8"].map((k) => (
            <Icon key={k} name={k} size={k === "g10" ? 78 : 56} style={{ marginHorizontal: -3 }} />
          ))}
        </V>
        <T n={26} bold accessibilityRole="header">
          All eight lanterns are lit
        </T>
        <Text style={{ fontFamily: "Medium", fontSize: 16, lineHeight: 23, color: pine, textAlign: "center" }}>
          Nana Plum came home. She sits by the orange tub most mornings now, and lets
          other people carry the towels. Your guests still have stories to tell, and
          the resorts look rather lovely by moonlight.
        </Text>
        <Button title="Stay a while" icon="lantern" press={close} />
      </Glass>
    </V>
  );
}
