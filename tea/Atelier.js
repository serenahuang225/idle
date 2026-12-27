import React, { useState } from "react";
import { Image, ScrollView, View as V, TextInput, useWindowDimensions } from "react-native";
import { B, Button, Face, Paper, T, red, teal, ink, shade, row, fmt, timeAway } from "./ui";
const game = require("./game");
const life = require("./life");
const { guests, helpers, keepsakes, blends, pairs, leaves } = require("./content");
const sheets = [
  require("./samples-0.png"),
  require("./samples-1.png"),
  require("./samples-2.png"),
  require("./samples-3.png"),
];
function Samples({ house, tab, items, list, value, onPick, available }) {
  const { width } = useWindowDimensions();
  const size = Math.min(62, Math.floor((width - 68) / 4));
  const rows = Math.ceil((30 + keepsakes.length) / 8);
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6, paddingHorizontal: 3 }}
    >
      {list.map((label, i) => {
        const id = items[i];
        const tile = tab ? (tab - 1) * 3 + i - 1 : id >= 100 ? id - 82 : id > 6 ? id + 23 : id + 11;
        const selected = value === i,
          locked = !tab && !available(id);
        return (
          <B
            key={i}
            label={label}
            aria-selected={selected}
            press={() => onPick(i)}
            style={{
              borderRadius: 10,
              overflow: "hidden",
              width: size + 6,
              height: size + 6,
              borderWidth: selected ? 3 : 1.5,
              borderColor: selected ? red : "#af7959",
              backgroundColor: selected ? "#ffe2a1" : shade,
            }}
          >
            {tab && i === 0 ? (
              <T bold n={13}>
                Original
              </T>
            ) : (
              <V pointerEvents="none" style={{ width: size, height: size, overflow: "hidden", borderRadius: 6 }}>
                <Image
                  source={sheets[house]}
                  resizeMode="stretch"
                  accessible={false}
                  style={{
                    position: "absolute",
                    width: size * 8,
                    height: size * rows,
                    left: -(tile % 8) * size,
                    top: -Math.floor(tile / 8) * size,
                  }}
                />
              </V>
            )}
            {selected && (
              <V
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  backgroundColor: red,
                  borderBottomLeftRadius: 9,
                  paddingHorizontal: 4,
                }}
              >
                <T bold n={12} c="#fff6de">
                  ✓
                </T>
              </V>
            )}
            {locked && (
              <V style={{ position: "absolute", bottom: 0, width: "100%", backgroundColor: ink }}>
                <T n={11} bold c="#fff6de">
                  3 stamps
                </T>
              </V>
            )}
          </B>
        );
      })}
    </ScrollView>
  );
}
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
            minHeight: 39,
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
  const collection = life.collections[g.house];
  const items = [1, 2, 3, ...collection.map((_, j) => 100 + j), 4, 5, 6, ...g.shown.map((k) => 7 + k)];
  const name = (id) => (id >= 100 ? collection[id - 100] : id > 6 ? keepsakes[id - 7][0] : theme.objects[id - 1]);
  const available = (id) => life.unlocked(g, id) || draft.unlock.includes(id);
  const active = r.items.flatMap((id, i) => (id ? [i] : []));
  const selected = r.poses[slot];
  const space = active.length < life.capacity;
  const add = (id, buy = false) => {
    if (!space) return;
    if (!buy && !available(id)) return change({ ...draft, locked: id });
    const ids = r.items.slice(),
      poses = r.poses.slice();
    let j = ids.indexOf(0);
    if (j < 0) j = ids.length;
    ids[j] = id;
    poses[j] = {
      x: (((j * 2) % 5) - 2) * 1.48,
      y: 0.08,
      z: -0.78 - Math.floor(j / 5) * 1.05,
      angle: 0,
      mount: 0,
      rank: life.capacity,
    };
    change({
      ...draft,
      slot: j,
      locked: 0,
      unlock: buy ? [...draft.unlock, id] : draft.unlock,
      r: { ...r, items: ids, poses },
    });
  };
  function adjust(delta) {
    const poses = r.poses.slice(),
      ids = r.items.slice();
    if (delta) poses[slot] = life.pose({ ...selected, ...delta, rank: life.capacity }, slot, room >= 10);
    else {
      ids[slot] = 0;
      poses[slot] = null;
    }
    change({
      ...draft,
      unlock: draft.unlock.filter((id) => ids.includes(id)),
      locked: 0,
      slot: delta ? slot : ids.findIndex(Boolean),
      r: { ...r, poses, items: ids },
    });
  }
  const pick = (n) => (tab ? change({ ...draft, r: { ...r, [key]: n } }) : add(items[n]));
  const stamps = g.life.tokens - draft.unlock.length * 3;
  const locked = draft.locked;
  return (
    <V
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top,
        bottom: base,
        left: 8,
        right: 8,
        justifyContent: "space-between",
      }}
    >
      <Paper style={{ ...row, padding: 6 }}>
        <Button quiet title="Cancel" press={cancel} />
        <V style={{ flex: 1 }}>
          <T bold n={15} lines={1}>
            {(room < 10 ? game.place(g).rooms[room] : game.place(g).sides[room - 10])[0]}
          </T>
          <T n={12}>
            {stamps} stamps · {active.length}/{life.capacity} pieces
          </T>
        </V>
        <Button
          title="Save"
          on={
            !active.length || (draft.checked === JSON.stringify([r.items, r.poses, r.floor]) && !draft.missing?.length)
          }
          press={save}
        />
      </Paper>
      <Paper style={{ padding: 7, gap: 6, maxHeight: land ? height * 0.57 : 291 }}>
        <ScrollView contentContainerStyle={{ gap: 6 }}>
          <Strip
            list={["Objects", "Wall", "Floor", "Lights", "Eaves"]}
            value={tab}
            onPick={(i) => {
              select(i);
              change({ ...draft, moving: null, markers: i === 0, locked: 0 });
            }}
          />
          <Samples
            house={g.house}
            items={items}
            tab={tab}
            available={available}
            key={tab}
            list={
              tab ? ["Original", ...theme.palette] : items.map((id) => name(id) + (available(id) ? "" : " · 3 stamps"))
            }
            value={tab ? r[key] : items.indexOf(r.items[slot])}
            onPick={pick}
          />
          {!tab && selected && !locked && (
            <>
              <V style={{ ...row, justifyContent: "space-between" }}>
                <B
                  label="Next piece"
                  press={() =>
                    change({
                      ...draft,
                      slot: active[(active.indexOf(slot) + 1) % active.length],
                    })
                  }
                  style={{
                    flex: 1,
                    minHeight: 34,
                    backgroundColor: shade,
                    borderRadius: 7,
                  }}
                >
                  <T n={14} bold lines={1}>
                    {draft.missing?.includes(slot) ? "Unplaced · " : ""}
                    {name(r.items[slot])} · {Math.round(selected.angle)}° ›
                  </T>
                </B>
                <B label="Remove piece" press={() => adjust(null)} style={{ minHeight: 34, paddingHorizontal: 9 }}>
                  <T n={14} c={red} bold>
                    Remove
                  </T>
                </B>
              </V>
              <V style={{ ...row, gap: 4 }}>
                {["↶ 15°", "↷ 15°", "Nearer", "Farther"].map((label, i) => (
                  <B
                    key={label}
                    label={label}
                    style={{
                      flex: 1,
                      minHeight: 39,
                      borderRadius: 7,
                      backgroundColor: shade,
                    }}
                    press={() =>
                      adjust(
                        i < 2
                          ? { angle: (selected.angle + (i ? 15 : -15)) % 360 }
                          : { z: selected.z + (i === 2 ? 0.4 : -0.4) },
                      )
                    }
                  >
                    <T n={13} bold c={red}>
                      {label}
                    </T>
                  </B>
                ))}
              </V>
            </>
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
              {draft.missing?.length
                ? "No clear space. Remove a piece or move nearby furniture."
                : !space
                  ? "Room full. Remove a piece to add another."
                  : tab
                    ? "Preview a finish, then save to keep it."
                    : "Drag to move · Pieces snap to clear floor space."}
            </T>
          )}
          {locked > 0 && <Button title="Unlock for 3 stamps" on={stamps >= 3} press={() => add(locked, true)} />}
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
      {g.house === 1 && h.step === 2 && !life.heat(g) && (
        <Button title="Rekindle" press={() => act.doLife(life.activity)} />
      )}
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
        {life.seasons[s]} recipe · Pair {leaves[leaf][0]} with {t.local} for a rare brew. Watch the steam for the
        perfect temperature.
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
        style={{
          color: ink,
          padding: 12,
          borderColor: ink,
          borderWidth: 2,
          borderRadius: 7,
        }}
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
