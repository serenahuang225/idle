import React, { useRef, useEffect } from "react";
import html from "./room";
export default function Scene({ pulse, design }) {
  const ref = useRef();
  const data = JSON.stringify(design);
  function animate() {
    ref.current?.contentWindow?.pulse?.(design);
  }
  useEffect(animate, [pulse, data]);
  return (
    <iframe
      ref={ref}
      title="Bathroom"
      srcDoc={html}
      onLoad={animate}
      style={{ border: 0, width: "100%", height: "100%" }}
    />
  );
}
