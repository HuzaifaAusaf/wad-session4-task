import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { homeTemplate } from "./home-template.js";

test("bundled home template matches the EJS source", () => {
  const source = readFileSync(new URL("./views/home.ejs", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(homeTemplate, source, "Run npm run sync-template after editing home.ejs");
});
