"""Turn site/index.html into the fragment the Artifact host wants (no doctype/html/head/body tags).
The standalone site stays as is. Usage: python3 build_artifact.py  ->  writes site-artifact.html next to this file."""
import re, pathlib
here = pathlib.Path(__file__).parent
src = (here / "site" / "index.html").read_text(encoding="utf-8")
head = re.search(r"<head>(.*?)</head>", src, re.S).group(1)
body = re.search(r"<body>(.*)</body>", src, re.S).group(1)
head = re.sub(r'\s*<meta charset[^>]*>', "", head)
head = re.sub(r'\s*<meta name="viewport"[^>]*>', "", head)
head = re.sub(r'\s*<meta name="theme-color"[^>]*>', "", head)
fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Tiro+Devanagari+Hindi:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Hind:wght@400;500;600&display=swap">'
out = head.strip() + "\n" + fonts + "\n" + body.strip() + "\n"
(here / "site-artifact.html").write_text(out, encoding="utf-8")
print("wrote site-artifact.html", len(out), "bytes")
