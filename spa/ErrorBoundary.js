import React from "react";
import { View, Text, Pressable } from "react-native";

// Remounting the game reloads the last save, so "Try again" loses no progress.
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const text = { fontFamily: "Medium", color: "#15483d", textAlign: "center" };
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          padding: 24,
          backgroundColor: "#b5e6c5",
        }}
      >
        <Text style={{ ...text, fontSize: 24 }}>Something went wrong</Text>
        <Text style={{ ...text, fontSize: 16 }}>
          Your last save is still on this device.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => this.setState({ failed: false })}
          style={{
            backgroundColor: "#ffbb55",
            borderColor: "#15483d",
            borderWidth: 2,
            borderBottomWidth: 5,
            borderRadius: 21,
            paddingHorizontal: 22,
            paddingVertical: 12,
          }}
        >
          <Text style={{ ...text, fontSize: 18 }}>Try again</Text>
        </Pressable>
      </View>
    );
  }
}
