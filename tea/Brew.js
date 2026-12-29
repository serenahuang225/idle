// Making tea by hand for an honored guest: pour, whisk, then stop it at the
// right moment. It can't go wrong. Doing it well only earns more.
import React, { useEffect, useRef, useState } from "react";
import { PanResponder, View as V, useWindowDimensions } from "react-native";
import Svg, { ClipPath, Defs, Ellipse, G, Path, Rect } from "react-native-svg";
import { B, Bar, Button, Dialog, T, gold, ink, mid, red, row, soft, teal } from "./ui";
import { Sign } from "./icons";
const { blends, leaves, pairs } = require("./content");
const mix = (a, b) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join("");
const steps = [["Pour", "Hold the button. Let go when the tea reaches the gold line."], ["Whisk", "Rub back and forth across the bowl until it foams."], ["Wait for it", "Tap when the marker is over the gold."]];
const FULL = 0.72, STROKES = 14, TIME = 7;
const words = ["Drinkable", "Good", "Perfect"];
// Calls `fn` with the seconds since the last frame while `on` is true.
function useFrames(on, fn) {
  const run = useRef(fn);
  run.current = fn;
  useEffect(() => {
    if (!on) return;
    let id, last = 0;
    const loop = (now) => {
      if (last) run.current(Math.min(0.05, (now - last) / 1000));
      last = now;
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [on]);
}
function Bowl({ level, tea, foam, pouring, whisk, size }) {
  const y = 128 - level * 92;
  return (
    <Svg width={240 * size} height={176 * size} viewBox="0 0 240 176" strokeLinecap="round" strokeLinejoin="round">
      <Defs><ClipPath id="bowl"><Path d="M30 40C34 106 66 134 120 134s86-28 90-94z" /></ClipPath></Defs>
      <Path d="M84 146h72l8 14H76z" fill="#8a4a35" stroke={ink} strokeWidth={4} />
      <Path d="M30 40C34 106 66 134 120 134s86-28 90-94z" fill="#fff6e2" />
      <G clipPath="url(#bowl)">
        <Rect x={20} y={y} width={200} height={140} fill={tea} />
        <Ellipse cx={120} cy={y} rx={96} ry={7} fill="#ffffff55" />
        {foam > 0 && Array.from({ length: 15 }, (_, i) => <Ellipse key={i} cx={34 + i * 12.4} cy={y + 2 + 4 * Math.sin(i * 2.3)} rx={10 * foam} ry={(6 + 3 * Math.sin(i * 1.7)) * foam} fill={i % 2 ? "#fffaf0" : "#f4f0cf"} />)}
      </G>
      {pouring && <Rect x={114} y={0} width={11} height={y + 4} rx={5} fill={tea} stroke={ink} strokeWidth={2} />}
      {whisk != null && (
        <G transform={`translate(${120 + whisk * 58} ${y - 6}) rotate(${whisk * 12})`}>
          <Path d="M-6 -44h12v26h-12z" fill="#d9b072" stroke={ink} strokeWidth={3} />
          <Path d="M-8 -18h16l7 34h-30z" fill="#ecd09a" stroke={ink} strokeWidth={3} />
          <Path d="M-5 -14l-4 28M0 -14v29M5 -14l4 28" fill="none" stroke={ink} strokeWidth={1.8} />
        </G>
      )}
      <Path d="M30 40C34 106 66 134 120 134s86-28 90-94z" fill="none" stroke={ink} strokeWidth={5} />
      <Path d="M40 78c50 16 110 16 160 0" fill="none" stroke="#2f7d8033" strokeWidth={5} />
      {whisk == null && level < 1 && foam === 0 && <Path d="M46 62h148" stroke={gold} strokeWidth={4} strokeDasharray="10 7" />}
    </Svg>
  );
}
export default function Brew({ blend, name, still, play, done, helper, cancel }) {
  const [step, go] = useState(0), [level, fill] = useState(0), [pouring, pour] = useState(false), [foam, froth] = useState(0), [hand, move] = useState(0), [left, wait] = useState(TIME), [mark, swing] = useState(0), [scores, add] = useState([]);
  const at = useRef({ level: 0, hits: 0, way: 0, x: 0, mark: 0, t: 0, left: TIME, ended: -1 }), box = useRef(240);
  const [a, b] = pairs[blend] || [0, 5], tea = mix(leaves[a][2], leaves[b][2]);
  // Each step gives 0, 1 or 2. Ending one twice does nothing.
  function end(score) {
    if (at.current.ended >= step) return;
    at.current.ended = step;
    pour(false);
    play(score === 2 ? "chime" : "tap");
    add((s) => [...s, score]);
    setTimeout(() => go((n) => n + 1), still ? 250 : 650);
  }
  // A phone held sideways has room for the bowl and the buttons, and little else.
  const short = useWindowDimensions().height < 520;
  const over = step > 2, busy = scores.length > step;
  useFrames(step === 0 && pouring, (dt) => {
    fill((at.current.level = Math.min(1, at.current.level + dt * 0.36)));
    if (at.current.level >= 1) end(0);
  });
  useFrames(step === 1 && !busy, (dt) => {
    const s = at.current;
    // The clock starts with the first stroke.
    if (s.hits) wait((s.left = Math.max(0, s.left - dt)));
    if (s.left <= 0) end(s.hits >= STROKES * 0.6 ? 1 : 0);
  });
  useFrames(step === 2 && !busy, (dt) => {
    at.current.t += dt * (still ? 0.42 : 0.62);
    const u = at.current.t % 2;
    swing((at.current.mark = u < 1 ? u : 2 - u));
  });
  const letGo = () => { if (step || busy || !at.current.level) return; const off = Math.abs(at.current.level - FULL); end(off < 0.05 ? 2 : off < 0.14 ? 1 : 0); };
  function stroke() {
    const s = at.current;
    if (step !== 1 || s.ended >= 1) return;
    s.hits++;
    froth(Math.min(1, s.hits / STROKES));
    if (s.hits % 3 === 1) play("whisk");
    if (s.hits >= STROKES) end(s.left > TIME * 0.2 ? 2 : 1);
  }
  const rub = useRef(stroke);
  rub.current = stroke;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: () => { at.current.x = 0; at.current.way = 0; },
    onPanResponderMove: (_, d) => {
      const s = at.current, dx = d.dx - s.x;
      if (Math.abs(dx) < 16) return;
      const way = Math.sign(dx);
      if (way !== s.way) rub.current();
      s.way = way;
      s.x = d.dx;
      move((h) => Math.max(-1, Math.min(1, h + (dx / box.current) * 2.4)));
    },
    // Tapping works too, for anyone who can't rub.
    onPanResponderRelease: (_, d) => { if (Math.abs(d.dx) < 8) { rub.current(); move((h) => (h > 0 ? -0.6 : 0.6)); } },
  })).current;
  const sum = scores.reduce((x, y) => x + y, 0), score = sum >= 5 ? 3 : sum >= 3 ? 2 : 1;
  return (
    <Dialog title={over ? words[score - 1] + " tea" : steps[step][0]}>
      {(!short || over) && <V style={{ ...row, justifyContent: "center", gap: 6 }} accessible accessibilityLabel={"Step " + Math.min(3, step + 1) + " of 3"}>
        {steps.map((s, i) => <Sign key={s[0]} name="star" size={26} fade={!(scores[i] > 0)} />)}
      </V>}
      <V {...(step === 1 ? pan.panHandlers : {})} onLayout={(e) => (box.current = e.nativeEvent.layout.width || 240)} style={[mid, { cursor: step === 1 ? "grab" : undefined, userSelect: "none", touchAction: step === 1 ? "none" : undefined }]}>
        <Bowl size={short ? 0.5 : 1} level={step ? Math.max(0.6, Math.min(0.85, level)) : level} tea={tea} foam={foam} pouring={pouring && step === 0} whisk={step === 1 ? hand : null} />
      </V>
      {over ? (
        <>
          <T n={16} style={{ textAlign: "center" }}>{[name + " drinks it slowly, being polite.", name + " closes their eyes for a moment.", name + " has stopped talking. That is the best sign there is."][score - 1]}</T>
          <Button title="Serve it" sub={score > 1 ? "+" + (score - 1) * 25 + "% for making it well" : undefined} press={() => done(score)} />
        </>
      ) : (
        <>
          <T n={15} style={{ textAlign: "center", minHeight: short ? 0 : 40 }}>{steps[step][1]}</T>
          {step === 0 && (
            <B label="Hold to pour" onPressIn={() => { if (!busy) { pour(true); play("pour"); } }} onPressOut={letGo} press={() => {}} style={{ minHeight: 58, borderRadius: 8, borderWidth: 2, borderColor: ink, backgroundColor: red, boxShadow: "0 3px 0 #5f1b1c, inset 0 0 0 2px #e3b04e88", userSelect: "none", touchAction: "none" }}><T bold n={17} c="#fff6de">Hold to pour</T></B>
          )}
          {step === 1 && <V style={{ gap: 8, minHeight: 58, justifyContent: "center" }}><Bar label="Foam" value={foam} color={gold} /><Bar label="Time left" value={left / TIME} color={teal} style={{ height: 6 }} /></V>}
          {step === 2 && (
            <V style={{ gap: 10 }}>
              <V style={{ height: 26, borderRadius: 6, borderWidth: 2, borderColor: ink, overflow: "hidden", backgroundColor: "#e9d3a4" }}>
                <V style={{ position: "absolute", left: "54%", width: "26%", top: 0, bottom: 0, backgroundColor: "#f0cf8c" }} />
                <V style={{ position: "absolute", left: "61%", width: "12%", top: 0, bottom: 0, backgroundColor: gold }} />
                <V style={{ position: "absolute", left: mark * 97 + "%", width: "3%", top: 0, bottom: 0, backgroundColor: red }} />
              </V>
              <Button title="Now!" press={() => { const off = Math.abs(at.current.mark - 0.67); end(off < 0.065 ? 2 : off < 0.14 ? 1 : 0); }} />
            </V>
          )}
          <V style={{ ...row, justifyContent: "center" }}>
            <Button quiet title="Let a helper finish" press={helper} style={{ flexGrow: 1, paddingHorizontal: 8 }} />
            <Button quiet title="Not yet" press={cancel} style={{ paddingHorizontal: 10 }} />
          </V>
        </>
      )}
      {!over && !short && <T n={13} c={soft} style={{ textAlign: "center" }}>{blends[blend] ? "Making " + blends[blend] : "Making plain tea"} for {name}</T>}
    </Dialog>
  );
}
