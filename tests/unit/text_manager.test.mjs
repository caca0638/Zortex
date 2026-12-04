import assert from "node:assert/strict";
import test from "node:test";

import { loadScript } from "./harness.mjs";

function makeEnv() {
  const children = [];
  const container = { addChild: (c) => children.push(c) };
  class Sprite {
    constructor(opts = {}) {
      this.text = opts.text ?? "";
      this.x = 0;
      this.y = 0;
      this.visible = false;
      this.alpha = 1;
      this.tint = 0xffffff;
      this.parent = null;
      this.anchor = { set() {} };
      this.scale = { value: 1, set(v) { this.value = v; } };
    }
  }
  const PIXI = {
    Text: class extends Sprite {},
    BitmapText: class extends Sprite {},
    BitmapFont: { hasFont: () => true, install: () => {} },
  };
  const ZortexContext = {
    get: (name, fallback) => {
      const map = { pixiTextContainer: container, hexToPixiColor: () => 0x00f3ff };
      return name in map ? map[name] : fallback;
    },
    expect: () => ZortexContext,
  };
  return { PIXI, ZortexContext, container, children };
}

test("TextManager metin ekler ve sprite gunceller", () => {
  const env = makeEnv();
  const w = loadScript("js/core/text_manager.js", {
    PIXI: env.PIXI,
    ZortexContext: env.ZortexContext,
  });
  const tm = new w.TextManager();
  assert.equal(env.children.length, 40, "havuz sprite'lari olusturulmali");

  tm.add("125", 100, 100, "#ff0000", 18, 1);
  assert.equal(tm.activeCount, 1);
  const first = tm.texts[0];
  assert.equal(first.text, "125");
  assert.equal(first.sprite.visible, true);
  assert.equal(first.sprite.tint, 0x00f3ff);
});

test("Yakin hasar sayilari tek metinde birlesir", () => {
  const env = makeEnv();
  const w = loadScript("js/core/text_manager.js", {
    PIXI: env.PIXI,
    ZortexContext: env.ZortexContext,
  });
  const tm = new w.TextManager();
  tm.add("10", 100, 100, "#fff", 18, 1);
  tm.add("5", 110, 100, "#fff", 18, 1);
  assert.equal(tm.activeCount, 1, "yakin hasar tek metinde toplanmali");
  assert.equal(tm.texts[0].text, "15");
  assert.equal(tm.texts[0].damageVal, 15);
});

test("Uzak hasar sayilari ayri metin olur", () => {
  const env = makeEnv();
  const w = loadScript("js/core/text_manager.js", {
    PIXI: env.PIXI,
    ZortexContext: env.ZortexContext,
  });
  const tm = new w.TextManager();
  tm.add("10", 0, 0, "#fff", 18, 1);
  tm.add("5", 400, 400, "#fff", 18, 1);
  assert.equal(tm.activeCount, 2);
});

test("Sure bitince metin gizlenir ve havuzdan cikar", () => {
  const env = makeEnv();
  const w = loadScript("js/core/text_manager.js", {
    PIXI: env.PIXI,
    ZortexContext: env.ZortexContext,
  });
  const tm = new w.TextManager();
  tm.add("99", 10, 10, "#fff", 18, 0.5);
  tm.update(0.6);
  assert.equal(tm.activeCount, 0);
  assert.equal(tm.pool[0].sprite.visible, false);
});
