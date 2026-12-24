"""Run the eight supplementary application checks from any working directory."""
from pathlib import Path
import subprocess
import sys

APP = Path(__file__).resolve().parents[1] / "AI_Compass"
if __name__ == "__main__":
    checks = sorted(p for p in (APP / "tests").iterdir()
                    if p.suffix in (".py", ".cjs") and p.name != "browser.cjs")
    for path in checks:
        print(path.name, flush=True)
        runtime = [sys.executable, "-X", "utf8"] if path.suffix == ".py" else ["node"]
        subprocess.run([*runtime, str(path)], cwd=APP, check=True)
    print(f"{len(checks)} test dosyası geçti.")
