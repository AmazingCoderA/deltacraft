#!/usr/bin/env python3
"""Generate pixel-art grass-block icons for DeltaCraft."""
from __future__ import annotations

import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
MINI = os.path.join(ROOT, "mini")

GRASS = [(116, 192, 90), (103, 169, 74), (143, 227, 110), (76, 140, 52)]
DIRT = [(138, 96, 56), (132, 91, 53), (122, 84, 49), (153, 108, 64), (95, 61, 35)]


def rng(seed):
    a = seed
    def nxt():
        nonlocal a
        a = (a * 1664525 + 1013904223) & 0xffffffff
        return a / 0x100000000
    return nxt


def block(size: int, seed: int = 2026) -> Image.Image:
    """Abstract 16x16 texture rendered pixel-by-pixel onto a larger square."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cell = size / 16
    rnd = rng(seed)
    for y in range(16):
        for x in range(16):
            # top grass band with an uneven edge
            edge = 4 + (1 if (x * 7 + seed) % 5 == 0 else 0)
            if y < edge:
                col = GRASS[int(rnd() * len(GRASS))]
            elif y == edge:
                col = (62, 118, 45)
            else:
                col = DIRT[int(rnd() * len(DIRT))]
            d.rectangle([x * cell, y * cell, (x + 1) * cell - 1, (y + 1) * cell - 1], fill=col)
    return img


def rounded_icon(size: int, seed: int = 2026) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 0.22), fill=255)
    img.paste(block(size, seed), (0, 0), mask)
    return img


def main() -> None:
    os.makedirs(PUBLIC, exist_ok=True)
    os.makedirs(MINI, exist_ok=True)
    rounded_icon(512).save(os.path.join(PUBLIC, "icon-512.png"))
    rounded_icon(192).save(os.path.join(PUBLIC, "icon-192.png"))
    rounded_icon(180).save(os.path.join(PUBLIC, "apple-touch-icon.png"))
    # webxdc applies its own rounding, so keep the mini icon full-bleed
    block(512).save(os.path.join(MINI, "icon.png"))
    # a full-bleed 512 for maskable PWA use
    block(512).save(os.path.join(PUBLIC, "icon-maskable-512.png"))
    print("icons written")


if __name__ == "__main__":
    main()
