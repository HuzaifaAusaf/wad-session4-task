import { readFileSync, writeFileSync } from "node:fs";

const template = readFileSync(new URL("./views/home.ejs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
writeFileSync(
  new URL("./home-template.js", import.meta.url),
  "// Generated from views/home.ejs. Run npm run sync-template after editing.\n" +
    "export const homeTemplate = " + JSON.stringify(template) + ";\n",
);
