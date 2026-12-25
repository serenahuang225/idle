import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, Platform, Text, View as V } from "react-native";
import { Button, Dialog, Glass, Info, T, mid, pill, row, soft } from "./ui";
const { friendLevel, guests, ornaments, resorts } = require("./game");
const { friendship, gifts, hats, ornamentIcons } = require("./delights");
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
];
const native = Platform.OS !== "web";
// Something happening now, with a button that does what the map does by touch.
export function Banner({ icon, title, sub, action, label, press }) {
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
        backgroundColor: "#fff3c9f4",
      }}
    >
      <Text style={{ fontSize: 24 }}>{icon}</Text>
      <V style={{ flexShrink: 1, gap: 1, paddingRight: action ? 0 : 8 }}>
        <T n={14} bold>
          {title}
        </T>
        <T n={12} c={soft}>
          {sub}
        </T>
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
      <Text style={{ fontSize: 58, lineHeight: 72 }}>⭐</Text>
    </Animated.View>
  );
}
// The resort's name, over the map as the camera rises.
export function Arrival({ place, first, still, done }) {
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
  const [name, icon, text] = resorts[place];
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
        <Text style={{ fontSize: 46 }}>{icon}</Text>
        {first && (
          <T n={14} c={soft}>
            Now open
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
  return ornament != null
    ? [ornamentIcons[ornament], ornaments[ornament]]
    : [hats[hat][1], hats[hat][0]];
};
const thanks = [
  () => "A photo for your album",
  (kind) => gift(kind).join(" ") + (gifts[kind].hat != null ? " for your crew" : " to decorate with"),
  () => "Bigger tips from now on",
];
export function Friend({ kind, level, close }) {
  const [name, icon] = guests[kind];
  return (
    <Dialog title={["You met " + name + "!", name + " is a friend!", name + " is a best friend!"][level - 1]}>
      <Image
        source={photos[kind]}
        accessibilityLabel={"Photo of " + name}
        style={{ ...pill, width: 190, height: 190, borderRadius: 30, borderWidth: 6, alignSelf: "center" }}
      />
      <T style={{ textAlign: "center" }}>{thanks[level - 1](kind)}</T>
      <Button title={"Thanks, " + name + " " + icon} press={close} />
    </Dialog>
  );
}
// One guest in the album: who they are, and what their friendship brings next.
export function Guest({ g, kind }) {
  const [name, icon, desc] = guests[kind],
    level = friendLevel(g, kind),
    hearts = g.hearts[kind],
    next = friendship[level];
  return (
    <V
      style={{
        width: 138,
        padding: 8,
        gap: 3,
        borderRadius: 22,
        alignItems: "center",
        backgroundColor: "#ffffff80",
      }}
    >
      {level ? (
        <Image
          source={photos[kind]}
          accessibilityLabel={"Photo of " + name}
          style={{ width: 74, height: 74, borderRadius: 18, borderWidth: 3, borderColor: "#fff" }}
        />
      ) : (
        <V style={{ ...mid, width: 74, height: 74, borderRadius: 18, backgroundColor: "#ffffff90" }}>
          <Text style={{ fontSize: 34, opacity: g.seen.includes(kind) ? 1 : 0.35 }}>{icon}</Text>
        </V>
      )}
      <T n={14} bold>
        {name + (level ? " " + "♥".repeat(level) : "")}
      </T>
      <T n={12} c={soft}>
        {desc}
      </T>
      <T n={12} c={soft}>
        {next
          ? hearts + "/" + next + " ♥ " + ["Photo", gift(kind)[1], "Big tips"][level]
          : "Best friends"}
      </T>
    </V>
  );
}
