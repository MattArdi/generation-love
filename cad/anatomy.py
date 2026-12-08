"""Ghost reference anatomy: skin (head, neck, upper torso), cervical/upper-thoracic vertebrae, brain stem and cord.

Only used for fit checks and renders; not part of any device.
"""
from __future__ import annotations

import math

import cadquery as cq
import numpy as np
import trimesh

from common import (CORD_YZ, HEAD_CENTER, HEAD_RADII, VERTEBRAE, V, body_section, cone_between,
                    cord_y, ellipsoid, skin_y, tapered_tube)


def skin_mesh(z_top=-5.0, z_bot=-240.0, rings=90, segs=96):
    """Head ellipsoid plus a lofted neck / shoulder shell."""
    head = trimesh.creation.icosphere(subdivisions=5, radius=1.0)
    head.apply_scale(HEAD_RADII)
    head.apply_translation(HEAD_CENTER)

    verts, faces = [], []
    zs = np.linspace(z_top, z_bot, rings)
    for z in zs:
        w, d, yc = body_section(z)
        for j in range(segs):
            th = 2 * math.pi * j / segs
            verts.append((w * math.sin(th), yc + d * math.cos(th), z))
    for i in range(rings - 1):
        for j in range(segs):
            a = i * segs + j
            b = i * segs + (j + 1) % segs
            c = (i + 1) * segs + j
            d_ = (i + 1) * segs + (j + 1) % segs
            faces += [(a, c, b), (b, c, d_)]
    neck = trimesh.Trimesh(np.array(verts), np.array(faces), process=True)
    return head, neck


def vertebra(name, z):
    """Simplified vertebra: body, neural arch around the cord, spinous and transverse processes."""
    cy = cord_y(z)
    thoracic = name.startswith("T")
    body_r = 9.0 if name in ("C1",) else (11.0 if not thoracic else 13.0)
    parts = []
    if name != "C1":  # the atlas has no body
        parts.append(cq.Solid.makeCylinder(body_r, 11, pnt=V(0, cy - 17, z - 5.5), dir=V(0, 0, 1)))
    ring = cq.Solid.makeTorus(9.0, 2.4, pnt=V(0, cy + 1, z), dir=V(0, 0, 1))
    parts.append(ring)
    # spinous process: C7 (vertebra prominens) and thoracic ones are longer and angle downward
    sp_len = {"C1": 8, "C2": 22, "C7": 36}.get(name, 30 if thoracic else 20)
    droop = 12 if thoracic else 4
    tip = V(0, cy + 9 + sp_len, z - droop)
    parts.append(cone_between(V(0, cy + 9, z), tip, 4.0, 2.2))
    parts.append(cq.Solid.makeSphere(2.6, pnt=tip))
    # transverse processes
    tw = 24 if not thoracic else 30
    for sx in (-1, 1):
        parts.append(cone_between(V(sx * 7, cy + 1, z), V(sx * tw, cy - 2 if not thoracic else cy + 6, z), 3.0, 2.0))
    return parts[0].fuse(*parts[1:]).clean()


def bones():
    return [(n, vertebra(n, z)) for n, z in VERTEBRAE]


def neural():
    """Brain stem (pons + medulla) tapering into the spinal cord."""
    pons = ellipsoid(17, 13, 15, center=(0, 2, 48))
    medulla = cone_between(V(0, 4, 40), V(0, 0, 0), 12.0, 8.0)
    cord_pts = [(0, y, z) for y, z in CORD_YZ if z <= 0]
    cord = tapered_tube(cord_pts, 7.5, 5.0)
    return pons.fuse(medulla, cord).clean()
