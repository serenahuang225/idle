// Renders every icon and portrait to spa/icons/ and lists them in spa/icons.js.
import { mkdirSync, writeFileSync } from "node:fs";
import { build } from "vite";
import { chromium } from "playwright";
const [result] = await build({
  logLevel: "warn",
  build: { write: false, lib: { entry: "scenes/spa/icons.js", name: "icons", formats: ["iife"] } },
});
mkdirSync("spa/icons", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.setContent("<body></body>");
  await page.addScriptTag({ content: result.output[0].code });
  const names = await page.evaluate(() => window.names);
  for (const name of names) {
    // Portraits also appear large, in story scenes.
    const size = /^[gc]\d+$/.test(name) ? 320 : 132;
    const url = await page.evaluate(([n, s]) => window.icon(n, s), [name, size]);
    writeFileSync("spa/icons/" + name + ".png", Buffer.from(url.split(",")[1], "base64"));
  }
  // The map is a page of its own, so it carries small copies of what it shows.
  const small = {};
  for (const name of names.filter((n) => /^([gsphc]\d+|event\d|key|coin|gift|heart|star)$/.test(n)))
    small[name] = await page.evaluate((n) => window.icon(n, 60), name);
  writeFileSync(
    "scenes/spa/pictures.js",
    "// Written by scripts/render-icons.mjs.\nexport default " + JSON.stringify(small, null, 1) + ";\n",
  );
  writeFileSync(
    "spa/icons.js",
    "// Written by scripts/render-icons.mjs.\nexport default {\n" +
      names.map((n) => "  " + n + ': require("./icons/' + n + '.png"),\n').join("") +
      "};\n",
  );
  console.log(names.length + " icons");
} finally {
  await browser.close();
}
