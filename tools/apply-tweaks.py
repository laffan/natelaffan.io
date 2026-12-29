#!/usr/bin/env python3
"""Write a Static Tweaker log back into this site's 11ty sources.

    python3 tools/apply-tweaks.py edits.txt --dry-run
    python3 tools/apply-tweaks.py edits.txt
    pbpaste | python3 tools/apply-tweaks.py -

The log names the built pages (carnet/index.html, index.html ...). This asks
11ty which source each page comes from, then looks for every edit in that
source first and in the layouts in src/_includes after it, since text such as
the header lives in a layout. The matching itself is static-tweaker's own
apply.py (tools/static-tweaker/), unchanged. Run from the repository root,
after npm install.
"""
import importlib.util, json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("st_apply", ROOT / "tools/static-tweaker/apply.py")
st = importlib.util.module_from_spec(spec)
spec.loader.exec_module(st)


def page_sources():
    """Built page (relative to _site) -> its source file, from 11ty."""
    out = subprocess.run(["npx", "@11ty/eleventy", "--to=json", "--quiet"], cwd=ROOT,
                         capture_output=True, text=True, check=True).stdout
    pages = json.loads(out[out.find("["):])
    return {str(Path(p["outputPath"]).relative_to("_site")): ROOT / p["inputPath"] for p in pages}


def main(argv):
    dry = "--dry-run" in argv
    args = [a for a in argv if not a.startswith("--")]
    if len(args) != 1:
        print(__doc__)
        return 2
    raw = sys.stdin.read() if args[0] == "-" else Path(args[0]).read_text(encoding="utf-8")
    log = json.loads(raw[raw.find("{"):raw.rfind("}") + 1])
    sources = page_sources()
    layouts = sorted((ROOT / "src/_includes").glob("*"))
    texts = [e for e in log["edits"] if not e.get("reorder")]
    orders = sorted((e for e in log["edits"] if e.get("reorder")),
                    key=lambda e: e["reorder"].count(">"), reverse=True)
    files, failed = {}, 0
    for n, edit in enumerate(texts + orders, 1):
        fn = st.apply_reorder_html if edit.get("reorder") else st.apply_html
        what = edit.get("near") or edit.get("selector") or edit.get("reorder")
        if edit.get("json"):
            status, where = "NOT FOUND (data-file edits aren't used on this site)", None
        else:
            first = sources.get(edit["file"])
            candidates = ([first] if first else []) + layouts
            status, where = "NOT FOUND (no source for this page)", None
            for path in candidates:
                if path not in files:
                    files[path] = path.read_text(encoding="utf-8")
                new, s = fn(files[path], edit)
                if s.startswith(("applied", "already")):
                    files[path], status, where = new, s, path
                    break
                if path == candidates[0] or not s.startswith("NOT FOUND"):
                    status = s
        if not status.startswith(("applied", "already")):
            failed += 1
        place = f" -> {where.relative_to(ROOT)}" if where else ""
        print(f"{n:>3}. {edit['file']} {what}{place}\n     {status}")
    if not dry:
        for path, text in files.items():
            if text != path.read_text(encoding="utf-8"):
                path.write_text(text, encoding="utf-8")
    total = len(log["edits"])
    print(f"\n{total - failed} of {total} handled" + (" (dry run, nothing written)" if dry else "")
          + (f"; {failed} need a hand" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
