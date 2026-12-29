import React from "react";
import { ScrollView, View as V, useWindowDimensions } from "react-native";
import { Button, Face, Paper, T, red, useBig } from "./ui";

// Guests squeezed together, running off both sides of the screen.
function Crowd({ from, size }) {
  const { width } = useWindowDimensions(), n = Math.ceil(width / (size - 6)) + 1;
  return (
    <V style={{ flexDirection: "row", justifyContent: "center" }}>
      {Array.from({ length: n }, (_, i) => (
        <V key={i} style={{ marginHorizontal: -3, transform: [{ rotate: ((i * 5 + from) % 7) - 3 + "deg" }, { translateY: ((i * 3 + from) % 5) * 3 - 6 }] }}>
          <Face kind={(from + i * 3) % 26} size={size} />
        </V>
      ))}
    </V>
  );
}
function Full({ retry }) {
  const { height } = useWindowDimensions(), size = useBig() ? 92 : 62, rows = Math.max(1, Math.round((height - 330) / 2 / (size + 2)));
  const crowd = (from) => <V aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ gap: 2 }}>{Array.from({ length: rows }, (_, i) => <Crowd key={i} from={from + i * 7} size={size} />)}</V>;
  return (
    <V style={{ flex: 1, overflow: "hidden", backgroundColor: "#3b2c55" }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", gap: 20, paddingVertical: 24, overflow: "hidden" }}>
        {crowd(1)}
        <Paper role="alert" style={{ alignSelf: "center", width: "86%", maxWidth: 460, padding: 20, gap: 12 }}>
          <T n={27} bold c={red} accessibilityRole="header" style={{ textAlign: "center" }}>Too many guests!</T>
          <T n={16} style={{ textAlign: "center" }}>Everyone tried to squeeze in at once, and the teahouse had to shut its doors.</T>
          <T n={16} bold style={{ textAlign: "center" }}>Your last save is still on this device.</T>
          <Button title="Open the doors again" press={retry} />
        </Paper>
        {crowd(4)}
      </ScrollView>
    </V>
  );
}
// Remounting the game reloads the last save, so opening again loses no progress.
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }
  render() {
    return this.state.failed ? <Full retry={() => this.setState({ failed: false })} /> : this.props.children;
  }
}
