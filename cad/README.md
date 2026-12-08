# Spine and brain-stem attachment: CAD concepts

Five parametric concepts for a wearable spine and brain-stem attachment, modelled in CadQuery. They share one mounting architecture and differ in aesthetic.

| # | Name | Aesthetic | Source |
|---|------|-----------|--------|
| 1 | RONIN-9 | Cyberpunk | `concept_1_cyberpunk.py` |
| 2 | ROOTLINE | Solarpunk | `concept_2_solarpunk.py` |
| 3 | AXIS | Clean / minimal | `concept_3_minimal.py` |
| 4 | AURELIAN | Art Deco / retro-futurist | `concept_4_artdeco.py` |
| 5 | BASTION-05 | Brutalist, detailed (Unitree quadruped + pressed-steel chair + 'Sentience' implant references) | `concept_5_brutalist.py` |

## Shared architecture (`common.py`)

- Units mm. +X wearer's left, +Y posterior, +Z up. Origin near the foramen magnum.
- **Cranial module** on the occiput, with one lead to the medulla (brain stem).
- **Dorsal chain**: eight segments between the spinous processes, C1/C2 to T1/T2, one lead each to the cord (BASTION-05 uses six thicker modules over the same span).
- Parts are placed with `place(shape, s)`, which follows a spline fitted to the dorsal skin line (cervical lordosis), in a local frame: x lateral, y outward, z up the spine.
- `body_point(z, theta, offset)` gives points on the neck and upper-torso surface for anything that wraps around the neck.
- `anatomy.py` builds the ghost reference: head, neck and shoulders, vertebrae C1 to T3, brain stem and cord. It is simplified and not anatomically validated.

## Outputs

- `out/<n>_<style>.step`: STEP assembly with colours, one body per part (CAD).
- `out/<n>_<style>.stl`: printable mesh, leads excluded.
- `out/<n>_<style>.glb` and `.gltf.json`: viewer meshes with PBR materials.
- `out/<n>_<style>.json`: parts, materials, envelope, volume.
- `renders/`: hero, side and detail renders plus a board per concept and `overview.png`.
- `viewer/index.html`: interactive three.js viewer (loads the `.gltf.json` files and the per-concept `.json` files placed beside it).

## Rebuild

```bash
python -m venv .venv && .venv/bin/pip install cadquery trimesh
```

```bash
.venv/bin/python build.py
```

```bash
python3 glb_to_gltf_json.py out/*.glb
```

`build.py` takes module names to rebuild a subset, e.g. `build.py concept_3_minimal anatomy`.
