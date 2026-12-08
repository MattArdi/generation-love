"""Concept 5: BASTION-05, detailed brutalist.

Thick-bodied and honest about how it is built. Three references are merged:
  * the 'Sentience' implant: six symmetric vertebra modules that grow toward the base, each with twin
    lobes, black oval pads, a coil spring in a central window, orange reservoirs and a cyan marker;
  * Unitree quadrupeds: cast-grey housings with heavy radii, motor drums, a camera head with a
    big number decal, and jointed leg-like arms that end in black rubber feet;
  * the pressed-steel cafe chair: raw sheet steel with brake folds, rolled edges, punched holes and slots.
"""
from __future__ import annotations

import math

import cadquery as cq

from common import (V, body_point, cone_between, cyl_between, ellipsoid, frame, lead, place, s_at_z,
                    skin_offset_points, solid, spline_wire, sweep_circle, to_global, cord_point,
                    BRAINSTEM_TARGET)

NAME = "BASTION-05"
AESTHETIC = "Brutalist, detailed"

MATERIALS = {
    "cast_alu": dict(color="#1a1b1e", metalness=0.3, roughness=0.55),
    "sheet_steel": dict(color="#1f2124", metalness=0.65, roughness=0.42),
    "titanium": dict(color="#0f1012", metalness=0.55, roughness=0.42),
    "rubber": dict(color="#08090a", metalness=0.0, roughness=0.95),
    "glass": dict(color="#0b0d10", metalness=0.4, roughness=0.08),
    "spring": dict(color="#151618", metalness=0.6, roughness=0.38),
    "orange": dict(color="#8e1d16", metalness=0.6, roughness=0.32),
    "fastener": dict(color="#4a4e54", metalness=0.9, roughness=0.35),
    "cyan": dict(color="#ff2a1a", emissive="#ff2a1a", emissive_intensity=1.0, metalness=0.0, roughness=0.3),
    "decal": dict(color="#9a9ea5", metalness=0.0, roughness=0.5),
    "lamp": dict(color="#f4f1e8", emissive="#f4f1e8", emissive_intensity=0.8, metalness=0.0, roughness=0.3),
    "lead": dict(color="#ff2a1a", emissive="#ff2a1a", emissive_intensity=0.45, metalness=0.2, roughness=0.5),
}

LEVELS = [-26, -53, -80, -107, -134, -160]   # six vertebra modules, C1/C2 to T1/T2
SCALES = [0.86, 0.92, 0.98, 1.04, 1.10, 1.16]


# ---------------------------------------------------------------------------
# small helpers
# ---------------------------------------------------------------------------

def box(x0, x1, y0, y1, z0, z1):
    return cq.Workplane().box(x1 - x0, y1 - y0, z1 - z0, centered=False).translate((x0, y0, z0))


def socket_bolt(p, axis, r=2.4, h=1.8):
    """Cap-screw head with a hex socket, seated at p and facing along axis."""
    p, axis = V(*p), V(*axis).normalized()
    head = cq.Solid.makeCylinder(r, h, pnt=p, dir=axis)
    pl = cq.Plane(origin=p + axis * (h - 0.9), xDir=axis.cross(V(0, 0, 1)) if abs(axis.z) < 0.9 else V(1, 0, 0), normal=axis)
    hexcut = solid(cq.Workplane(pl).polygon(6, r * 0.95).extrude(1.2))
    return head.cut(hexcut)


def rr_wire(t, w, r, plane):
    sk = cq.Sketch().rect(t, w).vertices().fillet(r)
    return sk._faces.Faces()[0].outerWire().moved(cq.Location(plane))


def link(p0, p1, sec0, sec1, ref_out):
    """Tapered rounded-rectangle link (Unitree thigh style) lofted from p0 to p1.
    sec = (thickness along the outward direction, width across it, corner radius)."""
    p0, p1 = V(*p0), V(*p1)
    d = (p1 - p0).normalized()
    out = V(*ref_out)
    out = (out - d * out.dot(d)).normalized()
    w0 = rr_wire(*sec0, cq.Plane(origin=p0, xDir=out, normal=d))
    w1 = rr_wire(*sec1, cq.Plane(origin=p1, xDir=out, normal=d))
    return cq.Solid.makeLoft([w0, w1], ruled=False)


def outward(p):
    """Horizontal outward direction from the neck axis at point p."""
    w, dd, yc = __import__("common").body_section(p.z)
    return V(p.x, p.y - yc, 0).normalized()


