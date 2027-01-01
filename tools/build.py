"""Build the portable offline HTML file, or check it without modifying it."""

import argparse
import base64
import json
import re
from pathlib import Path

import reader

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUTPUT = ROOT / "ORBIT_CCA-F.html"


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def build():
    data = json.loads(read("library.json"))
    bank = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    png = base64.b64encode((SRC / "sky.png").read_bytes()).decode("ascii")
    css = "\n".join(read(name) for name in ("style.css", "mobile.css", "reader.css", "loop.css"))
    if css.count("url(sky.png)") != 1 or "</style" in css.lower():
        raise ValueError("Expected one sky.png reference and inline-safe styles.")

    parts = {
        "art": read("art.js"),
        "library": "const DATA=" + bank + ";",
        "game": read("loop.js") + "\n" + read("game.js"),
    }
    for name, script in parts.items():
        if "</script" in script.lower():
            raise ValueError(f"Unsafe closing script tag in {name}.")

    parts["styles"] = css.replace("url(sky.png)", f'url("data:image/png;base64,{png}")')
    parts["reader"] = reader.render(data)
    template = read("index.template.html")
    slots = re.compile(r"{{(\w+)}}")
    if sorted(slots.findall(template)) != sorted(parts):
        raise ValueError("Missing or duplicated template slot.")
    return slots.sub(lambda match: parts[match[1]], template).encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the HTML file is out of date.")
    args = parser.parse_args()
    bundle = build()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != bundle:
            raise SystemExit(f"Run python3 tools/build.py to regenerate {OUTPUT.name}.")
        print(f"{OUTPUT.name} matches the source files.")
    else:
        OUTPUT.write_bytes(bundle)
        print(f"Built {OUTPUT.name} ({len(bundle):,} bytes).")


if __name__ == "__main__":
    main()
