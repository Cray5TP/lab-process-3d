import math
from common import *


def build():
    css = (".flow{stroke-dasharray:5 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-13}}"
           ".probe{animation:pr 6s linear infinite}@keyframes pr{0%{transform:translate(0px,0px)}100%{transform:translate(224px,0px)}}"
           ".pulse{animation:pl 1.6s ease-in-out infinite}@keyframes pl{0%,100%{opacity:.35}50%{opacity:1}}")
    f = Fig("tem", "TEM / STEM Transmission Electron Microscope",
            "Electrons pass through a specimen thinned below 100 nm and show atomic arrangement, elements and bonding states", css)
    a = f.add
    cx = 250
    # Electron gun + high-voltage cable
    a('<path d="M244,78 h12 v10 h-12z" fill="#262b33"/>')
    a('<rect x="200" y="88" width="100" height="48" rx="8" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<rect x="212" y="96" width="76" height="34" rx="4" fill="{C["vac"]}"/>')
    a('<path d="M244,100 h12 v8 l-6,12 l-6,-12z" fill="#3a414d"/>')
    a(f'<circle cx="250" cy="121" r="8" fill="url(#gGlow)" class="pulse"/>')
    # Accelerator tube (stacked ceramic rings)
    for k in range(7):
        y = 138 + k * 8
        a(f'<rect x="{214 if k%2 else 210}" y="{y}" width="{72 if k%2 else 80}" height="7" rx="2" fill="{"#f1f3f6" if k%2 else "#9aa2af"}" stroke="#4b5361" stroke-width=".8"/>')
    # Column
    a('<rect x="222" y="194" width="56" height="320" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="243" y="194" width="14" height="320" fill="{C["vac"]}"/>')
    a(lens_pair(cx, 200, 14, 48, 36))
    a(lens_pair(cx, 244, 14, 48, 36))
    a('<rect x="214" y="286" width="32" height="4" fill="#1f242c"/><rect x="254" y="286" width="32" height="4" fill="#1f242c"/>')
    for yy in (296, 312):
        a(f'<rect x="230" y="{yy}" width="12" height="12" rx="2" fill="url(#gCu)" stroke="#7a3d14"/><rect x="258" y="{yy}" width="12" height="12" rx="2" fill="url(#gCu)" stroke="#7a3d14"/>')
    # Objective lens (specimen between upper and lower pole pieces)
    a(lens_pair(cx, 330, 14, 70, 34))
    a(lens_pair(cx, 378, 14, 70, 34))
    a('<path d="M180,364 h63 v4 h-63z M257,364 h63 v4 h-63z" fill="#262b33"/>')
    # Side-entry holder
    a('<rect x="256" y="369" width="270" height="7" rx="3" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a('<rect x="526" y="362" width="44" height="21" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="570" y="366" width="18" height="13" rx="3" fill="#8a92a0" stroke="#262b33"/>')
    a('<rect x="244" y="370" width="12" height="5" fill="#f59e0b"/>')  # Specimen on a grid
    # EDS detector (oblique from above)
    a('<g transform="rotate(28 236 366)"><rect x="108" y="358" width="122" height="16" rx="4" fill="url(#gMetalV)" stroke="#3a414d"/><rect x="226" y="358" width="6" height="16" fill="#16a34a"/></g>')
    # Objective aperture, intermediate · projector lenses
    a('<rect x="256" y="418" width="70" height="4" fill="#1f242c"/><rect x="214" y="418" width="30" height="4" fill="#1f242c"/>')
    a(lens_pair(cx, 430, 14, 46, 32))
    a(lens_pair(cx, 470, 14, 46, 32))
    # Viewing chamber: HAADF ring, fluorescent screen, BF, camera
    a('<rect x="150" y="514" width="200" height="104" rx="6" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="160" y="520" width="180" height="92" rx="3" fill="{C["vac"]}"/>')
    a('<rect x="186" y="532" width="54" height="8" rx="2" fill="#1e3a8a"/><rect x="260" y="532" width="54" height="8" rx="2" fill="#1e3a8a"/>')
    a('<rect x="170" y="574" width="160" height="5" fill="#bef264" stroke="#4d7c0f"/>')
    a('<rect x="242" y="592" width="16" height="8" rx="2" fill="#0f766e"/>')
    a('<rect x="196" y="622" width="108" height="20" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    # EELS: magnetic prism -> slit -> detector
    a('<rect x="244" y="642" width="12" height="16" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a('<path d="M220,658 h60 a40,40 0 0 1 40,40 v18 h-100z" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="320" y="694" width="70" height="14" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a('<rect x="390" y="684" width="66" height="34" rx="5" fill="url(#gDark)" stroke="#262b33"/>')
    for k in range(6):
        a(f'<rect x="{396+k*10}" y="690" width="6" height="22" fill="{["#fde68a","#fbbf24","#f59e0b","#d97706","#fbbf24","#fde68a"][k]}"/>')
    # Beam
    a(f'<path d="M247,121 L253,121 L256,200 L250,236 L255,248 L250,286 L251,300 L249,300 L250,286 L245,248 L250,236 L244,200 Z" fill="{C["e"]}" opacity=".55"/>')
    a(f'<path d="M250,300 L250,372 L250,600" stroke="{C["e"]}" stroke-width="2.2" fill="none" class="flow"/>')
    a(f'<path d="M250,646 L250,664 Q252,698 320,701 L390,701" stroke="{C["e"]}" stroke-width="2.2" fill="none" class="flow"/>')
    # Labels left
    L = 162
    f.lab(L, 106, "Electron gun", "FEG", 214, 108, "l")
    f.lab(L, 160, "Accel. tube", "", 210, 158, "l")
    f.lab(L, 224, "Condenser lens", "C1·C2", 202, 220, "l")
    f.lab(L, 300, "Scan coils", "", 230, 302, "l")
    f.lab(L, 352, "EDS detector", "", 150, 324, "l")
    f.lab(L, 450, "Projector lenses", "", 204, 448, "l")
    f.lab(L, 548, "HAADF ring", "", 188, 536, "l")
    f.lab(L, 584, "Fluorescent screen", "", 172, 577, "l")
    f.lab(L, 636, "Camera", "CMOS", 198, 632, "l")
    f.lab(L, 704, "Magnetic prism", "", 222, 690, "l")
    # Right
    f.lab(334, 230, "C2 aperture", "", 284, 288, "r")
    f.lab(334, 340, "Objective lens", "OL", 320, 344, "r")
    f.lab(380, 404, "Specimen holder", "Side entry", 470, 376, "r")
    f.lab(334, 432, "Objective aperture", "", 322, 420, "r")
    f.lab(366, 600, "BF detector", "", 258, 596, "r")
    f.lab(466, 706, "EELS detector", "", 456, 700, "r")
    # ---- Panel A: STEM detection angles & Z contrast ----
    f.panel(612, 80, 568, 286, "STEM: scattering angle reveals element weight", "HAADF")
    px = 760
    a(f'<path d="M{px-40},118 L{px+40},118 L{px+2},186 L{px-2},186 Z" fill="{C["e"]}" opacity=".35"/>')
    a(f'<rect x="{px-70}" y="186" width="140" height="18" fill="#fef3c7" stroke="#b45309"/>')
    for i in range(7):
        a(f'<circle cx="{px-60+i*20}" cy="195" r="{6 if i%3==0 else 3.5}" fill="{"#7c2d12" if i%3==0 else "#f59e0b"}"/>')
    # Scattering cone
    for ang, col, lw in ((0, C["e"], 2.4), (6, "#0f766e", 1.6), (-6, "#0f766e", 1.6), (28, C["xr"], 1.6), (-28, C["xr"], 1.6), (38, C["xr"], 1.6), (-38, C["xr"], 1.6)):
        x2 = px + 150 * math.tan(math.radians(ang))
        a(f'<line x1="{px}" y1="204" x2="{x2:.0f}" y2="330" stroke="{col}" stroke-width="{lw}" class="flow"/>')
    a(f'<rect x="{px-14}" y="330" width="28" height="9" fill="#0f766e"/>')
    a(f'<rect x="{px-128}" y="330" width="58" height="9" fill="#1e3a8a"/><rect x="{px+70}" y="330" width="58" height="9" fill="#1e3a8a"/>')
    f.text(px - 46, 146, "Convergent probe", 14, fill=C["sub"], anchor="end"); f.text(px - 46, 166, "≈0.1 nm", 14, fill=C["sub"], anchor="end")
    f.text(px + 76, 200, "Specimen", 14, fill=C["sub"])
    f.text(px, 358, "BF (axis) · HAADF (high-angle ring, >50 mrad)", 14, anchor="middle", fill=C["sub"])
    # HAADF image (atomic columns)
    ix, iy = 920, 118
    a(f'<rect x="{ix}" y="{iy}" width="240" height="180" rx="4" fill="#0b0d10"/>')
    for r in range(6):
        for c in range(8):
            heavy = (r + c) % 2 == 0
            x = ix + 18 + c * 29 + (14 if r % 2 else 0) * 0
            y = iy + 18 + r * 29
            rad = 9 if heavy else 6
            op = 1 if heavy else .45
            a(f'<circle cx="{x}" cy="{y}" r="{rad}" fill="url(#gGlow)" opacity="{op}"/>')
    a(f'<g class="probe"><circle cx="{ix+6}" cy="{iy+18}" r="5" fill="none" stroke="#fde047" stroke-width="2"/></g>')
    f.text(ix + 120, iy + 202, "Bright = heavy atoms (In) · dark = light (O)", 14, anchor="middle", fill=C["sub"])
    f.text(ix + 120, iy + 222, "I ∝ Z^n, n ≈ 1.6–2", 14, anchor="middle", fill=C["sub"])
    # ---- Panel B: EELS spectrum ----
    f.panel(612, 380, 568, 196, "EELS: lost energy = element · bonding fingerprint", "Energy loss")
    gx, gy, gw, gh = 650, 552, 510, 120
    a(f'<path d="M{gx},{gy} h{gw} M{gx},{gy} v-{gh}" stroke="#3a414d" stroke-width="1.2"/>')
    # Zero-loss + plasmon (front part, different scale)
    a(f'<path d="M{gx+4},{gy} L{gx+14},{gy-115} L{gx+24},{gy-6} Q{gx+44},{gy-44} {gx+64},{gy-18} Q{gx+80},{gy-10} {gx+92},{gy-8}" stroke="{C["e"]}" stroke-width="2" fill="none"/>')
    a(f'<path d="M{gx+96},{gy-4} l6,-10 M{gx+102},{gy-4} l6,-10" stroke="#3a414d"/>')
    # core-loss range 400~600 eV -> x 120..500
    def X(e):
        return gx + 120 + (e - 400) / 200 * 380
    pts = []
    for e in range(400, 601, 2):
        b = 30 * (420 / e) ** 3
        for e0, h in ((443, 26), (485, 10), (532, 34)):
            if e >= e0:
                b += h * math.exp(-(e - e0) / 60) * (1 if e - e0 > 4 else (e - e0) / 4)
        pts.append(f"{X(e):.1f},{gy-b:.1f}")
    a(f'<polyline points="{" ".join(pts)}" stroke="{C["e"]}" stroke-width="2" fill="none"/>')
    for e0, nm in ((443, "In M₄,₅ 443"), (485, "Sn M₄,₅ 485"), (532, "O K 532 eV")):
        a(f'<line x1="{X(e0):.1f}" y1="{gy}" x2="{X(e0):.1f}" y2="{gy-78}" stroke="#9aa3b2" stroke-dasharray="3 3"/>')
        f.text(X(e0) + 4, gy - 82, nm, 14, fill=C["xr"])
    f.text(gx + 30, gy - 122, "Zero-loss peak", 14, fill=C["sub"])
    f.text(gx + 46, gy - 50, "Plasmon", 14, fill=C["sub"])
    f.text(gx + gw, gy + 18, "Energy loss (eV)", 14, anchor="end", fill=C["sub"])
    # ---- Panel C: specimen thickness and damage ----
    f.panel(612, 590, 568, 146, "Why below 100 nm", "Specimen")
    # Thin/thick specimen comparison
    for k, (t, lab) in enumerate(((10, "Thin: single scattering"), (34, "Thick: multiple scattering"))):
        x0 = 640 + k * 180
        a(f'<line x1="{x0+50}" y1="628" x2="{x0+50}" y2="650" stroke="{C["e"]}" stroke-width="2.4"/>')
        a(f'<rect x="{x0}" y="650" width="100" height="{t}" fill="#fef3c7" stroke="#b45309"/>')
        n = 1 if k == 0 else 5
        for j in range(n):
            ang = (j - (n - 1) / 2) * 14
            a(f'<line x1="{x0+50}" y1="{650+t}" x2="{x0+50+30*math.tan(math.radians(ang)):.0f}" y2="{650+t+26}" stroke="{C["e"]}" stroke-width="1.4"/>')
        f.text(x0 + 50, 728, lab, 14, anchor="middle", fill=C["sub"])
    for i, s in enumerate(["Thick: more spread, blur", "EELS recommends t/λ ≲ 0.5–1", "Damage: knock-on/radiolysis", "-> low kV · low dose · cryo"]):
        f.text(990, 628 + i * 24, s, 14, fill=C["ink"] if i < 3 else C["sig"], bold=(i == 3))
    return f
