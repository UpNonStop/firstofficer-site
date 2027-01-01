#!/usr/bin/env python3
"""Widget checks for companion PII masking, link cards, and the composer limit.

Run from the repo root:

    python3 tools/test_fo_companion.py
"""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = (ROOT / "assets" / "fo-companion.js").read_text(encoding="utf-8")


def fail(msg):
    print("FAIL", msg)
    return 1


def main():
    errors = 0
    if 'maxlength="280"' in SRC or "maxlength=\"280\"" in SRC:
        errors += fail("composer still uses maxlength 280")
    if "ASK_MAX = 1000" not in SRC:
        errors += fail("ASK_MAX is not 1000")
    if "data.linkCard || data.link" not in SRC:
        errors += fail("normalizeRemote does not honor linkCard")
    if "foc-mob-more" not in SRC:
        errors += fail("mobile follow-up chips missing")
    if "esc(scrub(active.q))" not in SRC:
        errors += fail("mobile answer view does not keep the asked question")
    if "hasPii(original)" not in SRC:
        errors += fail("PII questions are not refused in the widget")

    match = re.search(r"function scrub\(text\) \{.*?\n  \}", SRC, re.S)
    if not match:
        return fail("could not find scrub()")
    script = match.group(0) + """
const cases = [
  ["here is my card number 4111111111111111", "4111111111111111"],
  ["ssn 123-45-6789", "123-45-6789"],
  ["account number 123456789012", "123456789012"],
  ["my password is hunter2", "hunter2"],
  ["What is the best card for $40k a month in ad spend?", null],
];
for (const [input, secret] of cases) {
  const out = scrub(input);
  if (secret && out.includes(secret)) {
    console.error("scrub left secret in:", input, "->", out);
    process.exit(1);
  }
  if (!secret && out !== input) {
    console.error("scrub changed a safe question:", input, "->", out);
    process.exit(1);
  }
}
console.log("scrub cases ok");
"""
    proc = subprocess.run(["node", "-e", script], capture_output=True, text=True)
    if proc.returncode != 0:
        errors += fail(proc.stderr or proc.stdout or "node scrub test failed")
    else:
        print(proc.stdout.strip())

    if errors:
        print(f"FAIL {errors}")
        return 1
    print("PASS companion widget checks")
    return 0


if __name__ == "__main__":
    sys.exit(main())
