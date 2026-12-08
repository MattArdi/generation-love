"""Concept 3: AXIS, clean and minimal.

Medical-consumer calm. A single flat-backed pebble on the occiput with one status light;
a slim stadium-section band down the spine carrying eight flush lozenge pods;
one hairline collar arc with two contact pads; a small capsule terminal at T1.
"""
from __future__ import annotations

import cadquery as cq

from common import (LEAD_LEVELS, V, body_point, ellipsoid, half_space_y, lead_set, place, s_at_z,
                    skin_offset_points, sweep_circle, sweep_profile)

NAME = "AXIS"
AESTHETIC = "Clean / minimal"

MATERIALS = {
    "white": dict(color="#ecebe7", metalness=0.0, roughness=0.36),
    "grey": dict(color="#8d939b", metalness=0.1, roughness=0.5),
    "alu": dict(color="#d7dbe0", metalness=0.85, roughness=0.28),
    "light": dict(color="#8ccfff", emissive="#7cc4ff", emissive_intensity=1.6, metalness=0.0, roughness=0.3),
    "lead": dict(color="#7cc4ff", emissive="#7cc4ff", emissive_intensity=0.45, metalness=0.2, roughness=0.5),
}


def build():
    parts = {}
    s_crown = s_at_z(10)
    s_end = s_at_z(-158)
    C = cq.Compound.makeCompound

    # pebble: white upper shell over a thin grey base, with a hairline parting gap between them
    shell = half_space_y(ellipsoid(31, 11, 24, center=(0, 0.5, 0)), 3.2)
    base = half_space_y(ellipsoid(30.4, 10.6, 23.4, center=(0, 0.5, 0)), -0.5).intersect(
        cq.Solid.makeBox(100, 3.0, 100, pnt=V(-50, -0.5, -50)))
    parts["pebble"] = (place(shell, s_crown), "white")
    parts["pebble_base"] = (place(base, s_crown), "grey")
    parts["status_light"] = (place(cq.Solid.makeCylinder(2.6, 1.2, pnt=V(0, 10.9, 7), dir=V(0, 1, 0)), s_crown), "light")

    band = sweep_profile(skin_offset_points(s_crown + 12, s_end, 1.8, n=36), lambda wp: wp.slot2D(12, 3.6))
    parts["band"] = (band, "white")

    pods, seams = [], []
    for z in LEAD_LEVELS:
        s = s_at_z(z)
        pods.append(place(half_space_y(ellipsoid(12, 3.8, 6.2, center=(0, 2.0, 0)), 2.6), s))
        seams.append(place(half_space_y(ellipsoid(11.6, 3.5, 5.9, center=(0, 2.0, 0)), -0.2).intersect(
            cq.Solid.makeBox(40, 2.6, 30, pnt=V(-20, -0.2, -15))), s))
    parts["pods"] = (C(pods), "white")
    parts["pod_bases"] = (C(seams), "grey")

    # hairline collar at C4/C5 with two contact pads
    zc = -76
    arc = [body_point(zc - 0.03 * abs(th), th, 3.4) for th in range(-112, 113, 8)]
    parts["collar"] = (sweep_circle(arc, 1.8), "grey")
    pads = [cq.Solid.makeSphere(5.0, pnt=body_point(zc - 3.4, sx * 112, 3.4)) for sx in (-1, 1)]
    parts["collar_pads"] = (C(pads), "white")

    parts["terminal"] = (place(half_space_y(ellipsoid(12, 6, 15, center=(0, 2, 0)), -0.5), s_end), "white")
    parts["terminal_light"] = (place(cq.Solid.makeBox(8, 0.8, 1.4, pnt=V(-4, 7.4, -0.7)), s_end), "light")

    parts["neural_leads"] = (lead_set(LEAD_LEVELS, r=0.5, crown_s=s_crown), "lead")
    return parts
