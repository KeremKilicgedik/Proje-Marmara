"""Build the current preview while preserving the archive entry point."""
from pathlib import Path
import subprocess
import sys

if __name__ == "__main__":
    app = Path(__file__).resolve().parents[1] / "AI_Compass"
    subprocess.run([sys.executable, str(app / "onizleme_olustur.py")], check=True)