def scale3(shape, kx, ky, kz):
    """Non-uniform scale about the local origin (modules grow wider and deeper than they grow tall)."""
    from OCP.BRepBuilderAPI import BRepBuilderAPI_GTransform
    from OCP.gp import gp_GTrsf, gp_Mat
    m = gp_GTrsf()
    m.SetVectorialPart(gp_Mat(kx, 0, 0, 0, ky, 0, 0, 0, kz))
    return cq.Shape.cast(BRepBuilderAPI_GTransform(shape.wrapped, m, True).Shape())


def theta_for_x(z, x):
    """Angle round the neck/torso at which the surface reaches lateral distance x (capped near the side)."""
    w = __import__("common").body_section(z)[0]
    return math.degrees(math.asin(min(0.97, x / w)))


def spring(height, radius, pitch, wire_r, center):
    c = V(*center)
    h = cq.Wire.makeHelix(pitch, height, radius, center=c - V(0, 0, height / 2), dir=V(0, 0, 1))
    prof = cq.Wire.makeCircle(wire_r, h.startPoint(), h.tangentAt(0))
    return cq.Solid.sweep(prof, [], h, makeSolid=True, isFrenet=True)


# ---------------------------------------------------------------------------
# vertebra module (local frame, unit scale)
# ---------------------------------------------------------------------------

def vertebra():
    P = {}
    lobes = None
    for sx in (-1, 1):
        lb = box(sx * 7 if sx > 0 else -22, 22 if sx > 0 else -7, 0, 15, -11, 11)
        lb = lb.edges("|Y").fillet(4.5).faces(">Y").edges().chamfer(1.4)
        knuckle = cq.Workplane().add(cq.Solid.makeCylinder(5.2, 15, pnt=V(sx * 23, 7.5, -7.5), dir=V(0, 0, 1)))
        lb = lb.union(knuckle)
        lobes = lb if lobes is None else lobes.union(lb)
    strap = box(-21, 21, 1, 12, -12.5, -8.5).edges("|X").fillet(1.2)
    yoke = box(-9, 9, 2, 12, 8, 11.5).edges("|X").fillet(1.0)
    eye = cq.Workplane().add(cq.Solid.makeCylinder(3.3, 3, pnt=V(0, 11.5, -10.5), dir=V(0, 1, 0)))
    eye = eye.cut(cq.Workplane().add(cq.Solid.makeCylinder(1.5, 5, pnt=V(0, 10, -10.5), dir=V(0, 1, 0))))
    P["body"] = (solid(lobes.union(strap).union(yoke).union(eye)), "cast_alu")

    pads = []
    for sx in (-1, 1):
        pl = cq.Plane(origin=(sx * 14.5, 14.6, -2.5), xDir=(1, 0, 0), normal=(0, 1, 0))
        pads.append(solid(cq.Workplane(pl).ellipse(5.6, 7.4).extrude(3.0).faces(">Y").edges().fillet(1.1)))
    P["pads"] = (cq.Compound.makeCompound(pads), "rubber")

    bolts = [socket_bolt((sx * 14.5, 14.8, 7.0), (0, 1, 0), 2.2) for sx in (-1, 1)]
    bolts += [socket_bolt((sx * 23, 7.5, 7.5), (0, 0, 1), 3.0, 1.6) for sx in (-1, 1)]
    P["bolts"] = (cq.Compound.makeCompound(bolts), "fastener")

    P["spring"] = (spring(15.5, 4.4, 3.0, 0.95, (0, 7.5, 0)), "spring")
    seats = [cq.Solid.makeCylinder(5.6, 1.5, pnt=V(0, 7.5, z), dir=V(0, 0, 1)) for z in (-8.6, 7.1)]
    res = []
    rings = []
    for sx in (-1, 1):
        res.append(cq.Solid.makeCylinder(2.0, 13.5, pnt=V(sx * 8.4, 12.3, -6.5), dir=V(0, 0, 1)))
        rings += [cq.Solid.makeTorus(2.0, 0.38, pnt=V(sx * 8.4, 12.3, z), dir=V(0, 0, 1)) for z in (-2.5, 2.5)]
    P["orange"] = (cq.Compound.makeCompound(seats + res), "orange")
    P["res_rings"] = (cq.Compound.makeCompound(rings), "rubber")
    P["marker"] = (cq.Solid.makeTorus(3.1, 0.6, pnt=V(0, 7.5, 0), dir=V(0, 0, 1)), "cyan")
    return P


# ---------------------------------------------------------------------------
# cranial module (local frame): folded steel shield, Unitree-style head, drums, guarded dome
# ---------------------------------------------------------------------------

