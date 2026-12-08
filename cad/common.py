"""Shared anatomy reference and geometry helpers for the spine / brain-stem attachment concepts.

Units: millimetres.
Axes:  +X = wearer's left (lateral), +Y = posterior (out of the back of the neck), +Z = superior (up).
Origin: approximately the foramen magnum, where the brain stem leaves the skull.

All four concepts share the same mounting geometry:
  * a cranial module ("crown") seated on the occiput, which carries the brain-stem lead,
  * a dorsal chain of segments running from C1 down to roughly T2, one lead per level,
  * concept-specific wrap / anchor elements around the neck and upper back.
"""
from __future__ import annotations

import math
from functools import lru_cache

import cadquery as cq
from OCP.BRepBuilderAPI import BRepBuilderAPI_GTransform
from OCP.gp import gp_GTrsf, gp_Mat

V = cq.Vector

# ---------------------------------------------------------------------------
# Reference anatomy (approximate adult, used for fit and for the ghost body)
# ---------------------------------------------------------------------------

HEAD_CENTER = (0.0, 15.0, 70.0)
HEAD_RADII = (78.0, 95.0, 105.0)

# Dorsal skin line in the mid-sagittal plane, top (occiput) to bottom (upper back): (y, z)
SKIN_YZ = [
    (109, 60), (106, 40), (98, 20), (86, 0), (70, -18), (60, -35), (56, -60),
    (57, -90), (63, -118), (73, -145), (86, -170), (97, -195), (106, -225),
]

# Spinal-cord / brain-stem centre line: (y, z)
CORD_YZ = [
    (6, 60), (3, 30), (0, 0), (-3, -30), (-5, -60), (-4, -90), (1, -120),
    (10, -150), (20, -178), (30, -205), (38, -235),
]

# Vertebral levels (name, z of the centre of the vertebral body)
VERTEBRAE = [
    ("C1", -12), ("C2", -32), ("C3", -52), ("C4", -70), ("C5", -88), ("C6", -106),
    ("C7", -125), ("T1", -146), ("T2", -168), ("T3", -190),
]

# Point on the brain stem (medulla oblongata) targeted by the cranial lead
BRAINSTEM_TARGET = (0.0, 4.0, 22.0)


def _interp(table, z):
    """Linear interpolation of y over z for a (y, z) table sorted by descending z."""
    for (y0, z0), (y1, z1) in zip(table, table[1:]):
        if z1 <= z <= z0:
            t = (z - z0) / (z1 - z0)
            return y0 + t * (y1 - y0)
    return table[0][0] if z > table[0][1] else table[-1][0]


def skin_y(z):
    return _interp(SKIN_YZ, z)


def cord_y(z):
    return _interp(CORD_YZ, z)


def smoothstep(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)


def body_section(z):
    """Neck / upper-torso cross-section at height z: (half_width, half_depth, centre_y)."""
    w = 60 + 135 * smoothstep(-115, -200, z)
    d = 55 + 55 * smoothstep(-110, -210, z)
    return w, d, skin_y(z) - d


def body_point(z, theta_deg, offset=0.0):
    """Point on the neck/torso surface. theta = 0 is the dorsal midline, +90 is the wearer's left."""
    w, d, yc = body_section(z)
    th = math.radians(theta_deg)
    x, y = w * math.sin(th), d * math.cos(th)
    # outward normal of the ellipse
    nx, ny = math.sin(th) / w, math.cos(th) / d
    n = math.hypot(nx, ny)
    return V(x + offset * nx / n, yc + y + offset * ny / n, z)


# ---------------------------------------------------------------------------
# Dorsal mounting path and local frames
# ---------------------------------------------------------------------------

@lru_cache(maxsize=None)
def skin_edge():
    pts = [V(0, y, z) for y, z in SKIN_YZ]
    return cq.Edge.makeSpline(pts)


def path_length():
    return skin_edge().Length()


def frame(s, dy=0.0):
    """Plane on the dorsal skin path at arc length s (mm) measured down from the top.

    Local axes: x = lateral (+X), y = outward (posterior, away from the skin), z = up the spine.
    dy pushes the origin outward along local y.
    """
    e = skin_edge()
    f = min(max(s / e.Length(), 0.0), 1.0)
    p = e.positionAt(f, mode="length")
    t = e.tangentAt(f, mode="length").normalized()
    up = t * -1  # edge runs top to bottom; local z points up
    out = up.cross(V(1, 0, 0)).normalized()
    return cq.Plane(origin=p + out * dy, xDir=V(1, 0, 0), normal=up)


def s_at_z(z):
    """Arc length along the dorsal path at which the skin reaches height z."""
    e = skin_edge()
    lo, hi = 0.0, 1.0
    for _ in range(50):
        mid = (lo + hi) / 2
        if e.positionAt(mid, mode="length").z > z:
            lo = mid
        else:
            hi = mid
    return lo * e.Length()


def place(shape, s, dy=0.0):
    """Move a shape modelled in the local frame onto the dorsal path at arc length s."""
    return shape.moved(cq.Location(frame(s, dy)))


