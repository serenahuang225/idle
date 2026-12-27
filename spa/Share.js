import React, { useState } from "react";
import { Platform, Share as Sheet, TextInput } from "react-native";
import { Button, Dialog, Info, T, pine, soft } from "./ui";
const { resorts } = require("./game");
const { backup, postcard, read } = require("./codes");
// Hands text to the phone's share sheet, or the clipboard in a browser.
async function pass(message, say) {
  try {
    if (Platform.OS === "web") {
      await navigator.clipboard.writeText(message);
      say("Copied");
    } else await Sheet.share({ message });
  } catch {
    say("Couldn't share that");
  }
}
export async function sharePhoto(image, say) {
  try {
    if (Platform.OS === "web") {
      const a = document.createElement("a");
      a.href = image;
      a.download = "my-spa.jpg";
      a.click();
    } else if (Platform.OS === "ios") await Sheet.share({ url: image });
    else say("Take a screenshot to keep this photo");
  } catch {
    say("Couldn't share that");
  }
}
export default function Share({ g, say, visit, load, close }) {
  const [text, write] = useState(""),
    [sure, ask] = useState(false);
  const code = text ? read(text, Date.now()) : null;
  return (
    <Dialog title="Share and back up">
      <Button title="Send a postcard of this spa" icon="letter" press={() => pass("Come and see my spa in Bubble Bungalow! Paste this in Settings, Share and back up:\n" + postcard(g), say)} />
      <Button quiet title={Platform.OS === "web" ? "Copy a backup of my game" : "Save a backup of my game"} press={() => pass(backup(g), say)} />
      <Info style={{ textAlign: "center" }}>Got a postcard or a backup? Paste it here.</Info>
      <TextInput
        value={text}
        onChangeText={(x) => {
          write(x);
          ask(false);
        }}
        placeholder="Paste a code"
        placeholderTextColor="#5d7a70"
        accessibilityLabel="Paste a code"
        autoCapitalize="none"
        autoCorrect={false}
        style={{ height: 46, borderRadius: 23, paddingHorizontal: 16, backgroundColor: "#ffffffd0", color: pine, fontFamily: "Medium", fontSize: 16 }}
      />
      {text !== "" && !code && (
        <T n={14} c={soft} style={{ textAlign: "center" }}>
          That code doesn't look complete
        </T>
      )}
      {code?.kind === "spa" && (
        <Button title={"Visit their " + resorts[code.g.place][0]} press={() => visit(code.g)} />
      )}
      {code?.kind === "save" && (
        <Button
          title={sure ? "Tap again to replace this game" : "Load this backup"}
          style={sure && { backgroundColor: "#ffc7b5" }}
          press={() => (sure ? load(code.g) : ask(true))}
        />
      )}
      <Button quiet title="Close" press={close} />
    </Dialog>
  );
}