def folded_sheet(half_w, z0, z1, wing_len, fold_deg, t=2.4, y0=-2.0):
    """Brake-folded steel sheet: a flat centre panel and two wings folded back toward the body."""
    sheet = box(-half_w, half_w, y0, y0 + t, z0, z1)
    for sx in (-1, 1):
        w = box(0, wing_len, 0, t, z0, z1) if sx > 0 else box(-wing_len, 0, 0, t, z0, z1)
        w = w.rotate((0, 0, 0), (0, 0, 1), -sx * fold_deg).translate((sx * half_w, y0, 0))
        sheet = sheet.union(w)
    return sheet


def wing_dir(sx, fold_deg):
    a = math.radians(fold_deg)
    return V(sx * math.cos(a), -math.sin(a), 0)


def rolled_edges(half_w, z_edges, wing_len, fold_deg, y0=-2.0, r=2.1):
    beads = []
    for z in z_edges:
        beads.append(cyl_between((-half_w, y0 + 1.2, z), (half_w, y0 + 1.2, z), r))
        for sx in (-1, 1):
            a = V(sx * half_w, y0 + 1.2, z)
            beads.append(cyl_between(a, a + wing_dir(sx, fold_deg) * wing_len, r))
            beads.append(cq.Solid.makeSphere(r, pnt=a))
    return cq.Compound.makeCompound(beads)


def punch_holes(sheet, pts_dirs, r=2.1):
    cuts = [cyl_between(p - d * 6, p + d * 6, r) for p, d in pts_dirs]
    return sheet.cut(cq.Workplane().add(cq.Compound.makeCompound(cuts)))


def crown():
    P = {}
    hw, fold, wl = 30, 50, 24
    sheet = folded_sheet(hw, -44, 36, wl, fold)
    holes = [(V(x, -1, -39.5), V(0, 1, 0)) for x in range(-24, 25, 8)]
    for sx in (-1, 1):
        d = wing_dir(sx, fold)
        nn = V(-d.y, d.x, 0)
        for z in range(-32, 31, 9):
            holes.append((V(sx * hw, -0.8, z) + d * 13, nn))
    P["shield"] = (solid(punch_holes(sheet, holes)), "sheet_steel")
    P["shield_rolls"] = (rolled_edges(hw, (-44, 36), wl, fold), "sheet_steel")

    head = box(-38, 38, 0.5, 40, -32, 28).edges().fillet(9)
    P["head"] = (solid(head), "cast_alu")
    # Unitree-style vertical sensor stack: camera over lamp in one upright glass strip
    face = box(-10.5, 10.5, 37, 42.5, -4, 25).edges("|Y").fillet(5).faces(">Y").edges().fillet(1.5)
    P["faceplate"] = (solid(face), "glass")
    P["lens"] = (cq.Solid.makeCylinder(6.0, 3.5, pnt=V(0, 41.5, 15), dir=V(0, 1, 0)), "glass")
    P["lens_ring"] = (cq.Solid.makeTorus(6.6, 1.1, pnt=V(0, 44.2, 15), dir=V(0, 1, 0)), "fastener")
    P["lamp"] = (cq.Solid.makeCylinder(3.4, 2.2, pnt=V(0, 41.8, 3), dir=V(0, 1, 0)), "lamp")
    # cast boss screws in the four corners of the head's back face
    P["head_screws"] = (cq.Compound.makeCompound([socket_bolt((sx * 28, 39.6, z), (0, 1, 0), 2.0, 1.2)
                                                  for sx in (-1, 1) for z in (-22, 19)]), "fastener")
    # chin grille: slots cut through a lower panel
    grille = box(-22, 22, 38, 41, -27, -9).edges("|Y").fillet(3)
    for z in range(-24, -10, 4):
        grille = grille.cut(box(-17, 17, 39.5, 42, z, z + 1.8))
    P["grille"] = (solid(grille), "glass")
    # side number decal, Unitree style
    for sx in (-1, 1):
        pl = cq.Plane(origin=(sx * 37.2, 18, -2), xDir=(0, sx, 0), normal=(sx, 0, 0))
        txt = cq.Workplane(pl).text("05", 17, 1.2, kind="bold")
        P[f"decal_{'l' if sx > 0 else 'r'}"] = (solid(txt), "decal")

    drums, caps, screws = [], [], []
    for sx in (-1, 1):
        drums.append(cq.Solid.makeCylinder(15, 14, pnt=V(sx * 37, 21, -8), dir=V(sx, 0, 0)))
        drums.append(cq.Solid.makeCylinder(13, 3, pnt=V(sx * 51, 21, -8), dir=V(sx, 0, 0)))
        caps.append(cq.Solid.makeCylinder(7.5, 2, pnt=V(sx * 53.5, 21, -8), dir=V(sx, 0, 0)))
        for k in range(6):
            a = 2 * math.pi * k / 6
            screws.append(socket_bolt((sx * 53.6, 21 + 10.5 * math.cos(a), -8 + 10.5 * math.sin(a)), (sx, 0, 0), 1.3, 1.0))
    P["drums"] = (cq.Compound.makeCompound(drums), "cast_alu")
    P["drum_caps"] = (cq.Compound.makeCompound(caps), "rubber")
    P["drum_screws"] = (cq.Compound.makeCompound(screws), "fastener")

    dome = cq.Solid.makeSphere(11, pnt=V(0, 20, 27), angleDegrees1=0, angleDegrees2=90)
    P["dome"] = (dome, "glass")
    bows = []
    for a0 in (0, 90):
        pts = []
        for k in range(0, 181, 15):
            a = math.radians(k)
            if a0 == 0:
                pts.append((17 * math.cos(a), 20, 26 + 17 * math.sin(a)))
            else:
                pts.append((0, 20 + 17 * math.cos(a), 26 + 17 * math.sin(a)))
        bows.append(sweep_circle(pts, 1.9))
    P["dome_bows"] = (cq.Compound.makeCompound(bows), "rubber")
    return P


