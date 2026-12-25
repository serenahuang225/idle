import React, { createContext, useContext, useEffect, useRef } from "react";
import {
  View as V,
  Text,
  Pressable,
  Platform,
  BackHandler,
  Image,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import icons from "./icons";

export const pine = "#15483d",
  soft = "#2b574b",
  cream = "#fffbec",
  mint = "#98dfbd",
  gold = "#ffcb6b";
export const row = { flexDirection: "row", alignItems: "center", gap: 8 },
  mid = { alignItems: "center", justifyContent: "center" };
export const shadow = { boxShadow: "0 6px 18px #17342330" };
export const pill = {
  borderRadius: 24,
  borderWidth: 1.5,
  borderColor: "#ffffffd0",
};
// The glass picks up a little of each resort's color.
const tints = [
  "255,253,242",
  "255,250,231",
  "245,251,255",
  "255,243,249",
  "255,247,230",
  "236,252,252",
  "248,244,255",
  "245,241,255",
];
export const Place = createContext(0);
// Only the web can blur what is behind a view, so phones get a denser cream.
export function Glass({ style, ...rest }) {
  const tint = tints[useContext(Place)];
  return (
    <V
      {...rest}
      style={[
        pill,
        shadow,
        {
          borderRadius: 28,
          backgroundColor:
            "rgba(" + tint + "," + (Platform.OS === "web" ? 0.87 : 0.95) + ")",
        },
        Platform.OS === "web" && { backdropFilter: "blur(14px) saturate(1.4)" },
        style,
      ]}
    />
  );
}
// Pictures are named in spa/icons.js.
export function Icon({ name, size = 24, dim, style }) {
  return (
    <Image
      source={icons[name]}
      accessible={false}
      resizeMode="contain"
      style={[{ width: size, height: size, opacity: dim ? 0.35 : 1 }, style]}
    />
  );
}
export const stationIcon = (g, i) => (i === 18 ? "h" + g.place : "s" + i);
const units = ["", "k", "m", "b", "t", "qa", "qi", "sx", "sp", "oc"];
export const fmt = (n) => {
  if (n < 10000) return n.toLocaleString("en-US");
  let k = 0;
  // 999.95 and above would round up to 1000.0, so use the next unit.
  while (n >= 999.95 && k < units.length - 1) {
    n /= 1000;
    k++;
  }
  return n.toFixed(k > 1 && n < 99.995 ? 2 : 1) + units[k];
};
export const timeAway = (seconds) => {
  const minutes = Math.floor(seconds / 60),
    hours = Math.floor(minutes / 60);
  return hours ? hours + "h " + (minutes % 60) + "m" : minutes + "m";
};
export function T({ children, n = 16, c = pine, bold, style, ...rest }) {
  return (
    <Text
      adjustsFontSizeToFit
      numberOfLines={1}
      {...rest}
      style={[
        {
          fontFamily: bold ? "Bold" : n >= 16 ? "Medium" : "Regular",
          letterSpacing: n >= 20 ? -0.6 : -0.2,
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
export function Info({ children, style }) {
  return (
    <Text
      style={[
        {
          fontFamily: "Medium",
          fontSize: 14,
          lineHeight: 19,
          color: soft,
          paddingHorizontal: 4,
          paddingVertical: 5,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Head({ children, style }) {
  return (
    <T n={18} bold accessibilityRole="header" style={[{ margin: 4 }, style]}>
      {children}
    </T>
  );
}
export function B({
  children,
  press,
  disabled = false,
  style,
  label,
  ...rest
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      {...rest}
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
// Gold marks the main action. `quiet` buttons sit on the glass.
export function Button({ title, sub, icon, on = true, quiet, press, style, label, ...rest }) {
  const c = on ? pine : "#4f6359";
  return (
    <B
      press={press}
      disabled={!on}
      label={label}
      {...rest}
      style={[
        pill,
        {
          minHeight: 44,
          borderRadius: 22,
          paddingHorizontal: 12,
          backgroundColor: !on ? "#e6e8dcee" : quiet ? "#ffffffb8" : gold,
        },
        on && !quiet && { boxShadow: "0 3px 9px #b8741f45" },
        style,
      ]}
    >
      <V style={{ ...row, gap: 5, maxWidth: "100%" }}>
        {icon && <Icon name={icon} size={20} />}
        <T c={c} bold={!quiet} style={{ flexShrink: 1 }}>
          {title}
        </T>
      </V>
      {sub != null && (
        <T n={12} c={c}>
          {sub}
        </T>
      )}
    </B>
  );
}
export function Bar({ value, style }) {
  const part = Math.max(0, Math.min(1, value));
  return (
    <V
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(part * 100)}
      style={[
        {
          height: 7,
          borderRadius: 8,
          overflow: "hidden",
          backgroundColor: "#15483d22",
        },
        style,
      ]}
    >
      <V
        style={{
          width: part * 100 + "%",
          height: 7,
          borderRadius: 8,
          backgroundColor: "#39b585",
        }}
      />
    </V>
  );
}
export function Row({ icon, name, sub, end, press, on, progress }) {
  return (
    <V
      style={{
        ...row,
        padding: 6,
        borderRadius: 20,
        backgroundColor: on ? "#98dfbd66" : "transparent",
      }}
    >
      <Pressable
        accessibilityRole={press ? "button" : undefined}
        accessibilityLabel={press ? name + ", " + sub : undefined}
        disabled={!press}
        onPress={press}
        style={{ ...row, flex: 1 }}
      >
        <V
          style={{
            ...mid,
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: "#ffffffa8",
          }}
        >
          <Icon name={icon} size={32} />
        </V>
        <V style={{ flex: 1, gap: 2 }}>
          <T>{name}</T>
          <T n={13} c={soft}>
            {sub}
          </T>
          {progress != null && <Bar value={progress} />}
        </V>
      </Pressable>
      {end}
    </V>
  );
}
// Tiles slide sideways on phones and wrap on wide screens.
export function Strip({ wide, tall, children }) {
  return (
    <ScrollView
      horizontal={!wide}
      showsHorizontalScrollIndicator={false}
      style={{ flexGrow: 0, maxHeight: wide ? tall : undefined }}
      contentContainerStyle={{
        flexDirection: "row",
        flexWrap: wide ? "wrap" : "nowrap",
        justifyContent: wide ? "center" : undefined,
        gap: 8,
        paddingHorizontal: 12,
        paddingBottom: 2,
      }}
    >
      {children}
    </ScrollView>
  );
}
export function Tile({ icon, name, sub, on, dim, progress, press, end, width = 126 }) {
  return (
    <V
      style={{
        width,
        padding: 8,
        gap: 6,
        borderRadius: 22,
        backgroundColor: on ? "#98dfbd80" : "#ffffff80",
        justifyContent: "space-between",
      }}
    >
      <Pressable
        accessibilityRole={press ? "button" : undefined}
        accessibilityLabel={press ? name + ", " + sub : undefined}
        disabled={!press}
        onPress={press}
        style={{ ...mid, gap: 2 }}
      >
        <Icon name={icon} size={46} dim={dim} />
        <T n={14} bold>
          {name}
        </T>
        {sub != null && (
          <T n={12} c={soft}>
            {sub}
          </T>
        )}
        {progress != null && (
          <Bar value={progress} style={{ width: "100%", marginTop: 2 }} />
        )}
      </Pressable>
      {end}
    </V>
  );
}
// A page over the map, with a title and a way out.
export function Page({ title, safe, close, children, clear }) {
  return (
    <V
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      aria-label={title}
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 4,
        paddingTop: safe.top + 10,
        backgroundColor: clear ? "transparent" : "#fdf3e2",
      }}
    >
      <V
        pointerEvents="box-none"
        style={{ ...row, paddingHorizontal: 14, justifyContent: "space-between" }}
      >
        <Glass style={{ ...mid, height: 44, borderRadius: 22, paddingHorizontal: 16, flexShrink: 1 }}>
          <T bold n={18} accessibilityRole="header">
            {title}
          </T>
        </Glass>
        <Glass style={{ borderRadius: 22 }}>
          <B label={"Close " + title} press={close} style={{ height: 41, paddingHorizontal: 16 }}>
            <T>Close</T>
          </B>
        </Glass>
      </V>
      {children}
    </V>
  );
}
export function Dialog({ title, children }) {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      accessibilityViewIsModal
      aria-modal
      role="dialog"
      aria-label={title}
      style={{
        ...mid,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5,
        padding: 18,
        backgroundColor: "#15483d66",
      }}
    >
      <Glass style={{ width: "100%", maxWidth: 360, padding: 20, gap: 10 }}>
        <T
          n={23}
          bold
          accessibilityRole="header"
          style={{ textAlign: "center" }}
        >
          {title}
        </T>
        {children}
      </Glass>
    </KeyboardAvoidingView>
  );
}
// Android's back button. Return true from `handle` when it closed something.
export function useBack(handle) {
  const latest = useRef(handle);
  latest.current = handle;
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () =>
      latest.current(),
    );
    return () => sub.remove();
  }, []);
}
