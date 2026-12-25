import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
const [result] = await build({
  logLevel: "warn",
  build: {
    write: false,
    lib: { entry: "scenes/tea/scene.js", name: "room", formats: ["iife"] },
    minify: true,
  },
});
const font = (file) =>
  readFileSync("tea/node_modules/@expo-google-fonts/averia-serif-libre/" + file).toString("base64");
const face = (weight, file) =>
  "@font-face{font-family:Averia;font-weight:" + weight + ";src:url(data:font/ttf;base64," + font(file) + ")}";
writeFileSync(
  "tea/room.js",
  "export default " +
    JSON.stringify(
      '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>' +
        face(400, "400Regular/AveriaSerifLibre_400Regular.ttf") +
        face(700, "700Bold/AveriaSerifLibre_700Bold.ttf") +
        "</style><body><script>" +
        result.output[0].code.replaceAll("</script", "<\\/script") +
        "</script>",
    ),
);
