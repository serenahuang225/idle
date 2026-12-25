import React, { useRef, useEffect, useState } from "react";
import { WebView } from "react-native-webview";
import html from "./room";
const source = { html };
export default function Scene({ pulse, design, onPick, handle }) {
  const ref = useRef();
  // The system can kill the WebView to free memory. A new key replaces it.
  const [view, replace] = useState(0);
  const recover = () => replace((n) => n + 1);
  const data = JSON.stringify(design);
  // Direct calls for things too frequent for state, such as dragging.
  if (handle)
    handle.current = {
      send: (name, ...args) =>
        ref.current?.injectJavaScript(
          "window." + name + "?.(" + args.map((a) => JSON.stringify(a)) + ");true;",
        ),
    };
  function animate() {
    ref.current?.injectJavaScript("window.pulse?.(" + data + ");true;");
  }
  useEffect(animate, [pulse, data]);
  return (
    <WebView
      key={view}
      ref={ref}
      source={source}
      onMessage={(e) => {
        const msg = JSON.parse(e.nativeEvent.data);
        onPick(msg.station, msg);
      }}
      onLoadEnd={animate}
      onContentProcessDidTerminate={recover}
      onRenderProcessGone={recover}
      originWhitelist={["*"]}
      scrollEnabled={false}
      style={{ backgroundColor: "transparent", flex: 1 }}
    />
  );
}
