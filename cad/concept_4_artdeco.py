"""Concept 4: AURELIAN, Art Deco retro-futurist.

Jazz-age machine jewellery. A stepped sunburst fan on the occiput with fluted rays, a caged amber
valve and a black-enamel keystone; stepped ziggurat vertebral plates in enamel, brass and jade with
rivets; triple brass 'speed lines' running down each side; a small inverted sunburst at the base.
"""
from __future__ import annotations

import math

import cadquery as cq

from common import (LEAD_LEVELS, V, body_point, body_section, cyl_between, lead_set, place, s_at_z, solid,
                    sweep_circle)

NAME = "AURELIAN"
AESTHETIC = "Art Deco / retro-futurist"

MATERIALS = {
    "brass": dict(color="#c9a33a", metalness=1.0, roughness=0.26),
    "enamel": dict(color="#0e0e11", metalness=0.2, roughness=0.12),
    "jade": dict(color="#1f7a62", metalness=0.1, roughness=0.15),
    "amber": dict(color="#ffb02e", emissive="#ff9a1f", emissive_intensity=0.55, metalness=0.0, roughness=0.2),
    "lead": dict(color="#ffb02e", emissive="#ffb02e", emissive_intensity=0.45, metalness=0.2, roughness=0.5),
}


def half_disc(R, y0, y1, z_cut, up=True):
    d = cq.Solid.makeCylinder(R, y1 - y0, pnt=V(0, y0, 0), dir=V(0, 1, 0))
    big = 4 * R
    if up:
        box = cq.Solid.makeBox(big, big, big, pnt=V(-big / 2, -big / 2, z_cut))
    else:
        box = cq.Solid.makeBox(big, big, big, pnt=V(-big / 2, -big / 2, z_cut - big))
    return d.intersect(box)


def flutes(shape, r_mid, length, y_face, depth, n, a0=0, a1=180, width=2.2, up=True):
    cuts = []
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n)
        if not up:
            a = -a
        b = cq.Solid.makeBox(width, depth + 1, length, pnt=V(-width / 2, y_face - depth, -length / 2))
        b = b.rotate(V(0, 0, 0), V(0, 1, 0), 90 - math.degrees(a))
        b = b.moved(cq.Location(V(r_mid * math.cos(a), 0, r_mid * math.sin(a))))
        cuts.append(b)
    return shape.cut(*cuts)


def crown():
    t1 = flutes(half_disc(48, -1, 5, -6), 43, 9, 5, 2.2, 15)
    t2 = half_disc(38, 4, 10, -6)
    t3 = flutes(half_disc(27, 9, 15, -6), 22, 9, 15, 2.0, 9)
    key = (cq.Workplane(cq.Plane(origin=(0, -1, 0), xDir=(1, 0, 0), normal=(0, 1, 0)))
           .polyline([(-31, 6), (31, 6), (19, 32), (-19, 32)]).close().extrude(13)
           .faces(">Y").edges().chamfer(2.0))
    trim = cq.Solid.makeBox(64, 3, 3, pnt=V(-32, 10.5, -9))
    tube = (cq.Solid.makeCylinder(6, 34, pnt=V(0, 21, -22), dir=V(0, 0, 1))
            .fuse(cq.Solid.makeSphere(6, pnt=V(0, 21, 12)), cq.Solid.makeSphere(6, pnt=V(0, 21, -22))))
    cage = [cq.Solid.makeTorus(7.6, 1.1, pnt=V(0, 21, z), dir=V(0, 0, 1)) for z in (-18, -2, 12)]
    cage += [cyl_between((7.6 * math.cos(a), 21 + 7.6 * math.sin(a), -18), (7.6 * math.cos(a), 21 + 7.6 * math.sin(a), 12), 0.9)
             for a in (math.radians(d) for d in (0, 90, 180, 270))]
    cage.append(cq.Solid.makeCone(4.5, 0.5, 16, pnt=V(0, 21, 16), dir=V(0, 0, 1)))
    cage.append(cq.Solid.makeCylinder(5, 6, pnt=V(0, 15, -21), dir=V(0, 1, 0)))  # valve socket
    C = cq.Compound.makeCompound
    return {
        "fan_outer": (t1, "brass"),
        "fan_mid": (t2, "enamel"),
        "fan_inner": (t3, "brass"),
        "keystone": (solid(key), "enamel"),
        "keystone_trim": (trim, "brass"),
        "valve": (tube, "amber"),
        "valve_cage": (C(cage), "brass"),
    }


def ziggurat():
    def tier(w, h, y0, y1, ch):
        return solid(cq.Workplane().box(w, y1 - y0, h).translate((0, (y0 + y1) / 2, 0)).faces(">Y").edges().chamfer(ch))
    a = tier(46, 14.5, -0.5, 5, 1.2)
    b = tier(32, 11, 5, 9, 1.0)
    c = tier(15, 7.5, 9, 12.5, 0.8)
    rivets = cq.Compound.makeCompound([cq.Solid.makeSphere(1.3, pnt=V(sx * 19.5, 5, sz * 4.6))
                                       for sx in (-1, 1) for sz in (-1, 1)])
    return a, b, c, rivets


def build():
    parts = {}
    s_crown = s_at_z(16)
    s_base = s_at_z(-186)
    C = cq.Compound.makeCompound

    for k, (shp, m) in crown().items():
        parts[k] = (place(shp, s_crown), m)

    a, b, c, riv = ziggurat()
    tiers = {"plates_enamel": [], "plates_brass": [], "plates_jade": [], "rivets": []}
    for z in LEAD_LEVELS:
        s = s_at_z(z)
        tiers["plates_enamel"].append(place(a, s))
        tiers["plates_brass"].append(place(b, s))
        tiers["plates_jade"].append(place(c, s))
        tiers["rivets"].append(place(riv, s))
    parts["plates_enamel"] = (C(tiers["plates_enamel"]), "enamel")
    parts["plates_brass"] = (C(tiers["plates_brass"]), "brass")
    parts["plates_jade"] = (C(tiers["plates_jade"]), "jade")
    parts["rivets"] = (C(tiers["rivets"]), "brass")

    # triple speed lines each side, flaring over the shoulders
    lines, balls = [], []
    for sx in (-1, 1):
        for dx in (27, 31, 35):
            pts = [body_point(z, sx * math.degrees(math.asin(min(0.95, dx / body_section(z)[0]))), 2.6)
                   for z in range(-12, -181, -12)]
            lines.append(sweep_circle(pts, 1.25))
            balls += [cq.Solid.makeSphere(2.4, pnt=pts[0]), cq.Solid.makeSphere(2.4, pnt=pts[-1])]
    parts["speed_lines"] = (C(lines), "brass")
    parts["speed_line_terminals"] = (C(balls), "brass")

    # inverted sunburst at the base
    b1 = flutes(half_disc(30, -1, 5, 4, up=False), 26, 7, 5, 2.0, 9, up=False)
    b2 = half_disc(20, 4, 9.5, 4, up=False)
    parts["base_fan_outer"] = (place(b1, s_base), "brass")
    parts["base_fan_inner"] = (place(b2, s_base), "enamel")
    parts["base_jewel"] = (place(cq.Solid.makeSphere(4.5, pnt=V(0, 9.5, -2)), s_base), "jade")

    parts["neural_leads"] = (lead_set(LEAD_LEVELS, r=0.6, crown_s=s_crown), "lead")
    return parts
