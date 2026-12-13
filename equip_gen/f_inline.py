import math, random
from common import *


def build():
    css = (".flow{stroke-dasharray:6 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-14}}"
           ".scan{animation:sc 4s linear infinite}@keyframes sc{from{transform:translate(0px,0px)}to{transform:translate(220px,0px)}}"
           ".blink{animation:bk 2s ease-in-out infinite}@keyframes bk{0%,100%{opacity:.2}50%{opacity:1}}"
           ".step{animation:stp 10s linear infinite}@keyframes stp{0%,18%{fill:#fde68a}20%,100%{fill:#f8fafc}}")
    f = Fig("inline-metrology", "Inline Metrology & Inspection",
            "Measures quickly between process steps without breaking the wafer (metrology) and looks for defects (inspection) — anomalies go offline to FIB/TEM", css)
    a = f.add
    # ---- CD-SEM ----
    f.panel(20, 80, 570, 300, "CD-SEM (top-down linewidth)", "Low voltage ~0.3–1 kV")
    a(f'<path d="M150,132 v26" stroke="{C["e"]}" stroke-width="3"/><path d="M130,118 h40 v14 h-40z" fill="url(#gDark)"/>')
    a('<rect x="40" y="190" width="240" height="40" fill="url(#gSi)"/>')
    a('<path d="M90,190 v-30 h60 v30 M190,190 v-30 h60 v30" fill="#a78bfa" stroke="#5b21b6"/>')
    a(f'<g class="scan"><circle cx="50" cy="160" r="6" fill="url(#gGlow)"/></g>')
    # Line-scan signal
    sig = "M40,340 L84,340 L88,262 L96,320 L144,320 L152,262 L156,340 L184,340 L188,262 L196,320 L244,320 L252,262 L256,340 L280,340"
    a(f'<path d="{sig}" stroke="{C["sig"]}" stroke-width="2" fill="none"/>')
    a('<path d="M90,300 h60" stroke="#dc2626" stroke-width="2"/><path d="M90,294 v12 M150,294 v12" stroke="#dc2626"/>')
    f.text(120, 290, "CD", 14, bold=True, fill="#dc2626", anchor="middle")
    f.text(290, 156, "Resist/etched line", 14, fill=C["sub"])
    f.text(290, 220, "SE rises sharply at the edges", 14, fill=C["sub"])
    f.text(290, 244, "-> between signal peaks = linewidth", 14, fill=C["sub"])
    f.text(290, 290, "Auto by recipe · several points per wafer", 14)
    f.text(290, 314, "Limits: resist shrinkage · charging,", 14, fill=C["laser"])
    f.text(290, 334, "top view only (no sidewall angle or bottom)", 14, fill=C["laser"])
    f.text(290, 358, "LER/LWR: edge roughness is measured too", 14)
    # ---- OCD ----
    f.panel(610, 80, 570, 300, "OCD scatterometry (cross-section of a repeating pattern)", "Scatterometry")
    a('<rect x="640" y="250" width="240" height="40" fill="url(#gSi)"/>')
    for k in range(8):
        a(f'<path d="M{646+k*30},250 l4,-34 h14 l4,34z" fill="#a78bfa" stroke="#5b21b6"/>')
    a(f'<line x1="660" y1="140" x2="760" y2="214" stroke="{C["light"]}" stroke-width="3" class="flow"/>')
    a(f'<line x1="760" y1="214" x2="860" y2="140" stroke="{C["light"]}" stroke-width="3" class="flow"/>')
    a('<rect x="640" y="126" width="40" height="24" rx="4" fill="url(#gDark)"/><rect x="842" y="126" width="44" height="24" rx="4" fill="url(#gDark)"/>')
    # Spectrum comparison
    meas = " ".join(f"{900+i*2},{170-30*math.sin(i*0.12)-10*math.sin(i*0.37):.1f}" for i in range(130))
    lib = " ".join(f"{900+i*2},{172-29*math.sin(i*0.12)-9*math.sin(i*0.37+0.1):.1f}" for i in range(130))
    a(f'<polyline points="{meas}" stroke="{C["light"]}" stroke-width="2" fill="none"/><polyline points="{lib}" stroke="#2563eb" stroke-width="1.6" fill="none" stroke-dasharray="4 3"/>')
    f.text(900, 128, "Measured spectrum (solid)", 14, fill=C["light"])
    f.text(900, 230, "RCWA library (dotted)", 14, fill="#2563eb")
    f.text(630, 316, "Whole-grating average -> CD · height · sidewall angle · film thickness at once", 14)
    f.text(630, 340, "Fast and non-destructive, strong for 3D structures (GAA)", 14, fill=C["sub"])
    f.text(630, 364, "Limits: model dependent · correlated parameters, needs a dedicated test pattern", 14, fill=C["laser"])
    # ---- optical defect inspection ----
    f.panel(20, 394, 570, 342, "Optical defect inspection (brightfield / darkfield)", "")
    a('<rect x="40" y="610" width="250" height="18" fill="url(#gSi)"/><rect x="310" y="610" width="250" height="18" fill="url(#gSi)"/>')
    a('<circle cx="160" cy="606" r="6" fill="#7c2d12"/><circle cx="430" cy="606" r="6" fill="#7c2d12"/>')
    # Brightfield
    a('<rect x="130" y="440" width="60" height="40" rx="5" fill="url(#gDark)"/><path d="M140,480 h40 l-8,30 h-24z" fill="#64748b"/>')
    a(f'<path d="M152,510 V600 M168,600 V510" stroke="{C["light"]}" stroke-width="3" class="flow"/>')
    f.text(60, 456, "Brightfield", 15, bold=True)
    f.text(60, 652, "Receives the specular light as is", 14, fill=C["sub"])
    f.text(60, 674, "Pattern/colour sensitive, high resolution", 14, fill=C["sub"])
    # Darkfield
    a('<rect x="400" y="440" width="60" height="40" rx="5" fill="url(#gDark)"/><path d="M410,480 h40 l-8,30 h-24z" fill="#64748b"/>')
    a(f'<line x1="320" y1="530" x2="430" y2="604" stroke="{C["laser"]}" stroke-width="3" class="flow"/><line x1="430" y1="604" x2="540" y2="530" stroke="{C["laser"]}" stroke-width="1.5" opacity=".35"/>')
    for ang in (-20, -8, 4, 16):
        x2 = 430 + 80 * math.sin(math.radians(ang)); y2 = 604 - 80 * math.cos(math.radians(ang))
        a(f'<line x1="430" y1="604" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#facc15" stroke-width="2" class="blink"/>')
    f.text(330, 456, "Darkfield", 15, bold=True)
    f.text(330, 652, "Oblique laser, receives only scattered light", 14, fill=C["sub"])
    f.text(330, 674, "Particles: bright spots on dark, fast", 14, fill=C["sub"])
    f.text(40, 708, "Die-to-die: difference from neighbour = defect candidate", 14, bold=True)
    f.text(40, 728, "Limits: sub-wavelength defects: weak signal, many false calls", 14, fill=C["laser"])
    # ---- failure-analysis flow ----
    f.panel(610, 394, 570, 342, "Failure-analysis flow", "Inline → Offline")
    flow = [("Inspection", "Coordinate · size map"), ("Review SEM", "Shape · class (ADC)"), ("FIB cut", "Cut at the defect"),
            ("TEM/STEM", "Structure · thickness (lamella)"), ("EDS/EELS", "Elements · bonding -> cause")]
    for i, (h, b) in enumerate(flow):
        y = 430 + i * 58
        a(f'<rect x="630" y="{y}" width="300" height="46" rx="8" stroke="#cbd5e1" fill="#f8fafc" class="step" style="animation-delay:{i*2-10}s"/>')
        f.text(646, y + 29, h, 15, bold=True)
        f.text(760, y + 29, b, 14, fill=C["sub"])
        if i < 4:
            a(f'<path d="M780,{y+46} v12" stroke="#141a26" stroke-width="1.5"/><path d="M775,{y+52} l5,6 l5,-6" fill="none" stroke="#141a26"/>')
    for i, s in enumerate(["Hybrid metrology:", "CD-SEM + OCD + XPS/XRR", "fit the results together", "Calibrate with TEM",
                           "", "Inline = non-destructive · fast", "Offline: destructive, accurate"]):
        if s:
            f.text(950, 450 + i * 26, s, 14 if i else 15, bold=(i in (0, 5, 6)), fill=C["ink"] if i in (0, 5, 6) else C["sub"])
    return f
