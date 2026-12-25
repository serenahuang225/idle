import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, Platform, View as V } from "react-native";
import { Bar, Button, Glass, Icon, T, gold, mid, row, soft } from "./ui";
const { friendLevel, guests, ornaments, resorts } = require("./game");
const { friendship, gifts, hats } = require("./delights");
export const photos = [
  require("./guests/0.jpg"),
  require("./guests/1.jpg"),
  require("./guests/2.jpg"),
  require("./guests/3.jpg"),
  require("./guests/4.jpg"),
  require("./guests/5.jpg"),
  require("./guests/6.jpg"),
  require("./guests/7.jpg"),
  require("./guests/8.jpg"),
  require("./guests/9.jpg"),
];
const native = Platform.OS !== "web";
// Something happening now, with a button that does what the map does by touch.
export function Banner({ icon, title, sub, action, label, press, value, tone = "#fff3c9f4" }) {
  return (
    <Glass
      style={{
        ...row,
        alignSelf: "flex-start",
        maxWidth: "100%",
        borderRadius: 24,
        paddingLeft: 12,
        paddingRight: 6,
        minHeight: 56,
        backgroundColor: tone,
      }}
    >
      <Icon name={icon} size={38} />
      <V style={{ flexShrink: 1, gap: 2, paddingRight: action ? 0 : 8 }}>
        <T n={14} bold>
          {title}
        </T>
        <T n={12} c={soft}>
          {sub}
        </T>
        {value != null && <Bar value={value} style={{ height: 5, minWidth: 130 }} />}
      </V>
      {action && <Button title={action} label={label} press={press} />}
    </Glass>
  );
}
// A star that swells in the middle of the screen and flies to the counter.
export function StarFlight({ from, to, done }) {
  const move = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const flight = Animated.timing(move, {
      toValue: 1,
      duration: 1250,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: native,
    });
    flight.start(({ finished }) => finished && done());
    return () => flight.stop();
  }, []);
  const at = (outputRange) =>
    move.interpolate({ inputRange: [0, 0.4, 1], outputRange });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        ...mid,
        position: "absolute",
        left: -40,
        top: -40,
        width: 80,
        height: 80,
        transform: [
          { translateX: at([from.x, from.x, to.x]) },
          { translateY: at([from.y + 30, from.y, to.y]) },
          { scale: at([0.2, 1.8, 0.35]) },
          { rotate: move.interpolate({ inputRange: [0, 1], outputRange: ["-60deg", "360deg"] }) },
        ],
      }}
    >
      <Icon name="star" size={66} />
    </Animated.View>
  );
}
// The resort's name, over the map as the camera rises.
export function Arrival({ place, first, note, still, done }) {
  const fade = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    const show = Animated.sequence([
      Animated.timing(fade, { toValue: 1, duration: still ? 1 : 450, useNativeDriver: native }),
      Animated.delay(first ? 2400 : 1300),
      Animated.timing(fade, { toValue: 0, duration: still ? 1 : 500, useNativeDriver: native }),
    ]);
    show.start(({ finished }) => finished && done());
    return () => show.stop();
  }, []);
  const [name, , text] = resorts[place];
  return (
    <Animated.View
      pointerEvents="none"
      role="status"
      style={{
        ...mid,
        position: "absolute",
        left: 20,
        right: 20,
        top: "32%",
        opacity: fade,
        transform: [
          { scale: fade.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) },
        ],
      }}
    >
      <Glass style={{ ...mid, paddingHorizontal: 30, paddingVertical: 20, gap: 4 }}>
        <Icon name={note ? "moon" : "h" + place} size={78} />
        {(note || first) && (
          <T n={14} c={soft}>
            {note || "Chapter " + (place + 1)}
          </T>
        )}
        <T n={27} bold>
          {name}
        </T>
        <T n={14} c={soft}>
          {text}
        </T>
      </Glass>
    </Animated.View>
  );
}
const gift = (kind) => {
  const { ornament, hat } = gifts[kind];
  return ornament != null ? ornaments[ornament] : hats[hat];
};
// What each stage of friendship brings.
export const thanks = (kind, level) =>
  [
    "A photo for your album",
    gift(kind) + (gifts[kind].hat != null ? " for your crew" : " to decorate with"),
    "Bigger tips from now on",
    "Visits to your bungalow",
    "A gold frame, and +2% on every fee",
  ][level - 1];
