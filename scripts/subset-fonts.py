#!/usr/bin/env python3
"""Rebuild the Chinese font subsets in public/fonts/ from the site's copy.

Run this whenever Chinese text on / or /cerydra/ changes; a character missing
from a subset is drawn in a platform font and looks different from its
neighbours.

    python3 scripts/subset-fonts.py

Needs FontTools and brotli (`pip install fonttools brotli`). The variable
source fonts are downloaded once from the Google Fonts repository into
~/.cache/hyacine-fonts. Each subset keeps every character it already has and
adds every non-ASCII character found in the copy.
"""

from __future__ import annotations

import glob
import io
import json
import os
import sys
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.expanduser("~/.cache/hyacine-fonts")
BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl"

# name -> (source path in google/fonts, wght axis setting)
FONTS = {
    "NotoSerifSC": ("notoserifsc/NotoSerifSC%5Bwght%5D.ttf", 560),
    "NotoSansSC": ("notosanssc/NotoSansSC%5Bwght%5D.ttf", (400, 650)),
}


def copy_text() -> str:
    files = glob.glob(os.path.join(ROOT, "src", "**", "*.tsx"), recursive=True)
    files = [f for f in files if "liquid-glass" not in f]
    files += [os.path.join(ROOT, p, "index.html") for p in ("", "research", "research/hatb", "research/togawa-test", "cerydra")]
    files.append(os.path.join(ROOT, "src", "site", "hatb-data.ts"))
    text = "".join(io.open(f, encoding="utf-8").read() for f in files)
    # Articles: only what is set in the site's fonts. Their running text uses
    # the reader's system font, so a few thousand characters stay out of these.
    for path in glob.glob(os.path.join(ROOT, "src", "articles", "**", "*.json"), recursive=True):
        if os.path.basename(path) == "list.json":
            continue
        article = json.load(io.open(path, encoding="utf-8"))
        text += article["title"]["zh"] + article["summary"]["zh"]
        text += "".join(block["zh"] + block.get("short", {}).get("zh", "") for block in article["blocks"] if block["type"] == "h")
        text += "".join(block["title"]["zh"] for block in article["blocks"] if block["type"] == "details")
    return text


def source(path: str) -> str:
    os.makedirs(CACHE, exist_ok=True)
    local = os.path.join(CACHE, os.path.basename(path).replace("%5B", "[").replace("%5D", "]"))
    if not os.path.exists(local):
        print("downloading", path)
        urllib.request.urlretrieve(f"{BASE}/{path}", local)
    return local


def main() -> int:
    wanted = {ord(c) for c in copy_text() if ord(c) > 0x7F}
    for name, (path, wght) in FONTS.items():
        out = os.path.join(ROOT, "public", "fonts", f"{name}.woff2")
        keep = set(TTFont(out).getBestCmap()) if os.path.exists(out) else set()
        font = TTFont(source(path))
        available = set(font.getBestCmap())
        unicodes = (keep | wanted) & available
        missing = sorted(chr(c) for c in wanted - available)

        options = subset.Options()
        options.hinting = False
        options.layout_features = ["*"]
        options.notdef_outline = True
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=sorted(unicodes))
        subsetter.subset(font)

        font = instancer.instantiateVariableFont(font, {"wght": wght})
        font.flavor = "woff2"
        font.save(out)
        added = "".join(sorted(chr(c) for c in unicodes - keep))
        print(f"{name}: {len(unicodes)} characters, {os.path.getsize(out)} bytes, added: {added or '-'}")
        if missing:
            print(f"  not in the source font: {''.join(missing)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
