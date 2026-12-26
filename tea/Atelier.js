import React, { useState } from "react";
import { ScrollView, View as V, TextInput, useWindowDimensions } from "react-native";
import { B, Button, Face, Paper, T, red, teal, ink, shade, row, fmt, timeAway } from "./ui";
const game = require("./game");
const life = require("./life");
const { guests, helpers, keepsakes, blends, pairs, leaves } = require("./content");
function Strip({ list, value, onPick }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 5, paddingHorizontal: 3 }}
    >
      {list.map((t, i) => (
        <B
          key={i}
          label={t}
          press={() => onPick(i)}
          aria-selected={value === i}
          style={{
            borderRadius: 7,
            borderWidth: 1.5,
            borderColor: ink,
            backgroundColor: value === i ? red : shade,
            paddingHorizontal: 12,
            minHeight: 41,
          }}
        >
          <T n={14} bold c={value === i ? "#fff6de" : ink}>
            {t}
          </T>
        </B>
      ))}
    </ScrollView>
  );
}
export function Studio({ g, draft, change, save, cancel, top, base }) {
  const { width, height } = useWindowDimensions(),
    land = width > height;
  const [tab, select] = useState(0);
  const { room, slot, r } = draft,
    theme = life.theme(g),
    key = life.types[tab - 1];
  const items = [0, 1, 2, 3, 4, 5, 6, ...g.shown.map((k) => 7 + k)];
  const labels = items.map((id) => (id === 0 ? "Remove" : id > 6 ? keepsakes[id - 7][0] : theme.objects[id - 1]));
  const pick = (n) => {
    if (!tab) {
      const item = items[n];
      if (!life.unlocked(g, item)) return change({ ...draft, locked: item });
      change({
        ...draft,
        moving: null,
        locked: 0,
        markers: false,
        r: { ...r, items: r.items.map((x, i) => (i === slot ? item : x)) },
      });
    } else change({ ...draft, markers: false, r: { ...r, [key]: n } });
  };
  const locked = draft.locked;
  return (
    <V
      pointerEvents="box-none"
      style={{ position: "absolute", top, bottom: base, left: 8, right: 8, justifyContent: "space-between" }}
    >
      <Paper style={{ ...row, padding: 6 }}>
        <Button quiet title="Cancel" press={cancel} />
        <V style={{ flex: 1 }}>
          <T bold n={15} lines={1}>
            {(room < 10 ? game.place(g).rooms[room] : game.place(g).sides[room - 10])[0]}
          </T>
          <T n={12}>{g.life.tokens} stamps</T>
        </V>
        <Button title="Save" press={save} />
      </Paper>
      <Paper style={{ padding: 7, gap: 6, maxHeight: land ? height * 0.57 : 265 }}>
        <ScrollView contentContainerStyle={{ gap: 6 }}>
          <Strip
            list={["Objects", "Wall", "Floor", "Lights", "Eaves"]}
            value={tab}
            onPick={(i) => {
              select(i);
              change({ ...draft, moving: null, markers: i === 0, locked: 0 });
            }}
          />
          {!tab && (
            <Strip
              list={life.slots.map((s, j) => j + 1 + " " + s)}
              value={slot}
              onPick={(slot) => change(life.selectSpot(draft, slot))}
            />
          )}
          <Strip
            key={tab}
            list={
              tab
                ? ["Original", ...theme.palette]
                : labels.map((s, j) => (life.unlocked(g, items[j]) ? s : s + " · 3 stamps"))
            }
            value={tab ? r[key] : items.indexOf(r.items[slot])}
            onPick={pick}
          />
          {!tab && r.items[slot] > 0 && !locked && (
            <B
              label="Move object"
              press={() => change({ ...draft, moving: slot, markers: true })}
              style={{ minHeight: 34, backgroundColor: shade, borderRadius: 7 }}
            >
              <T c={red} n={14} bold>
                {draft.moving != null ? "Choose a new spot to swap" : "Move object"}
              </T>
            </B>
          )}
          {locked ? (
            <T n={13} c={red}>
              {
                ["Greet one guest three times", "Finish a day’s requests", "Complete a festival or local activity"][
                  locked - 4
                ]
              }{" "}
              to earn this, or use stamps.
            </T>
          ) : (
            <T n={13} c={teal}>
              {tab ? "Preview a finish, then save to keep it." : "Choose a spot, then an object. Swipe for more."}
            </T>
          )}
          {locked > 0 && (
            <Button
              title="Unlock for 3 stamps"
              on={g.life.tokens >= 3}
              press={() =>
                change({
                  ...draft,
                  locked: 0,
                  unlock: [...draft.unlock, locked],
                  markers: false,
                  r: { ...r, items: r.items.map((a, i) => (i === slot ? locked : a)) },
                })
              }
            />
          )}
        </ScrollView>
      </Paper>
    </V>
  );
}
export function Events({ g, act }) {
  const h = life.local(g),
    t = life.theme(g),
    s = life.season(g),
    a = life.surprise(g),
    why = life.reason(g);
  return (
    <V style={{ gap: 10 }}>
      <T n={20} bold c={red}>
        {t.event}
      </T>
      <T n={14}>
        {life.seasons[s]} · {t.weather[s]} · {life.night(g) ? "Night" : "Day"} · {g.life.tokens} stamps
      </T>
      <T>
        {
          [
            "Light the street, stock up at the market and welcome a tea master.",
            "Keep the hearth warm until the last cup. A blizzard shortens the time you have.",
            "Collect at low tide and trade at high tide. The water turns every 45 seconds.",
            "Feed the glowing koi and gather a wish at night to light the observatory.",
          ][g.house]
        }
      </T>
      {g.house === 2 && (
        <T c={teal}>
          {life.high(g) ? "High" : "Low"} tide · turns in {life.untilTide(g)}s
        </T>
      )}
      {g.house === 1 && <T c={teal}>Hearth · {life.heat(g) ? life.heat(g) + "s of warmth" : "Cold"}</T>}
      {life.actions[g.house].map((text, i) => (
        <Button
          key={i}
          quiet={i !== h.step}
          title={i < h.step ? "✓ " + text : text}
          on={i === h.step && !why}
          press={() => act.doLife(life.activity)}
        />
      ))}
      {!!why && <T c={red}>{why}</T>}
      {g.house === 1 && h.step === 2 && !life.heat(g) && <Button title="Rekindle" press={() => act.doLife(life.activity)} />}
      <T n={14}>{h.rounds} rounds · Finish all three for 3 stamps and 20% more income for one minute.</T>
      {life.holiday(g) && (
        <Button
          title={["Blossom picnic", "Solstice parade", "Harvest festival", "Winter lights"][s]}
          sub="Holiday gift · 5 stamps"
          on={h.holiday !== life.day(g)}
          press={() => act.doLife(life.feast)}
        />
      )}
      <Button
        quiet
        title={a.done ? "Found! Next surprise soon" : a.title}
        sub={game.place(g).rooms[a.i][0]}
        on={!a.done}
        press={() => act.find(a)}
      />
      <T n={14}>
        {h.rare} rare visitors found · {h.perfect} perfect brews
      </T>
      <T n={14} c={teal}>
        Each season lasts three days. On the third day there’s a holiday gift. Look for rare guests during{" "}
        {["petal showers", "snowfall", "high seas", "star showers"][g.house]}.
      </T>
      <Button title="Decorate a room" press={() => act.edit(1)} />
    </V>
  );
}
export function TeaBench({ g, act }) {
  const h = life.local(g),
    t = life.theme(g),
    s = life.season(g);
  const [which, pick] = useState(Math.max(0, g.known.indexOf(g.tea))),
    [temp, setTemp] = useState(1),
    [flavor, add] = useState(0),
    [name, rename] = useState(h.name);
  const id = g.known[which];
  if (id == null) return <T>Discover a blend to open the brewing bench.</T>;
  const temps = ["Cool", "Warm", "Hot"],
    leaf = (s + g.house) % leaves.length,
    rare = pairs[id].includes(leaf) && flavor === 1;
  return (
    <V style={{ gap: 10 }}>
      <T bold n={19}>
        {t.signature}
      </T>
      <T n={14}>
        {life.seasons[s]} recipe · Pair {leaves[leaf][0]} with {t.local} for a rare brew. Watch the steam for the perfect
        temperature.
      </T>
      <Strip list={g.known.map((b) => blends[b])} value={which} onPick={pick} />
      <Strip list={[life.ingredients[s], t.local]} value={flavor} onPick={add} />
      <Strip list={temps} value={temp - 1} onPick={(i) => setTemp(i + 1)} />
      <T c={teal}>
        {["A single wisp", "Two curls of steam", "A rolling cloud"][life.target(g, id) - 1]} ·{" "}
        {rare ? "Rare pairing" : "House pairing"}
      </T>
      <TextInput
        accessibilityLabel="Name your blend"
        placeholder={t.signature}
        value={name}
        maxLength={22}
        onChangeText={rename}
        style={{ color: ink, padding: 12, borderColor: ink, borderWidth: 2, borderRadius: 7 }}
      />
      <Button
        title={h.brew > g.stamp ? "Steeping · " + timeAway((h.brew - g.stamp) / 1000) : "Brew and pour"}
        on={h.brew <= g.stamp}
        press={() => act.doLife((x) => life.brew(x, id, temp, flavor, name))}
      />
      <T n={14}>
        {h.name ? h.name + " · " + blends[h.recipe - 1] + " · " : ""}
        {h.perfect} perfect cups. A perfect pot boosts income by 20% for a minute.
      </T>
    </V>
  );
}
export function GuestVisit({ g, k, act }) {
  const [name, , , fave] = guests[k],
    l = g.life,
    b = life.birthday(g, k),
    n = l.visits[k],
    wait = l.met[k] - g.stamp;
  const room = game.place(g).rooms[guests[k][2] - 1];
  return (
    <V style={{ gap: 8 }}>
      <T bold c={teal}>
        {life.chapter(g, k)} · {n} chats
      </T>
      <T n={14}>
        {name} likes the {room?.[0] || "dock"} and asks for {blends[fave]}.{" "}
        {b ? "It’s their birthday!" : "Birthday in " + (7 - ((life.day(g) + k) % 7)) + " days."}
      </T>
      <T n={14}>
        {
          [
            "A stranger is looking for a quiet corner.",
            "They wave from their usual table.",
            "They saved a seat for " + guests[(k + 1) % guests.length][0] + ".",
            "They left a little statue for your rooms.",
            "The whole table knows their order by heart.",
          ][Math.min(4, n)]
        }
      </T>
      <Button
        title={
          wait > 0
            ? "Visiting · " + timeAway(wait / 1000)
            : b
              ? "Celebrate birthday"
              : g.tea === fave
                ? "Serve favorite tea"
                : "Say hello"
        }
        on={wait <= 0}
        press={() => act.doLife((x) => life.meet(x, k))}
      />
      {g.known.includes(fave) && g.tea !== fave && (
        <Button quiet title={"Pour " + blends[fave]} press={() => act.pour(fave)} />
      )}
    </V>
  );
}
export function HelperVisit({ g, j, act }) {
  const [name, job] = helpers[j],
    wait = g.life.breaks[j] - g.stamp;
  return (
    <V style={{ gap: 10 }}>
      <V style={row}>
        <Face kind={j} of="helpers" size={64} />
        <V style={{ flex: 1 }}>
          <T bold>
            {name} · {job}
          </T>
          <T n={14}>{helpers[j][4]}</T>
        </V>
      </V>
      <Button
        title={wait > 0 ? "On a break · " + timeAway(wait / 1000) : "Bring a cup of tea"}
        sub="Adds a minute of experience"
        on={wait <= 0}
        press={() => act.doLife((x) => life.help(x, j))}
      />
      <T bold>Work scarf</T>
      <Strip
        list={["Usual", "Poppy", "Sea glass", "Honey"]}
        value={g.life.outfits[j]}
        onPick={(i) => act.doLife((x) => life.outfit(x, j, i))}
      />
      <Button quiet title="Training and assignments" press={act.team} />
    </V>
  );
}