// One guest in the journal: who they are, and what their friendship brings next.
export function Guest({ g, kind }) {
  const [name, , desc] = guests[kind],
    level = friendLevel(g, kind),
    hearts = g.hearts[kind],
    next = friendship[level];
  return (
    <V style={{ padding: 10, gap: 4, borderRadius: 24, alignItems: "center", backgroundColor: "#ffffffc0" }}>
      {level ? (
        <Image
          source={photos[kind]}
          accessibilityLabel={"Photo of " + name}
          style={{ width: 96, height: 96, borderRadius: 24, borderWidth: 4, borderColor: level > 4 ? gold : "#fff" }}
        />
      ) : (
        <Icon name={"g" + kind} size={96} dim={!g.seen.includes(kind)} />
      )}
      <T bold>{name}</T>
      <T n={12} c={soft}>
        {desc}
      </T>
      <Bar value={next ? hearts / next : 1} style={{ alignSelf: "stretch" }} />
      <T n={12} c={soft}>
        {next
          ? hearts + "/" + next + " ♥ " + ["Photo", gift(kind), "Big tips", "Visits", "Gold frame"][level]
          : "Friends for good"}
      </T>
    </V>
  );
}
// News that doesn't interrupt: a friend, a present, something found.
export function News({ icon, title, sub, still, done }) {
  const show = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.sequence([
      Animated.timing(show, { toValue: 1, duration: still ? 1 : 260, useNativeDriver: native }),
      Animated.delay(3400),
      Animated.timing(show, { toValue: 0, duration: still ? 1 : 260, useNativeDriver: native }),
    ]);
    run.start(({ finished }) => finished && done());
    return () => run.stop();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      role="status"
      style={{
        alignSelf: "center",
        maxWidth: "100%",
        opacity: show,
        transform: [{ translateY: show.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
      }}
    >
      <Glass style={{ ...row, borderRadius: 26, paddingLeft: 8, paddingRight: 18, minHeight: 60, backgroundColor: "#fffdf5f7" }}>
        <Icon name={icon} size={50} />
        <V style={{ flexShrink: 1, gap: 1 }}>
          <T n={15} bold>
            {title}
          </T>
          <T n={13} c={soft}>
            {sub}
          </T>
        </V>
      </Glass>
    </Animated.View>
  );
}
// Clouds close over the map, the resort changes, and they part again.
const clouds = ["#ffffff", "#fdf6f0", "#f6f2fd"];
export function Clouds({ change, done }) {
  const move = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = (toValue, duration, delay = 0) =>
      Animated.timing(move, { toValue, duration, delay, easing: Easing.inOut(Easing.quad), useNativeDriver: native });
    let on = true;
    run(1, 520).start(({ finished }) => {
      if (!finished || !on) return;
      change();
      run(2, 720, 260).start((end) => end.finished && on && done());
    });
    return () => {
      on = false;
      move.stopAnimation();
    };
  }, []);
  return (
    <V pointerEvents="auto" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 5, overflow: "hidden" }}>
      {[0, 1, 2, 3, 4, 5].map((j) => {
        const side = j % 2 ? 1 : -1,
          away = side * 1500;
        return (
          <Animated.View
            key={j}
            style={{
              position: "absolute",
              top: j * 17 - 12 + "%",
              left: "-15%",
              right: "-15%",
              height: "34%",
              transform: [
                { translateX: move.interpolate({ inputRange: [0, 1, 2], outputRange: [away, 0, away] }) },
              ],
            }}
          >
            <V style={{ position: "absolute", top: "30%", bottom: 0, left: 0, right: 0, borderRadius: 160, backgroundColor: clouds[j % 3] }} />
            {/* Round tops along each bank of cloud. */}
            {[0, 1, 2, 3, 4].map((k) => (
              <V
                key={k}
                style={{
                  position: "absolute",
                  left: k * 20 - 4 + "%",
                  top: ((k * 3 + j * 2) % 5) * 9 - 10,
                  width: "30%",
                  aspectRatio: 1,
                  borderRadius: 999,
                  backgroundColor: clouds[j % 3],
                }}
              />
            ))}
          </Animated.View>
        );
      })}
      <Animated.View
        style={{
          ...mid,
          position: "absolute",
          left: 0,
          right: 0,
          top: "36%",
          opacity: move.interpolate({ inputRange: [0, 0.7, 1, 1.3, 2], outputRange: [0, 0, 1, 1, 0] }),
          transform: [{ translateY: move.interpolate({ inputRange: [0, 1, 2], outputRange: [90, 0, -160] }) }],
        }}
      >
        <Icon name="travel" size={140} />
      </Animated.View>
    </V>
  );
}
