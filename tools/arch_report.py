"""
ZORTEX - Mimari Koruma Raporu
=============================
Modül başına satır, `window.` erişimi ve global oyun değişkeni referanslarını
ölçer; `tests/arch_budget.json` sınırlarını aşan modül varsa hata verir.

Kullanım:
    python tools/arch_report.py            # rapor + kontrol
    python tools/arch_report.py --update   # mevcut değerleri bütçeye yaz
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUDGET_FILE = ROOT / "tests" / "arch_budget.json"

GLOBALS = r"\b(player|enemies|bullets|gameState|score|kills|wave|particles|audio|pixiApp)\b"
DEFAULT_MAX_GLOBAL_REFS = 40


def strip_noise(text: str) -> str:
    """Yorumlari ve metin sabitlerini kaldirir.

    Boylece `dep('audio')` gibi erisimler global referans sayilmaz; yalnizca
    gercek degisken erisimleri olculur. Template literal icindeki `${...}`
    ifadeleri de birlikte kaldirilir (kucuk bir undercount, bilincli tercih).
    """
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"(?m)//.*$", "", text)
    text = re.sub(r"'(?:\\.|[^'\\])*'", "''", text)
    text = re.sub(r'"(?:\\.|[^"\\])*"', '""', text)
    text = re.sub(r"`(?:\\.|[^`\\])*`", "``", text)
    return text


def analyze(path: Path):
    raw = path.read_text(encoding="utf-8", errors="replace")
    text = strip_noise(raw)
    return {
        "lines": raw.count("\n") + 1,
        "window": len(re.findall(r"\bwindow\.", text)),
        "global_refs": len(re.findall(GLOBALS, text)),
    }


def collect():
    result = {}
    for p in sorted((ROOT / "js").rglob("*.js")):
        rel = p.relative_to(ROOT).as_posix()
        result[rel] = analyze(p)
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--update", action="store_true", help="Bütçeyi mevcut değerlerle güncelle")
    args = parser.parse_args()

    metrics = collect()
    budgets = {}
    if BUDGET_FILE.exists():
        budgets = json.loads(BUDGET_FILE.read_text(encoding="utf-8")).get("modules", {})

    if args.update:
        BUDGET_FILE.parent.mkdir(parents=True, exist_ok=True)
        payload = {"$comment": "Global referans tavanı; tools/arch_report.py --update ile güncellenir.", "modules": {}}
        for rel, m in metrics.items():
            payload["modules"][rel] = {
                "global_refs": m["global_refs"],
                "window": m["window"],
            }
        BUDGET_FILE.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"[+] Bütçe güncellendi: {BUDGET_FILE}")
        return 0

    print(f"{'modül':<48} {'satır':>6} {'window':>7} {'global':>7}")
    violations = []
    warnings = []
    for rel, m in sorted(metrics.items(), key=lambda kv: -kv[1]["global_refs"]):
        limit = budgets.get(rel, {})
        max_global = limit.get("global_refs", DEFAULT_MAX_GLOBAL_REFS)
        max_window = limit.get("window", 10**9)
        flag = ""
        if m["global_refs"] > max_global:
            violations.append(f"{rel}: global_refs {m['global_refs']} > {max_global}")
            flag = "  <-- AŞILDI"
        if m["window"] > max_window:
            violations.append(f"{rel}: window {m['window']} > {max_window}")
            flag = "  <-- AŞILDI"
        if m["global_refs"] > 0.5 * max_global:
            warnings.append(rel)
        print(f"{rel:<48} {m['lines']:>6} {m['window']:>7} {m['global_refs']:>7}{flag}")

    total_global = sum(m["global_refs"] for m in metrics.values())
    print(f"\ntoplam global referans: {total_global} | modül: {len(metrics)}")

    if violations:
        print("FAIL")
        for v in violations:
            print("  -", v)
        return 1

    print("PASS")
    if warnings:
        print("uyarı (bütçenin yarısını geçenler): " + ", ".join(warnings))
    return 0


if __name__ == "__main__":
    sys.exit(main())
