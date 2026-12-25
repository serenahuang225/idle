import { build } from "vite";
import { readFileSync,writeFileSync } from "node:fs";
let [result] = await build({
  build: {
    write: false,
    lib: { entry: "scenes/spa/scene.js", name: "room", formats: ["iife"] },
    minify: true,
  },
});
writeFileSync(
  "spa/room.js",
  "export default " +
    JSON.stringify(
      '<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:Quicksand;src:url(data:font/ttf;base64,'+readFileSync("spa/node_modules/@expo-google-fonts/quicksand/500Medium/Quicksand_500Medium.ttf").toString("base64")+')}</style><body><script>' +
        result.output[0].code.replaceAll("</script", "<\\/script") +
        "</script>",
    ),
);
