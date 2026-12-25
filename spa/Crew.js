import React, { useRef } from "react";
import { PanResponder, View as V } from "react-native";
import { B, Icon, T, fmt, gold, mid, pill } from "./ui";

// A helper that can be tapped, or dragged out of the tray onto the map.
export default function Helper({ name, icon, price, level, hat, on, press, drag }) {
  const latest = useRef(drag);
  latest.current = drag;
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, s) =>
        Math.hypot(s.dx, s.dy) > 7,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_, s) => latest.current.start(s.x0, s.y0),
      onPanResponderMove: (_, s) => latest.current.move(s.moveX, s.moveY),
      onPanResponderRelease: (_, s) =>
        latest.current.end(true, s.moveX, s.moveY),
      onPanResponderTerminate: () => latest.current.end(false),
    }),
  ).current;
  return (
    <V
      {...pan.panHandlers}
      style={{ flex: 1, touchAction: "none", userSelect: "none" }}
    >
      <B
        press={press}
        label={
          name +
          (level ? ", level " + level : "") +
          (price == null ? ", on duty" : level ? ", waiting" : ", hire for " + fmt(price))
        }
        aria-pressed={on}
        style={{ gap: 3, paddingVertical: 4 }}
      >
        <V
          style={{
            ...mid,
            ...pill,
            width: 54,
            height: 54,
            borderRadius: 27,
            backgroundColor: on ? gold : "#98dfbd99",
          }}
        >
          <Icon name={icon} size={48} style={{ opacity: price == null ? 1 : 0.55 }} />
          {hat && <Icon name={hat} size={30} style={{ position: "absolute", top: -13 }} />}
          {level > 0 && (
            <V
              style={{
                ...mid,
                position: "absolute",
                right: -5,
                bottom: -3,
                minWidth: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: "#fffbec",
              }}
            >
              <T n={12} bold>
                {level}
              </T>
            </V>
          )}
        </V>
        <T n={13}>{price == null ? name : level ? "Waiting" : fmt(price)}</T>
      </B>
    </V>
  );
}