def to_global(s, local, dy=0.0):
    pl = frame(s, dy)
    return pl.toWorldCoords(tuple(local))


# ---------------------------------------------------------------------------
# Primitive helpers
# ---------------------------------------------------------------------------

def solid(wp):
    """Return the single solid (or compound) held by a Workplane."""
    v = wp.vals()
    if len(v) == 1:
        return v[0]
    return cq.Compound.makeCompound(v)


def ellipsoid(rx, ry, rz, center=(0, 0, 0)):
    sph = cq.Solid.makeSphere(1.0, angleDegrees1=-90, angleDegrees2=90)
    m = gp_GTrsf()
    m.SetVectorialPart(gp_Mat(rx, 0, 0, 0, ry, 0, 0, 0, rz))
    b = BRepBuilderAPI_GTransform(sph.wrapped, m, True)
    return cq.Shape.cast(b.Shape()).moved(cq.Location(V(*center)))


def half_space_y(shape, y0=0.0, big=600):
    """Keep only the part of a shape with local y >= y0 (flat back against the skin)."""
    box = cq.Solid.makeBox(big, big, big, pnt=V(-big / 2, y0, -big / 2))
    return shape.intersect(box)


def cyl_between(p0, p1, r):
    p0, p1 = V(*p0), V(*p1)
    d = p1 - p0
    return cq.Solid.makeCylinder(r, d.Length, pnt=p0, dir=d.normalized())


def cone_between(p0, p1, r0, r1):
    p0, p1 = V(*p0), V(*p1)
    d = p1 - p0
    return cq.Solid.makeCone(r0, r1, d.Length, pnt=p0, dir=d.normalized())


def tapered_tube(points, r0, r1, joints=True):
    """Organic tapering tube through points: chained cones with spherical joints."""
    pts = [V(*p) for p in points]
    seg = [0.0]
    for a, b in zip(pts, pts[1:]):
        seg.append(seg[-1] + (b - a).Length)
    total = seg[-1]
    rad = [r0 + (r1 - r0) * (s / total) for s in seg]
    parts = []
    for i in range(len(pts) - 1):
        parts.append(cone_between(pts[i], pts[i + 1], rad[i], rad[i + 1]))
        if joints:
            parts.append(cq.Solid.makeSphere(rad[i + 1], pnt=pts[i + 1]))
    parts.insert(0, cq.Solid.makeSphere(rad[0], pnt=pts[0]))
    out = parts[0].fuse(*parts[1:])
    try:
        return out.clean()
    except Exception:  # OCC's face unifier occasionally rejects tight curls; the fused solid is still valid
        return out


def spline_wire(points):
    return cq.Wire.assembleEdges([cq.Edge.makeSpline([V(*p) for p in points])])


def sweep_circle(points, r):
    w = spline_wire(points)
    e = w.Edges()[0]
    p0, t0 = e.startPoint(), e.tangentAt(0)
    prof = cq.Wire.makeCircle(r, p0, t0)
    return cq.Solid.sweep(prof, [], w, makeSolid=True, isFrenet=False)


def sweep_profile(points, profile_fn):
    """Sweep a 2D profile drawn by profile_fn(Workplane) -> Workplane along a spline."""
    w = spline_wire(points)
    e = w.Edges()[0]
    p0, t0 = e.startPoint(), e.tangentAt(0)
    # keep the profile's local y pointing outward (posterior-ish), x lateral
    xdir = V(1, 0, 0) if abs(t0.x) < 0.9 else V(0, 1, 0)
    xdir = (xdir - t0 * xdir.dot(t0)).normalized()
    pl = cq.Plane(origin=p0, xDir=xdir, normal=t0)
    prof = profile_fn(cq.Workplane(pl))
    return solid(prof.sweep(cq.Workplane().add(w), transition="round"))


def skin_offset_points(s0, s1, dy, n=24, dx=0.0):
    """Points along the dorsal path between arc lengths s0..s1, pushed out by dy and sideways by dx."""
    pts = []
    for i in range(n + 1):
        s = s0 + (s1 - s0) * i / n
        pts.append(to_global(s, (dx, 0, 0), dy))
    return pts


def lead(p_from, p_to, r=0.6):
    """Thin electrode lead from the device to the cord (shown through the ghost skin)."""
    return cyl_between(p_from, p_to, r)


def cord_point(z):
    return V(0, cord_y(z), z)


def lead_set(levels, r=0.6, dy=1.0, crown_s=None):
    """One lead per vertebral level (between spinous processes) plus the brain-stem lead."""
    parts = []
    for z in levels:
        s = s_at_z(z)
        parts.append(lead(to_global(s, (0, 0, 0), dy), cord_point(z) + V(0, 4, 0), r))
    if crown_s is not None:
        parts.append(lead(to_global(crown_s, (0, 0, 0), dy), V(*BRAINSTEM_TARGET), r * 1.4))
    return cq.Compound.makeCompound(parts)


# Inter-vertebral lead levels: midway between consecutive vertebral bodies (C1/C2 .. T1/T2)
LEAD_LEVELS = [(a[1] + b[1]) / 2 for a, b in zip(VERTEBRAE, VERTEBRAE[1:])][:8]
