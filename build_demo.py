"""Build a small static bundle for the KCG profile and Inventory demo."""

import re
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
PAGES = {
    ROOT / "KCG Home v4.dc.html": PUBLIC / "index.html",
    ROOT / "KCG Website.dc.html": PUBLIC / "inventory.html",
}


def link(source: Path, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists() or destination.is_symlink():
        if destination.is_dir() and not destination.is_symlink():
            raise RuntimeError(f"Refusing to replace directory: {destination}")
        destination.unlink()
    destination.symlink_to(os.path.relpath(source, destination.parent))


assets = set()
for source, destination in PAGES.items():
    link(source, destination)
    assets.update(re.findall(r"uploads/([A-Za-z0-9._-]+)", source.read_text()))

link(ROOT / "support.js", PUBLIC / "support.js")
for name in sorted(assets):
    link(ROOT / "uploads" / name, PUBLIC / "uploads" / name)

print(f"Built {len(PAGES)} pages and {len(assets)} images into public/.")
