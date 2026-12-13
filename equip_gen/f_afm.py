import math
from common import *


def build():
    # Sample surface flows left (period 80px, 2.4s); as the tip crosses a bump the cantilever bends and the reflected laser spot moves
    kf = "0%{transform:rotate(0deg)}34%{transform:rotate(0deg)}50%{transform:rotate(-4deg)}66%{transform:rotate(0deg)}100%{transform:rotate(0deg)}"
    css = (".surf{animation:sf 2.4s linear infinite}@keyframes sf{from{transform:translate(0px,0px)}to{transform:translate(-80px,0px)}}"
           f".cant{{transform-box:view-box;transform-origin:226px 352px;animation:ct 2.4s linear infinite}}@keyframes ct{{{kf}}}"
           ".refl{transform-box:view-box;transform-origin:318px 350px;animation:rf 2.4s linear infinite}"
           "@keyframes rf{0%{transform:rotate(0deg)}34%{transform:rotate(0deg)}50%{transform:rotate(-8deg)}66%{transform:rotate(0deg)}100%{transform:rotate(0deg)}}"
           ".osc{animation:os .5s ease-in-out infinite alternate}@keyframes os{from{transform:translate(0px,-5px)}to{transform:translate(0px,5px)}}"
           ".flow{stroke-dasharray:5 7;animation:fl .8s linear infinite}@keyframes fl{to{stroke-dashoffset:-12}}")
    f = Fig("afm", "AFM Atomic Force Microscope",
            "A cantilever with a sharp tip feels the surface and the bending is read by a laser to measure height — no vacuum needed, precise height (z)", css)
    a = f.add
    # Vibration isolator + base
    a('<rect x="40" y="652" width="560" height="26" rx="4" fill="url(#gDark)" stroke="#262b33"/>')
    for x in (70, 330, 570):
        a(f'<path d="M{x-12},678 h24 v18 h-24z" fill="#1f242c"/>')
        a(f'<path d="M{x-8},690 q4,-6 8,0 q4,6 8,0" stroke="#9aa2af" fill="none" stroke-width="1.5"/>')
    a('<rect x="60" y="630" width="520" height="22" rx="3" fill="url(#gMetalV)" stroke="#3a414d"/>')
    # Piezo tube scanner (quad electrodes)
    a('<rect x="232" y="420" width="96" height="198" rx="6" fill="#e7d9c0" stroke="#7c6a4a"/>')
    for k in range(3):
        a(f'<line x1="{256+k*24}" y1="426" x2="{256+k*24}" y2="612" stroke="#7c6a4a" stroke-dasharray="4 3"/>')
    a('<rect x="220" y="612" width="120" height="18" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="226" y="404" width="108" height="16" rx="3" fill="url(#gMetalV)" stroke="#3a414d"/>')  # Sample disc
    # Sample surface (flowing) — inside the clip
    a('<clipPath id="afmClip"><rect x="226" y="372" width="108" height="32"/></clipPath>')
    pts = "M146,404 "
    for k in range(5):
        x0 = 146 + k * 80
        pts += f"L{x0+27},392 C{x0+33},392 {x0+35},385 {x0+40},385 C{x0+45},385 {x0+47},392 {x0+53},392 L{x0+80},392 "
    pts += "L546,404 Z"
    a(f'<g clip-path="url(#afmClip)"><g class="surf"><path d="{pts}" fill="#a78bfa" stroke="#5b21b6"/></g></g>')
    # Head frame + legs (approach screws)
    a('<rect x="90" y="250" width="440" height="40" rx="6" fill="url(#gMetal)" stroke="#3a414d"/>')
    for x in (110, 510):
        a(f'<rect x="{x-8}" y="290" width="16" height="340" fill="url(#gMetal)" stroke="#3a414d"/>')
        for k in range(14):
            a(f'<line x1="{x-8}" y1="{300+k*8}" x2="{x+8}" y2="{304+k*8}" stroke="#4b5361"/>')
    a('<rect x="486" y="200" width="48" height="50" rx="4" fill="url(#gDark)" stroke="#262b33"/>')  # Stepper motor
    a('<rect x="194" y="290" width="40" height="52" fill="url(#gMetalV)" stroke="#3a414d"/>')  # Holder post
    a('<rect x="190" y="340" width="40" height="10" fill="#f59e0b" stroke="#92400e"/>')  # Dither piezo
    a('<rect x="200" y="350" width="30" height="8" fill="#334155"/>')  # Chip
    # Cantilever + tip
    a(f'<g class="cant"><path d="M226,350 L322,350 L322,354 L226,354 Z" fill="#475569"/><path d="M314,354 L322,354 L318,384 Z" fill="#334155"/></g>')
    # Laser: LD -> mirror -> cantilever -> PSPD
    a('<rect x="120" y="120" width="70" height="34" rx="5" fill="url(#gDark)" stroke="#262b33"/><rect x="190" y="130" width="8" height="14" fill="#7f1d1d"/>')
    a('<path d="M300,124 l22,22 l-6,6 l-22,-22z" fill="#cbd5e1" stroke="#475569"/>')
    a(f'<path d="M198,137 L309,137 L318,350" stroke="{C["laser"]}" stroke-width="2.2" fill="none"/>')
    a(f'<g class="refl"><line x1="318" y1="350" x2="458" y2="150" stroke="{C["laser"]}" stroke-width="2.2"/><circle cx="458" cy="150" r="5" fill="{C["laser"]}"/></g>')
    # PSPD quadrant
    a('<rect x="430" y="118" width="62" height="62" rx="4" fill="#1f242c"/>')
    for (dx, dy, t) in ((0, 0, "A"), (30, 0, "B"), (0, 30, "C"), (30, 30, "D")):
        a(f'<rect x="{433+dx}" y="{121+dy}" width="26" height="26" fill="#334155" stroke="#64748b"/>')
        f.text(446 + dx, 139 + dy, t, 14, fill="#cbd5e1", anchor="middle", check=False)
    a('<g class="refl"><circle cx="458" cy="150" r="6" fill="#fca5a5" opacity=".9"/></g>')
    # Controller + wiring
    a('<rect x="390" y="420" width="196" height="150" rx="8" fill="#1f2937" stroke="#0b0d10"/>')
    f.text(488, 446, "Feedback controller", 15, bold=True, fill="#fff", anchor="middle")
    for i, s in enumerate(["error = signal − setpoint", "PID -> z voltage", "z voltage = height image"]):
        f.text(404, 474 + i * 24, s, 14, fill="#cbd5e1")
    a(f'<path d="M492,150 H560 V420" stroke="{C["sig"]}" stroke-width="2" fill="none" class="flow"/><circle cx="560" cy="420" r="3" fill="{C["sig"]}"/>')
    a(f'<path d="M390,540 H352 V560 H328" stroke="#f59e0b" stroke-width="2" fill="none" class="flow"/><circle cx="328" cy="560" r="3" fill="#f59e0b"/>')
    # Labels
    f.lab(110, 108, "Laser diode", "", 140, 120, "r")
    f.lab(262, 104, "Mirror", "", 304, 128, "l")
    f.lab(424, 92, "Quad detector", "PSPD", 436, 118, "l")
    f.lab(150, 364, "Dither piezo", "", 192, 345, "l")
    f.lab(150, 392, "Cantilever · tip", "", 262, 352, "l")
    f.lab(352, 230, "z approach motor", "", 486, 222, "l")
    f.lab(150, 470, "Piezo tube scanner", "", 236, 470, "l")
    f.lab(150, 420, "Sample", "", 230, 404, "l")
    f.lab(150, 600, "x·y·z electrodes", "", 256, 590, "l")
    f.lab(170, 726, "Isolator mount", "", 330, 690, "r")
    f.text(370, 334, "Deflection signal (A+B)−(C+D)", 14, fill=C["sig"])
    # ---- Panel A: modes ----
    f.panel(612, 80, 568, 246, "Contact mode vs tapping mode", "Contact / Tapping")
    # Contact
    a('<path d="M640,250 h230 v18 h-230z" fill="#ddd6fe" stroke="#5b21b6"/>')
    a('<path d="M680,210 L760,210 L760,214 L680,214Z" fill="#475569"/><path d="M752,214 L760,214 L756,250Z" fill="#334155"/>')
    a(f'<path d="M700,256 h40" stroke="{C["laser"]}" stroke-width="2"/><path d="M736,252 l6,4 l-6,4" fill="none" stroke="{C["laser"]}" stroke-width="2"/>')
    f.text(640, 292, "Always touching: fast", 14)
    f.text(640, 312, "Drags: hurts soft samples", 14, fill=C["laser"])
    # Tapping
    a('<path d="M910,250 h250 v18 h-250z" fill="#ddd6fe" stroke="#5b21b6"/>')
    a('<g class="osc"><path d="M950,210 L1030,210 L1030,214 L950,214Z" fill="#475569"/><path d="M1022,214 L1030,214 L1026,244Z" fill="#334155"/></g>')
    wave = " ".join(f"{1060+i*2},{150+ (12 if i<25 else 6)*math.sin(i*0.6):.1f}" for i in range(50))
    a(f'<polyline points="{wave}" stroke="{C["e"]}" stroke-width="1.8" fill="none"/>')
    f.text(1056, 182, "Amplitude drops", 14, fill=C["e"])
    f.text(910, 292, "Taps: low lateral force", 14)
    f.text(910, 312, "Amplitude held · phase = material", 14, fill=C["sub"])
    f.text(910, 128, "Resonant oscillation", 14, bold=True)
    f.text(640, 128, "Static deflection", 14, bold=True)
    # ---- Panel B: tip convolution ----
    f.panel(612, 340, 568, 210, "Tip convolution: widths look wider, narrow trenches look shallower", "Tip")
    base = 520
    a(f'<path d="M640,{base} h120 v-60 h24 v60 h80 v-60 h4 v60 h62 v-60 h54 v60 h12 v-60 h54 v60 h58 v20 h-468z" fill="#ddd6fe" stroke="#5b21b6"/>')
    a(f'<path d="M640,{base} h94 q0,-60 38,-60 q38,0 38,60 h22 q0,-34 22,-48 q20,14 22,48 h36 q14,0 18,-60 h48 l12,22 l12,-22 h48 q4,60 18,60 h40" stroke="{C["laser"]}" stroke-width="2.4" fill="none" stroke-dasharray="6 4"/>')
    a(f'<path d="M760,{base-60} m-12,-50 l12,50 l12,-50z" fill="#334155"/><circle cx="760" cy="{base-62}" r="8" fill="none" stroke="#334155" stroke-width="1.5"/>')
    f.text(640, 384, "Solid line = real surface  ·  dotted line = what the AFM draws", 14)
    f.text(640, 408, "The larger the tip radius R, the wider convex features look", 14, fill=C["sub"])
    f.text(990, 432, "Narrow trench", 14, fill=C["sub"], anchor="middle")
    f.text(1100, 452, "cannot reach the bottom", 14, fill=C["laser"], anchor="middle")
    # ---- Panel C: 2D film thickness ----
    f.panel(612, 564, 568, 172, "2D film thickness = step height", "Step height")
    a('<rect x="640" y="660" width="250" height="26" fill="url(#gGlass)" stroke="#60a5fa"/><rect x="700" y="648" width="130" height="12" fill="#a78bfa" stroke="#5b21b6"/>')
    prof = "M908,686 L960,686 L966,652 L1060,652 L1066,686 L1160,686"
    a(f'<path d="{prof}" stroke="{C["e"]}" stroke-width="2.2" fill="none"/><path d="M1110,686 v-34" stroke="#141a26"/><path d="M1100,652 h20 M1100,686 h20" stroke="#141a26"/>')
    f.text(1124, 674, "Δz", 15, bold=True)
    f.text(640, 610, "Height resolution sub-nm (noise level ≈ 0.1 nm range)", 14)
    f.text(640, 714, "Water/dirt under the flake -> few-Å error; average spots", 14, fill=C["sub"])
    return f
