#!/usr/bin/env python3
"""Fetch the full prompts behind the designs on https://budarina.design/prompts (Marina Budarina's curated collection).

Why a script: the repo is public and the prompts are someone else's curated work, so the repo keeps only summaries and attribution (see library.md).
This script pulls the full text on demand into a local cache OUTSIDE the repo.

Needs the hosts `budarina.design` and `framerusercontent.com` to be reachable (in the cloud environment they are on the allowlist).
Usage: python3 fetch_budarina_prompts.py [out_dir] [--images]
Default out_dir: ~/.claude/design-ideas-cache/budarina   (files: prompts.json, NN-slug.md, and images/ with --images)
"""
import json, os, re, sys, urllib.request

URL = "https://budarina.design/prompts"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
OUT = args[0] if args else os.path.expanduser("~/.claude/design-ideas-cache/budarina")
WITH_IMAGES = "--images" in sys.argv

# Framer CMS field ids on that page (they change only if the site is rebuilt; the check below warns if they do)
FIELDS = {"dH4IppuDq": "image", "lEyC67Hb8": "slug", "KTrlCARer": "video_prompt", "eGusg9Urc": "image_prompt", "PHlTXYq_c": "vibe_code_prompt", "xbl4RfUIl": "instagram"}


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (design-ideas skill)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


html = get(URL).decode("utf-8", "ignore")
m = re.search(r'<script type="framer/handover" id="__framer__handoverData">(.*?)</script>', html, re.S)
if not m:
    sys.exit("Could not find the embedded data (the site may have changed).")
flat = json.loads(m.group(1))


def resolve(i, depth=0):
    v = flat[i]
    if depth > 40:
        return None
    if isinstance(v, list):
        if v and v[0] == "Map":
            return {str(resolve(v[k], depth + 1)): resolve(v[k + 1], depth + 1) for k in range(1, len(v), 2)}
        return [resolve(x, depth + 1) if isinstance(x, int) else x for x in v]
    if isinstance(v, dict):
        return {k: (resolve(x, depth + 1) if isinstance(x, int) else x) for k, x in v.items()}
    return v


root = resolve(0)
records = next(iter(root["0"].values()))
unknown = sorted({k for r in records for k in r} - set(FIELDS) - {"id"})
if unknown:
    print("WARNING: new field ids on the page (mapping may be out of date):", unknown)

items = []
for n, rec in enumerate(records, 1):
    item = {"n": n}
    for fid, name in FIELDS.items():
        cell = rec.get(fid)
        val = cell["value"] if cell else ""
        if isinstance(val, dict):
            val = val.get("src", "")
        item[name] = val
    items.append(item)

os.makedirs(OUT, exist_ok=True)
json.dump(items, open(os.path.join(OUT, "prompts.json"), "w"), ensure_ascii=False, indent=1)
for it in items:
    parts = [f"# {it['n']:02d} {it['slug']}", f"Source: {URL} (Marina Budarina). Private working copy, do not republish.", ""]
    if it["instagram"]:
        parts += [f"Instagram: {it['instagram']}", ""]
    for key, title in (("vibe_code_prompt", "Vibe-code prompt"), ("image_prompt", "Image prompt"), ("video_prompt", "Video prompt")):
        if it[key]:
            parts += [f"## {title}", "", it[key], ""]
    open(os.path.join(OUT, f"{it['n']:02d}-{it['slug']}.md"), "w").write("\n".join(parts))
    if WITH_IMAGES and it["image"]:
        os.makedirs(os.path.join(OUT, "images"), exist_ok=True)
        base = it["image"].split("?")[0]
        open(os.path.join(OUT, "images", f"{it['n']:02d}-{it['slug']}.jpg"), "wb").write(get(base + "?width=1000"))

print(f"{len(items)} designs written to {OUT}")
for it in items:
    kinds = [k for k in ("vibe_code_prompt", "image_prompt", "video_prompt") if it[k]]
    print(f"{it['n']:02d} {it['slug']:32s} {', '.join(k.replace('_prompt', '') for k in kinds)}")
