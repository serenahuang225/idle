import React, { useRef, useState } from "react";
import { ScrollView, Text, View as V } from "react-native";
import Puzzle from "./Puzzles";
import { B, Button, Glass, Icon, Info, Page, T, fmt, gold, mid, pine, row, soft } from "./ui";
const { cravings, guests, ingredients, playsLeft, teaOf, teas, treasures } = require("./game");
const { games } = require("./games");

function Result({ g, play, result, again, close }) {
  const { score, hearts, found, tea, coins } = result;
  return (
    <Glass style={{ ...mid, padding: 18, gap: 10 }}>
      <V style={{ ...row, gap: 2 }} accessible accessibilityLabel={score + " of 3 stars"}>
        {[1, 2, 3].map((n) => (
          <Icon key={n} name="star" size={n === 2 ? 58 : 46} dim={n > score} />
        ))}
      </V>
      <T bold n={20}>
        {["Nicely done", "Lovely", "Perfect!"][score - 1]}
      </T>
      {tea != null && (
        <T>{(result.fresh ? "New tea: " : "You made ") + teas[tea]}</T>
      )}
      {hearts > 0 && (
        <V style={{ ...row, gap: 5 }}>
          <Icon name={"g" + play.guest} size={30} />
          <T>{guests[play.guest][0] + " +" + hearts}</T>
          <Icon name="heart" size={18} />
        </V>
      )}
      {coins > 0 && (
        <V style={{ ...row, gap: 5 }}>
          <Icon name="coin" size={26} />
          <T bold>{"+" + fmt(coins)}</T>
        </V>
      )}
      {found >= 0 && (
        <V style={{ ...row, gap: 6 }}>
          <Icon name={"t" + found} size={34} />
          <T>{"You found: " + treasures[found][0]}</T>
        </V>
      )}
      <T n={13} c={soft}>
        {playsLeft(g)
          ? playsLeft(g) + " more games earn hearts today"
          : "More games today are just for fun"}
      </T>
      <V style={{ ...row, alignSelf: "stretch" }}>
        <Button quiet title="Play again" press={again} style={{ flex: 1 }} />
        <Button title="Done" press={close} style={{ flex: 1 }} />
      </V>
    </Glass>
  );
}
function Tea({ play, finish }) {
  const seed = play.key % 997;
  const a = seed % 6,
    b = (a + 1 + (seed % 5)) % 6;
  const [picked, pick] = useState([]);
  const toggle = (k) =>
    pick((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k].slice(-2)));
  return (
    <V style={{ gap: 12 }}>
      <V style={{ ...mid, marginBottom: -4 }}>
        <Glass style={{ padding: 16, maxWidth: 330, backgroundColor: "#fffdf5" }}>
          <Text style={{ fontFamily: "Medium", fontSize: 18, lineHeight: 26, color: pine, textAlign: "center" }}>
            {"I'd love " + cravings[a][seed % 3] + ", and " + cravings[b][(seed >> 2) % 3] + "."}
          </Text>
        </Glass>
        <Icon name={"g" + play.guest} size={150} style={{ marginTop: 4 }} />
      </V>
      <Glass style={{ padding: 12, gap: 10 }}>
        <V style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
          {ingredients.map((name, k) => (
            <B
              key={name}
              label={name}
              aria-pressed={picked.includes(k)}
              press={() => toggle(k)}
              style={{
                width: "30%",
                paddingVertical: 8,
                gap: 2,
                borderRadius: 20,
                backgroundColor: picked.includes(k) ? gold : "#ffffffa0",
              }}
            >
              <Icon name={"i" + k} size={44} />
              <T n={13}>{name}</T>
            </B>
          ))}
        </V>
        <Button
          title={picked.length === 2 ? "Pour the tea" : "Choose two"}
          icon="tea"
          on={picked.length === 2}
          press={() =>
            finish(1 + [a, b].filter((k) => picked.includes(k)).length, teaOf(...picked), picked)
          }
        />
      </Glass>
    </V>
  );
}
// Everything around a mini game. The scene behind it draws the game itself.
export default function Play({ g, play, result, safe, send, finish, again, close, say, width }) {
  const game = games[play.kind];
  const pressed = useRef(false);
  return (
    <Page title={game.name} safe={safe} close={close} clear={play.kind !== "tea" && !game.puzzle}>
      {!result && (
        <Info style={{ textAlign: "center", fontSize: 16, lineHeight: 22, color: pine, marginTop: 12, paddingHorizontal: 40 }}>
          {game.how}
        </Info>
      )}
      {game.puzzle && !result ? (
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 10 }}>
          <Puzzle key={play.key} {...{ g, play, finish, say, width }} />
        </ScrollView>
      ) : (
        <V pointerEvents="none" style={{ flex: 1 }} />
      )}
      <V
        pointerEvents="box-none"
        style={{ width: "100%", maxWidth: 440, alignSelf: "center", paddingHorizontal: 14, paddingBottom: safe.bottom + 14, gap: 8 }}
      >
        {result ? (
          <Result {...{ g, play, result, again, close }} />
        ) : play.kind === "tea" ? (
          <Tea key={play.key} play={play} finish={finish} />
        ) : (
          <>
            <V style={row}>
              {game.puzzle ? null : game.turn ? (
                ["left", "right"].map((way) => (
                  <Button
                    key={way}
                    title={"Turn " + way}
                    press={() => send("play", way)}
                    style={{ flex: 1, minHeight: 54 }}
                  />
                ))
              ) : (
                <Button
                  title={game.button}
                  {...(game.hold
                    ? { onPressIn: () => send("play", "down"), onPressOut: () => send("play", "up") }
                    : {
                        onPressIn: () => {
                          pressed.current = true;
                          send("play", "down");
                        },
                        // Very quick taps skip onPressIn.
                        press: () => {
                          if (!pressed.current) send("play", "down");
                          pressed.current = false;
                        },
                      })}
                  style={{ flex: 1, minHeight: 54 }}
                />
              )}
            </V>
            {/* A way through for anyone who can't, or would rather not, play. */}
            <B press={() => finish(1)} style={{ height: 40 }}>
              <T n={14} c={pine}>
                Let Pip do it
              </T>
            </B>
          </>
        )}
      </V>
    </Page>
  );
}
