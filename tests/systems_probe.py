"""
ZORTEX - Systems Probe
======================
Zamanlanmis olaylar (timed events) ve fuzyon sektoru sistemlerini hedefli dogrular.
Bagimlilik migrasyonundan sonra bu sistemlerin hala calistigini kontrol eder.

Kullanim:
    python tests/systems_probe.py
    python tests/systems_probe.py --dir ../dist/ZORTEX_Cyber_Survivor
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

EVENT_TYPES = ["meteor_shower", "swarm_wall", "containment_ring", "gold_drone", "cyber_storm", "bonus_room"]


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
    report = {}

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
            page.wait_for_timeout(700)
            page.evaluate(
                """() => {
                    if (!window.player) return;
                    window.player.maxHealth = 1e9;
                    window.player.health = 1e9;
                }"""
            )

            # 1. Zamanlanmis olaylar: her tipi tek tek baslat.
            events = []
            for event_type in EVENT_TYPES:
                page.evaluate("(t) => window.timedEventsManager.triggerRandomEvent && window.timedEventsManager.startEvent(t)", event_type)
                page.wait_for_timeout(400)
                active = page.evaluate(
                    "() => (window.timedEventsManager && window.timedEventsManager.activeEvent) ? window.timedEventsManager.activeEvent.type : null"
                )
                events.append({"type": event_type, "active": active})
                page.evaluate("() => { if (window.timedEventsManager) window.timedEventsManager.activeEvent = null; }")
            report["events"] = events

            # 2. Fuzyon sektoru: meteor firtinasi + sektor warp.
            page.evaluate(
                "() => { const f = window.ZortexFusions; if (f && f.meteorStorm) f.meteorStorm.start(window.W || 1600, window.H || 900); }"
            )
            page.wait_for_timeout(900)
            report["fusion_active"] = page.evaluate(
                "() => Boolean(window.ZortexFusions && window.ZortexFusions.meteorStorm && window.ZortexFusions.meteorStorm.active)"
            )
            page.evaluate(
                "() => { const f = window.ZortexFusions; if (f && f.triggerSectorWarp) f.triggerSectorWarp(2, window.W || 1600, window.H || 900); }"
            )
            page.wait_for_timeout(700)

            report["state"] = page.evaluate("typeof gameState !== 'undefined' ? gameState : null")

            # 3. Nemesis: kaydedip spawn ettir.
            report["nemesis"] = page.evaluate(
                """() => {
                    const n = window.NemesisSystem;
                    if (!n) return null;
                    n.recordKiller('PROBE');
                    const before = window.enemies.length;
                    const spawned = n.checkSpawnNemesis(5);
                    return {
                        spawned: Boolean(spawned),
                        name: spawned ? spawned.name : null,
                        enemiesDelta: window.enemies.length - before
                    };
                }"""
            )

            # 4. Sandik: ac, odulu al.
            report["chest"] = page.evaluate(
                """() => {
                    const c = window.ChestSystem;
                    if (!c) return null;
                    const p = window.player;
                    c.spawnChest(p.x + 80, p.y, 'miniboss');
                    c.openChest('miniboss');
                    const overlay = document.getElementById('chestRewardOverlay');
                    return {
                        overlay: Boolean(overlay && !overlay.classList.contains('hidden')),
                        state: window.gameState
                    };
                }"""
            )
            page.wait_for_timeout(1500)
            page.evaluate("() => { const c = window.ChestSystem; if (c && c.finishSpin) c.finishSpin(); }")
            page.wait_for_timeout(400)
            page.evaluate("() => { const c = window.ChestSystem; if (c && c.claimRewards) c.claimRewards(); }")
            page.wait_for_timeout(400)
            report["chest_after"] = page.evaluate("() => ({ state: window.gameState, inv: Boolean(window.inventoryManager) })")

            page.screenshot(path=str(ARTIFACTS / "05_systems_probe.png"))
            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()

    ctx_warnings = [w for w in warnings if "ZortexContext" in w or "eksik bagimlilik" in w]
    report["page_errors"] = errors
    report["context_warnings"] = ctx_warnings
    print(json.dumps(report, indent=2, ensure_ascii=True))

    ok = (
        all(e["active"] == e["type"] for e in report["events"])
        and report["fusion_active"] is True
        and report["nemesis"] is not None
        and report["nemesis"]["spawned"] is True
        and report["chest"] is not None
        and report["chest"]["state"] == "CHEST"
        and report["chest_after"]["inv"] is True
        and not errors
        and not ctx_warnings
    )
    print("PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
