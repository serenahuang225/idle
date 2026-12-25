import React, { useEffect, useRef, useState } from "react";
import { WebView } from "react-native-webview";
import html from "./room";
const source = { html };
export default function Scene({ design, onMessage, handle }) {
  const ref = useRef();
  // The system can kill the WebView to free memory. A new key replaces it.
  const [view, replace] = useState(0);
  const recover = () => replace((n) => n + 1);
  const data = JSON.stringify(design);
  const show = () =>
    ref.current?.injectJavaScript("window.pulse?.(" + data + ");true;");
  useEffect(show, [data]);
  if (handle) handle.current = { snap: () => ref.current?.injectJavaScript("window.snap?.();true;") };
  return (
    <WebView
      key={view}
      ref={ref}
      source={source}
      onMessage={(e) => {
        const msg = JSON.parse(e.nativeEvent.data);
        if (msg.type === "ready") show();
        else onMessage(msg);
      }}
      onContentProcessDidTerminate={recover}
      onRenderProcessGone={recover}
      originWhitelist={["*"]}
      scrollEnabled={false}
      style={{ backgroundColor: "transparent", flex: 1 }}
    />
  );
}
