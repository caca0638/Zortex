import assert from "node:assert/strict";
import test from "node:test";

import { loadScript } from "./harness.mjs";

test("mulberry32 ayni tohumda ayni diziyi uretir", () => {
  const a = loadScript("js/core/daily_run_rng.js");
  const b = loadScript("js/core/daily_run_rng.js");
  const ra = a.mulberry32(123456);
  const rb = b.mulberry32(123456);
  for (let i = 0; i < 50; i++) {
    assert.equal(ra(), rb());
  }
});

test("mulberry32 degerleri [0,1) araliginda kalir", () => {
  const w = loadScript("js/core/daily_run_rng.js");
  const rnd = w.mulberry32(987654321);
  for (let i = 0; i < 500; i++) {
    const v = rnd();
    assert.ok(v >= 0 && v < 1, `out of range: ${v}`);
  }
});

test("farkli tohumlar farkli diziler uretir", () => {
  const w = loadScript("js/core/daily_run_rng.js");
  const r1 = w.mulberry32(1);
  const r2 = w.mulberry32(2);
  const seq1 = Array.from({ length: 10 }, () => r1());
  const seq2 = Array.from({ length: 10 }, () => r2());
  assert.notDeepEqual(seq1, seq2);
});

test("startDailyRun gameRng'i deterministik yapar, stopDailyRun geri alir", () => {
  const w = loadScript("js/core/daily_run_rng.js");
  const run = w.ZortexDailyRun;
  run.startDailyRun(42);
  assert.equal(run.isDailyRunActive, true);
  const first = [w.gameRng(), w.gameRng(), w.gameRng()];
  run.startDailyRun(42);
  const second = [w.gameRng(), w.gameRng(), w.gameRng()];
  assert.deepEqual(first, second);
  run.stopDailyRun();
  assert.equal(run.isDailyRunActive, false);
  assert.equal(typeof w.gameRng(), "number");
});

test("gunluk tamamlama kaydi localStorage'a yazilir", () => {
  const w = loadScript("js/core/daily_run_rng.js");
  const run = w.ZortexDailyRun;
  run.startDailyRun(7);
  run.recordDailyCompletion(1500);
  assert.equal(run.isDailyCompletedToday(), true);
  assert.equal(w.localStorage.getItem(`zortex_daily_score_${run.dateKey}`), "1500");
  run.stopDailyRun();
});
