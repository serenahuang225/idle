import React, { useState } from "react";
import { ScrollView, Text, View as V } from "react-native";
import { B, Bar, Button, Icon, Info, Page, Row, T, cream, mid, mint, pine, row, soft } from "./ui";
import { Guest } from "./Moments";
const {
  MOMENTS,
  SEASONAL,
  canTell,
  found,
  guests,
  ingredients,
  monthOf,
  months,
  ornaments,
  playsLeft,
  resorts,
  taleReady,
  teas,
  teaOf,
  treasures,
  weekly,
} = require("./game");
const { aims, chapters, recaps, tales } = require("./story");
const { games, canPlay } = require("./games");
const parts = ["At dawn", "By day", "At sunset", "At night"];
const calendar = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const where = ({ place, part, month }) =>
  place != null ? resorts[place][0] : part != null ? parts[part] : "In " + calendar[month];
const pairOf = teas.map((_, n) => {
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (teaOf(a, b) === n) return [a, b];
});
const Card = ({ children, style }) => (
  <V style={{ padding: 12, gap: 8, borderRadius: 24, backgroundColor: "#ffffffc0", ...style }}>{children}</V>
);
const Words = ({ children }) => (
  <Text style={{ fontFamily: "Medium", fontSize: 15, lineHeight: 21, color: pine }}>{children}</Text>
);
const Cell = ({ icon, name, sub, dim }) => (
  <V style={{ ...mid, width: "31%", paddingVertical: 10, paddingHorizontal: 4, gap: 2, borderRadius: 20, backgroundColor: dim ? "#ffffff70" : "#ffffffc8" }}>
    <Icon name={icon} size={50} dim={dim} />
    <T n={13} bold={!dim}>
      {name}
    </T>
    <T n={12} c={soft}>
      {sub}
    </T>
  </V>
);
const Grid = ({ children }) => (
  <V style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>{children}</V>
);

