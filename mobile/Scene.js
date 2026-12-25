import React, { useRef, useEffect } from "react";
import { WebView } from "react-native-webview";
import html from "./room";
const source = { html };
export default function Scene({ pulse, design }) {
  const ref = useRef();
  const data = JSON.stringify(design);
  function animate() {
    ref.current?.injectJavaScript("window.pulse?.(" + data + ");true;");
  }
  useEffect(animate, [pulse, data]);
  return (
    <WebView
      ref={ref}
      source={source}
      onLoadEnd={animate}
      originWhitelist={["*"]}
      scrollEnabled={false}
      style={{ backgroundColor: "transparent", flex: 1 }}
    />
  );
}
