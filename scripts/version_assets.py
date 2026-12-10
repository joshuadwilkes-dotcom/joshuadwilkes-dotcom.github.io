#!/usr/bin/env python3
"""Stamp style.css and script.js references with a content hash: style.css?v=<hash>.

Why: GitHub Pages serves every file with Cache-Control: max-age=600. Without a version in the URL,
a browser can combine freshly fetched HTML with a stylesheet or script cached from an earlier
deploy (new markup, old CSS), which breaks the layout. A content hash changes the URL whenever the
file changes, so the pair always matches. Run this after any edit to style.css or script.js; the
git pre-commit hook in this clone does it automatically and re-stages the HTML files.
"""
import hashlib, re, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
hashes = {n: hashlib.sha1((root / n).read_bytes()).hexdigest()[:8] for n in ("style.css", "script.js")}
pattern = re.compile(r'((?:href|src)=")(style\.css|script\.js)(?:\?v=[0-9a-f]+)?(")')
changed = []
for page in sorted(root.glob("*.html")):
    text = page.read_text(encoding="utf-8")
    new = pattern.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={hashes[m.group(2)]}{m.group(3)}", text)
    if new != text:
        page.write_text(new, encoding="utf-8")
        changed.append(page.name)
print("versions:", hashes, "updated:", changed or "none")
