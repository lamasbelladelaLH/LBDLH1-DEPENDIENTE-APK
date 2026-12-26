#!/usr/bin/env python3
"""Apply the PWA manifest artwork to Capacitor's native Android launcher icons."""
import json
import re
import sys
from pathlib import Path
from PIL import Image, ImageOps

if len(sys.argv) != 3:
    raise SystemExit("Usage: apply_android_launcher_icons.py <web_dir> <android_dir>")

web = Path(sys.argv[1])
android = Path(sys.argv[2])
manifest_path = web / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
icons = manifest.get("icons", [])
candidates = sorted(
    icons,
    key=lambda item: int(re.search(r"(\\d+)", item.get("sizes", "0")).group(1))
    if re.search(r"(\\d+)", item.get("sizes", "")) else 0,
    reverse=True,
)
source = next((web / item["src"] for item in candidates
               if item.get("type") == "image/png" and (web / item.get("src", "")).is_file()), None)
if source is None:
    raise SystemExit("No se encontró un icono PNG válido declarado en manifest.json")

with Image.open(source) as opened:
    artwork = opened.convert("RGBA")
artwork = ImageOps.fit(artwork, (512, 512), method=Image.Resampling.LANCZOS)

res = android / "app" / "src" / "main" / "res"
sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for density, size in sizes.items():
    folder = res / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = artwork.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(folder / "ic_launcher.png", optimize=True)
    icon.save(folder / "ic_launcher_round.png", optimize=True)

# Android adaptive icons: keep the same PWA artwork, centered safely inside the mask.
foreground = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
fg = artwork.resize((324, 324), Image.Resampling.LANCZOS)
foreground.alpha_composite(fg, ((432 - 324) // 2, (432 - 324) // 2))
for density in ("mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"):
    folder = res / f"mipmap-{density}"
    foreground.save(folder / "ic_launcher_foreground.png", optimize=True)

adaptive = res / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True, exist_ok=True)
xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
'''
(adaptive / "ic_launcher.xml").write_text(xml, encoding="utf-8")
(adaptive / "ic_launcher_round.xml").write_text(xml, encoding="utf-8")

theme = manifest.get("theme_color", "#101010")
if not re.fullmatch(r"#[0-9A-Fa-f]{6}", theme):
    theme = "#101010"
values = res / "values"
values.mkdir(parents=True, exist_ok=True)
colors = f'''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">{theme}</color>
</resources>
'''
(values / "ic_launcher_background.xml").write_text(colors, encoding="utf-8")
print(f"Android launcher icons updated from {source}")
