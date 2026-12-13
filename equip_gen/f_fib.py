import math
from common import *

PX, PY = 268, 478  # Point where the two beams meet


def rot(x, y, deg=52, ox=PX, oy=PY):
    r = math.radians(deg)
    dx, dy = x - ox, y - oy
    return ox + dx * math.cos(r) - dy * math.sin(r), oy + dx * math.sin(r) + dy * math.cos(r)


def build():
    sp = "".join(f"@keyframes sp{i}{{0%{{transform:translate(0,0);opacity:1}}100%{{transform:translate({dx}px,{dy}px);opacity:0}}}}"
                 f".sp{i}{{animation:sp{i} 1.4s ease-out {i*0.23:.2f}s infinite}}"
                 for i, (dx, dy) in enumerate([(-30, -26), (-12, -38), (8, -40), (-40, -8), (22, -30), (-24, -40)]))
    steps = "".join(f".st{i}{{animation:st 9s linear {i*1.5}s infinite}}" for i in range(6))
    css = (sp + steps + "@keyframes st{0%,16%{stroke:#ea580c;stroke-width:3}17%,100%{stroke:#d5dae2;stroke-width:1.2}}"
           ".flow{stroke-dasharray:5 7;animation:fl .8s linear infinite}@keyframes fl{to{stroke-dashoffset:-12}}")
    f = Fig("fib", "FIB Focused Ion Beam (SEM-equipped Dual-beam)",
            "Heavy Ga⁺ ions knock atoms out to mill, and the same spot is watched by SEM while making cross-sections and TEM specimens", css)
    a = f.add
    # Specimen chamber
    a('<rect x="84" y="334" width="520" height="350" rx="8" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="96" y="344" width="496" height="330" rx="4" fill="{C["vac"]}"/>')
    # Electron column (vertical)
    a('<rect x="232" y="84" width="72" height="56" rx="7" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="240" y="140" width="56" height="200" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="263" y="140" width="10" height="200" fill="{C["vac"]}"/>')
    a(lens_pair(PX, 160, 10, 40, 34))
    a(lens_pair(PX, 214, 10, 40, 34))
    a(lens_pair(PX, 270, 10, 52, 44))
    a('<path d="M216,314 L263,314 L265,420 L254,420 Z" fill="url(#gDark)" stroke="#262b33"/><path d="M320,314 L273,314 L271,420 L282,420 Z" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<line x1="{PX}" y1="118" x2="{PX}" y2="{PY}" stroke="{C["e"]}" stroke-width="2.2" class="flow"/>')
    # Ion column (tilted 52°) — local coordinates: axis x=PX, upward
    g = []
    g.append(f'<rect x="{PX-34}" y="{PY-312}" width="68" height="52" rx="7" fill="url(#gDark)" stroke="#262b33"/>')
    g.append(f'<rect x="{PX-28}" y="{PY-260}" width="56" height="196" fill="url(#gMetal)" stroke="#3a414d"/>')
    g.append(f'<rect x="{PX-6}" y="{PY-260}" width="12" height="196" fill="{C["vac"]}"/>')
    # LMIS: W needle + Ga reservoir coil
    g.append(f'<path d="M{PX-3},{PY-300} h6 l-3,26 z" fill="#3a414d"/>')
    g.append(f'<ellipse cx="{PX}" cy="{PY-298}" rx="10" ry="6" fill="#cbd5e1" stroke="#475569"/>')
    g.append(f'<circle cx="{PX}" cy="{PY-273}" r="7" fill="#fdba74" opacity=".9"/>')
    # Extractor/suppressor electrodes, electrostatic lenses, aperture strip, blanker, octupole deflector, objective electrostatic lens
    for yy, w in ((PY - 252, 22), (PY - 238, 22)):
        g.append(f'<rect x="{PX-w-4}" y="{yy}" width="{w}" height="5" fill="#2b3240"/><rect x="{PX+4}" y="{yy}" width="{w}" height="5" fill="#2b3240"/>')
    for yy in (PY - 222, PY - 212, PY - 202):
        g.append(f'<rect x="{PX-26}" y="{yy}" width="19" height="7" fill="#64748b" stroke="#1f2937" stroke-width=".6"/><rect x="{PX+7}" y="{yy}" width="19" height="7" fill="#64748b" stroke="#1f2937" stroke-width=".6"/>')
    g.append(f'<rect x="{PX-40}" y="{PY-186}" width="80" height="5" fill="#1f242c"/>')
    for k in range(5):
        g.append(f'<circle cx="{PX-30+k*15}" cy="{PY-183.5}" r="1.6" fill="#e5e7eb"/>')
    g.append(f'<rect x="{PX-18}" y="{PY-170}" width="11" height="22" fill="#a16207"/><rect x="{PX+7}" y="{PY-170}" width="11" height="22" fill="#a16207"/>')
    for k in range(4):
        g.append(f'<rect x="{PX-22}" y="{PY-140+k*9}" width="15" height="6" fill="url(#gCu)"/><rect x="{PX+7}" y="{PY-140+k*9}" width="15" height="6" fill="url(#gCu)"/>')
    g.append(f'<path d="M{PX-28},{PY-64} L{PX-6},{PY-64} L{PX-4},{PY-30} L{PX-12},{PY-30} Z" fill="url(#gDark)"/><path d="M{PX+28},{PY-64} L{PX+6},{PY-64} L{PX+4},{PY-30} L{PX+12},{PY-30} Z" fill="url(#gDark)"/>')
    for yy in (PY - 96, PY - 84, PY - 72):
        g.append(f'<rect x="{PX-26}" y="{yy}" width="19" height="7" fill="#64748b" stroke="#1f2937" stroke-width=".6"/><rect x="{PX+7}" y="{yy}" width="19" height="7" fill="#64748b" stroke="#1f2937" stroke-width=".6"/>')
    g.append(f'<line x1="{PX}" y1="{PY-273}" x2="{PX}" y2="{PY}" stroke="{C["ion"]}" stroke-width="2.6" class="flow"/>')
    a(f'<g transform="rotate(52 {PX} {PY})">{"".join(g)}</g>')
    # Stage (tilted 52°) — specimen top surface is perpendicular to the ion beam
    st = [f'<rect x="{PX-80}" y="{PY}" width="160" height="16" fill="#9ca3af" stroke="#374151"/>',
          f'<rect x="{PX-30}" y="{PY-4}" width="20" height="4" fill="#64748b"/><rect x="{PX+10}" y="{PY-4}" width="20" height="4" fill="#64748b"/>',
          f'<rect x="{PX-6}" y="{PY-2}" width="12" height="2" fill="#94a3b8"/>',
          f'<rect x="{PX-90}" y="{PY+16}" width="180" height="20" rx="3" fill="url(#gDark)" stroke="#262b33"/>']
    a(f'<g transform="rotate(52 {PX} {PY})">{"".join(st)}</g>')
    a('<rect x="330" y="600" width="44" height="58" fill="url(#gMetal)" stroke="#3a414d"/><rect x="270" y="652" width="170" height="20" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<path d="M340,600 L{rot(PX, PY+36)[0]:.0f},{rot(PX, PY+36)[1]:.0f}" stroke="#4b5361" stroke-width="10"/>')
    # Sputtered particles
    for i in range(6):
        a(f'<circle cx="{PX}" cy="{PY}" r="2.6" fill="#f59e0b" class="sp{i}"/>')
    # GIS needle (from upper left)
    a('<rect x="98" y="398" width="46" height="22" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<path d="M144,409 L{PX-14},{PY-14}" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>')
    # Micromanipulator (from the right, under the ion beam)
    a('<rect x="540" y="520" width="50" height="26" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<path d="M540,533 L{PX+24},{PY+20}" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><path d="M{PX+38},{PY+25} L{PX+18},{PY+18}" stroke="#475569" stroke-width="1.5"/>')
    # ETD/ICE detector (left wall)
    a('<rect x="98" y="520" width="58" height="22" rx="4" fill="url(#gDark)" stroke="#262b33"/><rect x="156" y="524" width="10" height="14" fill="#86efac" stroke="#166534"/>')
    # Turbo pump
    a('<rect x="186" y="684" width="20" height="10" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a(pump(162, 694, 68, 42, "tmp"))
    # Labels
    f.lab(222, 102, "Electron column", "SEM", 236, 102, "l")
    f.lab(222, 240, "Electron lens", "", 228, 232, "l")
    x, y = rot(PX + 10, PY - 298); f.lab(560, 140, "Ga liquid-metal ion source", "LMIS", x, y, "l")
    x, y = rot(PX + 26, PY - 212); f.lab(470, 470, "Electrostatic lenses", "", x, y, "r")
    x, y = rot(PX + 22, PY - 140); f.lab(420, 500, "Blanker · deflector", "", x, y, "r")
    x, y = rot(PX + 26, PY - 50); f.lab(432, 438, "Objective lens", "", x, y, "r")
    f.text(570, 102, "Ion column 52°", 15, bold=True, fill=C["ion"], anchor="end")
    f.lab(104, 390, "GIS", "Pt deposition", 120, 400, "r")
    f.lab(104, 566, "ETD/ICE", "SE·SI", 128, 542, "r")
    f.lab(478, 572, "Micromanipulator", "", 560, 546, "r")
    f.lab(372, 640, "52° tilt stage", "", 352, 610, "l")
    f.lab(240, 726, "Turbo pump", "", 230, 716, "r")
    # ---- Panel A: lift-out ----
    f.panel(612, 360, 568, 248, "Lifting out a TEM specimen", "Lift-out")
    names = ["① Pt protective layer", "② Trenches on both sides", "③ U-shaped cut", "④ Probe weld · lift", "⑤ Attach to grid", "⑥ Polish to <100 nm"]
    for i in range(6):
        bx = 624 + (i % 3) * 184
        by = 394 + (i // 3) * 104
        a(f'<rect x="{bx}" y="{by}" width="172" height="96" rx="6" fill="#f8fafc" stroke="#d5dae2" class="st{i}"/>')
        f.text(bx + 8, by + 20, names[i], 14, bold=True)
        cxm, top = bx + 86, by + 50
        if i < 4:
            a(f'<rect x="{bx+14}" y="{top}" width="144" height="36" fill="url(#gSi)"/>')
        if i == 0:
            a(f'<rect x="{cxm-30}" y="{top-5}" width="60" height="5" fill="#475569"/>')
            a(f'<path d="M{cxm+40},{top-28} l-22,20" stroke="#94a3b8" stroke-width="4"/>')
        if i in (1, 2, 3):
            a(f'<path d="M{cxm-44},{top} l10,24 h26 v-24z M{cxm+44},{top} l-10,24 h-26 v-24z" fill="#f8fafc"/>')
            a(f'<rect x="{cxm-8}" y="{top-5}" width="16" height="5" fill="#475569"/><rect x="{cxm-8}" y="{top}" width="16" height="{24 if i==1 else 22}" fill="#9ca3af"/>')
        if i == 2:
            a(f'<path d="M{cxm-8},{top+22} h16" stroke="#f8fafc" stroke-width="3"/><path d="M{cxm+8},{top} v20" stroke="#ea580c" stroke-width="1.5" stroke-dasharray="2 2"/>')
        if i == 3:
            a(f'<rect x="{cxm-8}" y="{top-14}" width="16" height="22" fill="#9ca3af" stroke="#374151"/><rect x="{cxm-8}" y="{top-19}" width="16" height="5" fill="#475569"/>')
            a(f'<path d="M{cxm+50},{top-34} L{cxm+8},{top-14}" stroke="#475569" stroke-width="2.5"/>')
            a(f'<rect x="{cxm-8}" y="{top}" width="16" height="22" fill="#f8fafc"/>')
        if i == 4:
            a(f'<path d="M{bx+40},{by+88} v-36 h22 v36z" fill="#d97706" stroke="#92400e"/>')
            a(f'<rect x="{bx+62}" y="{by+50}" width="34" height="22" fill="#9ca3af" stroke="#374151"/>')
        if i == 5:
            a(f'<path d="M{bx+40},{by+88} v-36 h22 v36z" fill="#d97706" stroke="#92400e"/>')
            a(f'<path d="M{bx+62},{by+50} h34 v22 h-34z" fill="#9ca3af" stroke="#374151"/><rect x="{bx+74}" y="{by+52}" width="10" height="18" fill="#e2e8f0"/>')
            f.text(bx + 104, by + 66, "2–5 kV", 14, fill=C["ion"])
            f.text(bx + 104, by + 84, "Finish", 14, fill=C["ion"])
    # ---- Panel B: damage / Xe PFIB ----
    f.panel(612, 80, 568, 266, "Ga⁺ beam damage and Xe plasma FIB", "")
    # Sidewall section
    sx, sy = 630, 116
    a(f'<rect x="{sx}" y="{sy}" width="170" height="120" fill="url(#gSi)"/>')
    a(f'<rect x="{sx+136}" y="{sy}" width="34" height="120" fill="#cbd5e1"/>')
    import random
    random.seed(2)
    for k in range(22):
        a(f'<circle cx="{sx+138+random.random()*30:.0f}" cy="{sy+6+random.random()*108:.0f}" r="2.2" fill="{C["ion"]}"/>')
    a(f'<path d="M{sx+190},{sy} v120" stroke="{C["ion"]}" stroke-width="3" class="flow"/>')
    f.text(sx + 68, sy + 64, "Crystalline Si", 14, anchor="middle", fill="#fff")
    f.lab(sx + 4, sy + 150, "Amorphous + implanted Ga", "", sx + 150, sy + 118, "r", fs=14)
    f.text(sx + 4, sy + 176, "Low-kV (2–5 kV) · Ar ions", 14, fill=C["sub"])
    f.text(sx + 4, sy + 196, "remove the damage layer", 14, fill=C["sub"])
    rows = [("", "Ga LMIS", "Xe PFIB"), ("Max current", "~65 nA", "≥2 μA"), ("Beam size", "Small (precise)", "Large"),
            ("Speed", "Baseline", "20–50×"), ("Damage", "~22 nm", "~13 nm"), ("Impurity", "Ga implantation", "Inert Xe")]
    tx0 = 846
    for r, (k0, k1, k2) in enumerate(rows):
        yy = 126 + r * 25
        b = r == 0
        f.text(tx0, yy, k0, 14, bold=True)
        f.text(tx0 + 92, yy, k1, 14, bold=b, fill=C["ink"] if b else C["sub"])
        f.text(tx0 + 200, yy, k2, 14, bold=b, fill=C["ion"] if b else C["sub"])
        a(f'<line x1="{tx0}" y1="{yy+8}" x2="{tx0+316}" y2="{yy+8}" stroke="#e2e8f0"/>')
    f.text(tx0, 300, "(sidewall damage: Si, at 30 kV)", 14, fill=C["sub"])
    f.text(tx0, 324, "Wide-section PFIB · nano-specimen Ga FIB", 14, bold=True)
    return f
