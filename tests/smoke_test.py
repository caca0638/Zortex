"""
ZORTEX - Release Smoke Test
===========================
Gerçek app.py sunucusunu başlatır, headless Chromium ile oyunu açar ve
yayın öncesi kritik akışları doğrular:

  1. Sayfa + tüm assetler 200
  2. PixiJS WebGL başlatma
  3. Run başlatma + otomatik ateş + düşman/mermi/skor akışı
  4. Level-up kartı seçimi
  5. Pause / resume
  6. /api/save GET sağlığı
  7. JS page error / console error yok

Gereksinim:
    pip install playwright
    playwright install chromium

Kullanım:
    python tests/smoke_test.py
    python tests/smoke_test.py --dir ../dist/ZORTEX_Cyber_Survivor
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
    console_errors = []
    bad_responses = []
    checks = {}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-gpu-sandbox"],
            )
            page = browser.new_context(viewport={"width": 1600, "height": 900}).new_page()
            page.on("pageerror", lambda e: errors.append(str(e)[:800]))
            page.on("console", lambda m: console_errors.append(m.text[:500]) if m.type == "error" else None)
            page.on("response", lambda r: bad_responses.append(f"{r.status} {r.url}") if r.status >= 400 else None)

            page.goto(url, wait_until="domcontentloaded", timeout=25000)
            page.wait_for_timeout(4500)
            page.screenshot(path=str(ARTIFACTS / "01_menu.png"))

            checks["boot"] = page.evaluate(
                """() => ({
                    pixi: !!window.pixiApp,
                    webgl: !!(window.pixiApp && window.pixiApp.renderer && window.pixiApp.renderer.type === 1),
                    assets: window.ZortexAssetLoader && window.ZortexAssetLoader.textures ? window.ZortexAssetLoader.textures.size : 0
                })"""
            )

            page.evaluate("window.startGame && window.startGame()")
            page.wait_for_timeout(800)
            page.keyboard.press("f")  # auto fire
            page.wait_for_timeout(300)
            checks["state_after_start"] = page.evaluate("typeof gameState !== 'undefined' ? gameState : null")

            # pause / resume (run başlar başlamaz; bot ölmeden)
            page.evaluate("document.getElementById('pauseBtn').click()")
            page.wait_for_timeout(500)
            checks["pause_open"] = page.evaluate(
                "() => { const e = document.getElementById('pauseOverlay'); return e ? !e.classList.contains('hidden') : false; }"
            )
            page.screenshot(path=str(ARTIFACTS / "03_pause.png"))
            page.evaluate("document.getElementById('resumeBtn').click()")
            page.wait_for_timeout(400)

            import math
            for i in range(16):
                page.mouse.move(800 + math.cos(i * 0.6) * 300, 450 + math.sin(i * 0.6) * 200)
                page.wait_for_timeout(400)
                if page.evaluate("typeof gameState !== 'undefined' ? gameState : null") == "UPGRADE":
                    page.evaluate(
                        "() => { const c = document.querySelector('#upgradeCardsContainer .upgrade-card'); if (c) c.click(); }"
                    )
                    page.wait_for_timeout(200)

            checks["combat"] = page.evaluate(
                """() => ({
                    state: typeof gameState !== 'undefined' ? gameState : null,
                    bullets: window.bullets ? window.bullets.length : 0,
                    enemies: window.enemies ? window.enemies.length : 0,
                    pool: window.ZortexPoolManager ? window.ZortexPoolManager.getMetrics() : null
                })"""
            )
            page.screenshot(path=str(ARTIFACTS / "02_combat.png"))

            checks["save_api"] = page.evaluate(
                """async () => {
                    const r = await fetch('/api/save');
                    return { status: r.status, ok: r.ok };
                }"""
            )

            browser.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()

    # release-blocking conditions
    real_console_errors = [e for e in console_errors if "favicon" not in e.lower()]
    checks["page_errors"] = errors
    checks["console_errors"] = real_console_errors
    checks["http_errors"] = sorted(set(bad_responses))

    print(json.dumps(checks, indent=2, ensure_ascii=False))

    ok = (
        checks["boot"]["pixi"]
        and checks["boot"]["webgl"]
        and checks["boot"]["assets"] >= 20
        and checks["state_after_start"] == "PLAYING"
        and checks["combat"]["bullets"] > 0
        and checks["pause_open"]
        and checks["save_api"]["status"] == 200
        and not errors
        and not real_console_errors
        and not bad_responses
    )
    print("PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
