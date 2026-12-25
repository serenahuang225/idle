import React, { useRef, useEffect } from "react";
import html from "./room";
export default function Scene({ pulse, design, onPick, handle }) {
  const ref = useRef();
  const data = JSON.stringify(design);
  // Direct calls for things too frequent for state, such as dragging.
  if (handle)
    handle.current = {
      send: (name, ...args) => ref.current?.contentWindow?.[name]?.(...args),
    };
  function animate() {
    ref.current?.contentWindow?.pulse?.(design);
  }
  useEffect(animate, [pulse, data]);
  useEffect(() => {
    function receive(e) {
      if (
        e.source === ref.current?.contentWindow &&
        Number.isInteger(e.data?.station)
      )
        onPick(e.data.station, e.data);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [onPick]);
  return (
    <iframe
      ref={ref}
      title="Spa retreat"
      srcDoc={html}
      onLoad={animate}
      style={{ border: 0, width: "100%", height: "100%" }}
    />
  );
}
