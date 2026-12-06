#!/usr/bin/env python3
"""Phone screenshots keep their transparent corners.

Every app screen in img/rec/app/ is drawn with its phone frame on a 720x1472
canvas, and the area outside the frame is transparent. Re-export one without
its alpha channel and the page shows black wedges at the phone's corners
(it happened to strategy.webp on Dec 3, 2026). This holds every image in that
folder to carrying an alpha channel. Standard library only.

    python3 tools/check_shots.py            # exit 0 pass, 1 fail, 2 cannot see
"""
import os
import struct
import sys

FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img", "rec", "app")


def webp_has_alpha(data):
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        return None
    i = 12
    while i + 8 <= len(data):
        kind, size = data[i:i + 4], struct.unpack("<I", data[i + 4:i + 8])[0]
        body = data[i + 8:i + 8 + size]
        if kind == b"VP8X":
            return bool(body[0] & 0x10)
        if kind == b"VP8L":
            return bool((struct.unpack("<I", body[1:5])[0] >> 28) & 1)
        if kind == b"VP8 ":
            return False
        i += 8 + size + (size & 1)
    return None


def png_has_alpha(data):
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    return data[25] in (4, 6) or b"tRNS" in data[:4096]


def main():
    try:
        names = sorted(n for n in os.listdir(FOLDER) if n.lower().endswith((".webp", ".png")))
    except OSError as e:
        print("CANNOT SEE:", e)
        return 2
    if not names:
        print("CANNOT SEE: no screenshots in", FOLDER)
        return 2
    bad, unread = [], []
    for n in names:
        with open(os.path.join(FOLDER, n), "rb") as f:
            data = f.read()
        alpha = webp_has_alpha(data) if n.lower().endswith(".webp") else png_has_alpha(data)
        if alpha is None:
            unread.append(n)
        elif not alpha:
            bad.append(n)
    for n in bad:
        print(f"FAIL: img/rec/app/{n} has no alpha channel; its corners render black. Re-export it with transparency.")
    for n in unread:
        print(f"CANNOT SEE: img/rec/app/{n} could not be read as WebP or PNG")
    if bad:
        print(f"VERDICT: FAIL, {len(bad)} of {len(names)} screenshots lost their transparency")
        return 1
    if unread:
        print("VERDICT: CANNOT SEE")
        return 2
    print(f"VERDICT: PASS, {len(names)} screenshots keep their transparent corners")
    return 0


if __name__ == "__main__":
    sys.exit(main())