def base():
    P = {}
    hw, fold, wl = 30, 15, 22
    sheet = folded_sheet(hw, -30, 30, wl, fold)
    for sx in (-1, 1):
        d = wing_dir(sx, fold)
        c = V(sx * hw, -0.8, 0) + d * 12
        slot = cq.Solid.makeBox(4.2, 12, 34, pnt=V(-2.1, -6, -17))
        slot = slot.rotate(V(0, 0, 0), V(0, 0, 1), math.degrees(math.atan2(d.y, d.x))).moved(cq.Location(c))
        sheet = sheet.cut(cq.Workplane().add(slot))
    P["saddle"] = (solid(sheet), "sheet_steel")
    P["saddle_rolls"] = (rolled_edges(hw, (30,), wl, fold), "sheet_steel")
    bat = box(-27, 27, 0.4, 25, -24, 22).edges("|Y").fillet(7).faces(">Y").edges().fillet(2.5)
    for z in range(-20, -7, 4):
        bat = bat.cut(box(-18, 18, 23, 27, z, z + 1.8))
    P["battery"] = (solid(bat), "cast_alu")
    pl = cq.Plane(origin=(-10, 24.4, 9), xDir=(-1, 0, 0), normal=(0, 1, 0))
    P["battery_decal"] = (solid(cq.Workplane(pl).text("05", 15, 1.0, kind="bold")), "decal")
    P["battery_latch"] = (solid(box(6, 20, 22, 27.5, 4, 14).edges("|Y").fillet(2)), "orange")
    handle = [(-16, 12, 22), (-16, 12, 29), (-10, 12, 33), (10, 12, 33), (16, 12, 29), (16, 12, 22)]
    P["battery_handle"] = (sweep_circle(handle, 2.2), "rubber")
    return P


# ---------------------------------------------------------------------------

