"""Regenerate the catalog's offline preview and the repository's demo."""
from pathlib import Path
from shutil import copyfile
import subprocess
import sys


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    catalog = root / "AI_Compass"
    subprocess.run([sys.executable, str(catalog / "onizleme_olustur.py")], check=True)
    copyfile(catalog / "ONIZLEME.html", root / "demo.html")
