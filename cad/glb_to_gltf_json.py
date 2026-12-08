"""Convert .glb files to self-contained glTF JSON (buffer embedded as a base64 data URI), saved as .gltf.json."""
import base64, json, struct, sys
from pathlib import Path

for p in map(Path, sys.argv[1:]):
    b = p.read_bytes()
    magic, ver, length = struct.unpack_from("<4sII", b, 0)
    assert magic == b"glTF" and ver == 2, p
    off, doc, binchunk = 12, None, b""
    while off < length:
        clen, ctype = struct.unpack_from("<II", b, off)
        data = b[off + 8: off + 8 + clen]
        if ctype == 0x4E4F534A:
            doc = json.loads(data)
        elif ctype == 0x004E4942:
            binchunk = data
        off += 8 + clen
    doc["buffers"][0]["uri"] = "data:application/octet-stream;base64," + base64.b64encode(binchunk).decode()
    out = p.with_suffix(".gltf.json")
    out.write_text(json.dumps(doc, separators=(",", ":")))
    print(out.name, round(out.stat().st_size / 1e6, 1), "MB")
