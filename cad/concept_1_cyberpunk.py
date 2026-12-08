"""Concept 1: RONIN-9, cyberpunk neural spine rig.

Hard-surface, aggressive, overtly mechanical. A faceted occipital housing with stacked heat-sink fins,
side data jacks and an asymmetric antenna; eight chevron vertebral plates with lit ridges and
claws that grip the neck; a ribbed central conduit; two external cables into a vented power cell at T2.
"""
from __future__ import annotations

import cadquery as cq

from common import (LEAD_LEVELS, V, body_point, cone_between, cyl_between, frame, lead_set, place,
                    s_at_z, skin_offset_points, solid, spline_wire, sweep_circle, sweep_profile,
                    to_global)

NAME = "RONIN-9"
AESTHETIC = "Cyberpunk"

MATERIALS = {
    "gunmetal": dict(color="#2c3037", metalness=0.85, roughness=0.38),
    "carbon": dict(color="#121315", metalness=0.4, roughness=0.55),
    "neon_magenta": dict(color="#ff2bd6", emissive="#ff2bd6", emissive_intensity=1.0, metalness=0.0, roughness=0.4),
    "neon_cyan": dict(color="#19e6ff", emissive="#19e6ff", emissive_intensity=1.0, metalness=0.0, roughness=0.4),
    "rubber": dict(color="#1b1c1f", metalness=0.0, roughness=0.75),
    "copper": dict(color="#b8733f", metalness=1.0, roughness=0.3),
    "lead": dict(color="#ff2bd6", emissive="#ff2bd6", emissive_intensity=0.45, metalness=0.2, roughness=0.5),
}


def prism_xz(pts_xz, y0, y1):
    """Extrude an outline drawn in the local XZ plane from y0 to y1."""
    pl = cq.Plane(origin=(0, y0, 0), xDir=(1, 0, 0), normal=(0, 1, 0))  # 2D v maps to -Z
    return cq.Workplane(pl).polyline([(x, -z) for x, z in pts_xz]).close().extrude(y1 - y0)


def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane().box(x1 - x0, y1 - y0, z1 - z0, centered=False).translate((x0, y0, z0))


def crown():
    housing = prism_xz([(-30, -30), (30, -30), (46, 0), (40, 30), (-40, 30), (-46, 0)], -4, 16)
    housing = housing.faces(">Y").edges().chamfer(6)
    # overhanging armour brow
    brow = prism_xz([(-41, 33), (41, 33), (47, 10), (-47, 10)], 12, 25).faces(">Y").edges().chamfer(3.5)
    # stacked heat-sink fins under the brow, split by a central keel
    fins = None
    for i, z in enumerate(range(-17, 8, 6)):
        w = 44 - i * 3
        for sx in (-1, 1):
            f = box(sx * 4 if sx > 0 else -w / 2 - 4, w / 2 + 4 if sx > 0 else -4, 13, 24 - i * 0.8, z, z + 2.2)
            fins = f if fins is None else fins.union(f)
    keel = box(-3.2, 3.2, 12, 27, -22, 11).faces(">Y").edges().chamfer(2.0)
    # side jacks with sockets
    jacks = None
    for sx in (-1, 1):
        j = cq.Workplane().add(cyl_between((sx * 38, 6, 0), (sx * 54, 6, 0), 7.5))
        j = j.cut(cq.Workplane().add(cyl_between((sx * 46, 6, 0), (sx * 56, 6, 0), 3.6)))
        jacks = j if jacks is None else jacks.union(j)
    # asymmetric antenna, wearer's right
    ant = cyl_between((-34, 18, 28), (-50, 24, 66), 1.4)
    tip = cq.Solid.makeSphere(3.0, pnt=V(-50, 24, 66))
    visor = box(-36, 36, 24.6, 25.6, 11.5, 13.5)        # magenta slit along the brow's lower edge
    strip = box(-24, 24, 11.6, 12.6, -27.5, -25)        # cyan light along the lower chamfer
    sockets = cq.Compound.makeCompound([
        cq.Solid.makeTorus(3.6, 0.8, pnt=V(sx * 54.2, 6, 0), dir=V(1, 0, 0)) for sx in (-1, 1)])
    C = cq.Compound.makeCompound
    return {
        "crown_housing": (solid(housing), "gunmetal"),
        "crown_brow": (solid(brow), "carbon"),
        "crown_fins": (solid(fins), "gunmetal"),
        "crown_keel": (solid(keel), "carbon"),
        "crown_jacks": (solid(jacks), "copper"),
        "crown_antenna": (ant, "carbon"),
        "crown_antenna_tip": (tip, "neon_magenta"),
        "crown_visor": (C([solid(visor)]), "neon_magenta"),
        "crown_underglow": (solid(strip), "neon_cyan"),
        "crown_sockets": (sockets, "neon_magenta"),
    }


