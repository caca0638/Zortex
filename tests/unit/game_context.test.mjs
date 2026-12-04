import assert from "node:assert/strict";
import test from "node:test";

import { loadScript } from "./harness.mjs";

function loadContext(globals = {}) {
  return loadScript("js/core/game_context.js", globals).ZortexContext;
}

test("get window uzerindeki degeri dondurur", () => {
  const ctx = loadContext({ player: { x: 10 } });
  assert.equal(ctx.get("player").x, 10);
  assert.equal(ctx.has("player"), true);
  assert.equal(ctx.has("yokboyle"), false);
});

test("register getter'i window degerinin onune gecer", () => {
  const ctx = loadContext({ player: { x: 10 } });
  ctx.register("player", () => ({ x: 99 }));
  assert.equal(ctx.get("player").x, 99);
});

test("get fallback dondurur, require hata verir", () => {
  const ctx = loadContext();
  assert.equal(ctx.get("enemies", null), null);
  assert.throws(() => ctx.require("enemies"), /eksik bagimlilik/);
});

test("reset kayitli getter'lari temizler", () => {
  const ctx = loadContext({ score: 5 });
  ctx.register("score", () => 100);
  assert.equal(ctx.get("score"), 100);
  ctx.reset();
  assert.equal(ctx.get("score"), 5);
});

test("set window uzerindeki degeri yazar", () => {
  const ctx = loadContext();
  ctx.set("screenShake", 8);
  assert.equal(ctx.has("screenShake"), true);
  assert.equal(ctx.get("screenShake"), 8);
  ctx.register("screenShake", () => 99);
  assert.equal(ctx.get("screenShake"), 99, "kayitli getter window degerinin onune gecer");
});

test("expect edilen eksik bagimlilik missing ve uyarida gorunur", () => {
  const ctx = loadContext({ player: { x: 1 } });
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (msg) => warnings.push(msg);

  try {
    ctx.expect("audio", "test-modul").expect("player", "test-modul");
    assert.equal(ctx.missing().join(","), "audio");

    // Eksik bagimlilik okununca bir kez uyari verilir.
    assert.equal(ctx.get("audio"), undefined);
    assert.equal(ctx.get("audio"), undefined);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /eksik bagimlilik: "audio"/);

    assert.equal(ctx.missing().join(","), "audio");
  } finally {
    console.warn = originalWarn;
  }

  ctx.reset();
  assert.equal(ctx.missing().length, 0);
});

