"""Fetch the screenshots and figures the essays use from the project repositories and shrink them.

    pip install pillow
    python scripts/make_evidence.py
"""

import io
import urllib.request
from pathlib import Path

from PIL import Image

RAW = "https://raw.githubusercontent.com/yasminetriguii/{}"
OUT = Path(__file__).resolve().parent.parent / "assets" / "img" / "evidence"
IMAGES = {  # name: repository path, crop, width
    "fp8-faults": ("fp8-exact-dot/main/docs/figures/fault_detection.png", None, 1443),
    "hall-tray": ("gpu-hall-layout/main/docs/screenshots/05-option-e-first-build-tray-through-column.png", None, 1270),
    "plate-stress": ("zoned-cold-plate/main/23_fea_stress_flange_4mm.jpg", (170, 135, 1270, 915), 1100),
    "separatrix-app": ("separatrix/main/docs/screenshots/05-live-phase-portrait.jpg", (170, 0, 1290, 660), 1120),
}


def fetch(path):
    with urllib.request.urlopen(RAW.format(path)) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGB")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (path, crop, width) in IMAGES.items():
        im = fetch(path)
        if crop:
            im = im.crop(crop)
        im = im.resize((width, round(im.height * width / im.width)))
        im.save(OUT / f"{name}.webp", quality=80, method=6)
        print(name, im.size, (OUT / f"{name}.webp").stat().st_size)