// The whole story on one page: why we're here, what we know, and what's next.
function Story({ g, read, quest, travel }) {
  const now = Math.min(7, Math.floor(g.pages / 4)),
    lit = Math.floor(g.pages / 4),
    pages = (c) => Math.max(0, Math.min(4, g.pages - c * 4)),
    away = g.highest < now;
  const Pages = ({ c }) => (
    <V style={{ ...row, gap: 6 }}>
      {chapters[c][1].map((lines, k) => (
        <Button
          key={k}
          quiet
          on={k < pages(c)}
          title={k < pages(c) ? "" + (k + 1) : "?"}
          label={k < pages(c) ? "Read page " + (k + 1) + " of " + chapters[c][0] : "Page " + (k + 1) + ", not reached yet"}
          press={() => read({ title: chapters[c][0], lines })}
          style={{ flex: 1, paddingHorizontal: 4, minHeight: 40 }}
        />
      ))}
    </V>
  );
  return (
    <>
      <Card style={{ backgroundColor: "#fff3c9" }}>
        <V style={row}>
          <Icon name="g10" size={64} />
          <V style={{ flex: 1, gap: 3 }}>
            <T bold n={18}>
              {lit < 8 ? "Find Nana Plum" : "Nana Plum is home"}
            </T>
            <Words>{lit < 8 ? "She left eight spas dark. Light a lantern at each one to follow her." : "All eight lanterns are lit."}</Words>
          </V>
        </V>
        <V role="img" aria-label={lit + " of 8 lanterns lit"} style={{ ...row, gap: 4, justifyContent: "center" }}>
          {chapters.map((_, c) => (
            <Icon key={c} name={c < lit ? "lantern" : "unlit"} size={34} />
          ))}
        </V>
      </Card>
      {lit < 8 && (
        <Card>
          <T n={13} c={soft}>
            {"Now • Chapter " + (now + 1) + " • " + resorts[now][0]}
          </T>
          <T bold n={17}>
            {chapters[now][0]}
          </T>
          <Words>{aims[now]}</Words>
          <Pages c={now} />
          {away ? (
            <Button title={"Travel to " + resorts[now][0]} icon="travel" press={travel} />
          ) : (
            <T n={14} bold>
              {"Next: " + quest}
            </T>
          )}
        </Card>
      )}
      {lit > 0 && (
        <Card>
          <T bold>The story so far</T>
          {recaps.slice(0, lit).map((words, c) => (
            <V key={c} style={{ gap: 6, paddingTop: 4 }}>
              <V style={{ ...row, alignItems: "flex-start" }}>
                <Icon name="lantern" size={30} />
                <V style={{ flex: 1 }}>
                  <T n={13} c={soft}>
                    {resorts[c][0]}
                  </T>
                  <Words>{words}</Words>
                </V>
              </V>
              <Pages c={c} />
            </V>
          ))}
        </Card>
      )}
    </>
  );
}
function Friends({ g, read, listen, wide }) {
  return (
    <>
      <Info style={{ textAlign: "center" }}>
        {guests.some((_, k) => canTell(g, k))
          ? "Someone has a story for you today."
          : guests.some((_, k) => taleReady(g, k))
            ? "You've heard today's story. There's another tomorrow."
            : "Help guests, play games with them, and they'll tell you their stories."}
      </Info>
      <Grid>
        {guests.map(([name], k) => (
          <V key={k} style={{ width: wide ? "31%" : "47%", gap: 6 }}>
            <Guest g={g} kind={k} />
            {canTell(g, k) ? (
              <Button title="Listen" label={"Listen to " + name} press={() => listen(k)} />
            ) : null}
            {g.tales[k] > 0 && (
              <V style={{ ...row, justifyContent: "center", gap: 5 }}>
                {tales[k].map((lines, n) =>
                  n < g.tales[k] ? (
                    <B
                      key={n}
                      label={"Read " + name + "'s story, part " + (n + 1)}
                      press={() => read({ title: name, lines })}
                      style={{ width: 30, height: 34, borderRadius: 15, backgroundColor: mint }}
                    >
                      <T n={13}>{n + 1}</T>
                    </B>
                  ) : (
                    <V key={n} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#15483d25" }} />
                  ),
                )}
              </V>
            )}
          </V>
        ))}
      </Grid>
    </>
  );
}
function Finds({ g }) {
  return (
    <>
      <T bold style={{ textAlign: "center" }}>
        {"Treasures " + found(g) + "/" + treasures.length}
      </T>
      <Info style={{ textAlign: "center" }}>
        Play well or finish a resort's event to find one. Each kind adds 1% to every fee.
      </Info>
      <Grid>
        {treasures.map(([name, , , at], k) => (
          <Cell
            key={k}
            icon={"t" + k}
            dim={!g.book[k]}
            name={g.book[k] ? name : "?"}
            sub={g.book[k] > 1 ? "×" + g.book[k] : where(at)}
          />
        ))}
      </Grid>
      <T bold style={{ textAlign: "center", marginTop: 14 }}>
        {"Teas " + g.teas.filter(Boolean).length + "/" + teas.length}
      </T>
      <Grid>
        {teas.map((name, k) => (
          <Cell
            key={k}
            icon="tea"
            dim={!g.teas[k]}
            name={g.teas[k] ? name : "?"}
            sub={g.teas[k] ? pairOf[k].map((i) => ingredients[i]).join(" + ") : "Not made yet"}
          />
        ))}
      </Grid>
    </>
  );
}
function Week({ g, claim, spend }) {
  const { list, claimed, ready } = weekly(g),
    month = monthOf(g.stamp) % 12,
    prize = SEASONAL + month,
    own = g.owned.includes(prize),
    moments = g.month === monthOf(g.stamp) ? g.moments : 0;
  return (
    <>
      <Card>
        <T bold>This week's wishes</T>
        {list.map(({ title, done, target }) => (
          <V key={title} style={{ gap: 4 }}>
            <V style={{ ...row, justifyContent: "space-between" }}>
              <T n={15}>{title}</T>
              <T n={13} c={soft}>
                {done >= target ? "Done ✓" : done + "/" + target}
              </T>
            </V>
            <Bar value={done / target} />
          </V>
        ))}
        {claimed ? (
          <T n={14} c={soft}>
            All done. New wishes on Monday.
          </T>
        ) : (
          <Button title="Collect a decoration ticket" icon="gift" on={ready} press={claim} />
        )}
      </Card>
      <Card>
        <V style={row}>
          <Icon name={"o" + prize} size={64} />
          <V style={{ flex: 1, gap: 3 }}>
            <T n={13} c={soft}>
              {calendar[month]}
            </T>
            <T bold>{months[month]}</T>
            <T n={14} c={soft}>
              {own ? ornaments[prize] + " is yours" : ornaments[prize] + " • " + Math.min(moments, MOMENTS) + "/" + MOMENTS + " kind moments"}
            </T>
          </V>
        </V>
        {!own && <Bar value={moments / MOMENTS} />}
        <Info style={{ paddingVertical: 0 }}>
          Helping guests, playing, reading and earning stars all count. Anything you miss comes back next year, or use a ticket.
        </Info>
      </Card>
      <Card>
        <T bold>{"Decoration tickets: " + g.tickets}</T>
        <Grid>
          {months.map((_, k) => {
            const kind = SEASONAL + k,
              mine = g.owned.includes(kind);
            return (
              <V key={k} style={{ width: "31%" }}>
                <B
                  label={ornaments[kind] + (mine ? ", yours" : ", use a ticket")}
                  disabled={mine || !g.tickets}
                  press={() => spend(kind)}
                  style={{ paddingVertical: 6, borderRadius: 18, backgroundColor: mine ? "#98dfbd70" : "#ffffff90" }}
                >
                  <Icon name={"o" + kind} size={48} dim={!mine && !g.tickets} />
                  <T n={12}>{ornaments[kind]}</T>
                </B>
              </V>
            );
          })}
        </Grid>
      </Card>
    </>
  );
}
// Games to choose from, the longer puzzles first.
export function Games({ g, play, safe, close }) {
  const list = Object.entries(games);
  return (
    <Page title="Games" safe={safe} close={close}>
      <ScrollView contentContainerStyle={{ gap: 10, padding: 12, paddingBottom: safe.bottom + 24, maxWidth: 560, width: "100%", alignSelf: "center" }}>
      <Info style={{ textAlign: "center" }}>
        {playsLeft(g)
          ? "Your next " + playsLeft(g) + " games today earn hearts and treasures."
          : "You've had all of today's gifts. More games are just for fun."}
      </Info>
      {[["Puzzles", true], ["Quick games", undefined]].map(([title, puzzle]) => (
      <Card key={title} style={{ gap: 2 }}>
        <T bold>{title}</T>
        {list.filter(([, x]) => x.puzzle === puzzle).map(([kind, { name, icon, about, stars }]) => (
          <Row
            key={kind}
            icon={icon}
            name={name}
            sub={canPlay(g, kind) ? about : stars ? "Opens at ★ " + stars : "Build the station first"}
            end={
              <Button title="Play" label={"Play " + name} on={canPlay(g, kind)} press={() => play(kind)} />
            }
          />
        ))}
      </Card>
      ))}
      </ScrollView>
    </Page>
  );
}
function Collection(props) {
  return (
    <>
      <Week {...props} />
      <Finds {...props} />
    </>
  );
}
const tabs = { story: "Story", guests: "Guests", finds: "Collection" };
export default function Journal({ g, safe, wide, start = "story", close, home, ...rest }) {
  const [tab, pick] = useState(start);
  const View = { story: Story, guests: Friends, finds: Collection }[tab];
  const marks = {
    guests: guests.some((_, k) => canTell(g, k)),
    finds: weekly(g).ready || g.tickets > 0,
  };
  return (
    <Page title="Story" safe={safe} close={close}>
      <V role="tablist" style={{ ...row, gap: 4, padding: 12, maxWidth: 560, width: "100%", alignSelf: "center" }}>
        {Object.entries(tabs).map(([key, name]) => (
          <B
            key={key}
            label={name + (marks[key] ? ", something new" : "")}
            role="tab"
            aria-selected={tab === key}
            press={() => pick(key)}
            style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: tab === key ? pine : "#ffffffd0" }}
          >
            <T n={14} c={tab === key ? cream : pine}>
              {name}
            </T>
            {marks[key] && (
              <V style={{ position: "absolute", top: 4, right: 10, width: 9, height: 9, borderRadius: 5, backgroundColor: "#ef6a4c" }} />
            )}
          </B>
        ))}
      </V>
      <ScrollView
        key={tab}
        contentContainerStyle={{ gap: 10, padding: 12, paddingTop: 2, paddingBottom: safe.bottom + 24, maxWidth: 560, width: "100%", alignSelf: "center" }}
      >
        <View g={g} wide={wide} {...rest} />
        {tab === "story" && home && (
          <Button quiet title="Visit your bungalow" icon="home" press={home} />
        )}
      </ScrollView>
    </Page>
  );
}
