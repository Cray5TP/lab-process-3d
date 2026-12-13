"""Write data.js (numbers for the README figures) from analysis/results.json, so figures cannot drift from the measurements."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]
r = json.loads((ROOT / "analysis" / "results.json").read_text(encoding="utf-8"))
(pathlib.Path(__file__).parent / "data.js").write_text("window.R = " + json.dumps(r, ensure_ascii=False) + ";\n", encoding="utf-8")
print("wrote data.js", r["scenes_total"], "scenes")
