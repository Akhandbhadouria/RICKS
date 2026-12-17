# shared helpers for the aircraft / boat generators (Sculta-Pipe text)
import math
def L(pts): return "[" + ", ".join("(%.3f, %.3f, %.3f)" % p for p in pts) + "]"
def P2(pts): return "[" + ", ".join("(%.3f, %.3f)" % p for p in pts) + "]"
def ring(hw, hh, dz, n=24, sq=1.0):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; c, s = math.cos(a), math.sin(a)
        c = math.copysign(abs(c) ** sq, c); s = math.copysign(abs(s) ** sq, s)
        out.append((hh * c + dz, hw * s))
    return out
def body(secs, n=24, sq=1.0):
    """loft along +z with (s, half width, half height, z offset) sections; caller adds | rot(0, 90, 0) to lie it along +x"""
    return "loft([" + ", ".join("(%.3f, %s)" % (s, P2(ring(hw, hh, -dz, n, sq))) for (s, hw, hh, dz) in secs) + "])"
def adds(items): return " | ".join("add(%s)" % i for i in items)
def star(r):
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5; rr = r if i % 2 == 0 else r * 0.382
        pts.append((rr * math.cos(a), rr * math.sin(a)))
    return pts
def props(hubs, R, nb, chord=0.18, axis_off=0.0):
    """blade centres and rotations for nb-blade propellers turning about x at each hub"""
    at, rot = [], []
    for (x, y, z) in hubs:
        for k in range(nb):
            a = 90 + k * 360 / nb
            at.append((x, y + math.cos(math.radians(a)) * R / 2, z + math.sin(math.radians(a)) * R / 2)); rot.append((a - 90, 12, 0))
    return at, rot
