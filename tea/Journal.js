import {GuestVisit} from "./Atelier";
// Goals, daily requests, the three teahouses, and what guests share with you.
import React, { useEffect, useState } from "react";
import { Linking, View as V } from "react-native";
import { B, Bar, Button, Face, Icon, Paper, T, fmt, gold, ink, mid, red, row, shade, soft, teal, useBig } from "./ui";
import { Cup, Custom, FloorSign, Keep, Sign, Tile } from "./icons";
const game = require("./game");
const { cards, traditions } = require("./culture");
const { places, guests, BEFRIEND, blends, tales, keepsakes, gifts, wishes } = require("./content");
const card = { borderWidth: 2, borderColor: ink, borderRadius: 8, padding: 10, backgroundColor: "#ffe9bf", boxShadow: "inset 0 0 0 2px #e3b04e66" };
const percent = (n) => Math.round(n * 100);
const Head = ({ children, note }) => (
  <V style={{ gap: 2, paddingTop: 4 }}>
    <T bold n={17} accessibilityRole="header">{children}</T>
    {note && <T n={14} c={soft}>{note}</T>}
  </V>
);
const goalSigns = { floors: "tower", today: "today", travel: "whale", whale: "whale" };
// Up to three goals. `brief` shows only the first, to leave room for the tower.
export function Goals({ g, brief, go, claim, collect }) {
  // One slim row, so the room stays in view on small phones. The arrow shows the rest.
  const [more, fold] = useState(false), aims = game.goalsNow(g), n = game.open(g), next = game.place(g).rooms[n], big = useBig();
  const done = aims.filter((a) => a.done).length, first = Math.max(0, aims.findIndex((a) => a.done)), all = more && !brief, list = all ? aims : aims.slice(first, first + 1);
  const today = game.requests(g), finished = today.filter((t) => t.done).length, waiting = today.some((t) => t.done && !t.paid);
  useEffect(() => {
    if (!more) return;
    const t = setTimeout(() => fold(false), 11000);
    return () => clearTimeout(t);
  }, [more]);
  if (!aims.length && !today.length) return null;
  const extra = !brief && (
    <V style={{ ...row, gap: 0 }}>
      {today.length > 0 && (
        <B label={"Today's requests, " + finished + " of " + today.length + " done"} press={() => go("today")} style={{ width: big ? 50 : 38, height: 44 }}>
          <Sign name="today" size={big ? 24 : 20} />
          <T n={11} bold={waiting} c={waiting ? red : ink}>{finished}/{today.length}</T>
        </B>
      )}
      {aims.length > 1 && <B label={more ? "Show one goal" : "Show all goals"} aria-expanded={more} press={() => fold(!more)} style={{ width: 34, height: 44 }}><Icon name={more ? "up" : "down"} size={18} c={soft} /></B>}
    </V>
  );
  return (
    <Paper style={{ paddingLeft: 4, paddingRight: brief ? 4 : 0 }}>
      {!list.length && <V style={row}><T n={13} bold c={red} style={{ flex: 1, paddingLeft: 6 }}>Every goal is done!</T>{extra}</V>}
      {list.map((aim, i) => {
        // Building is paid for in one go, so that goal shows the savings.
        const saving = !!next && aim.to === "floors" && aim.need === n + 1 && aim.need > 2 && /^Build/.test(aim.title);
        return (
          <V key={aim.id} style={{ ...row, gap: 4, minHeight: 44, ...(i > 0 && { borderTopWidth: 1.5, borderColor: "#4a242022", paddingRight: 4 }) }}>
            <B label={"Goal: " + aim.title + ". Show me where"} press={() => go(aim.to)} style={{ ...row, gap: 6, flex: 1, justifyContent: "flex-start", minHeight: 44, paddingLeft: 2 }}>
              {typeof aim.to === "number" ? <FloorSign kind={aim.to} size={big ? 28 : 24} /> : <Sign name={goalSigns[aim.to] || aim.to} size={big ? 28 : 24} />}
              <V style={{ flex: 1, gap: 2 }}>
                <T n={13} bold={aim.done} lines={2} style={{ lineHeight: big ? 18 : 15 }}>{aim.title}</T>
                {!aim.done && <Bar label={aim.title} value={saving ? g.cash / next[1] : aim.have / aim.need} color={gold} style={{ height: 6 }} />}
              </V>
            </B>
            {aim.done ? <Button title="Collect" sub={fmt(aim.reward)} press={() => claim(aim.id)} label={"Collect " + fmt(aim.reward) + " for " + aim.title} style={{ minHeight: 40, paddingHorizontal: 8, paddingVertical: 0, ...(i > 0 && { marginRight: 4, marginVertical: 3 }) }} /> : !saving && <T n={12} c={soft} style={{ paddingRight: 4 }}>{fmt(aim.have)}/{fmt(aim.need)}</T>}
            {i === 0 && extra}
          </V>
        );
      })}
      {all && done > 1 && <Button title="Collect all" press={collect} style={{ marginRight: 4, marginBottom: 4 }} />}
    </Paper>
  );
}
export function Today({ g, act }) {
  const list = game.requests(g);
  return (
    <V style={{ gap: 10 }}>
      <T n={14}>Three small requests, new every morning. Finish all three and <T n={14} bold>your prices go up 1% for good</T>. If you miss a day, nothing is lost.</T>
      {list.map((t, i) => (
        <V key={i} style={{ ...card, gap: 7 }}>
          <V style={row}>
            <T bold style={{ flex: 1 }}>{t.title}</T>
            {t.paid ? <Sign name="star" size={28} /> : <T n={14} c={soft}>{fmt(t.have)}/{fmt(t.need)}</T>}
          </V>
          {!t.paid && <Bar label={t.title} value={t.have / t.need} color={gold} />}
          {t.paid ? <T n={14} c={teal}>Done. Thank you!</T> : <Button title={t.done ? "Collect " + fmt(t.reward) : "Worth " + fmt(t.reward)} on={t.done} press={() => act.finish(i)} label={(t.done ? "Collect " : "Worth ") + fmt(t.reward) + " for " + t.title} />}
        </V>
      ))}
      <T n={14} c={soft} style={{ textAlign: "center" }}>{g.days ? g.days + (g.days > 1 ? " days" : " day") + " finished. Prices are up " + Math.min(50, g.days) + "%." + (g.days >= 50 ? " That is the most they can go." : "") : "No days finished yet."}</T>
    </V>
  );
}
const Crown = ({ has, children }) => <V style={{ ...row, gap: 6 }}><Sign name="star" size={20} fade={!has} /><T n={13} c={has ? teal : soft} style={{ flex: 1 }}>{children}</T></V>;
export function Houses({ g, act }) {
  return (
    <V style={{ gap: 12 }}>
      <T n={14}>The sky whale carries you between your teahouses. <T n={14} bold>They all keep earning while you are elsewhere.</T> Teas, helpers and friendships come with you. Coins, floors and side rooms stay where they are.</T>
      {places.map((p, h) => {
        const here = g.house === h, can = game.canTravel(g, h), levels = game.levelsIn(g, h), floors = game.openIn(g, h), there = levels.length > 0, all = floors >= game.FLOORS;
        return (
          <V key={h} style={{ ...card, gap: 8, ...(here && { backgroundColor: "#ffdd9c" }) }}>
            <V style={row}>
              <Tile size={66} dim={!can}><Sign name={"house" + h} size={54} fade={!can} /></Tile>
              <V style={{ flex: 1, gap: 1 }}>
                <T n={13} c={red} bold>{here ? "You are here" : p.land}</T>
                <T bold n={18}>{p.name}</T>
                {there && <T n={13} c={soft}>{floors} of {game.FLOORS} floors, {fmt(game.income(game.within(g, h)))} a second</T>}
              </V>
            </V>
            <T n={14}>{p.about}{h ? " It has " + p.sides.length + " side rooms, a new ingredient and four new guests." : ""}</T>
            {there && (
              <V style={{ gap: 3 }}>
                <Crown has={all}>{all ? "All ten floors built. Prices are 50% higher everywhere" : "Build all ten floors for 50% higher prices everywhere"}</Crown>
                <Crown has={all && levels.every((l) => l >= 50)}>{all && levels.every((l) => l >= 50) ? "Every floor is level 50 or more. Another 50%" : "Bring every floor to level 50 for another 50%"}</Crown>
              </V>
            )}
            {!here && (can ? <Button title={there ? "Travel there" : "Open this teahouse"} press={() => act.travel(h)} label={(there ? "Travel to " : "Open ") + p.name} />
              : <V style={{ ...row, gap: 6 }}><Sign name="lock" size={20} /><T n={14} c={soft} style={{ flex: 1 }}>Build the {places[h - 1].rooms[game.FLOORS - 1][0]} at {places[h - 1].name} to go here</T></V>)}
          </V>
        );
      })}
    </V>
  );
}
export const Hearts = ({ g, k }) => {
  const n = game.friend(g, k), from = n ? BEFRIEND[n - 1] : 0, held = game.asks(g, k) && g.hearts[k] >= BEFRIEND[3];
  return (
    <V style={{ ...row, gap: 3 }} accessible accessibilityLabel={n + " of 5 hearts"}>
      {BEFRIEND.map((_, h) => <Icon key={h} name="heart" size={17} solid={h < n} c={h < n ? red : "#b4917a"} />)}
      {n < 5 && !held && <Bar label={"Next heart with " + guests[k][0]} style={{ flex: 1, marginLeft: 6 }} color={red} value={(g.hearts[k] - from) / (BEFRIEND[n] - from)} />}
    </V>
  );
};
// What helps on the shelf, in words.
const giftText = (k) => gifts[keepsakes[k][1]][1](percent(gifts[keepsakes[k][1]][0]));
export function Shelf({ g, pick }) {
  const owned = keepsakes.flatMap((_, k) => (game.friend(g, k) === 5 ? [k] : []));
  // Nothing to show until somebody has given you something.
  if (!owned.length) return null;
  return (
    <V style={{ ...card, gap: 8, marginBottom: 10 }}>
      <V style={row}>
        <Sign name="gift" size={30} />
        <T n={14} style={{ flex: 1 }}><T n={14} bold>Keepsake shelf. </T>Show up to three. Each one helps while it is here.</T>
      </V>
      <V style={row}>
        {[0, 1, 2].map((i) => {
          const k = g.shown[i];
          return k == null ? <V key={i} style={{ ...mid, flex: 1, minHeight: 64, borderRadius: 7, borderWidth: 1.5, borderStyle: "dashed", borderColor: "#a58b78" }}><T n={12} c={soft}>Empty</T></V>
            : <B key={i} label={keepsakes[k][0] + ", from " + guests[k][0]} press={() => pick(k)} style={{ flex: 1, minHeight: 64, borderRadius: 7, borderWidth: 1.5, borderColor: ink, backgroundColor: "#ffe6b4", padding: 3 }}><Keep kind={keepsakes[k][2]} size={32} /><T n={11} lines={2} style={{ textAlign: "center" }}>{keepsakes[k][0]}</T></B>;
        })}
      </V>
    </V>
  );
}
function favorText(k) {
  const [kind, which, level] = wishes[k], home = places[0];
  if (kind === "tea") return "Pour " + blends[guests[k][3]] + " for the whole house";
  return kind === "floor" ? "Bring the " + home.rooms[which][0] + " to level " + level : "Bring the " + home.sides[which][0] + ", a side room of the " + home.rooms[home.sides[which][1]][0] + ", to level " + level;
}
export function Friend({ g, k, act, back }) {
  const [name, what, , fave, says] = guests[k], n = game.friend(g, k), found = g.known.includes(fave), [thing, , look] = keepsakes[k], up = g.shown.includes(k), asks = game.asks(g, k), can = asks && game.granted(g, k);
  return (
    <V style={{ gap: 12 }}>
      <V style={row}>
        <Face kind={k} size={84} />
        <V style={{ flex: 1, gap: 4 }}>
          <T n={14} c={soft}>{what}</T>
          <T n={15}>“{says}”</T>
          <Hearts g={g} k={k} />
        </V>
      </V>
      <GuestVisit g={g} k={k} act={act}/>
      {n > 0 && <V style={{ ...row, gap: 6 }}><Cup id={fave} size={34} mystery={!found} /><T n={14} c={teal} style={{ flex: 1 }}>{g.tea === fave ? "Loves " + blends[fave] + ", and you are pouring it. Hearts fill three times as fast." : "Favorite tea: " + blends[fave] + (found ? "" : ". You have not found it yet")}</T></V>}
      {asks && (
        <V style={{ ...card, gap: 8, backgroundColor: "#ffe0c8" }}>
          <T bold c={red}>{name} asks a favor</T>
          <T n={14}>{favorText(k)}{wishes[k][0] !== "tea" && g.house ? ". It is at " + places[0].name : ""}.</T>
          <Button title={can ? "It is done" : "Not done yet"} sub={can ? "They thank you with " + fmt(game.favorPrize(g)) : "It opens the way to the last two hearts"} on={can} press={() => act.favor(k)} />
          {!can && wishes[k][0] === "tea" && found && <Button quiet title={"Pour " + blends[fave]} press={() => act.pour(fave)} />}
        </V>
      )}
      <V style={{ gap: 8 }}>
        <Head>Their story</Head>
        {tales[k].map((part, i) => {
          const at = [1, 3, 5][i];
          return n >= at ? <T key={i} n={15}>{part}</T> : <V key={i} style={{ ...row, gap: 6 }}><Sign name="lock" size={18} fade /><T n={14} c={soft}>They will tell you more at {at === 1 ? "one heart" : at === 3 ? "three hearts" : "five hearts"}</T></V>;
        })}
      </V>
      <V style={{ ...row, ...card }}>
        <Tile size={52} dim={n < 5}>{n < 5 ? <Sign name="gift" size={36} fade /> : <Keep kind={look} size={40} />}</Tile>
        <V style={{ flex: 1, gap: 2 }}>
          <T bold c={n < 5 ? soft : ink}>{n < 5 ? "A keepsake" : thing}</T>
          <T n={13} c={n < 5 ? soft : teal}>{n < 5 ? "They will leave you one at five hearts" : giftText(k) + (up ? "" : " while it is on your shelf")}</T>
        </V>
        {n === 5 && <Button quiet={up} title={up ? "Take down" : "Show it"} on={up || g.shown.length < game.SHELF} press={() => act.show(k)} label={(up ? "Take down " : "Show ") + thing} />}
      </V>
      {n === 5 && !up && g.shown.length >= game.SHELF && <T n={13} c={soft}>Your shelf is full. Take something down first.</T>}
      <Button quiet title="Back to all guests" press={back} />
    </V>
  );
}
// A colored label for the tradition a card comes from.
const Tradition = ({ kind }) => <V style={{ alignSelf: "flex-start", borderRadius: 5, paddingHorizontal: 7, paddingVertical: 1, backgroundColor: traditions[kind][1] }}><T n={13} bold c="#fff6de">{traditions[kind][0]}</T></V>;
export function Culture({ g, pick }) {
  const found = game.found(g), fresh = game.unread(g);
  return (
    <V style={{ gap: 10 }}>
      <T n={14}>These teahouses are made up, but every idea on these cards is real. <T n={14} bold>Fully repair a floor to find its card.</T></T>
      {places.map((p, h) => {
        const all = cards.flatMap((c, id) => (c.house === h ? [id] : [])), there = game.levelsIn(g, h).length > 0;
        if(!all.length)return null;
        return (
          <V key={h}>
            <Head note={there ? null : all.length + " cards wait here. " + (game.canTravel(g, h) ? "The sky whale can take you." : "You can travel here later on.")}>{p.name}</Head>
            {there && all.map((id) => {
              const c = cards[id], floor = p.rooms[c.floor][0];
              if (!found.includes(id)) return (
                <V key={id} style={{ ...row, minHeight: 58, borderTopWidth: 1.5, borderColor: "#4a242022" }}>
                  <Tile size={46} dim><Custom kind={id} size={36} fade /></Tile>
                  <T n={14} c={soft} style={{ flex: 1 }}>Bring the {floor} to level {game.MENDED} to find this card</T>
                </V>
              );
              return (
                <B key={id} label={c.title + (fresh.includes(id) ? ", new" : "")} press={() => pick(id)} style={{ ...row, justifyContent: "flex-start", minHeight: 58, borderTopWidth: 1.5, borderColor: "#4a242022" }}>
                  <Tile size={46}><Custom kind={id} size={38} /></Tile>
                  <V style={{ flex: 1 }}><T bold>{c.title}</T><T n={13} c={soft}>{c.word}</T></V>
                  {fresh.includes(id) && <T n={13} bold c={red}>New</T>}
                  <Icon name="next" size={20} c={soft} />
                </B>
              );
            })}
          </V>
        );
      })}
    </V>
  );
}
export function Card({ g, id, act, pick, back }) {
  const c = cards[id], found = game.found(g), at = found.indexOf(id), near = (n) => found[(at + n + found.length) % found.length];
  useEffect(() => act.read(id), [id]);
  return (
    <V style={{ gap: 11 }}>
      <V style={row}>
        <Tile size={92}><Custom kind={id} size={78} /></Tile>
        <V style={{ flex: 1, gap: 3 }}>
          <T n={20} bold accessibilityRole="header">{c.title}</T>
          <T n={16} c={red}>{c.word}{c.script ? "  " + c.script : ""}</T>
          {!!c.say && <T n={13} c={soft}>Say “{c.say}”</T>}
          <Tradition kind={c.kind} />
        </V>
      </V>
      <T n={16}>{c.text}</T>
      {!!c.also && <V style={{ ...card, gap: 2 }}><T n={14} bold c={teal}>Good to know</T><T n={14}>{c.also}</T></V>}
      <B accessibilityRole="link" label={"Read more at " + c.from + ". Opens your browser"} press={() => Linking.openURL(c.url).catch(() => {})} style={{ minHeight: 44, alignItems: "flex-start" }}>
        <T n={14} c={teal} style={{ textDecorationLine: "underline" }}>Read more: {c.from}</T>
      </B>
      <V style={row}>
        <Button quiet title="All cards" press={back} style={{ flex: 1 }} />
        {found.length > 1 && <Button quiet title="Next card" press={() => pick(near(1))} style={{ flex: 1 }} />}
      </V>
    </V>
  );
}
