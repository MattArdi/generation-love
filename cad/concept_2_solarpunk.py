"""Concept 2: ROOTLINE, solarpunk living spine.

Grown, not machined. A ceramic seed-pod on the occiput crowned with a fan of photovoltaic leaves;
a verdigris-copper vine down the spine with amber bioluminescent nodes at each vertebral level;
tapering root tendrils that wrap the neck like ribs and spread over the upper back from a root bulb.
"""
from __future__ import annotations

import math

import cadquery as cq

from common import (LEAD_LEVELS, V, body_point, ellipsoid, half_space_y, lead_set, place, s_at_z,
                    skin_offset_points, sweep_circle, tapered_tube, to_global)

NAME = "ROOTLINE"
AESTHETIC = "Solarpunk"

MATERIALS = {
    "ceramic": dict(color="#efe6d2", metalness=0.0, roughness=0.42),
    "verdigris": dict(color="#5f9a7c", metalness=0.55, roughness=0.45),
    "pv_leaf": dict(color="#1d4a46", metalness=0.35, roughness=0.18),
    "moss_leaf": dict(color="#6f9a3c", metalness=0.0, roughness=0.6),
    "gold": dict(color="#d8ad4f", metalness=1.0, roughness=0.28),
    "amber": dict(color="#ffb347", emissive="#ffa526", emissive_intensity=0.4, metalness=0.0, roughness=0.25),
    "lead": dict(color="#8fd16a", emissive="#8fd16a", emissive_intensity=0.45, metalness=0.2, roughness=0.5),
}


def pod():
    """Seed pod: lofted ellipses, flat-backed against the occiput."""
    sections = [(-30, 6, 3), (-22, 17, 8), (-10, 26, 12), (4, 28, 13.5), (16, 24, 12), (26, 15, 8), (32, 5, 3)]
    wires = []
    for z, rx, ry in sections:
        wires.append(cq.Wire.makeEllipse(rx, ry, V(0, ry - 2.5, z), V(0, 0, 1), V(1, 0, 0)))
    body = cq.Solid.makeLoft(wires, ruled=False)
    return half_space_y(body, -1.0)


def leaf_outline(L, W):
    pts = [(0, 0), (0.7 * W, 0.22 * L), (W, 0.52 * L), (0.62 * W, 0.82 * L), (0, L),
           (-0.62 * W, 0.82 * L), (-W, 0.52 * L), (-0.7 * W, 0.22 * L)]
    return pts


def leaf(L, W, t=1.6):
    """Flat leaf in the local XZ plane (length along +Z), thickness along Y, with a gold mid-rib."""
    pl = cq.Plane(origin=(0, -t / 2, 0), xDir=(1, 0, 0), normal=(0, 1, 0))
    pts = [(x, -z) for x, z in leaf_outline(L, W)]
    blade = cq.Workplane(pl).spline(pts, periodic=True).close().extrude(t)
    rib = cq.Solid.makeCone(1.1, 0.3, 0.9 * L, pnt=V(0, t / 2, 0), dir=V(0, 0, 1))
    return blade.val(), rib


def orient(shape, yaw, tilt, at):
    """Rotate a leaf: tilt about X (tips outward), then fan about the local outward axis Y."""
    return (shape.rotate(V(0, 0, 0), V(1, 0, 0), tilt)
                 .rotate(V(0, 0, 0), V(0, 1, 0), yaw)
                 .moved(cq.Location(V(*at))))


def curl_uv(u_end, v_end, r0, turns=1.6, n=12):
    """Fern-style curl in (angle-degrees, z) surface coordinates; about 1 mm per degree on the neck."""
    pts = []
    for k in range(1, n + 1):
        phi = turns * math.pi * k / n
        r = r0 * (1 - 0.6 * phi / (turns * math.pi))
        pts.append((u_end + r * math.cos(math.pi / 2 - phi), v_end - r0 + r * math.sin(math.pi / 2 - phi)))
    return pts


def tendril(z, side, reach, branch):
    uv = []
    for th in range(4, reach + 1, 8):
        wob = 1.8 * math.sin(th / 11.0)
        uv.append((th, z - 0.2 * th + wob))
    uv += curl_uv(*uv[-1], r0=7.0 if reach > 60 else 5.0)
    pts = [body_point(v, side * u, 2.6) for u, v in uv]
    main = tapered_tube(pts, 3.6, 1.0)
    if not branch:
        return main
    th0 = reach * 0.45
    sub = [body_point(z - 0.2 * th0 - k * 1.1, side * (th0 + k * 0.55), 2.6) for k in range(0, 30, 5)]
    return main.fuse(tapered_tube(sub, 1.7, 0.5))


