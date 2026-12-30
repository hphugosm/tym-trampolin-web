#!/usr/bin/env python3
"""Build the bilingual A4 and social assets or package already rendered copies."""
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

TOOLS = Path(__file__).resolve().parent
PRESS = TOOLS.parent / "tym-trampolin-astro/public/press"


def pack():
    files = [
        "README.txt", "README.md", "Logo.png", "Logo-web.webp",
        "logo-trampolin.svg", "logo-trampolin-dark.svg", "partner-onepager.pdf",
        *(f"FONT-LICENSE-{name}.txt" for name in ("space-grotesk", "newsreader", "inter")),
    ]
    for language in ("cs", "en"):
        files += [f"{name}-{language}.pdf" for name in ("team-profile", "selected-projects", "achievements", "solar-method", "forecast-note")]
        files.append(f"team-facts-{language}.txt")
    for filename in files:
        assert (PRESS / filename).stat().st_size > 0, f"Missing material: {filename}"
    with ZipFile(PRESS / "press-kit.zip", "w") as archive:
        for name in files:
            info = ZipInfo(name, date_time=(2026, 12, 29, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            archive.writestr(info, (PRESS / name).read_bytes(), compress_type=ZIP_DEFLATED)
    print(f"Packaged and checked {len(files)} press files.")


if __name__ == "__main__":
    if "--pack-only" in sys.argv:
        pack()
    else:
        subprocess.run(["npm", "run", "materials"], cwd=TOOLS / "portfolio", check=True)
