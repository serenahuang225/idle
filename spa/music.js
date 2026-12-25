import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
const tracks = [
  require("./sounds/music-0.m4a"),
  require("./sounds/music-1.m4a"),
  require("./sounds/music-2.m4a"),
  require("./sounds/music-3.m4a"),
  require("./sounds/music-4.m4a"),
  require("./sounds/music-5.m4a"),
  require("./sounds/music-6.m4a"),
  require("./sounds/music-7.m4a"),
];
const places = {
  water: require("./sounds/water.m4a"),
  wind: require("./sounds/wind.m4a"),
  steam: require("./sounds/steam.m4a"),
  birds: require("./sounds/birds.m4a"),
  crickets: require("./sounds/crickets.m4a"),
};
// The sounds around the spa. Returns a function that takes how loud each one
// should be, from 0 to 1, which the map sends as the player looks around.
export function useNature(on, awake) {
  const players = {
    water: useAudioPlayer(places.water),
    wind: useAudioPlayer(places.wind),
    steam: useAudioPlayer(places.steam),
    birds: useAudioPlayer(places.birds),
    crickets: useAudioPlayer(places.crickets),
  };
  const levels = useRef({}),
    running = useRef({}),
    live = useRef(false);
  live.current = on && awake;
  function mix() {
    for (const [name, player] of Object.entries(players)) {
      const level = levels.current[name] || 0;
      player.loop = true;
      player.volume = level;
      // Start each one when it's first heard. After that only its volume changes,
      // until everything stops.
      const go = live.current && (level > 0 || !!running.current[name]);
      if (go === !!running.current[name]) continue;
      running.current[name] = go;
      if (go) player.play();
      else player.pause();
    }
  }
  useEffect(mix, [on, awake]);
  return (next) => {
    levels.current = next;
    mix();
  };
}
// Loops the resort's tune quietly. Browsers only allow sound after a touch, so
// the returned function must be called from one. The map is a separate page
// there, so its taps have to be passed on.
export default function useMusic(place, on) {
  const [awake, wake] = useState(Platform.OS !== "web");
  const player = useAudioPlayer(tracks[place]);
  useEffect(() => {
    // Leaves the player's own music or podcast running.
    setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: "mixWithOthers",
    }).catch(() => {});
    if (Platform.OS !== "web") return;
    const touch = () => wake(true);
    window.addEventListener("pointerup", touch, { once: true });
    return () => window.removeEventListener("pointerup", touch);
  }, []);
  useEffect(() => {
    player.loop = true;
    player.volume = 0.3;
    if (on && awake) player.play();
    else player.pause();
  }, [player, on, awake]);
  return [() => wake(true), awake];
}
