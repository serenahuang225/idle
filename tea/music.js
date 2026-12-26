import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";
// Festivals share a tune. Otherwise each teahouse has its own, in order.
const party = require("./sounds/festival.m4a");
const tracks = [require("./sounds/evening.m4a"), require("./sounds/winter.m4a"), require("./sounds/islands.m4a")];
// Browsers only allow sound after a touch, so the returned function must be
// called from one. The tower is a separate page there and passes its taps on.
export default function useMusic(house, festival, on) {
  const [awake, wake] = useState(Platform.OS !== "web");
  const player = useAudioPlayer(festival ? party : tracks[house] || tracks[0]);
  useEffect(() => {
    // Leaves the player's own music or podcast running.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: "mixWithOthers" }).catch(() => {});
    if (Platform.OS !== "web") return;
    const touch = () => wake(true);
    window.addEventListener("pointerup", touch, { once: true });
    return () => window.removeEventListener("pointerup", touch);
  }, []);
  useEffect(() => {
    player.loop = true;
    player.volume = 0.32;
    if (on && awake) player.play();
    else player.pause();
  }, [player, on, awake]);
  return () => wake(true);
}
