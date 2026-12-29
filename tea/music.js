import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
// Festivals share a tune. Otherwise each teahouse has its own, in order.
const party = require("./sounds/festival.m4a");
const tracks = [require("./sounds/evening.m4a"), require("./sounds/winter.m4a"), require("./sounds/islands.m4a"), require("./sounds/spirits.m4a")];
// What each place sounds like under its tune: a stream, a fire, the sea, the stars.
const places = [require("./sounds/night.m4a"), require("./sounds/hearth.m4a"), require("./sounds/waves.m4a"), require("./sounds/hum.m4a")];
// The bad weather in each. At the Spirit Inn it is stars that fall, so the hum grows instead.
const skies = [require("./sounds/rain.m4a"), require("./sounds/snow.m4a"), require("./sounds/rain.m4a"), null];
const TUNE = 0.32, PLACE = 0.13, SKY = 0.3, STEP = 0.02;
// How the place's own sound changes in bad weather: the stream and the sea drop
// under the rain, and the hum grows. Same order as `skies`.
const UNDER = [0.5, 1, 0.5, 2.4];
// Glides to a volume instead of jumping, and rests at zero.
function useLoop(source, level) {
  const player = useAudioPlayer(source), now = useRef(0);
  useEffect(() => {
    if (!source) return;
    player.loop = true;
    player.volume = now.current = 0;
  }, [player]);
  useEffect(() => {
    if (!source) return;
    if (level > 0) player.play();
    // Off means off at once: silence is never made to wait.
    else if (level < 0) { now.current = 0; player.volume = 0; return player.pause(); }
    const id = setInterval(() => {
      const gap = level - now.current;
      now.current = Math.abs(gap) <= STEP ? level : now.current + Math.sign(gap) * STEP;
      player.volume = now.current;
      if (now.current !== level) return;
      clearInterval(id);
      if (!level) player.pause();
    }, 90);
    return () => clearInterval(id);
  }, [player, level]);
}
// Browsers only allow sound after a touch, so the returned function must be
// called from one. The tower is a separate page there and passes its taps on.
// `weather` softens the tune under rain or snow. `hush` holds it back until the
// first lantern is lit.
export default function useMusic(house, festival, on, weather, hush) {
  const [awake, wake] = useState(Platform.OS !== "web");
  const playing = on && awake;
  useLoop(festival ? party : tracks[house] || tracks[0], !playing ? -1 : hush ? 0 : weather ? TUNE * 0.55 : TUNE);
  useLoop(places[house] || places[0], !playing ? -1 : weather ? PLACE * (UNDER[house] ?? 1) : PLACE);
  useLoop(skies[house] || null, !playing ? -1 : weather ? SKY : 0);
  useEffect(() => {
    // Leaves the player's own music or podcast running.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }).catch(() => {});
    if (Platform.OS !== "web") return;
    const touch = () => wake(true);
    window.addEventListener("pointerup", touch, { once: true });
    return () => window.removeEventListener("pointerup", touch);
  }, []);
  return () => wake(true);
}