def segment():
    plate = prism_xz([(-24, 6), (24, 6), (18, -4), (0, -9), (-18, -4)], 0, 9)
    plate = plate.faces(">Y").edges().chamfer(2.5)
    ridge = box(-4, 4, 8, 15, -7, 7).faces(">Y").edges().chamfer(2)
    slit = box(-1, 1, 14.6, 15.4, -5, 5)
    bolts = cq.Workplane("XZ").pushPoints([(-14, -1), (14, -1)]).polygon(6, 4.2).extrude(-1.8).translate((0, 8.2, 0))
    return solid(plate), solid(ridge), solid(slit), solid(bolts)


def claw(z, side, reach):
    pts = [body_point(z - 0.12 * th, side * th, 4.5) for th in range(12, reach + 1, 7)]
    arm = sweep_profile(pts, lambda wp: wp.rect(5, 4))
    tip_dir = (pts[-1] - pts[-2]).normalized()
    tip = cone_between(pts[-1], pts[-1] + tip_dir * 9, 2.6, 0.3)
    return arm.fuse(tip)


def power_cell():
    body = prism_xz([(-38, 14), (38, 14), (42, 0), (34, -22), (-34, -22), (-42, 0)], 0, 20)
    body = body.faces(">Y").edges().chamfer(4)
    for z in (-12, -6, 0, 6):
        body = body.cut(box(-26, 26, 17, 21, z, z + 2.4))
    bar = box(-18, 18, 15.6, 16.6, -19, -17)
    return solid(body), solid(bar)


def build():
    parts = {}
    s_crown = s_at_z(12)
    s_pack = s_at_z(-184)
    for k, (shp, m) in crown().items():
        parts[k] = (place(shp, s_crown), m)

    plates, ridges, slits, bolts, claws = [], [], [], [], []
    plate, ridge, slit, bolt = segment()
    for i, z in enumerate(LEAD_LEVELS):
        s = s_at_z(z)
        plates.append(place(plate, s))
        ridges.append(place(ridge, s))
        slits.append(place(slit, s))
        bolts.append(place(bolt, s))
        if i < 6:
            reach = [58, 66, 72, 72, 66, 58][i]
            for side in (-1, 1):
                claws.append(claw(z, side, reach))
    C = cq.Compound.makeCompound
    parts["segment_plates"] = (C(plates), "gunmetal")
    parts["segment_ridges"] = (C(ridges), "carbon")
    parts["segment_lights"] = (C(slits), "neon_cyan")
    parts["segment_bolts"] = (C(bolts), "copper")
    parts["neck_claws"] = (C(claws), "carbon")

    # ribbed central conduit under the plates
    conduit = sweep_circle(skin_offset_points(s_crown + 20, s_pack, 3.5, n=30), 4.6)
    rings = []
    s = s_crown + 26
    while s < s_pack - 6:
        f = frame(s, 3.5)
        rings.append(cq.Solid.makeTorus(4.6, 1.1, pnt=f.origin, dir=f.zDir))
        s += 6.5
    parts["spine_conduit"] = (conduit, "rubber")
    parts["conduit_rings"] = (C(rings), "copper")

    # side cables: crown jacks -> neck sides -> power cell
    cables, sleeves = [], []
    for sx in (-1, 1):
        p0 = to_global(s_crown, (sx * 54, 6, 0))
        p1 = to_global(s_crown, (sx * 64, 6, -10))
        mids = [body_point(z, sx * 44, 11) for z in (-30, -65, -100, -135)]
        p_end = to_global(s_pack, (sx * 44, 10, 2))
        pts = [p0, p1] + mids + [p_end]
        cables.append(sweep_circle(pts, 3.8))
        e = spline_wire(pts).Edges()[0]
        for f in (0.22, 0.42, 0.62, 0.82):
            p, t = e.positionAt(f), e.tangentAt(f)
            sleeves.append(cq.Solid.makeCylinder(5.0, 7, pnt=p - t * 3.5, dir=t))
    parts["side_cables"] = (C(cables), "rubber")
    parts["cable_sleeves"] = (C(sleeves), "copper")

    body, bar = power_cell()
    parts["power_cell"] = (place(body, s_pack), "gunmetal")
    parts["power_cell_light"] = (place(bar, s_pack), "neon_magenta")

    parts["neural_leads"] = (lead_set(LEAD_LEVELS, r=0.7, crown_s=s_crown), "lead")
    return parts
