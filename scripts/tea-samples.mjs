// Regenerate the four phone-sized catalog sheets from the actual meshes and texture atlas.
import { build } from "vite";
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import content from "../tea/content.js";

const [result] = await build({
  logLevel: "warn",
  build: { write: false, lib: { entry: "scenes/tea/samples.mjs", name: "samples", formats: ["iife"] } },
});
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
try {
  for (let house = 0; house < 4; house++) {
    const page = await browser.newPage();
    await page.evaluate((h) => (window.house = h), house);
    await page.addScriptTag({ content: result.output[0].code });
    const url = await page.evaluate((n) => samples.render(n), content.keepsakes.length);
    writeFileSync("tea/samples-" + house + ".png", Buffer.from(url.split(",")[1], "base64"));
    await page.close();
  }
} finally {
  await browser.close();
}
