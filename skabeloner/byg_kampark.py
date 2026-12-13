"""Bygger kampark-remarkable.pdf og en PNG pr. side fra kampark-remarkable.html med Chrome (headless).

Kør fra projektmappen:  python skabeloner/byg_kampark.py
PNG'erne er 1404 x 1872 px, reMarkable 2's skærm.
"""
import shutil
import subprocess
from pathlib import Path

MAPPE = Path(__file__).resolve().parent
HTML = MAPPE / "kampark-remarkable.html"
PDF = MAPPE / "kampark-remarkable.pdf"
KOPI = Path.home() / "Downloads" / "reMarkable"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

SIDE_PX = 157 / 25.4 * 96  # en side i CSS-pixels (bredde)
SKALA = 1404 / SIDE_PX
HOJDE_PX = 210 / 25.4 * 96

url = HTML.as_uri()
faelles = [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=8000"]

subprocess.run(faelles + ["--no-pdf-header-footer", f"--print-to-pdf={PDF}", url], check=True)

# Skærmbillede af begge sider oven på hinanden, derefter klippet i to.
samlet = MAPPE / "_samlet.png"
subprocess.run(faelles + [f"--force-device-scale-factor={SKALA}",
                          f"--window-size={round(SIDE_PX)},{round(HOJDE_PX * 2)}",
                          f"--screenshot={samlet}", url], check=True)
from PIL import Image  # noqa: E402

billede = Image.open(samlet).convert("L")
for nr in (0, 1):
    side = billede.crop((0, nr * 1872, 1404, (nr + 1) * 1872))
    side.save(MAPPE / f"kampark-remarkable-side{nr + 1}.png")
samlet.unlink()

KOPI.mkdir(parents=True, exist_ok=True)
shutil.copy2(PDF, KOPI / PDF.name)
print("PDF:", PDF)
print("Kopi:", KOPI / PDF.name)
