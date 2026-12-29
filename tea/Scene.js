import React, { useEffect, useMemo, useRef, useState } from "react";
import { WebView } from "react-native-webview";
import html from "./room";
// The page reads `house` as it starts, so another teahouse needs a new page.
export default function Scene({ house = 0, design, onMessage, handle }) {
  const source = useMemo(() => ({ html: html.replace("<body>", "<body><script>window.house=" + house + "</script>") }), [house]);
  const ref = useRef();
  // The system can kill the WebView to free memory. A new key replaces it.
  const [view, replace] = useState(0);
  // If it keeps happening, the error screen steps in instead of trying forever.
  const lost = useRef([]);
  const recover = () => {
    const now = Date.now();
    lost.current = [...lost.current.filter((t) => now - t < 60000), now];
    replace((n) => {
      if (lost.current.length > 3) throw new Error("The scene keeps closing");
      return n + 1;
    });
  };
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
