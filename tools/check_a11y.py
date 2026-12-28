#!/usr/bin/env python3
"""Static WCAG 2.1 AA checks for public First Officer pages.

Run from the repo root:

    python3 tools/check_a11y.py
    python3 tools/check_a11y.py --quiet

Exit 0 pass, exit 1 a page breaks a check, exit 2 the check could not see the pages.
The legal archive under legal/ is a dated record and is not rewritten or checked here.
"""
import argparse
import os
import re
import sys

PASS, FAIL, CANNOT_SEE = 0, 1, 2
ROOT_SKIP = {".git", "legal", "recovered", "node_modules", "content-assets"}


class CannotSee(Exception):
    pass


def pages(root):
    found = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in ROOT_SKIP and not d.startswith(".")]
        rel_dir = os.path.relpath(dirpath, root).replace(os.sep, "/")
        if rel_dir == "legal" or rel_dir.startswith("legal/"):
            continue
        for name in filenames:
            if name.endswith(".html"):
                rel = name if rel_dir == "." else f"{rel_dir}/{name}"
                found.append(rel)
    if not found:
        raise CannotSee("no HTML pages found")
    return sorted(found)


def is_redirect(raw):
    return re.search(r"""http-equiv\s*=\s*["']?refresh""", raw, re.I) is not None


def check_page(rel, raw):
    fails = []
    if is_redirect(raw):
        if not re.search(r"<html[^>]*\blang\s*=", raw, re.I):
            fails.append(f"{rel}: missing html lang")
        if not re.search(r"<title>[^<]+</title>", raw, re.I):
            fails.append(f"{rel}: missing title")
        if not re.search(r"<a\b[^>]*href=", raw, re.I):
            fails.append(f"{rel}: redirect has no followable link")
        return fails

    if not re.search(r"<html[^>]*\blang\s*=\s*['\"]en['\"]", raw, re.I):
        fails.append(f"{rel}: html lang is not en")
    if not re.search(r"<title>[^<]{3,}</title>", raw, re.I):
        fails.append(f"{rel}: missing descriptive title")
    if not re.search(r"<main\b", raw, re.I):
        fails.append(f"{rel}: missing main landmark")
    elif not re.search(r'<main\b[^>]*\bid\s*=\s*["\']main-content["\']', raw, re.I):
        fails.append(f"{rel}: main is missing id=main-content")
    if not re.search(r"<h1\b", raw, re.I):
        fails.append(f"{rel}: missing h1")

    for m in re.finditer(r"<img\b([^>]*)>", raw, re.I):
        attrs = m.group(1)
        if not re.search(r"\balt\s*=", attrs, re.I):
            src = re.search(r'\bsrc\s*=\s*["\']([^"\']+)', attrs, re.I)
            fails.append(f"{rel}: img missing alt ({src.group(1) if src else 'no src'})")
        else:
            alt = re.search(r'\balt\s*=\s*["\']([^"\']*)["\']', attrs, re.I)
            if alt and re.search(r"\.(jpe?g|png|webp|gif|svg)$", alt.group(1), re.I):
                fails.append(f"{rel}: img alt looks like a filename ({alt.group(1)})")

    if re.search(r"<(video|audio)\b", raw, re.I):
        if not re.search(r"<track\b[^>]*\bkind\s*=\s*['\"]captions['\"]", raw, re.I) and "transcript" not in raw.lower():
            fails.append(f"{rel}: media element without captions or a transcript")
    return fails


def check_chrome(root):
    fails = []
    path = os.path.join(root, "assets", "fo-chrome.js")
    try:
        raw = open(path, encoding="utf-8").read()
    except OSError as e:
        raise CannotSee(f"assets/fo-chrome.js could not be read: {e}")
    if "Skip to main content" not in raw:
        fails.append("assets/fo-chrome.js: skip link text is not 'Skip to main content'")
    if 'href=\\"#main-content\\"' not in raw and 'href="#main-content"' not in raw:
        fails.append("assets/fo-chrome.js: skip link does not target #main-content")
    if "Pause moving content" not in raw and "Pause" not in raw:
        fails.append("assets/fo-chrome.js: ticker pause control missing")
    if "prefers-reduced-motion" not in raw:
        fails.append("assets/fo-chrome.js: reduced motion handling missing")
    css = os.path.join(root, "assets", "fo-a11y.css")
    if not os.path.isfile(css):
        fails.append("assets/fo-a11y.css is missing")
    return fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=".")
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    try:
        rels = pages(root)
        fails = check_chrome(root)
        for rel in rels:
            path = os.path.join(root, rel)
            try:
                raw = open(path, encoding="utf-8").read()
            except OSError as e:
                raise CannotSee(f"{rel} could not be read: {e}")
            fails.extend(check_page(rel, raw))
    except CannotSee as e:
        print(f"CANNOT SEE: {e}", file=sys.stderr)
        return CANNOT_SEE
    if fails:
        if not args.quiet:
            print(f"FAIL {len(fails)}")
            for f in fails:
                print(" ", f)
        else:
            print(f"FAIL {len(fails)}")
        return FAIL
    print(f"PASS {len(rels)} pages")
    return PASS


if __name__ == "__main__":
    sys.exit(main())
