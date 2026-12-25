import json, struct
from pathlib import Path
root = Path("build/assets")
report = []
for path in sorted(root.glob("*.glb")):
    with path.open("rb") as f:
        magic, version, total = struct.unpack("<4sII", f.read(12))
        assert magic == b"glTF" and version == 2 and total == path.stat().st_size
        size, kind = struct.unpack("<I4s", f.read(8))
        assert kind == b"JSON"
        doc = json.loads(f.read(size))
    budget = {"portal.glb": 2, "forest.glb": 4}.get(path.name, 4)
    mib = total / 1048576
    row = dict(file=path.name, bytes=total, MiB=round(mib, 2), mobile_budget_MiB=budget,
               within_budget=mib <= budget, meshes=len(doc.get("meshes", [])),
               nodes=len(doc.get("nodes", [])), images=len(doc.get("images", [])))
    report.append(row)
    if not row["within_budget"]:
        print(f"::warning::{path.name} exceeds mobile target: {mib:.2f} MiB")
assert report, "No runtime GLB assets generated"
(root / "asset-report.json").write_text(json.dumps(report, indent=2))
print(json.dumps(report, indent=2))
