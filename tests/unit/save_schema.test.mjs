import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createRequire } from "node:module";

import { ROOT, loadScript } from "./harness.mjs";

const require = createRequire(import.meta.url);
const desktopSchema = require("../../desktop/save_schema.cjs");
const cases = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "save_cases.json"), "utf8")).cases;

test("tarayici save semasi fixture'lari dogru siniflandirir", () => {
  const w = loadScript("js/core/save_schema.js");
  for (const c of cases) {
    assert.equal(w.ZortexSaveSchema.validate(c.data), c.valid, `case: ${c.name}`);
  }
});

test("electron save semasi fixture'lari dogru siniflandirir", () => {
  for (const c of cases) {
    assert.equal(desktopSchema.validate(c.data), c.valid, `case: ${c.name}`);
  }
});

test("tarayici ve electron dogrulayicilari birebir ayni sonucu verir", () => {
  const w = loadScript("js/core/save_schema.js");
  for (const c of cases) {
    assert.equal(w.ZortexSaveSchema.validate(c.data), desktopSchema.validate(c.data), `case: ${c.name}`);
  }
});

test("NaN savedAt reddedilir", () => {
  const w = loadScript("js/core/save_schema.js");
  assert.equal(w.ZortexSaveSchema.validate({ profiles: {}, savedAt: NaN }), false);
  assert.equal(desktopSchema.validate({ profiles: {}, savedAt: NaN }), false);
});
