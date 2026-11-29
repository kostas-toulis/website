#!/usr/bin/env python3
"""Bundle and minify the site's 4 CSS sources into assets/css/site.min.css.

Zero external dependencies (Python stdlib only). Keeps the 4 source stylesheets
in assets/css/ human-readable as the single source of truth, and writes the
combined bundle alongside them so relative url(../fonts/...) paths resolve
identically.

Usage (from repo root):
    python3 _scripts/build-css.py
"""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
CSS_DIR = ROOT / "assets" / "css"
SOURCES = [
    "fonts.css",
    "tokens.css",
    "globals.css",
    "components.css",
]
OUTPUT = CSS_DIR / "site.min.css"


def minify_css(css: str) -> str:
    """Safely minify CSS while preserving quoted strings and calc() spacing."""
    out: list[str] = []
    buf: list[str] = []
    i = 0
    n = len(css)

    def flush_code() -> None:
        if not buf:
            return
        seg = "".join(buf)
        buf.clear()
        seg = re.sub(r"\s+", " ", seg)
        seg = re.sub(r"\s*([{};,])\s*", r"\1", seg)
        seg = re.sub(r"\(\s+", "(", seg)
        seg = re.sub(r"\s+\)", ")", seg)
        seg = re.sub(r":\s+", ":", seg)
        seg = re.sub(r";\}", "}", seg)
        out.append(seg)

    while i < n:
        ch = css[i]
        # Preserve single- or double-quoted strings verbatim
        if ch in ("'", '"'):
            flush_code()
            quote = ch
            j = i + 1
            while j < n:
                if css[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if css[j] == quote:
                    j += 1
                    break
                j += 1
            out.append(css[i:j])
            i = j
            continue

        # Strip /* ... */ comments (replace with space to prevent token merging)
        if ch == "/" and i + 1 < n and css[i + 1] == "*":
            end = css.find("*/", i + 2)
            if end == -1:
                break
            buf.append(" ")
            i = end + 2
            continue

        buf.append(ch)
        i += 1

    flush_code()
    result = "".join(out).strip()
    # Clean boundary whitespace between code segments and quoted strings (e.g. ": 'Font'")
    result = re.sub(r"([:{;,])\s+(['\"])", r"\1\2", result)
    result = re.sub(r"(['\"])\s+([};,)])", r"\1\2", result)
    return result + "\n"


def main() -> int:
    parts: list[str] = []
    raw_total = 0
    for name in SOURCES:
        path = CSS_DIR / name
        if not path.is_file():
            print(f"error: missing source stylesheet {path}", file=sys.stderr)
            return 1
        text = path.read_text(encoding="utf-8")
        raw_total += len(text.encode("utf-8"))
        parts.append(text)

    bundled = minify_css("\n".join(parts))
    OUTPUT.write_text(bundled, encoding="utf-8")

    out_bytes = len(bundled.encode("utf-8"))
    print(f"Built {OUTPUT.relative_to(ROOT)}: {raw_total:,} B -> {out_bytes:,} B")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
