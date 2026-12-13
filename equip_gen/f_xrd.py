import math
from common import *

CX, CY, TH = 320, 430, 20


def rot(x, y, deg, ox=CX, oy=CY):
    r = math.radians(deg)
    dx, dy = x - ox, y - oy
    return ox + dx * math.cos(r) - dy * math.sin(r), oy + dx * math.sin(r) + dy * math.cos(r)


def pk(two):  # 2θ -> pattern x
    return 660 + (two - 20) / 50 * 490


def build():
    css = (".flow{stroke-dasharray:6 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-14}}"
           ".cur{animation:cu 9s ease-in-out infinite alternate}@keyframes cu{from{transform:translate(0px,0px)}to{transform:translate(490px,0px)}}"
           ".ph{animation:ph 2.4s ease-in-out infinite}@keyframes ph{0%,100%{opacity:.25}50%{opacity:1}}")
    f = Fig("xrd", "XRD X-ray Diffraction",
            "Strong reflection only at the angles where the plane spacing d and the X-ray wavelength λ satisfy the Bragg condition -> fingerprint of the crystal structure", css)
    a = f.add
    # Goniometer circle + base
    a(f'<circle cx="{CX}" cy="{CY}" r="262" fill="none" stroke="#c3cad5" stroke-width="10"/>')
    a(f'<circle cx="{CX}" cy="{CY}" r="262" fill="none" stroke="#9aa3b2" stroke-dasharray="2 10"/>')
    a(f'<rect x="{CX-40}" y="{CY+20}" width="80" height="120" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="{CX-110}" y="{CY+140}" width="220" height="24" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<circle cx="{CX}" cy="{CY+60}" r="26" fill="url(#gMetalV)" stroke="#3a414d"/>')
    for k in range(12):
        x1, y1 = rot(CX + 22, CY + 60, k * 30, CX, CY + 60)
        x2, y2 = rot(CX + 26, CY + 60, k * 30, CX, CY + 60)
        a(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#3a414d"/>')
    # Sample stage
    a(f'<rect x="{CX-50}" y="{CY+2}" width="100" height="18" rx="2" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a(f'<rect x="{CX-40}" y="{CY-6}" width="80" height="8" fill="url(#gGlass)" stroke="#60a5fa"/><rect x="{CX-40}" y="{CY-8}" width="80" height="2.5" fill="#a78bfa"/>')
    # X-ray tube arm (drawn horizontal then rotated by θ)
    t = []
    t.append(f'<rect x="{CX-262}" y="{CY-26}" width="100" height="52" rx="6" fill="url(#gDark)" stroke="#262b33"/>')
    t.append(f'<rect x="{CX-250}" y="{CY-14}" width="62" height="28" rx="3" fill="{C["vac"]}"/>')
    t.append(f'<path d="M{CX-246},{CY-6} q5,-6 10,0 t10,0 t10,0" stroke="#f59e0b" stroke-width="2" fill="none"/>')
    t.append(f'<rect x="{CX-200}" y="{CY-12}" width="12" height="24" fill="#b45309"/>')
    t.append(f'<rect x="{CX-236}" y="{CY-38}" width="10" height="12" fill="#60a5fa"/><rect x="{CX-212}" y="{CY-38}" width="10" height="12" fill="#60a5fa"/>')
    t.append(f'<rect x="{CX-162}" y="{CY-8}" width="4" height="16" fill="#cbd5e1" stroke="#475569"/>')
    t.append(f'<rect x="{CX-140}" y="{CY-22}" width="5" height="17" fill="#1f242c"/><rect x="{CX-140}" y="{CY+5}" width="5" height="17" fill="#1f242c"/>')
    for k in range(5):
        t.append(f'<line x1="{CX-122}" y1="{CY-12+k*6}" x2="{CX-96}" y2="{CY-12+k*6}" stroke="#3a414d" stroke-width="1.6"/>')
    t.append(f'<line x1="{CX-188}" y1="{CY}" x2="{CX}" y2="{CY}" stroke="{C["xr"]}" stroke-width="3" class="flow"/>')
    a(f'<g transform="rotate({TH} {CX} {CY})">{"".join(t)}</g>')
    # Detector arm
    d = []
    d.append(f'<line x1="{CX}" y1="{CY}" x2="{CX+176}" y2="{CY}" stroke="{C["xr"]}" stroke-width="3" class="flow"/>')
    d.append(f'<rect x="{CX+92}" y="{CY-22}" width="5" height="18" fill="#1f242c"/><rect x="{CX+92}" y="{CY+4}" width="5" height="18" fill="#1f242c"/>')
    for k in range(5):
        d.append(f'<line x1="{CX+108}" y1="{CY-12+k*6}" x2="{CX+134}" y2="{CY-12+k*6}" stroke="#3a414d" stroke-width="1.6"/>')
    d.append(f'<rect x="{CX+148}" y="{CY-12}" width="5" height="24" fill="#94a3b8" stroke="#475569"/>')
    d.append(f'<rect x="{CX+168}" y="{CY-28}" width="94" height="56" rx="6" fill="url(#gDark)" stroke="#262b33"/>')
    for k in range(8):
        d.append(f'<rect x="{CX+174}" y="{CY-22+k*6}" width="10" height="4" fill="#86efac"/>')
    a(f'<g transform="rotate({-TH} {CX} {CY})">{"".join(d)}</g>')
    # Angle marks
    a(f'<path d="M{CX-80},{CY} A80,80 0 0 1 {rot(CX-80, CY, TH)[0]:.1f},{rot(CX-80, CY, TH)[1]:.1f}" stroke="#141a26" fill="none"/>')
    a(f'<line x1="{CX-90}" y1="{CY}" x2="{CX+90}" y2="{CY}" stroke="#9aa3b2" stroke-dasharray="3 3"/>')
    f.text(CX - 98, CY - 6, "θ", 15, bold=True, anchor="end")
    a(f'<path d="M{rot(CX+60, CY, -TH)[0]:.1f},{rot(CX+60, CY, -TH)[1]:.1f} A60,60 0 0 0 {rot(CX-60, CY, TH)[0]:.1f},{rot(CX-60, CY, TH)[1]:.1f}" stroke="{C["xr"]}" fill="none" stroke-dasharray="3 3"/>')
    f.text(CX, CY - 72, "2θ", 15, bold=True, anchor="middle", fill=C["xr"])
    # Motion arrows (θ-θ)
    for sgn in (1, -1):
        p1 = rot(CX - 280 * sgn, CY, TH * sgn - 8 * sgn)
        p2 = rot(CX - 280 * sgn, CY, TH * sgn + 8 * sgn)
        a(f'<path d="M{p1[0]:.1f},{p1[1]:.1f} A280,280 0 0 {1 if sgn>0 else 0} {p2[0]:.1f},{p2[1]:.1f}" stroke="#141a26" stroke-width="1.6" fill="none"/>')
    # Labels
    p = rot(CX - 220, CY - 20, TH); f.lab(150, 230, "X-ray tube", "Cu anode", *p, "l")
    p = rot(CX - 240, CY - 8, TH); f.lab(150, 270, "Filament", "", *p, "l")
    p = rot(CX - 230, CY - 38, TH); f.lab(150, 190, "Cooling water", "", *p, "l")
    p = rot(CX - 160, CY, TH); f.lab(80, 470, "Be window", "", *p, "r")
    p = rot(CX - 137, CY + 22, TH); f.lab(80, 500, "Divergence slit", "DS", *p, "r")
    p = rot(CX - 110, CY + 12, TH); f.lab(80, 530, "Soller slit", "", *p, "r")
    p = rot(CX + 95, CY - 22, -TH); f.lab(470, 230, "Receiving slit", "RS", *p, "r")
    p = rot(CX + 150, CY - 12, -TH); f.lab(470, 262, "Kβ filter", "Ni", *p, "r")
    p = rot(CX + 230, CY - 28, -TH); f.lab(470, 194, "Detector", "1D strip", *p, "r")
    f.lab(420, 470, "Sample", "Thin film/glass", CX + 36, CY - 6, "r")
    f.lab(420, 500, "Goniometer", "", CX + 220, CY + 140, "r")
    f.lab(404, 560, "Rotation stage", "", CX + 24, CY + 76, "r")
    # What you can learn
    for i, s in enumerate(["What can you learn", "· Phase identification: match peak positions to PDF cards", "· Preferred orientation: ratio I(400)/I(222)",
                           "· Lattice-constant shift -> stress · doping", "· Peak width -> grain size (Scherrer)"]):
        f.text(40, 640 + i * 22, s, 15 if i == 0 else 14, bold=(i == 0), fill=C["ink"] if i == 0 else C["sub"])
    # ---- Panel A: Bragg ----
    f.panel(612, 80, 568, 300, "Bragg condition", "Bragg's law")
    f.text(1166, 104, "nλ = 2d sinθ", 20, bold=True, fill=C["xr"], anchor="end")
    rows = [190, 240, 290]
    for y in rows:
        for k in range(12):
            a(f'<circle cx="{650+k*44}" cy="{y}" r="7" fill="#94a3b8" stroke="#475569"/>')
    a('<path d="M1150,190 v50" stroke="#141a26"/><path d="M1144,190 h12 M1144,240 h12" stroke="#141a26"/>')
    f.text(1140, 220, "d", 16, bold=True, anchor="end")
    th = math.radians(28)
    Ox1, Oy1 = 870, 190
    Ox2, Oy2 = 870 + 50 / math.tan(th), 240
    Ox2 = 870
    L = 120
    for (ox, oy) in ((Ox1, Oy1), (Ox2, Oy2)):
        a(f'<line x1="{ox-L*math.cos(th):.1f}" y1="{oy-L*math.sin(th):.1f}" x2="{ox}" y2="{oy}" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
        a(f'<line x1="{ox}" y1="{oy}" x2="{ox+L*math.cos(th):.1f}" y2="{oy-L*math.sin(th):.1f}" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
    # Path difference: the lower ray travels a longer path (d sinθ ×2)
    fx, fy = Ox2 - 50 * math.sin(th) * math.cos(th), 240 - 50 * math.sin(th) * math.sin(th) - 0
    p_in = (Ox2 - 50 * math.sin(th) * math.cos(th), 240 - 50 * math.sin(th) * math.sin(th))
    # Exact foot of the perpendicular: dropped from the upper ray's reflection point (870,190) onto the lower incident ray
    ux, uy = math.cos(th), math.sin(th)
    vx, vy = 870 - Ox2, 190 - 240
    tproj = vx * ux + vy * uy
    q1 = (Ox2 + tproj * ux, 240 + tproj * uy)
    ux2, uy2 = math.cos(th), -math.sin(th)
    tproj2 = vx * ux2 + vy * uy2
    q2 = (Ox2 + tproj2 * ux2, 240 + tproj2 * uy2)
    a(f'<line x1="870" y1="190" x2="{q1[0]:.1f}" y2="{q1[1]:.1f}" stroke="#141a26" stroke-dasharray="3 3"/>')
    a(f'<line x1="870" y1="190" x2="{q2[0]:.1f}" y2="{q2[1]:.1f}" stroke="#141a26" stroke-dasharray="3 3"/>')
    a(f'<path d="M{q1[0]:.1f},{q1[1]:.1f} L870,240 L{q2[0]:.1f},{q2[1]:.1f}" stroke="#dc2626" stroke-width="4" fill="none" class="ph"/>')
    f.text(870, 322, "Red section = path difference 2d sinθ", 15, bold=True, fill="#dc2626", anchor="middle")
    f.text(870, 344, "Only when this length is an integer multiple of λ is there constructive interference", 14, fill=C["sub"], anchor="middle")
    f.text(870, 364, "Cu Kα λ = 1.5406 Å", 14, fill=C["sub"], anchor="middle")
    f.text(700, 146, "Incident X-ray", 14, fill=C["xr"])
    f.text(1040, 146, "Diffracted X-ray", 14, fill=C["xr"], anchor="end")
    # ---- Panel B: pattern + Scherrer + GIXRD ----
    f.panel(612, 394, 568, 342, "Example oxide (cubic) powder pattern · Cu Kα", "")
    by = 580
    a(f'<path d="M650,{by} h510" stroke="#3a414d" stroke-width="1.2"/>')
    peaks = [(21.5, 14, "211"), (30.58, 100, "222"), (35.46, 30, "400"), (37.69, 6, ""), (45.69, 8, ""), (51.03, 35, "440"), (60.67, 25, "622")]
    path = f"M650,{by} "
    xs = [650 + i for i in range(511)]
    for x in xs:
        two = 20 + (x - 660) / 490 * 50
        y = sum(h * math.exp(-((two - c) / 0.18) ** 2) for c, h, _ in peaks)
        path += f"L{x},{by - y*1.1:.1f} "
    a(f'<path d="{path}" stroke="{C["xr"]}" stroke-width="1.6" fill="none"/>')
    for c, h, nm in peaks:
        if nm:
            f.text(pk(c), by - h * 1.1 - 8, f"({nm})", 14, anchor="middle", fill=C["ink"])
    for v in (20, 30, 40, 50, 60, 70):
        a(f'<line x1="{pk(v)}" y1="{by}" x2="{pk(v)}" y2="{by+5}" stroke="#3a414d"/>')
        f.text(pk(v), by + 22, str(v), 14, anchor="middle", fill=C["sub"])
    a(f'<g class="cur"><line x1="{pk(20)}" y1="{by-150}" x2="{pk(20)}" y2="{by}" stroke="#141a26" stroke-dasharray="2 3"/></g>')
    f.text(650, 432, "Card PDF 06-0416 · a = 10.118 Å · heights approximate", 14, fill=C["sub"])
    # Scherrer
    a(f'<path d="M640,700 h200" stroke="#3a414d"/>')
    a('<path d="M660,700 C700,700 712,640 720,640 C728,640 740,700 780,700" stroke="#2563eb" stroke-width="2" fill="none"/>')
    a('<path d="M780,700 C800,700 806,620 810,620 C814,620 820,700 840,700" stroke="#059669" stroke-width="2" fill="none"/>')
    f.text(640, 628, "Scherrer: D = Kλ / (β cosθ)", 14, bold=True)
    f.text(640, 722, "Broad peak = small grains", 14, fill=C["sub"])
    # GIXRD
    gx = 900
    a(f'<rect x="{gx}" y="690" width="250" height="12" fill="#a78bfa" stroke="#5b21b6"/><rect x="{gx}" y="702" width="250" height="16" fill="url(#gGlass)" stroke="#60a5fa"/>')
    a(f'<line x1="{gx+6}" y1="682" x2="{gx+120}" y2="690" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
    a(f'<line x1="{gx+120}" y1="690" x2="{gx+220}" y2="640" stroke="{C["xr"]}" stroke-width="2" class="flow"/>')
    f.text(gx, 628, "GIXRD: incidence angle α ≈ 0.3–1° fixed", 14, bold=True)
    f.text(gx, 650, "Sees only the thin film, scan 2θ only", 14, fill=C["sub"])
    return f
