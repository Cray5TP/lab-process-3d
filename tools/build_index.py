"""Write web/scenes.json (id + title of every scene) for index.html."""
import json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _server import WEB, scene_ids

rows = []
for i in scene_ids():
    m = re.search(r"^\s*title:\s*'((?:[^'\\]|\\.)*)'", (WEB / "scenes" / f"{i}.js").read_text(encoding="utf-8"), re.M)
    rows.append({"id": i, "title": m.group(1).replace("\\'", "'") if m else i})
(WEB / "scenes.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
print(len(rows), "scenes")
