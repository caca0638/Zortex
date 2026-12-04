"""
ZORTEX - Release Build
======================
Tek kaynak depodan (bu klasör) temiz bir yayın kopyası üretir:
  - yalnızca yayın için gereken dosyaları kopyalar (allowlist)
  - JS modüllerini tek bundle'a indirir (opsiyonel, --no-bundle)
  - BUILD_INFO.txt yazar ve ZIP oluşturur

Kullanım:
    python tools/build_release.py
    python tools/build_release.py --no-zip
    python tools/build_release.py --no-bundle
"""

import argparse
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST_ROOT = ROOT.parent / "dist"
BUILD_NAME = "ZORTEX_Cyber_Survivor"

RELEASE_DIRS = ["js", "assets"]
RELEASE_GLOBS = ["vendor/*.min.js"]
RELEASE_FILES = [
    "app.py",
    "index.html",
    "pixi.v8.min.js",
    "VERSION",
    "CHANGELOG.md",
    "PERFORMANCE.md",
    "RELEASE_CHECKLIST.md",
    "BENI_OKU.txt",
    "ZORTEX_OYNA.bat",
    "Masaustune_Kisayol_Ekle.bat",
    "AUDIO_CREDITS.md",
    "LICENSE",
]
SKIP_DIR_NAMES = {"__pycache__", ".git", "node_modules"}

REQUIRED = [
    "app.py",
    "index.html",
    "pixi.v8.min.js",
    "js/core/camera_system.js",
    "js/core/text_manager.js",
    "js/gameplay/zortex_meta_progression.js",
    "vendor/tweakpane.min.js",
    "assets/fonts/oxanium-latin.woff2",
]


def copy_dir(src: Path, dst: Path):
    shutil.copytree(
        src,
        dst,
        ignore=shutil.ignore_patterns(*SKIP_DIR_NAMES, "*.pyc", "*.pyo", ".DS_Store", "Thumbs.db"),
    )


def bundle_modules(target: Path, minify: bool = True):
    """index.html içindeki js/ script etiketlerini sırayla birleştirir."""
    index_path = target / "index.html"
    html = index_path.read_text(encoding="utf-8")

    tags = []
    pos = 0
    marker = '<script src="js/'
    while True:
        start = html.find(marker, pos)
        if start == -1:
            break
        end = html.find("</script>", start)
        if end == -1:
            break
        tag = html[start:end + len("</script>")]
        src_start = tag.find('"') + 1
        src_end = tag.find('"', src_start)
        src = tag[src_start:src_end].split("?")[0]
        tags.append((start, end + len("</script>"), src))
        pos = end

    if not tags:
        return None

    parts = []
    for _, _, src in tags:
        path = target / src
        if not path.exists():
            raise SystemExit(f"HATA: bundle kaynagi yok: {src}")
        parts.append(f"/* ==== {src} ==== */\n" + path.read_text(encoding="utf-8"))

    bundle_name = "js/zortex.bundle.js"
    bundle_path = target / bundle_name
    bundle_path.write_text("\n".join(parts), encoding="utf-8")

    new_html = html[:tags[0][0]] + f'<script src="{bundle_name}"></script>' + html[tags[-1][1]:]
    index_path.write_text(new_html, encoding="utf-8")

    # bundle dışındaki tüm js dosyalarını kaldır (tek dosya yayınlanır)
    for p in (target / "js").rglob("*.js"):
        if p.name != "zortex.bundle.js":
            p.unlink()
    # bos kalan js alt klasorlerini temizle
    for d in sorted((target / "js").rglob("*"), reverse=True):
        if d.is_dir() and not any(d.iterdir()):
            d.rmdir()

    if minify:
        exe = shutil.which("node")
        esbuild = ROOT / "node_modules" / "esbuild" / "bin" / "esbuild"
        if exe and esbuild.exists():
            out = bundle_path.with_name(bundle_path.stem + ".min.js")
            subprocess.run(
                [exe, str(esbuild), str(bundle_path), "--minify", "--outfile=" + str(out)],
                check=True,
                capture_output=True,
            )
            out.replace(bundle_path)
    return bundle_name


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-zip", action="store_true", help="ZIP oluşturma")
    parser.add_argument("--no-bundle", action="store_true", help="JS bundle adimini atla")
    args = parser.parse_args()

    missing = [r for r in REQUIRED if not (ROOT / r).exists()]
    if missing:
        print("HATA: eksik zorunlu dosyalar:", ", ".join(missing))
        return 1

    version_file = ROOT / "VERSION"
    version = version_file.read_text(encoding="utf-8").strip() if version_file.exists() else "0.0.0"

    DIST_ROOT.mkdir(parents=True, exist_ok=True)
    target = DIST_ROOT / BUILD_NAME
    if target.exists():
        shutil.rmtree(target)
    target.mkdir(parents=True)

    for d in RELEASE_DIRS:
        src = ROOT / d
        if src.exists():
            copy_dir(src, target / d)
    for pattern in RELEASE_GLOBS:
        for src in ROOT.glob(pattern):
            (target / "vendor").mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, target / "vendor" / src.name)
    for f in RELEASE_FILES:
        src = ROOT / f
        if src.exists():
            shutil.copy2(src, target / f)

    bundle = None if args.no_bundle else bundle_modules(target)

    files = [p for p in target.rglob("*") if p.is_file()]
    total_bytes = sum(p.stat().st_size for p in files)
    info = {
        "name": "ZORTEX: Cyber Survivor",
        "version": version,
        "built_at_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "files": len(files),
        "size_mb": round(total_bytes / 1024 / 1024, 2),
        "entry": "app.py",
        "url": "http://127.0.0.1:8080/index.html",
        "bundle": bundle or "off",
    }
    (target / "BUILD_INFO.txt").write_text(json.dumps(info, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"[+] Build hazır: {target}")
    print(f"    version={version} files={len(files)} size={info['size_mb']} MB bundle={info['bundle']}")

    if not args.no_zip:
        archive = DIST_ROOT / f"{BUILD_NAME}_v{version}"
        zip_path = shutil.make_archive(str(archive), "zip", root_dir=DIST_ROOT, base_dir=BUILD_NAME)
        print(f"[+] ZIP: {zip_path}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
