import React, { useEffect, useRef, useState } from "react";
import { Animated, Image, Platform, ScrollView, View as V } from "react-native";
import { B, Button, Glass, Icon, Info, T, fmt, mid, pill, row, shadow, soft } from "./ui";
const { challenges, grandRating, meritsAt, nextResort, resorts } = require("./game");
const { events, merits } = require("./delights");
const pictures = [
  require("./resorts/0.jpg"),
  require("./resorts/1.jpg"),
  require("./resorts/2.jpg"),
  require("./resorts/3.jpg"),
  require("./resorts/4.jpg"),
  require("./resorts/5.jpg"),
  require("./resorts/6.jpg"),
  require("./resorts/7.jpg"),
];
const STEP = 158,
  SIZE = 128;
// All eight resorts as islands along one sea route.
export default function Travel({ g, safe, width, still, close, go, tour, home }) {
  const [at, pick] = useState(g.place);
  const enter = useRef(new Animated.Value(still ? 1 : 0)).current;
  const next = nextResort(g);
  const wide = Math.min(width, 520),
    x = (j) => wide / 2 + Math.sin(j * 1.25 + 0.5) * (wide / 2 - SIZE / 2 - 26),
    y = (j) => safe.top + 150 + j * STEP;
  useEffect(() => {
    if (still) return;
    Animated.timing(enter, {
      toValue: 1,
      duration: 320,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, []);
  const marks = meritsAt(g, at),
    todo = marks.indexOf(false);
  const opened = at <= g.highest,
    upNext = at === next?.j;
  const status = opened
    ? resorts[at][2]
    : upNext && next.earned
      ? "Ready to open"
      : upNext
        ? "Earn " + next.goal + " stars at " + resorts[g.highest][0]
        : "Open " + resorts[at - 1][0] + " first";
  return (
    <Animated.View
      role="dialog"
      aria-modal
      aria-label="Travel"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 4,
        backgroundColor: "#79d3de",
        opacity: enter,
        transform: [
          {
            scale: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [1.35, 1],
            }),
          },
        ],
      }}
    >
      <ScrollView
        contentOffset={{ x: 0, y: Math.max(0, (g.place - 1) * STEP) }}
        contentContainerStyle={{ height: y(8) + 190, alignItems: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <V style={{ width: wide }}>
          {resorts.slice(1).flatMap((_, j) =>
            [1, 2, 3, 4, 5, 6, 7].map((k) => (
              <V
                key={j + "-" + k}
                style={{
                  position: "absolute",
                  left: x(j) + ((x(j + 1) - x(j)) * k) / 8 - 4,
                  top: y(j) + (STEP * k) / 8 - 4,
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: j < g.highest ? "#fff" : "#ffffff70",
                }}
              />
            )),
          )}
          {resorts.map(([name], j) => (
            <B
              key={j}
              label={
                name +
                (j === g.place ? ", here" : j > g.highest ? ", locked" : "")
              }
              aria-pressed={j === at}
              press={() => pick(j)}
              style={{
                position: "absolute",
                left: x(j) - SIZE / 2,
                top: y(j) - SIZE / 2,
                width: SIZE,
              }}
            >
              <V
                style={{
                  ...shadow,
                  borderRadius: SIZE / 2,
                  borderWidth: 4,
                  borderColor: j === at ? "#ffcb6b" : "#fffbec",
                  overflow: "hidden",
                }}
              >
                <Image
                  source={pictures[j]}
                  style={{
                    width: SIZE - 8,
                    height: SIZE - 8,
                    opacity: j > g.highest ? 0.45 : 1,
                  }}
                />
              </V>
              <Glass
                style={{
                  ...row,
                  gap: 5,
                  marginTop: -20,
                  height: 32,
                  borderRadius: 16,
                  paddingHorizontal: 11,
                }}
              >
                <Icon
                  name={j > g.highest ? "lock" : g.pages >= j * 4 + 4 ? "lantern" : "unlit"}
                  size={20}
                />
                <T n={14} bold>
                  {name + (g.moons[j] ? " ☾".repeat(g.moons[j]) : "")}
                </T>
              </Glass>
            </B>
          ))}
        </V>
      </ScrollView>
      <V
        pointerEvents="box-none"
        style={{
          ...row,
          position: "absolute",
          top: safe.top + 10,
          left: 12,
          right: 12,
          justifyContent: "space-between",
        }}
      >
        <Glass
          style={{ ...row, gap: 5, height: 44, borderRadius: 22, paddingHorizontal: 14 }}
        >
          <T bold accessibilityRole="header">
            Travel
          </T>
          <Icon name="trophy" size={24} />
          <T n={14} aria-label={"Grand rating " + grandRating(g) + " of 40"}>
            {grandRating(g) + "/40"}
          </T>
        </Glass>
        {home && (
          <Glass style={{ borderRadius: 22 }}>
            <B label="Go to your bungalow" press={home} style={{ ...row, gap: 5, height: 41, paddingHorizontal: 13 }}>
              <Icon name="home" size={26} />
              <T>Home</T>
            </B>
          </Glass>
        )}
        <Glass style={{ borderRadius: 22 }}>
          <B
            label="Close travel"
            press={close}
            style={{ height: 41, paddingHorizontal: 16 }}
          >
            <T>Close</T>
          </B>
        </Glass>
      </V>
      <Glass
        style={{
          position: "absolute",
          bottom: safe.bottom + 12,
          left: 12,
          right: 12,
          maxWidth: 440,
          marginHorizontal: "auto",
          padding: 14,
          gap: 3,
        }}
      >
        <T n={18} bold>
          {resorts[at][0]}
        </T>
        <T n={14} c={soft}>
          {status}
        </T>
        <Info style={{ paddingHorizontal: 0 }}>
          {challenges[at] + " Watch for: " + events[at].name.toLowerCase() + "."}
        </Info>
        {opened && (
          <T n={13} style={{ marginBottom: 6 }}>
            {marks.filter(Boolean).length +
              "/5 " +
              (todo < 0 ? "Perfect resort!" : "Next: " + merits[todo])}
          </T>
        )}
        <V style={row}>
          {(opened || upNext) && (
            <Button quiet title="Look around" press={() => tour(at)} style={{ flex: 1 }} />
          )}
          {(opened || upNext) && (
            <Button
              title={
                at === g.place
                  ? "You're here"
                  : opened
                    ? "Visit"
                    : next.earned
                      ? "Open " + fmt(next.price)
                      : "★ " + next.stars + "/" + next.goal
              }
              on={
                at !== g.place &&
                (opened || (next.earned && g.cash >= next.price))
              }
              press={() => go(at)}
              style={{ ...pill, borderRadius: 22, flex: 1 }}
            />
          )}
        </V>
      </Glass>
    </Animated.View>
  );
}
