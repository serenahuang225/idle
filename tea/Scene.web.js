import React, { useEffect, useRef } from "react";
import html from "./room";
export default function Scene({ design, onMessage, handle }) {
  const ref = useRef();
  const latest = useRef();
  const data = JSON.stringify(design);
  const show = () => ref.current?.contentWindow?.pulse?.(JSON.parse(data));
  latest.current = { show, onMessage };
  useEffect(show, [data]);
  if (handle) handle.current = { snap: () => ref.current?.contentWindow?.snap?.() };
  useEffect(() => {
    function receive(e) {
      if (e.source !== ref.current?.contentWindow || !e.data?.tea) return;
      if (e.data.type === "ready") latest.current.show();
      else latest.current.onMessage(e.data);
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  return (
    <iframe
      ref={ref}
      title="Teahouse tower"
      srcDoc={html}
      onLoad={() => latest.current.show()}
      style={{ border: 0, width: "100%", height: "100%", display: "block" }}
    />
  );
}