def build():
    parts = {}
    C = cq.Compound.makeCompound
    s_crown = s_at_z(14)
    s_base = s_at_z(-200)

    for k, (shp, m) in crown().items():
        parts["crown_" + k] = (place(shp, s_crown), m)
    for k, (shp, m) in base().items():
        parts["base_" + k] = (place(shp, s_base), m)

    unit = vertebra()
    groups = {k: [] for k in unit}
    links, barrels, caps, tips, arm_bolts = [], [], [], [], []
    chain, pins = [], []
    knuckles = {-1: [], 1: []}
    rail_pts = []
    KZ = 1.18  # module height: close to the level spacing, so neighbours nearly touch
    for i, (z, k) in enumerate(zip(LEVELS, SCALES)):
        s = s_at_z(z)
        kw, ky = 1.55 * k, 1.9 * k  # much wider and deeper than tall
        for name, (shp, _) in unit.items():
            groups[name].append(place(scale3(shp, kw, ky, KZ), s))
        rail_pts.append(to_global(s, (0, 7.5 * ky, 0)))
        for sx in (-1, 1):
            K = to_global(s, (sx * 23 * kw, 7.5 * ky, 0))
            knuckles[sx].append(K)
            zj, zf = z - 3 - 2 * i, z - 9 - 6 * i
            th1 = theta_for_x(zj, 52 + 6 * i)
            th2 = theta_for_x(zf, 66 + 10 * i)
            J = body_point(zj, sx * th1, 9.5 * k)
            F = body_point(zf, sx * th2, 6.0 * k)
            links.append(link(K, J, (9 * k, 12 * k, 2.8 * k), (8 * k, 10 * k, 2.4 * k), outward((K + J) * 0.5)))
            links.append(link(J, F, (7 * k, 8.5 * k, 2.2 * k), (5.6 * k, 6 * k, 1.8 * k), outward((J + F) * 0.5)))
            tips.append(ellipsoid(3.2 * k, 3.2 * k, 3.4 * k, center=F.toTuple()))
            barrels.append(cq.Solid.makeCylinder(6.2 * k, 14 * k, pnt=J - V(0, 0, 7 * k), dir=V(0, 0, 1)))
            for zz in (-1, 1):
                caps.append(cq.Solid.makeCylinder(3.8 * k, 1.2, pnt=J + V(0, 0, zz * 7 * k), dir=V(0, 0, zz)))
            arm_bolts.append(socket_bolt(J + V(0, 0, 7 * k + 1.2), (0, 0, 1), 1.8 * k, 1.0))
    for name, (_, m) in unit.items():
        parts["vertebra_" + name] = (C(groups[name]), m)

    # chain-link side plates pin every knuckle to the next one down (alternating inner/outer, like a roller chain)
    for sx in (-1, 1):
        Ks = knuckles[sx]
        kws = [1.55 * k for k in SCALES]
        for i in range(len(Ks) - 1):
            lane = 2.3 + 4.4 * (i % 2)
            q0 = Ks[i] + V(sx * (5.2 * kws[i] + lane), 0, 0)
            q1 = Ks[i + 1] + V(sx * (5.2 * kws[i + 1] + lane), 0, 0)
            plate = link(q0, q1, (4.2, 15, 2.0), (4.2, 15, 2.0), V(sx, 0, 0))
            ends = [cq.Solid.makeCylinder(8.0, 4.2, pnt=q - V(sx * 2.1, 0, 0), dir=V(sx, 0, 0)) for q in (q0, q1)]
            chain.append(plate.fuse(*ends))
            for q in (q0, q1):
                pins.append(socket_bolt(q + V(sx * 2.1, 0, 0), (sx, 0, 0), 3.0, 1.8))
    parts["chain_plates"] = (C(chain), "titanium")
    parts["chain_pins"] = (C(pins), "fastener")

    parts["arm_links"] = (C(links), "titanium")
    parts["arm_tips"] = (C(tips), "titanium")
    parts["arm_joints"] = (C(barrels), "cast_alu")
    parts["arm_joint_caps"] = (C(caps), "rubber")
    parts["arm_joint_bolts"] = (C(arm_bolts), "fastener")

    # continuous spinal rail through every spring centre
    top = to_global(s_crown + 30, (0, 0, 0), 9.0)
    bot = to_global(s_base - 20, (0, 0, 0), 9.0)
    parts["spinal_rail"] = (sweep_circle([top] + rail_pts + [bot], 3.2), "spring")

    # hoses from the crown motor drums down to the first module's knuckles, with ferrules
    hoses, ferrules = [], []
    k0 = SCALES[0]
    s1 = s_at_z(LEVELS[0])
    for sx in (-1, 1):
        p0 = to_global(s_crown, (sx * 46, 21, -22))
        p1 = to_global(s_crown, (sx * 50, 18, -34))
        mid = body_point(-12, sx * 40, 14)
        kw0, ky0 = 1.55 * k0, 1.9 * k0
        p2 = to_global(s1, (sx * 23 * kw0, 7.5 * ky0, 18))
        p3 = to_global(s1, (sx * 23 * kw0, 7.5 * ky0, 7.5 * 1.18 + 1.8))
        pts = [p0, p1, mid, p2, p3]
        hoses.append(sweep_circle(pts, 2.8))
        e = spline_wire(pts).Edges()[0]
        for f in (0.04, 0.93):
            p, t = e.positionAt(f), e.tangentAt(f)
            ferrules.append(cq.Solid.makeCylinder(3.8, 6, pnt=p - t * 3, dir=t))
        ferrules.append(cq.Solid.makeCylinder(4.2, 8, pnt=to_global(s_crown, (sx * 46, 21, -16)), dir=frame(s_crown).zDir * -1))
    parts["hoses"] = (C(hoses), "rubber")
    parts["hose_ferrules"] = (C(ferrules), "orange")

    leads = [lead(to_global(s_at_z(z), (0, 0, 0), 1.0), cord_point(z) + V(0, 4, 0), 0.7) for z in LEVELS]
    leads.append(lead(to_global(s_crown, (0, 0, 0), 1.0), V(*BRAINSTEM_TARGET), 1.0))
    parts["neural_leads"] = (C(leads), "lead")
    return parts
