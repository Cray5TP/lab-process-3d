import random
from common import *


def build():
    css = (".scan{transform-box:view-box;transform-origin:270px 352px;animation:scan 1.2s linear infinite}"
           "@keyframes scan{0%{transform:rotate(-5.5deg)}92%{transform:rotate(5.5deg)}100%{transform:rotate(-5.5deg)}}"
           ".pulse{animation:pl 1.2s ease-in-out infinite}@keyframes pl{0%,100%{opacity:.35}50%{opacity:1}}"
           ".flow{stroke-dasharray:4 7;animation:fl .8s linear infinite}@keyframes fl{to{stroke-dashoffset:-11}}")
    f = Fig("sem", "SEM Scanning Electron Microscope",
            "A finely focused electron beam scans the surface line by line, and the intensity of the emitted electrons (SE · BSE) becomes pixel brightness", css)
    cx = 270
    a = f.add
    # ---------- electron gun ----------
    a(f'<rect x="212" y="80" width="116" height="92" rx="8" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<rect x="224" y="90" width="92" height="74" rx="4" fill="{C["vac"]}"/>')
    # Ion pump + connecting tube
    a('<rect x="328" y="112" width="14" height="22" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a(pump(342, 96, 58, 54, "ion"))
    # Tip (Schottky ZrO/W), suppressor, extractor, anode
    a('<rect x="258" y="94" width="24" height="16" rx="3" fill="#8a92a0" stroke="#3a414d"/>')
    a('<path d="M266,110 L274,110 L270,127 Z" fill="#3a414d"/>')
    a('<path d="M252,112 h12 v6 h-12z M276,112 h12 v6 h-12z" fill="#5b6475"/>')  # Suppressor
    a('<path d="M234,134 h31 v5 h-31z M275,134 h31 v5 h-31z" fill="#2b3240"/>')  # Extractor
    a('<path d="M234,154 h32 v6 h-32z M274,154 h32 v6 h-32z" fill="#2b3240"/>')  # Anode
    a(f'<circle cx="{cx}" cy="127" r="9" fill="url(#gGlow)" class="pulse"/>')
    # ---------- column ----------
    a('<rect x="236" y="172" width="68" height="300" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="262" y="172" width="16" height="300" fill="{C["vac"]}"/>')
    a(lens_pair(cx, 188, 16, 56, 46))
    a(lens_pair(cx, 252, 16, 56, 46))
    a('<rect x="228" y="314" width="38" height="5" fill="#1f242c"/><rect x="274" y="314" width="38" height="5" fill="#1f242c"/>')  # Aperture
    for yy in (330, 352):  # Two-stage scan coils
        a(f'<rect x="244" y="{yy}" width="16" height="16" rx="2" fill="url(#gCu)" stroke="#7a3d14"/>'
          f'<rect x="280" y="{yy}" width="16" height="16" rx="2" fill="url(#gCu)" stroke="#7a3d14"/>')
    # Objective lens + conical pole piece
    a(lens_pair(cx, 380, 16, 74, 60))
    a('<path d="M188,440 L262,440 L266,470 L248,470 Z" fill="url(#gDark)" stroke="#262b33"/>'
      '<path d="M352,440 L278,440 L274,470 L292,470 Z" fill="url(#gDark)" stroke="#262b33"/>')
    # BSE annular detector
    a('<rect x="232" y="474" width="30" height="7" rx="2" fill="#1e3a8a"/><rect x="278" y="474" width="30" height="7" rx="2" fill="#1e3a8a"/>')
    # ---------- specimen chamber ----------
    a('<rect x="118" y="486" width="356" height="196" rx="6" fill="url(#gMetal)" stroke="#3a414d"/>')
    a(f'<rect x="128" y="492" width="336" height="180" rx="3" fill="{C["vac"]}"/>')
    # Stage: sample (glass + film) -> tilt block -> XY -> Z -> base
    a('<rect x="222" y="560" width="96" height="9" fill="url(#gGlass)" stroke="#60a5fa"/><rect x="222" y="557" width="96" height="3" fill="#a78bfa"/>')
    a('<rect x="214" y="569" width="112" height="14" rx="2" fill="#a6adb9" stroke="#3a414d"/>')
    a('<rect x="200" y="583" width="140" height="18" rx="2" fill="#8a92a0" stroke="#3a414d"/>')
    for k in range(9):
        a(f'<path d="M{206+k*15},{586} v12" stroke="#5b6475"/>')
    a('<rect x="252" y="601" width="36" height="42" fill="url(#gMetal)" stroke="#3a414d"/>')
    a('<rect x="180" y="643" width="180" height="22" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="364" y="645" width="34" height="18" rx="3" fill="#5b6475" stroke="#262b33"/>')  # Motor
    for x in (190, 350):
        a(screw(x, 654))
    # ET detector: grid -> scintillator -> light guide -> PMT
    a('<path d="M372,512 l20,-10 l14,28 l-20,10 z" fill="none" stroke="#2b3240" stroke-width="1.2" stroke-dasharray="2 2"/>')
    a('<rect x="394" y="508" width="10" height="22" fill="#86efac" stroke="#166534"/>')
    a('<rect x="404" y="512" width="100" height="14" fill="url(#gGlass)" stroke="#60a5fa"/>')
    a('<rect x="504" y="502" width="78" height="34" rx="6" fill="url(#gDark)" stroke="#262b33"/>')
    a('<path d="M512,510 h62 M512,519 h62 M512,528 h62" stroke="#9aa2af" stroke-width="1"/>')
    # SE trajectories (pulled toward the detector)
    a(f'<path d="M282,556 Q330,520 380,518" stroke="{C["sig"]}" stroke-width="2" fill="none" class="flow"/>')
    a(f'<path d="M276,556 Q340,540 384,528" stroke="{C["sig"]}" stroke-width="2" fill="none" class="flow"/>')
    # Turbo pump
    a('<rect x="300" y="682" width="20" height="10" fill="url(#gMetalV)" stroke="#3a414d"/>')
    a(pump(276, 692, 68, 44, "tmp"))
    # ---------- beam ----------
    a(f'<path d="M267,127 L273,127 L277,190 L270,238 L276,256 L270,300 L271.5,316 L268.5,316 L270,300 L264,256 L270,238 L263,190 Z" fill="{C["e"]}" opacity=".55"/>')
    a(f'<line x1="270" y1="316" x2="270" y2="352" stroke="{C["e"]}" stroke-width="2.4"/>')
    a(f'<g class="scan"><line x1="270" y1="352" x2="270" y2="557" stroke="{C["e"]}" stroke-width="2.4"/>'
      f'<circle cx="270" cy="557" r="7" fill="url(#gGlow)"/></g>')
    # ---------- labels (left) ----------
    L = 172
    f.lab(L, 104, "Electron gun", "FEG", 258, 100, "l")
    f.lab(L, 136, "Extractor", "", 240, 136, "l")
    f.lab(L, 160, "Anode", "", 240, 157, "l")
    f.lab(L, 215, "Condenser lens 1", "CL1", 214, 210, "l")
    f.lab(L, 279, "Condenser lens 2", "CL2", 214, 274, "l")
    f.lab(L, 320, "Aperture", "", 230, 316, "l")
    f.lab(L, 352, "Scan coils", "", 246, 346, "l")
    f.lab(L, 412, "Objective lens", "OL", 196, 410, "l")
    f.lab(128, 506, "Chamber", "", 150, 520, "r")
    f.lab(L, 600, "XYZ · tilt stage", "", 204, 592, "l")
    # (right)
    R = 412
    f.lab(R, 92, "Ion pump", "IGP", 386, 104, "r")
    f.lab(358, 470, "BSE detector", "", 304, 478, "r")
    f.lab(410, 560, "ET detector (SE)", "", 398, 520, "r")
    f.lab(520, 494, "PMT", "", 543, 503, "r")
    f.lab(352, 590, "Sample", "Oxide film/glass", 318, 562, "r")
    f.lab(360, 718, "Turbo pump", "TMP", 344, 712, "r")
    f.text(392, 232, "Lens: Cu coil in an iron yoke", 14, fill=C["sub"])
    f.text(392, 251, "More current: shorter focal length", 14, fill=C["sub"])
    f.text(392, 345, "Sawtooth currents raster the beam", 14, fill=C["sub"])

    # ---------- principle panel A: interaction volume ----------
    f.panel(640, 80, 540, 330, "Interaction volume", "")
    sy = 160
    a(f'<rect x="656" y="{sy}" width="508" height="244" fill="#eceff3"/>')
    a(f'<line x1="656" y1="{sy}" x2="1164" y2="{sy}" stroke="#3a414d" stroke-width="1.5"/>')

    def pear(x, rx, ry, k):
        a(f'<ellipse cx="{x}" cy="{sy+ry*0.55}" rx="{rx}" ry="{ry*0.6}" fill="#ede9fe" stroke="{C["xr"]}" stroke-width="1.2"/>')
        a(f'<path d="M{x-rx*0.55},{sy} A{rx*0.55},{ry*0.45} 0 0 0 {x+rx*0.55},{sy}" fill="#dbeafe" stroke="{C["e"]}" stroke-width="1.2"/>')
        a(f'<rect x="{x-rx*0.16}" y="{sy}" width="{rx*0.32}" height="{4 if k else 3}" fill="{C["sig"]}"/>')
        a(f'<line x1="{x}" y1="{sy-52}" x2="{x}" y2="{sy}" stroke="{C["e"]}" stroke-width="2.4"/>')
        for d in range(5):  # Ejected electrons
            ang = -60 + d * 30
            import math
            dx, dy = 26 * math.sin(math.radians(ang)), -26 * math.cos(math.radians(ang))
            a(f'<line x1="{x}" y1="{sy}" x2="{x+dx:.1f}" y2="{sy+dy:.1f}" stroke="{C["sig"]}" stroke-width="1.4" class="pulse"/>')

    pear(745, 34, 40, 0)
    pear(995, 80, 190, 1)
    f.text(737, 132, "5 kV", 15, bold=True, anchor="end")
    f.text(987, 132, "20 kV", 15, bold=True, anchor="end")
    f.text(745, 252, "About 0.5 μm in Si", 14, fill=C["sub"], anchor="middle")
    f.text(660, 398, "20 kV: about 4.7 μm in Si (Kanaya–Okayama equation)", 14, fill=C["sub"])
    f.lab(1092, 182, "SE", "A few nm", 1008, 162, "r", color=C["sig"])
    f.lab(1092, 222, "BSE", "Deeper", 1034, 190, "r", color=C["e"])
    f.lab(1092, 300, "X-rays", "EDS", 1066, 290, "r", color=C["xr"])
    f.text(660, 320, "Higher kV: deeper, more EDS signal", 14)
    f.text(660, 340, "Lower kV: surface detail, less damage", 14)
    f.text(660, 360, "Lighter element = larger volume", 14, fill=C["sub"])

    # ---------- principle panel B: scan -> image ----------
    f.panel(640, 424, 540, 312, "Image from a raster scan", "")
    mx, my, mw, mh = 660, 462, 236, 208
    a(f'<rect x="{mx-8}" y="{my-8}" width="{mw+16}" height="{mh+16}" rx="8" fill="#1f242c"/>')
    a(f'<clipPath id="semRev"><rect x="{mx}" y="{my}" width="{mw}" height="0">'
      f'<animate attributeName="height" values="{";".join(str(int(i*mh/10)) for i in range(11))}" dur="12s" calcMode="discrete" repeatCount="indefinite"/></rect></clipPath>')
    random.seed(4)
    g = []
    for i in range(140):
        x = mx + random.random() * mw
        y = my + random.random() * mh
        r = 9 + random.random() * 14
        v = int(70 + random.random() * 140)
        g.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="rgb({v},{v},{v+8})" stroke="#0b0d10" stroke-width="1.2"/>')
    a(f'<rect x="{mx}" y="{my}" width="{mw}" height="{mh}" fill="#0b0d10"/>')
    a(f'<g clip-path="url(#semRev)"><rect x="{mx}" y="{my}" width="{mw}" height="{mh}" fill="#3a3f47"/>{"".join(g)}</g>')
    a(f'<rect x="{mx}" y="{my}" width="{mw}" height="3" fill="#7dd3fc">'
      f'<animate attributeName="y" values="{";".join(str(int(my+i*mh/10)) for i in range(10))}" dur="12s" calcMode="discrete" repeatCount="indefinite"/></rect>')
    f.text(mx + mw / 2, my + mh + 30, "detected signal strength -> pixel brightness", 14, anchor="middle", fill=C["sub"])
    tx = 918
    lines = [("① Beam hits one point", True), ("   -> SE · BSE emitted", False), ("② Amplify the detector current", True),
             ("   -> brightness at that position", False), ("③ Synchronize scan and display", True), ("   -> image completes line by line", False),
             ("Mag = screen ÷ scan width", True), ("Edges emit more SE", False), ("   and look bright (edge effect)", False)]
    for i, (s, b) in enumerate(lines):
        f.text(tx, 478 + i * 24, s, 15 if b else 14, bold=b, fill=C["ink"] if b else C["sub"])
    return f
