import React, { useEffect, useRef } from "react";
import { BackHandler, Image, Platform, Pressable, ScrollView, Text, View as V, useWindowDimensions } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Sign } from "./icons";
export const ink = "#4a2420", paper = "#fff3d6", shade = "#f3dfb3", red = "#a5302b", gold = "#e3b04e", teal = "#2a6666", soft = "#7c5247";
export const row = { flexDirection: "row", alignItems: "center", gap: 8 }, mid = { alignItems: "center", justifyContent: "center" };
export const fill = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
const units = ["", "k", "m", "b", "t", "qa", "qi", "sx", "sp", "oc", "no", "dc"];
export function fmt(n) {
  if (n < 10) return String(Math.round(n * 10) / 10);
  if (n < 10000) return Math.floor(n).toLocaleString("en-US");
  let k = 0;
  // 999.95 and above would round up to 1000.0, so use the next unit.
  while (n >= 999.95 && k < units.length - 1) {
    n /= 1000;
    k++;
  }
  return n.toFixed(n < 99.95 ? 2 : 1) + units[k];
}
export const timeAway = (s) => {
  const m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? h + "h " + (m % 60) + "m" : m ? m + "m" : Math.ceil(s) + "s";
};
// Tablets get larger words and a wider bar. Narrow split screens count as phones.
export const useBig = () => { const { width, height } = useWindowDimensions(); return Math.min(width, height) >= 600; };
export function T({ children, n = 15, c = ink, bold, style, lines, ...rest }) {
  if (useBig()) n = Math.round(n * 1.15);
  return (
    <Text {...rest} numberOfLines={lines} style={[{ fontFamily: bold ? "Bold" : "Regular", fontSize: n, lineHeight: Math.round(n * 1.28), color: c }, style]}>
      {children}
    </Text>
  );
}
// A sheet of paper with an ink edge and a lacquered lip.
export function Paper({ style, ...rest }) {
  return (
    <V {...rest} style={[{ backgroundColor: paper, borderWidth: 2, borderColor: ink, borderRadius: 7, boxShadow: "0 4px 0 #7a2622, 0 10px 22px #1b0f2466" }, style]} />
  );
}
export function B({ children, press, disabled = false, style, label, ...rest }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} aria-disabled={disabled} {...rest} disabled={disabled} onPress={press}
      style={({ pressed }) => [mid, style, pressed && { transform: [{ translateY: 2 }] }]}>
      {children}
    </Pressable>
  );
}
// Red lacquer marks the main action. `quiet` buttons are plain paper.
// With a `price`, it shows a coin, or how much more is needed when `cash` is short.
export function Button({ title, sub, on = true, quiet, press, style, label, price, cash }) {
  const short = price != null && on && cash < price;
  if (price != null) {
    if (label && short) label += ". You need " + fmt(price - cash) + " more";
    on = on && !short;
  }
  const c = !on ? "#75594c" : quiet ? ink : "#fff6de";
  return (
    <B press={press} disabled={!on} label={label}
      style={[{ minHeight: 46, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6, borderWidth: 2, borderColor: on ? ink : "#a58b78", backgroundColor: !on ? "#e2cfa9" : quiet ? shade : red }, on && { boxShadow: quiet ? "0 3px 0 #c9a870" : "0 3px 0 #5f1b1c, inset 0 0 0 2px #e3b04e88" }, style]}>
      <T c={c} bold lines={1}>{title}</T>
      {price != null && (
        <V style={{ ...row, gap: 3 }}>
          {!short && <Sign name="coin" size={15} />}
          <T n={13} c={short ? "#8c3a30" : c} lines={1}>{short ? "Need " + fmt(price - cash) + " more" : fmt(price)}</T>
        </V>
      )}
      {sub != null && <T n={13} c={c} lines={1}>{sub}</T>}
    </B>
  );
}
export function Bar({ value, label, style, color = teal }) {
  const part = Math.max(0, Math.min(1, value || 0));
  return (
    <V role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}
      style={[{ height: 9, borderRadius: 3, borderWidth: 1.5, borderColor: ink, overflow: "hidden", backgroundColor: "#e9d3a4" }, style]}>
      <V style={{ width: part * 100 + "%", height: "100%", backgroundColor: color }} />
    </V>
  );
}
const portraits = {
  helpers: [require("./portraits/ember.jpg"), require("./portraits/moth.jpg"), require("./portraits/heron.jpg"), require("./portraits/pangolin.jpg"), require("./portraits/octopus.jpg"), require("./portraits/tortoise.jpg"), require("./portraits/cricket.jpg"), require("./portraits/potling.jpg"), require("./portraits/cat.jpg"), require("./portraits/badger.jpg")],
  guests: [require("./portraits/moss.jpg"), require("./portraits/lantern.jpg"), require("./portraits/kasa.jpg"), require("./portraits/cloud.jpg"), require("./portraits/shroom.jpg"), require("./portraits/cairn.jpg"), require("./portraits/koi.jpg"), require("./portraits/pinecone.jpg"), require("./portraits/chestnut.jpg"), require("./portraits/raindoll.jpg"), require("./portraits/stag.jpg"), require("./portraits/hare.jpg"), require("./portraits/jelly.jpg"), require("./portraits/snail.jpg"), require("./portraits/owl.jpg"), require("./portraits/gourd.jpg"), require("./portraits/crane.jpg"), require("./portraits/snowlet.jpg"), require("./portraits/fir.jpg"), require("./portraits/monkey.jpg"), require("./portraits/fox.jpg"), require("./portraits/hut.jpg"), require("./portraits/turtle.jpg"), require("./portraits/cub.jpg"), require("./portraits/banyan.jpg"), require("./portraits/flyfish.jpg")],
  // The rare guests, and their outlines for before you have met them.
  rares: [require("./portraits/wick.jpg"), require("./portraits/puddle.jpg"), require("./portraits/hush.jpg"), require("./portraits/pit.jpg"), require("./portraits/rattle.jpg"), require("./portraits/sable.jpg"), require("./portraits/fawnlight.jpg"), require("./portraits/flurry.jpg"), require("./portraits/pearl.jpg"), require("./portraits/tailwind.jpg")],
  shades: [require("./portraits/wick-shade.jpg"), require("./portraits/puddle-shade.jpg"), require("./portraits/hush-shade.jpg"), require("./portraits/pit-shade.jpg"), require("./portraits/rattle-shade.jpg"), require("./portraits/sable-shade.jpg"), require("./portraits/fawnlight-shade.jpg"), require("./portraits/flurry-shade.jpg"), require("./portraits/pearl-shade.jpg"), require("./portraits/tailwind-shade.jpg")],
};
export function Face({ kind, of = "guests", size = 56, dim }) {
  return (
    <V style={{ width: size, height: size, borderRadius: 6, borderWidth: 2, borderColor: ink, overflow: "hidden", backgroundColor: "#3b2c55" }}>
      <Image source={portraits[of][kind]} accessible={false} style={{ width: "100%", height: "100%", opacity: dim ? 0.22 : 1 }} />
    </V>
  );
}
const paths = {
  tower: "M12 2v3M4 9c4 0 6-2 8-4 2 2 4 4 8 4M6 9v4M18 9v4M3 14c4 0 7-1 9-1s5 1 9 1M6 14v7M18 14v7M4 21h16M10 21v-4h4v4",
  tea: "M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h2a2 2 0 0 1 0 5h-2M8 7c-1-2 1-2 0-4M13 7c-1-2 1-2 0-4",
  fan: "M12 20L3 9c5-6 13-6 18 0zM12 20L8 6M12 20l4-14M12 20V5",
  book: "M4 4h6c1 0 2 1 2 2 0-1 1-2 2-2h6v15h-6c-1 0-2 1-2 1s-1-1-2-1H4zM12 6v14",
  bell: "M12 3v2M6 16c2-2 1-5 2-8 1-2 7-2 8 0 1 3 0 6 2 8zM10 19c1 2 3 2 4 0",
  gear: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  close: "M6 6l12 12M18 6L6 18",
  far: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  shut: "M3 4h18M4 4v16M20 4v16M3 20h18M12 4v16M8 4v16M16 4v16M4 12h16",
  open: "M3 4h18M3 20h18M4 4v16l5-3V7zM20 4v16l-5-3V7z",
  turn: "M4 12a8 4 0 1 0 5-3.7M9 4v4.5H4.5",
  camera: "M4 8h4l1.5-3h5L16 8h4v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z",
  photo: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 8v3M13.5 9.5h3",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  up: "M5 15l7-7 7 7",
  down: "M5 9l7 7 7-7",
  near: "M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5M10 7v6M7 10h6",
  heart: "M12 20C3 14 3 6 8 5c2 0 3 1 4 3 1-2 2-3 4-3 5 1 5 9-4 15z",
};
export const Icon = ({ name, size = 24, c = ink, solid }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={solid ? c : "none"} stroke={c} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <Path d={paths[name]} />
  </Svg>
);
export const Coin = ({ size = 22 }) => <Sign name="coin" size={size} />;
// Too tall for the screen, it scrolls. `foot` stays in view below the rest.
export function Dialog({ title, foot, children }) {
  return (
    <V accessibilityViewIsModal aria-modal role="dialog" aria-label={title} style={[fill, mid, { zIndex: 9, padding: 20, backgroundColor: "#1d132dbb" }]}>
      <Paper style={{ width: "100%", maxWidth: useBig() ? 460 : 360, maxHeight: "100%", overflow: "hidden" }}>
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ padding: 18, gap: 12 }} bounces={false} keyboardShouldPersistTaps="handled">
          <T n={24} bold c={red} accessibilityRole="header" style={{ textAlign: "center" }}>{title}</T>
          {children}
        </ScrollView>
        {foot && <V style={{ padding: 18, paddingTop: 8 }}>{foot}</V>}
      </Paper>
    </V>
  );
}
// Android's back button. Return true from `handle` when it closed something.
export function useBack(handle) {
  const latest = useRef(handle);
  latest.current = handle;
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => latest.current());
    return () => sub.remove();
  }, []);
}