def build():
    parts = {}
    s_pod = s_at_z(14)
    s_base = s_at_z(-182)
    C = cq.Compound.makeCompound

    p = pod()
    shell = p.scale(1.035).moved(cq.Location(V(0, -0.5, 0)))
    ribs_pod = []
    for a in (-50, -25, 0, 25, 50):
        slab = cq.Solid.makeBox(1.3, 80, 90, pnt=V(-0.65, -1, -45)).rotate(V(0, 0, 0), V(0, 0, 1), a)
        ribs_pod.append(shell.intersect(slab))
    parts["seed_pod"] = (place(p, s_pod), "ceramic")
    parts["pod_seams"] = (place(C(ribs_pod), s_pod), "gold")

    # photovoltaic leaf crown
    blades, ribs = [], []
    for yaw, L, W, tilt in [(-64, 46, 12, -34), (-32, 58, 14, -27), (0, 66, 16, -22), (32, 58, 14, -27), (64, 46, 12, -34)]:
        b, r = leaf(L, W)
        base = (math.sin(math.radians(yaw)) * 6, 8, 24)
        blades.append(place(orient(b, yaw, tilt, base), s_pod))
        ribs.append(place(orient(r, yaw, tilt, base), s_pod))
    parts["pv_leaves"] = (C(blades), "pv_leaf")
    parts["leaf_ribs"] = (C(ribs), "gold")
    parts["pod_eye"] = (place(ellipsoid(6, 3, 6, center=(0, 11.5, -6)), s_pod), "amber")

    # vine
    parts["vine"] = (sweep_circle(skin_offset_points(s_pod + 20, s_base, 5.0, n=36), 4.2), "verdigris")

    nodes, tendrils, sprouts, sprout_ribs = [], [], [], []
    for i, z in enumerate(LEAD_LEVELS):
        s = s_at_z(z)
        nodes.append(place(ellipsoid(8.5, 6.5, 7.5, center=(0, 5.5, 0)), s))
        reach = [62, 78, 90, 96, 92, 80, 58, 44][i]
        for side in (-1, 1):
            tendrils.append(tendril(z, side, reach, branch=(i + (side > 0)) % 2 == 0))
        if i % 2 == 1:  # small leaf pairs sprouting from alternate nodes
            for side in (-1, 1):
                b, r = leaf(22, 6, 1.2)
                at = to_global(s, (side * 6, 8, 0))
                local_b = orient(b, side * 115, -35, (side * 6, 8, 0))
                local_r = orient(r, side * 115, -35, (side * 6, 8, 0))
                sprouts.append(place(local_b, s))
                sprout_ribs.append(place(local_r, s))
    parts["amber_nodes"] = (C(nodes), "amber")
    parts["root_tendrils"] = (C(tendrils), "verdigris")
    parts["sprout_leaves"] = (C(sprouts), "moss_leaf")
    parts["sprout_ribs"] = (C(sprout_ribs), "gold")

    # root bulb and root fan over the upper back
    parts["root_bulb"] = (place(half_space_y(ellipsoid(17, 10, 14, center=(0, 4, 0)), -1), s_base), "ceramic")
    roots = []
    for th0, spread, r0 in [(-14, -1.0, 3.2), (-5, -0.35, 2.8), (5, 0.35, 2.8), (14, 1.0, 3.2)]:
        uv = [(th0 + spread * k * 0.12 + 1.2 * math.sin(k / 6.0), -190 - k) for k in range(0, 37, 4)]
        uv += [(u, v) for u, v in curl_uv(uv[-1][0], uv[-1][1], 4.0, turns=1.3, n=8)] if abs(spread) > 0.5 else []
        roots.append(tapered_tube([body_point(v, u, 2.4) for u, v in uv], r0, 0.8))
    parts["root_fan"] = (C(roots), "verdigris")

    parts["neural_leads"] = (lead_set(LEAD_LEVELS, r=0.6, crown_s=s_pod), "lead")
    return parts
