import React, { useState } from "react";
import { Image, ScrollView, View as V, TextInput, useWindowDimensions } from "react-native";
import { B, Button, Face, Icon, Paper, T, red, teal, ink, paper, shade, soft, row, fmt, timeAway } from "./ui";
import { Keep } from "./icons";
const game = require("./game");
const life = require("./life");
const { guests, helpers, keepsakes, blends, pairs, leaves } = require("./content");
const sheets = [
  require("./samples-0.png"),
  require("./samples-1.png"),
  require("./samples-2.png"),
  require("./samples-3.png"),
];
// Folders are colored like manila card, each a little different.
const folders = [
  ["Objects", "#f0d9a2"],
  ["Wall", "#e9c993"],
  ["Floor", "#dfc79a"],
  ["Lights", "#f3d487"],
  ["Eaves", "#e3bf95"],
];
// The decorating folder sits below the room, or beside it when the screen is wide.
export function studioSize(width, height, top = 0, base = 0) {
  const side = width > height;
  return side
    ? { side, width: Math.min(380, width * 0.46), height: height - top - base - 12 }
    : { side, width: Math.min(width - 12, 640), height: Math.min(310, Math.max(278, Math.round((height - top - base) * 0.42))) };
}
// One picture from the sheet of catalog photos.
function Sample({ house, tile, size }) {
  const rows = Math.ceil((30 + keepsakes.length) / 8);
  return (
    <V pointerEvents="none" style={{ width: size, height: size, overflow: "hidden" }}>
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
  );
}
const tileOf = (id) => (id >= 100 ? id - 82 : id > 6 ? id + 23 : id + 11);
// An object's picture. Keepsakes share a stand, so each also shows what it is.
function Thing({ house, id, size }) {
  return (
    <V>
      <Sample house={house} tile={tileOf(id)} size={size} />
      {id > 6 && id < 100 && (
        <V style={{ position: "absolute", right: 0, bottom: 0 }}>
          <Keep kind={keepsakes[id - 7][2]} size={size * 0.52} />
        </V>
      )}
    </V>
  );
}
function Card({ label, name, on, press, width, tag, children }) {
  return (
    <B
      label={label || name}
      aria-selected={on}
      press={press}
      style={{
        width,
        justifyContent: "flex-start",
        borderRadius: 8,
        borderWidth: on ? 2.5 : 1.5,
        borderColor: on ? red : "#b98a5c",
        backgroundColor: on ? "#ffe2a1" : paper,
        padding: on ? 2 : 3,
        minHeight: width + 18,
      }}
    >
      {children}
      <T n={12} bold={on} lines={2} style={{ textAlign: "center", lineHeight: 14 }}>
        {name}
      </T>
      {!!tag && (
        <V style={{ position: "absolute", top: 0, right: 0, backgroundColor: ink, borderBottomLeftRadius: 7, borderTopRightRadius: 6, paddingHorizontal: 5 }}>
          <T n={11} bold c="#fff6de">
            {tag}
          </T>
        </V>
      )}
    </B>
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
    size = studioSize(width, height, top, base);
  const { room, slot, r, tab, swap, locked } = draft,
    theme = life.theme(g),
    key = life.types[tab - 1],
    collection = life.collections[g.house];
  const items = [1, 2, 3, ...collection.map((_, j) => 100 + j), 4, 5, 6, ...g.shown.map((k) => 7 + k)];
  const name = (id) => (id >= 100 ? collection[id - 100] : id > 6 ? keepsakes[id - 7][0] : theme.objects[id - 1]);
  const available = (id) => life.unlocked(g, id) || draft.unlock.includes(id);
  const active = r.items.flatMap((id, i) => (id ? [i] : []));
  const chosen = r.items[slot],
    pose = r.poses[slot],
    space = active.length < life.capacity,
    stuck = draft.missing?.includes(slot);
  const stamps = g.life.tokens - draft.unlock.length * 3;
  const picking = !tab && (!chosen || swap);
  // Cards fill the folder in even columns.
  const inner = size.width - 24,
    columns = Math.max(3, Math.floor((inner + 6) / 76)),
    card = Math.floor((inner - 6 * (columns - 1)) / columns),
    finish = Math.min(110, Math.floor((inner - 18) / 4));
  const show = (more) => change({ ...draft, swap: false, locked: 0, ...more });
  // Puts an object in the room, or in the chosen piece's place when swapping.
  function pick(id, buy = false) {
    if (!buy && !available(id)) return change({ ...draft, locked: id });
    const ids = r.items.slice(),
      poses = r.poses.slice();
    let j = slot;
    if (!swap) {
      if (!space) return;
      j = ids.indexOf(0);
      if (j < 0) j = ids.length;
      poses[j] = { x: 0, y: 0.08, z: -1.4, angle: 0, mount: 0 };
    }
    ids[j] = id;
    poses[j] = { ...poses[j], rank: life.capacity };
    const unlock = (buy ? [...draft.unlock, id] : draft.unlock).filter((k) => ids.includes(k));
    show({ slot: j, unlock, r: { ...r, items: ids, poses } });
  }
  function move(delta) {
    const poses = r.poses.slice();
    poses[slot] = life.pose({ ...pose, ...delta, rank: life.capacity }, slot, room >= 10);
    if (delta.angle == null) poses[slot].push = [Math.sign((delta.x ?? pose.x) - pose.x), Math.sign((delta.z ?? pose.z) - pose.z)];
    show({ r: { ...r, poses } });
  }
  function putAway() {
    const poses = r.poses.slice(),
      ids = r.items.slice();
    ids[slot] = 0;
    poses[slot] = null;
    show({ slot: -1, unlock: draft.unlock.filter((id) => ids.includes(id)), r: { ...r, poses, items: ids } });
  }
  const ready = !active.length || (draft.checked === JSON.stringify([r.items, r.poses, r.floor]) && !draft.missing?.length);
  const color = folders[tab][1];
  const help = locked
    ? ["Greet one guest three times", "Finish a day’s requests", "Complete a festival or local activity"][locked - 4] +
      " to earn the " + name(locked) + ", or use stamps."
    : tab
      ? "Tap one to try it. Nothing is kept until you save."
      : draft.missing?.length
        ? "The " + name(r.items[draft.missing[0]]) + " doesn’t fit. Put something away or move it."
        : swap
          ? "Pick what goes here instead of the " + name(chosen) + "."
          : chosen
            ? "Tap the floor or drag it. Drop it on another object to trade places."
            : space
              ? "Tap an object to put it in the room."
              : "This room is full. Put something away to add more.";
  const step = (label, icon, press) => (
    <B key={label} label={label} press={press} style={{ flex: 1, minHeight: 44, borderRadius: 7, borderWidth: 1.5, borderColor: "#b98a5c", backgroundColor: paper }}>
      <Icon name={icon} size={20} />
    </B>
  );
  return (
    <V
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top,
        bottom: base,
        left: size.side ? 8 : 0,
        right: size.side ? undefined : 0,
        width: size.side ? size.width : undefined,
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <Paper style={{ ...row, padding: 6, width: size.width }}>
        <Button quiet title="Cancel" press={cancel} />
        <V style={{ flex: 1 }}>
          <T bold n={15} lines={1}>
            {(room < 10 ? game.place(g).rooms[room] : game.place(g).sides[room - 10])[0]}
          </T>
          <T n={12} lines={1}>
            {active.length} of {life.capacity} objects · {stamps} stamps
          </T>
        </V>
        <Button title="Save" on={ready} press={save} />
      </Paper>
      <V style={{ width: size.width, height: size.side ? undefined : size.height, flex: size.side ? 1 : undefined }}>
        <V role="tablist" style={{ flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 8, height: 40, zIndex: 1, marginBottom: -2 }}>
          {folders.map(([title, back], i) => (
            <B
              key={title}
              role="tab"
              label={title}
              aria-selected={tab === i}
              press={() => show({ tab: i, slot: -1 })}
              style={{
                flex: title.length + 3,
                height: tab === i ? 40 : 34,
                marginLeft: i ? -3 : 0,
                zIndex: tab === i ? 9 : 5 - i,
                borderWidth: 2,
                borderColor: ink,
                borderBottomWidth: tab === i ? 0 : 2,
                borderTopLeftRadius: 11,
                borderTopRightRadius: 11,
                backgroundColor: back,
              }}
            >
              <T n={14} bold={tab === i} c={tab === i ? red : ink} lines={1}>
                {title}
              </T>
            </B>
          ))}
        </V>
        <V
          style={{
            flex: 1,
            borderWidth: 2,
            borderColor: ink,
            borderRadius: 9,
            backgroundColor: color,
            boxShadow: "0 4px 0 #7a2622, 0 10px 22px #1b0f2466",
            padding: 10,
            paddingBottom: 6,
            gap: 7,
          }}
        >
          {!tab && active.length > 0 && !swap && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ gap: 5 }}>
              <B label="Add an object" aria-selected={!chosen} press={() => show({ slot: -1 })}
                style={{ height: 44, paddingHorizontal: 11, borderRadius: 7, borderWidth: chosen ? 1.5 : 2.5, borderColor: chosen ? "#b98a5c" : red, backgroundColor: chosen ? paper : "#ffe2a1" }}>
                <T n={14} bold c={red}>+ Add</T>
              </B>
              {active.map((i) => (
                <B key={i} label={"Choose the " + name(r.items[i]) + (draft.missing?.includes(i) ? ", which doesn’t fit" : "")} aria-selected={slot === i} press={() => show({ slot: i })}
                  style={{ width: 44, height: 44, overflow: "hidden", borderRadius: 7, borderWidth: slot === i ? 2.5 : 1.5, borderColor: slot === i ? red : "#b98a5c", backgroundColor: draft.missing?.includes(i) ? "#f0a596" : slot === i ? "#ffe2a1" : paper }}>
                  <Thing house={g.house} id={r.items[i]} size={38} />
                </B>
              ))}
            </ScrollView>
          )}
          {!tab && !picking && (
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 7 }}>
              <V style={row}>
                <V style={{ borderRadius: 8, borderWidth: 1.5, borderColor: "#b98a5c", backgroundColor: paper }}>
                  <Thing house={g.house} id={chosen} size={62} />
                </V>
                <V style={{ flex: 1, gap: 5 }}>
                  <T bold n={16} lines={1}>{name(chosen)}</T>
                  <V style={{ ...row, gap: 6 }}>
                    <Button quiet title="Swap" label={"Swap the " + name(chosen)} press={() => change({ ...draft, swap: true, locked: 0 })} style={{ flex: 1, minHeight: 40 }} />
                    <Button quiet title="Put away" label={"Put away the " + name(chosen)} press={putAway} style={{ flex: 1, minHeight: 40 }} />
                  </V>
                </V>
              </V>
              {!stuck && (
                <V style={{ ...row, gap: 5 }}>
                  {step("Move left", "back", () => move({ x: pose.x - 0.4 }))}
                  {step("Move right", "next", () => move({ x: pose.x + 0.4 }))}
                  {step("Move back", "up", () => move({ z: pose.z - 0.4 }))}
                  {step("Move forward", "down", () => move({ z: pose.z + 0.4 }))}
                  <B label="Turn" press={() => move({ angle: (pose.angle + 45) % 360 })} style={{ ...row, flex: 1.6, gap: 4, minHeight: 44, borderRadius: 7, borderWidth: 1.5, borderColor: "#b98a5c", backgroundColor: paper }}>
                    <V style={row}><Icon name="turn" size={20} /><T n={14} bold>Turn</T></V>
                  </B>
                </V>
              )}
            </ScrollView>
          )}
          {(picking || tab > 0) && (
            <ScrollView key={tab + ":" + !!swap} style={{ flex: 1 }} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: 6, paddingBottom: 4 }}>
              {tab
                ? ["Original", ...theme.palette].map((title, i) => (
                    <Card key={i} name={title} on={r[key] === i} press={() => show({ r: { ...r, [key]: i } })} width={finish}>
                      {i ? (
                        <V style={{ borderRadius: 5, overflow: "hidden" }}><Sample house={g.house} tile={(tab - 1) * 3 + i - 1} size={finish - 8} /></V>
                      ) : (
                        <V style={{ height: finish - 8, width: finish - 8, borderRadius: 5, borderWidth: 1.5, borderStyle: "dashed", borderColor: soft }} />
                      )}
                    </Card>
                  ))
                : items.map((id) => (
                    <Card key={id} name={name(id)} label={(swap ? "Swap for " : "Add ") + name(id) + (available(id) ? "" : ", 3 stamps")} on={swap ? id === chosen : locked === id} tag={!available(id) && "3 stamps"} press={() => pick(id)} width={card}>
                      <Thing house={g.house} id={id} size={card - 14} />
                    </Card>
                  ))}
            </ScrollView>
          )}
          <V style={row}>
            <T n={13} c={locked || (!tab && draft.missing?.length) ? red : ink} style={{ flex: 1 }}>{help}</T>
            {swap && !locked && <Button quiet title="Keep it" press={() => show()} style={{ minHeight: 36 }} />}
            {locked > 0 && <Button title="Use 3 stamps" on={stamps >= 3} press={() => pick(locked, true)} style={{ minHeight: 40 }} />}
          </V>
        </V>
      </V>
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
