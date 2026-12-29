// Photographs every character for the menus: tea/portraits/<kind>.jpg.
// Name some to redo only those: node scripts/render-tea.mjs wick puddle
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { createServer } from "vite";
const server = await createServer({ server: { port: 5198, strictPort: true }, logLevel: "error" });
await server.listen();
// These ones also get an outline, for the guest book.
const rare = new Set("wick puddle hush pit rattle sable fawnlight flurry pearl tailwind".split(" "));
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const kinds = "ember moth heron pangolin octopus tortoise cricket potling cat badger moss lantern kasa cloud shroom cairn koi pinecone chestnut raindoll stag hare jelly snail owl gourd crane snowlet fir monkey fox hut turtle cub banyan flyfish wick puddle hush pit rattle sable fawnlight flurry pearl tailwind".split(" ");
mkdirSync("tea/portraits", { recursive: true });
const named = process.argv.slice(2), queue = named.length ? named : kinds.slice();
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: 192, height: 192 } });
  for (let kind; (kind = queue.shift()); ) {
    await page.goto("http://localhost:5198/scenes/tea/lab.html?face&t=5.2&cast=" + kind);
    await page.waitForFunction("window.ready");
    writeFileSync("tea/portraits/" + kind + ".jpg", await page.screenshot({ type: "jpeg", quality: 88 }));
    if (!rare.has(kind)) continue;
    await page.goto("http://localhost:5198/scenes/tea/lab.html?face&shade&t=5.2&cast=" + kind);
    await page.waitForFunction("window.ready");
    writeFileSync("tea/portraits/" + kind + "-shade.jpg", await page.screenshot({ type: "jpeg", quality: 88 }));
  }
}));
await browser.close();
await server.close();
