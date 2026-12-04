"""Save semasi parity testi.

app.py icindeki is_valid_save_schema, tests/fixtures/save_cases.json
fixture'lariyla JS/Electron dogrulayicilariyla ayni sonucu vermelidir.

Kullanim:
    python tests/test_save_schema.py
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app import is_valid_save_schema  # noqa: E402


def main():
    cases = json.loads((ROOT / "tests" / "fixtures" / "save_cases.json").read_text(encoding="utf-8"))["cases"]
    failures = []
    for case in cases:
        actual = is_valid_save_schema(case["data"])
        if actual != case["valid"]:
            failures.append(f"{case['name']}: beklenen={case['valid']} gercek={actual}")

    if failures:
        print("FAIL")
        for f in failures:
            print("  -", f)
        return 1

    print(f"PASS ({len(cases)} fixture)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
