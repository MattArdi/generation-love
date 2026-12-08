"""Build every concept: STEP assembly (CAD), STL (print/mesh) and GLB (viewer/render) per concept,
plus a GLB of the ghost reference anatomy.

Usage:  python build.py [concept_module ...]
Output: cad/out/
"""
from __future__ import annotations

import importlib
import json
import sys
import time
from pathlib import Path

import cadquery as cq
import numpy as np
import trimesh

import anatomy

OUT = Path(__file__).parent / "out"
CONCEPTS = [
    "concept_1_cyberpunk",
    "concept_2_solarpunk",
    "concept_3_minimal",
    "concept_4_artdeco",
    "concept_5_brutalist",
]

TOL, ANG = 0.06, 0.15      # STL (fabrication)
VIEW_TOL, VIEW_ANG = 0.15, 0.3  # GLB (viewer)


def hex_rgba(h, a=1.0):
    h = h.lstrip("#")
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)] + [a]


def to_trimesh(shape, tol=TOL, ang=ANG):
    verts, tris = shape.tessellate(tol, ang)
    v = np.array([p.toTuple() for p in verts], dtype=np.float32)
    f = np.array(tris, dtype=np.int64)
    m = trimesh.Trimesh(v, f, process=True)
    return m


def pbr(spec, name="mat"):
    kw = dict(
        name=f"{name}@{spec.get('emissive_intensity', 0)}",
        baseColorFactor=hex_rgba(spec["color"], spec.get("opacity", 1.0)),
        metallicFactor=spec.get("metalness", 0.0),
        roughnessFactor=spec.get("roughness", 0.5),
        doubleSided=True,
    )
    if "emissive" in spec:
        kw["emissiveFactor"] = [min(1.0, c * spec.get("emissive_intensity", 1.0)) for c in hex_rgba(spec["emissive"])[:3]]
    if spec.get("opacity", 1.0) < 1.0:
        kw["alphaMode"] = "BLEND"
    return trimesh.visual.material.PBRMaterial(**kw)


def write_glb(meshes, path, extras=None):
    """meshes: list of (name, trimesh, material_key, spec). Coordinates converted mm -> m, Z-up -> Y-up."""
    scene = trimesh.Scene()
    # Z-up (CAD) to Y-up (glTF): rotate -90 deg about X
    R = trimesh.transformations.rotation_matrix(-np.pi / 2, [1, 0, 0])
    S = np.diag([0.001, 0.001, 0.001, 1.0])
    for name, m, mkey, spec in meshes:
        mm = m.copy()
        mm.apply_transform(S @ R)
        mm.visual = trimesh.visual.TextureVisuals(material=pbr(spec, mkey))
        scene.add_geometry(mm, node_name=name, geom_name=name,
                           metadata={"material": mkey, "extras": spec})
    scene.export(path)
    if extras:
        Path(str(path).replace(".glb", ".json")).write_text(json.dumps(extras, indent=2))


def build_concept(modname):
    t0 = time.time()
    mod = importlib.import_module(modname)
    parts = mod.build()
    stem = modname.replace("concept_", "")

    assy = cq.Assembly(name=mod.NAME)
    meshes, stl_parts = [], []
    for name, (shape, mkey) in parts.items():
        spec = mod.MATERIALS[mkey]
        r, g, b, _ = hex_rgba(spec["color"])
        assy.add(shape, name=name, color=cq.Color(r, g, b, 1.0))
        meshes.append((name, to_trimesh(shape, VIEW_TOL, VIEW_ANG), mkey, spec))
        if mkey != "lead":  # leads are implanted, not part of the printable housing
            stl_parts.append(to_trimesh(shape))

    assy.export(str(OUT / f"{stem}.step"))
    trimesh.util.concatenate(stl_parts).export(OUT / f"{stem}.stl")
    write_glb(meshes, OUT / f"{stem}.glb")

    dev = [shape for shape, mkey in parts.values() if mkey != "lead"]
    bb = cq.Compound.makeCompound(dev).BoundingBox()
    info = {
        "envelope_mm": [round(bb.xlen), round(bb.ylen), round(bb.zlen)],
        "volume_cm3": round(sum(sh.Volume() for sh in dev) / 1000, 1),
        "module": modname,
        "name": mod.NAME,
        "aesthetic": mod.AESTHETIC,
        "parts": {n: {"material": k} for n, (_, k) in parts.items()},
        "materials": mod.MATERIALS,
        "triangles": int(sum(len(m.faces) for _, m, _, _ in meshes)),
    }
    (OUT / f"{stem}.json").write_text(json.dumps(info, indent=2))
    print(f"{modname}: {len(parts)} parts, {info['triangles']} tris, {time.time() - t0:.1f}s")


ANATOMY_MATS = {
    "skin": dict(color="#9fb3c8", opacity=0.16, metalness=0.0, roughness=0.6),
    "bone": dict(color="#e8dfcf", opacity=0.55, metalness=0.0, roughness=0.7),
    "neural": dict(color="#f2a7a0", opacity=0.75, metalness=0.0, roughness=0.6),
}


def build_anatomy():
    head, neck = anatomy.skin_mesh()
    meshes = [("skin_head", head, "skin", ANATOMY_MATS["skin"]),
              ("skin_neck", neck, "skin", ANATOMY_MATS["skin"])]
    bones = [to_trimesh(s, 0.2, 0.3) for _, s in anatomy.bones()]
    meshes.append(("vertebrae", trimesh.util.concatenate(bones), "bone", ANATOMY_MATS["bone"]))
    meshes.append(("brainstem_cord", to_trimesh(anatomy.neural(), 0.2, 0.3), "neural", ANATOMY_MATS["neural"]))
    write_glb(meshes, OUT / "anatomy.glb")
    print("anatomy done")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    sys.path.insert(0, str(Path(__file__).parent))
    targets = sys.argv[1:] or CONCEPTS + ["anatomy"]
    for t in targets:
        if t == "anatomy":
            build_anatomy()
        else:
            build_concept(t)
