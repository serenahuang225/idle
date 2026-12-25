import { useEffect, useState } from "react";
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
  return () => wake(true);
}
