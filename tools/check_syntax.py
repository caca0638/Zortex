"""
ZORTEX - Statik Kontrol
=======================
Harici bağımlılık gerektirmez:
  - app.py AST doğrulaması
  - index.html içindeki inline script'i çıkarıp `node --check`
  - js/**/*.js dosyalarını `node --check`
  - yayın için zorunlu dosyaların varlığı

Kullanım:
    python tools/check_syntax.py
"""

import ast
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED = [
    "app.py",
    "index.html",
    "pixi.v8.min.js",
    "js/core/camera_system.js",
    "js/core/object_pool.js",
    "js/core/profiler_system.js",
    "js/gameplay/zortex_meta_progression.js",
    "vendor/tweakpane.min.js",
]


def node_check(path):
    exe = shutil.which("node")
    if not exe:
        return "SKIP (node bulunamadı)"
    r = subprocess.run([exe, "--check", str(path)], capture_output=True, text=True)
    return "OK" if r.returncode == 0 else f"FAIL\n{r.stderr[:800]}"


def main():
    ok = True
    print("== Zorunlu dosyalar ==")
    for rel in REQUIRED:
        exists = (ROOT / rel).exists()
        print(f"  {'OK  ' if exists else 'EKSIK'} {rel}")
        ok = ok and exists

    print("== app.py ==")
    try:
        ast.parse((ROOT / "app.py").read_text(encoding="utf-8"))
        print("  OK")
    except Exception as e:
        print("  FAIL", e)
        ok = False

    print("== index.html inline script ==")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    start = html.find("<script>", html.find("</head>"))
    end = html.rfind("</script>")
    if start == -1 or end == -1:
        print("  FAIL: inline script bulunamadı")
        ok = False
    else:
        body = html[start + len("<script>"):end]
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
            f.write(body)
            tmp = f.name
        res = node_check(tmp)
        Path(tmp).unlink(missing_ok=True)
        print("  " + res)
        ok = ok and res == "OK"

    print("== js modülleri ==")
    for p in sorted((ROOT / "js").rglob("*.js")):
        res = node_check(p)
        print(f"  {res:8} {p.relative_to(ROOT)}")
        ok = ok and res == "OK"

    print("PASS" if ok else "FAIL")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
