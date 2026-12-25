import React, { useState } from "react";
import { View as V } from "react-native";
import { B, Glass, Info, Page, Strip, T, Tile, cream, fmt, pine, row } from "./ui";
const { found, furnish, furniturePrice, guests, needs, rooms, friendLevel, today } =
  require("./game");
// Close friends take turns dropping in, four at a time.
export function callers(g, now) {
  const friends = guests.flatMap((_, k) => (friendLevel(g, k) >= 4 ? [k] : [])),
    n = today(now);
  return friends.length <= 4
    ? friends
    : [0, 1, 2, 3].map((j) => friends[(n + j) % friends.length]);
}
export default function Home({ g, safe, wide, set, close, say }) {
  const [room, pick] = useState(0);
  const [name, styles] = rooms[room],
    here = callers(g, g.stamp);
  return (
    <Page title={g.pages > 31 ? "Home, with Nana" : "Your bungalow"} safe={safe} close={close} clear>
      <V pointerEvents="none" style={{ flex: 1 }} />
      <V
        style={{ width: "100%", maxWidth: 520, alignSelf: "center", paddingHorizontal: 10, paddingBottom: safe.bottom + 12 }}
      >
        <Glass style={{ paddingVertical: 10, gap: 8 }}>
          <Info style={{ textAlign: "center", paddingVertical: 0 }}>
            {here.length
              ? here.map((k) => guests[k][0]).join(", ").replace(/, (\w+)$/, " and $1") +
                (here.length > 1 ? " are here" : " is here")
              : "Guests who become close friends will visit you here."}
          </Info>
          <V style={{ ...row, gap: 4, paddingHorizontal: 10 }}>
            {rooms.map(([title], k) => (
              <B
                key={title}
                aria-pressed={k === room}
                press={() => pick(k)}
                style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: k === room ? pine : "#ffffffa0" }}
              >
                <T n={14} c={k === room ? cream : pine}>
                  {title}
                </T>
              </B>
            ))}
          </V>
          <Strip wide={wide}>
            {styles.map((style, s) => {
              const k = room * 3 + s,
                on = g.home[room] === s,
                own = g.furniture.includes(k),
                price = furniturePrice(g, k),
                short = s === 2 && !own && found(g) < needs(room);
              return (
                <Tile
                  key={style}
                  icon={"f" + k}
                  name={style}
                  width={118}
                  on={on}
                  sub={
                    on
                      ? "Tap to put away"
                      : own || !price
                        ? own ? "Yours" : "Free"
                        : short
                          ? found(g) + "/" + needs(room) + " treasures"
                          : fmt(price) + " coins"
                  }
                  dim={short}
                  press={() => {
                    const next = furnish(g, room, on ? -1 : s);
                    if (next === g)
                      say(short ? "Find more treasures first" : "Need " + fmt(price - g.cash) + " more coins");
                    else set((x) => furnish(x, room, on ? -1 : s));
                  }}
                />
              );
            })}
          </Strip>
        </Glass>
      </V>
    </Page>
  );
}
