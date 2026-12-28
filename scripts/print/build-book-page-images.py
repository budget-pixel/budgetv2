#!/usr/bin/env python3
"""Make the page pictures shown by the online budget book.

The book viewer (assets/js/budget-book-viewer.js) shows one WebP picture per
page of the published PDF. Run this after any change to the PDF:

    python3 scripts/print/build-book-page-images.py
    node scripts/bump-asset-versions.mjs

Only pages whose picture changed are rewritten. manifest.json records which
PDF the pictures came from; `npm test` fails if the PDF has changed since.
"""
import hashlib
import io
import json
import re
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PDF = ROOT / "output/pdf/walton-county-fy2027-budget-book.pdf"
OUT = ROOT / "assets/budget-book-pages"
VIEWER = ROOT / "assets/js/budget-book-viewer.js"
WIDTH = 1100
QUALITY = 80


def render(index):
    with fitz.open(PDF) as doc:
        page = doc[index]
        zoom = WIDTH / page.rect.width
        pix = page.get_pixmap(matrix=fitz.Matrix(zoom, zoom), alpha=False)
    data = io.BytesIO()
    Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(
        data, "WEBP", quality=QUALITY, method=4)
    target = OUT / f"page-{index + 1:03d}.webp"
    if target.exists() and target.read_bytes() == data.getvalue():
        return False
    target.write_bytes(data.getvalue())
    return True


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with fitz.open(PDF) as doc:
        count = len(doc)
    with ProcessPoolExecutor(max_workers=4) as pool:
        changed = sum(pool.map(render, range(count)))
    wanted = {f"page-{n:03d}.webp" for n in range(1, count + 1)}
    for old in OUT.glob("page-*.webp"):
        if old.name not in wanted:
            old.unlink()
    (OUT / "manifest.json").write_text(json.dumps({
        "pdf": PDF.name,
        "pdfSha1": hashlib.sha1(PDF.read_bytes()).hexdigest(),
        "pages": count,
    }, indent=2) + "\n")
    source = VIEWER.read_text()
    updated, found = re.subn(r"PAGE_COUNT=\d+", f"PAGE_COUNT={count}", source, count=1)
    if not found:
        raise SystemExit("PAGE_COUNT not found in " + VIEWER.name)
    if updated != source:
        VIEWER.write_text(updated)
    size = sum(f.stat().st_size for f in OUT.glob("page-*.webp")) / 1048576
    print(f"{count} pages, {changed} picture(s) updated, {size:.1f} MB in total.")


if __name__ == "__main__":
    main()
