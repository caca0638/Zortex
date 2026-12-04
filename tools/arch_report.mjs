/**
 * ZORTEX - Mimari Koruma Raporu (AST tabanli)
 * ===========================================
 * Modul basina satir, `window.` erisimi ve cozulmemis (global) oyun degiskeni
 * referanslarini olcer. ESLint'in kapsam analizini kullanir; boylece fonksiyon
 * parametreleri, yerel degiskenler, yorumlar ve metin sabitleri sayilmaz.
 *
 * Kullanim:
 *   node tools/arch_report.mjs            # rapor + kontrol
 *   node tools/arch_report.mjs --update   # mevcut degerleri butceye esitler
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Linter } from "eslint";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUDGET_FILE = path.join(ROOT, "tests", "arch_budget.json");
const JS_DIR = path.join(ROOT, "js");

const GLOBALS = new Set([
  "player", "enemies", "bullets", "gameState", "score", "kills",
  "wave", "particles", "audio", "pixiApp",
]);

let collected = { globals: 0, window: 0 };

const archRule = {
  meta: { type: "problem", schema: [] },
  create(context) {
    return {
      MemberExpression(node) {
        if (node.object.type === "Identifier" && node.object.name === "window") {
          collected.window += 1;
        }
      },
      "Program:exit"() {
        const scope = context.sourceCode.getScope(context.sourceCode.ast);
        for (const ref of scope.through) {
          if (GLOBALS.has(ref.identifier.name)) collected.globals += 1;
        }
      },
    };
  },
};

const linter = new Linter();
const CONFIG = {
  plugins: { zortex: { rules: { arch: archRule } } },
  languageOptions: { ecmaVersion: 2022, sourceType: "script" },
  rules: { "zortex/arch": "error" },
};

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

function analyze(file) {
  const text = fs.readFileSync(file, "utf8");
  collected = { globals: 0, window: 0 };
  linter.verify(text, CONFIG, { filename: file });
  return {
    lines: text.split("\n").length,
    window: collected.window,
    global_refs: collected.globals,
  };
}

function collect() {
  const result = {};
  for (const file of walk(JS_DIR).sort()) {
    result[path.relative(ROOT, file).split(path.sep).join("/")] = analyze(file);
  }
  return result;
}

function readBudget() {
  if (!fs.existsSync(BUDGET_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(BUDGET_FILE, "utf8")).modules ?? {};
  } catch {
    return {};
  }
}

function main() {
  const metrics = collect();
  const update = process.argv.includes("--update");

  if (update) {
    const payload = {
      $comment: "Global referans tavani (AST tabanli); node tools/arch_report.mjs --update ile guncellenir.",
      modules: {},
    };
    for (const [rel, m] of Object.entries(metrics)) {
      payload.modules[rel] = { global_refs: m.global_refs, window: m.window };
    }
    fs.mkdirSync(path.dirname(BUDGET_FILE), { recursive: true });
    fs.writeFileSync(BUDGET_FILE, JSON.stringify(payload, null, 2) + "\n", "utf8");
    console.log(`[+] Butce guncellendi: ${BUDGET_FILE}`);
    return 0;
  }

  const budgets = readBudget();
  console.log(`${"modul".padEnd(48)} ${"satir".padStart(6)} ${"window".padStart(7)} ${"global".padStart(7)}`);

  const violations = [];
  const warnings = [];
  let totalGlobal = 0;

  const sorted = Object.entries(metrics).sort((a, b) => b[1].global_refs - a[1].global_refs);
  for (const [rel, m] of sorted) {
    totalGlobal += m.global_refs;
    const limit = budgets[rel] ?? {};
    const maxGlobal = limit.global_refs ?? 40;
    const maxWindow = limit.window ?? Number.MAX_SAFE_INTEGER;
    let flag = "";
    if (m.global_refs > maxGlobal) {
      violations.push(`${rel}: global_refs ${m.global_refs} > ${maxGlobal}`);
      flag = "  <-- ASILDI";
    }
    if (m.window > maxWindow) {
      violations.push(`${rel}: window ${m.window} > ${maxWindow}`);
      flag = "  <-- ASILDI";
    }
    if (m.global_refs > 0.5 * maxGlobal) warnings.push(rel);
    console.log(`${rel.padEnd(48)} ${String(m.lines).padStart(6)} ${String(m.window).padStart(7)} ${String(m.global_refs).padStart(7)}${flag}`);
  }

  console.log(`\ntoplam global referans: ${totalGlobal} | modul: ${sorted.length}`);

  if (violations.length) {
    console.log("FAIL");
    for (const v of violations) console.log("  -", v);
    return 1;
  }

  console.log("PASS");
  if (warnings.length) console.log("uyari (butcenin yarisini gecenler): " + warnings.join(", "));
  return 0;
}

process.exit(main());
