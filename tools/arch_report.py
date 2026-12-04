"""Geriye donuk uyumluluk sarmalayicisi.

Olcum artik AST tabanli: `tools/arch_report.mjs`. Bu dosya eski komutlari
(`python tools/arch_report.py`) calistirmaya devam eder.
"""

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "tools" / "arch_report.mjs"

args = ["node", str(TARGET)]
if "--update" in sys.argv:
    args.append("--update")

sys.exit(subprocess.call(args, cwd=str(ROOT)))
