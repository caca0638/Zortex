"""
ZORTEX - Boss Probe
===================
Biyom boss'lari icin hedefli dogrulama: her boss tipini gercekten spawn eder,
faz gecisini tetikler ve hata/eksik bagimlilik uyarisi olup olmadigini kontrol eder.

Kullanim:
    python tests/boss_probe.py
    python tests/boss_probe.py --dir ../dist/ZORTEX_Cyber_Survivor
"""

import json
import re
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SERVER_DIR = ROOT
ARTIFACTS = Path(__file__).resolve().parent / "artifacts"
ARTIFACTS.mkdir(parents=True, exist_ok=True)

SPAWN = """(cycle) => {
    const boss = new window.BossEnemy(window.player.x + 260, window.player.y);
    boss.bossName = 'PROBE-' + cycle;
    window.enemies.push(boss);
    window.BiomeBossManager.configureBoss(boss, cycle);
    return { hp: boss.maxHp, phase: boss.phase || 1, x: boss.x };
}"""

INSPECT = """() => {
    const b = window.BiomeBossManager && window.BiomeBossManager.activeBoss;
    if (!b) return null;
    return { hp: Math.round(b.hp), maxHp: b.maxHp, phase: b.phase || 1, dead: !!b.dead };
}"""


def start_server():
    proc = subprocess.Popen(
        [sys.executable, "-u", "app.py", "--no-browser"],
        cwd=str(SERVER_DIR),
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    url = None
    deadline = time.time() + 15
    while time.time() < deadline:
        line = proc.stdout.readline()
        if not line:
            if proc.poll() is not None:
                break
            continue
        m = re.search(r"(http://127\.0\.0\.1:\d+/index\.html)", line)
        if m:
            url = m.group(1)
            break
    return proc, url


def main():
    global SERVER_DIR
    if "--dir" in sys.argv:
        SERVER_DIR = (ROOT / sys.argv[sys.argv.index("--dir") + 1]).resolve()
        if not (SERVER_DIR / "app.py").exists():
            print(f"FAIL: {SERVER_DIR} icinde app.py yok.")
            return 1

    proc, url = start_server()
    if not url:
        proc.terminate()
        print("FAIL: app.py sunucusu başlatılamadı.")
        return 1

    errors = []
    warnings = []
    results = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-gpu-sandbox"],
            )
            page = browser.new_context(viewport={"width": 1600, "height": 900}).new_page()
            page.on("pageerror", lambda e: errors.append(str(e)[:800]))
            page.on("console", lambda m: warnings.append(m.text[:500]) if m.type == "warning" else None)

            page.goto(url, wait_until="domcontentloaded", timeout=25000)
            page.wait_for_timeout(3500)
            page.evaluate("window.startGame && window.startGame()")
            page.wait_for_timeout(600)
            # Probe sirasinda oyuncu olmesin.
            page.evaluate(
                """() => {
                    if (!window.player) return;
                    window.player.maxHealth = 1e9;
                    window.player.health = 1e9;
                }"""
            )

            for cycle in (3, 6, 9, 10):
                spawned = page.evaluate(SPAWN, cycle)
                page.wait_for_timeout(1200)
                before = page.evaluate(INSPECT)
                # Faz gecisleri hasar yolundan tetiklenir (phase takeDamage icinde guncellenir).
                page.evaluate(
                    "() => { const b = window.BiomeBossManager.activeBoss; if (b && typeof b.enterPhaseTwo === 'function') b.enterPhaseTwo(); }"
                )
                page.wait_for_timeout(500)
                after = page.evaluate(INSPECT)
                page.evaluate(
                    "() => { const b = window.BiomeBossManager.activeBoss; if (b && typeof b.enterPhaseThree === 'function') b.enterPhaseThree(); }"
                )
                page.wait_for_timeout(600)
                late = page.evaluate(INSPECT)
                page.evaluate(
                    """() => {
                        const b = window.BiomeBossManager.activeBoss;
                        if (b) { b.dead = true; b.hp = 0; }
                        const i = window.enemies.indexOf(b);
                        if (i >= 0) window.enemies.splice(i, 1);
                        window.BiomeBossManager.activeBoss = null;
                    }"""
                )
                results.append({"cycle": cycle, "spawned": spawned, "before": before, "after": after, "late": late})

            page.screenshot(path=str(ARTIFACTS / "04_boss_probe.png"))
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()

    ctx_warnings = [w for w in warnings if "ZortexContext" in w or "eksik bagimlilik" in w]
    report = {
        "bosses": results,
        "page_errors": errors,
        "context_warnings": ctx_warnings,
    }
    print(json.dumps(report, indent=2, ensure_ascii=False))

    ok = (
        len(results) == 4
        and all(r["spawned"] and r["spawned"]["hp"] > 0 for r in results)
        and all(r["before"] is not None and r["before"]["hp"] > 0 for r in results)
        and all(r["after"] is not None and r["after"]["phase"] >= 2 for r in results)
        and all(r["late"] is not None and r["late"]["phase"] >= 3 for r in results)
        and not errors
        and not ctx_warnings
    )
    print("PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
