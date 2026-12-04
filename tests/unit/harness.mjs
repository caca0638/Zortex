/**
 * ZORTEX unit test harness
 * Tarayıcı IIFE modüllerini Node `vm` içinde yükler.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function makeStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
  };
}

export function loadScript(rel, globals = {}) {
  const file = path.join(ROOT, rel);
  const code = fs.readFileSync(file, "utf8");
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Set,
    Map,
    Promise,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Symbol,
    Infinity,
    NaN,
    isFinite,
    isNaN,
    parseInt,
    parseFloat,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    performance: { now: () => Date.now() },
    localStorage: makeStorage(),
    document: {
      createElement: () => ({ getContext: () => null, style: {} }),
      addEventListener: () => {},
    },
    ...globals,
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: rel });
  return sandbox;
}
