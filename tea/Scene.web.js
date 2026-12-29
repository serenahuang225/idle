import React, { useEffect, useMemo, useRef } from "react";
import html from "./room";
// The page reads `house` as it starts, so another teahouse needs a new page.
export default function Scene({ house = 0, design, onMessage, handle }) {
  const page = useMemo(() => html.replace("<body>", "<body><script>window.house=" + house + "</script>"), [house]);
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
      srcDoc={page}
      onLoad={() => latest.current.show()}
      style={{ border: 0, width: "100%", height: "100%", display: "block" }}
    />
  );
}
