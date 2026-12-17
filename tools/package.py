"""Crea lo ZIP completo per il corso, con ordine e timestamp riproducibili."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parent.parent
version = json.loads((root / "manifest.json").read_text())["version"]
destination = root.parent / "output" / ("promptfit-" + version + ".zip")
destination.parent.mkdir(exist_ok=True)
skip = {"node_modules", ".git", "__pycache__"}
files = [p for p in sorted(root.rglob("*")) if p.is_file()
         and not any(part in skip for part in p.relative_to(root).parts)
         and p.name != ".DS_Store" and p.suffix != ".pyc"]
with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path in files:
        info = zipfile.ZipInfo("promptfit/" + path.relative_to(root).as_posix(), (2026, 11, 22, 12, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o100644 << 16
        archive.writestr(info, path.read_bytes())
print(json.dumps({"path": str(destination), "files": len(files),
                  "sha256": hashlib.sha256(destination.read_bytes()).hexdigest()}))
