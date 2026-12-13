import math
from common import *


def build():
    css = (".flow{stroke-dasharray:6 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-14}}"
           ".spin{transform-box:fill-box;transform-origin:center;animation:sp 3s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}"
           ".hl{animation:hl 8s linear infinite}@keyframes hl{0%,22%{opacity:1}25%,100%{opacity:.25}}")
    f = Fig("ellipso", "Spectroscopic Ellipsometry",
            "When polarized light reflects from a film, the intensity ratio (Ψ) and phase difference (Δ) of the p and s components change -> thickness · n · k by model fitting", css)
    a = f.add
    # Sample: Si wafer + film
    a('<rect x="200" y="470" width="240" height="14" fill="#93c5fd" stroke="#1d4ed8"/><rect x="200" y="484" width="240" height="34" fill="url(#gSi)"/>')
    a('<rect x="180" y="518" width="280" height="22" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a('<rect x="290" y="540" width="60" height="70" fill="url(#gMetal)" stroke="#3a414d"/><rect x="200" y="610" width="240" height="22" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a('<path d="M320,470 v-260" stroke="#9aa3b2" stroke-dasharray="3 4"/>')
    th = math.radians(70)
    L = 250
    sx, sy = 320 - L * math.sin(th), 470 - L * math.cos(th)
    ex, ey = 320 + L * math.sin(th), 470 - L * math.cos(th)
    a(f'<line x1="{sx:.1f}" y1="{sy:.1f}" x2="320" y2="470" stroke="{C["light"]}" stroke-width="3" class="flow"/>')
    a(f'<line x1="320" y1="470" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{C["light"]}" stroke-width="3" class="flow"/>')
    def along(t, out=False):
        if out:
            return 320 + t * L * math.sin(th), 470 - t * L * math.cos(th)
        return sx + t * (320 - sx), sy + t * (470 - sy)
    ang = -20  # Optical-axis tilt (as drawn)
    def optic(x, y, w, h, fill, spin=False, label=""):
        cls = ' class="spin"' if spin else ""
        a(f'<g transform="rotate({ang if x<320 else -ang} {x:.1f} {y:.1f})"><rect x="{x-w/2:.1f}" y="{y-h/2:.1f}" width="{w}" height="{h}" rx="3" fill="{fill}" stroke="#1f2937"/>'
          f'<g{cls}><line x1="{x:.1f}" y1="{y-h/2+4:.1f}" x2="{x:.1f}" y2="{y+h/2-4:.1f}" stroke="#fff" stroke-width="2"/></g></g>')
    # Source -> polarizer -> (compensator) -> sample -> analyzer -> spectrometer
    a(f'<rect x="{sx-62:.1f}" y="{sy-30:.1f}" width="70" height="56" rx="8" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<circle cx="{sx-28:.1f}" cy="{sy-2:.1f}" r="12" fill="#fde68a" stroke="#b45309"/>')
    x, y = along(.32); optic(x, y, 16, 46, "#64748b")
    x2, y2 = along(.58); optic(x2, y2, 16, 46, "#0f766e", spin=True)
    x3, y3 = along(.45, True); optic(x3, y3, 16, 46, "#64748b")
    a(f'<rect x="{ex-6:.1f}" y="{ey-40:.1f}" width="96" height="64" rx="8" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<path d="M{ex+16:.1f},{ey-26:.1f} l18,30 l18,-30" stroke="#a5b4fc" fill="none" stroke-width="2"/>')
    for k in range(7):
        a(f'<rect x="{ex+12+k*9:.1f}" y="{ey+8:.1f}" width="6" height="10" fill="{["#7c3aed","#2563eb","#0891b2","#16a34a","#ca8a04","#ea580c","#dc2626"][k]}"/>')
    f.lab(36, 120, "Broadband source", "Xe lamp", sx - 28, sy - 14, "r")
    f.lab(36, 200, "Polarizer", "P", x - 8, y - 10, "r")
    f.lab(36, 280, "Rotating compensator", "RCE", x2 - 8, y2 - 10, "r")
    f.lab(470, 340, "Analyzer", "A", x3 + 8, y3 - 10, "r")
    f.lab(480, 120, "Spectrometer + CCD", "", ex + 40, ey - 40, "r")
    f.lab(470, 466, "SiO₂ film", "n, k, d", 436, 476, "r")
    f.lab(470, 500, "Si substrate", "", 436, 500, "r")
    f.lab(470, 600, "XY·z stage", "", 350, 600, "r")
    f.text(332, 380, "Angle of incidence ≈ 70°", 15, bold=True)
    f.text(332, 400, "(near the Si Brewster angle)", 14, fill=C["sub"])
    # Polarization state: linear -> elliptical
    a('<circle cx="120" cy="420" r="34" fill="#fff" stroke="#d5dae2"/><line x1="96" y1="444" x2="144" y2="396" stroke="#d97706" stroke-width="3"/>')
    a('<circle cx="540" cy="250" r="34" fill="#fff" stroke="#d5dae2"/><ellipse cx="540" cy="250" rx="26" ry="12" transform="rotate(-30 540 250)" fill="none" stroke="#d97706" stroke-width="3"/>')
    f.text(120, 476, "Linear polarization in", 14, anchor="middle", fill=C["sub"])
    f.text(540, 306, "Elliptical polarization out", 14, anchor="middle", fill=C["sub"])
    f.text(40, 680, "Measured quantity:  ρ = rₚ / rₛ = tanΨ · e^(iΔ)", 18, bold=True, fill=C["ink"])
    f.text(40, 708, "Ψ: amplitude ratio, Δ: phase shift — thickness comes from a model fit", 14, fill=C["sub"])
    # ---- Panel: model-fitting loop ----
    f.panel(640, 80, 540, 380, "Model-fitting steps", "Model-based regression")
    steps = [("① Measure", "Ψ(λ), Δ(λ) per wavelength"), ("② Layer model", "air / SiO₂(d, Cauchy) / Si"),
             ("③ Calculate", "Predict Ψ, Δ with the Fresnel equations"), ("④ Regression", "Adjust d·n to minimize MSE")]
    for i, (h, b) in enumerate(steps):
        y = 120 + i * 78
        a(f'<rect x="660" y="{y}" width="500" height="62" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>')
        a(f'<rect x="660" y="{y}" width="500" height="62" rx="8" fill="none" stroke="#d97706" stroke-width="3" class="hl" style="animation-delay:{i*2}s"/>')
        f.text(676, y + 26, h, 16, bold=True)
        f.text(676, y + 50, b, 14, fill=C["sub"])
    f.text(660, 446, "Accept if MSE is small and values are physical -> otherwise revise the model", 14, bold=True, fill=C["sig"])
    # ---- Panel: limits ----
    f.panel(640, 474, 540, 262, "Why it is a problem", "Limits")
    for i, s in enumerate(["· Wrong model gives a wrong answer (layer count · interfaces · optical constants)",
                           "· Films below a few nm: d and n are entangled and hard to separate",
                           "· Strongly absorbing films (metals · thick oxide): light cannot get in",
                           "· Beam spot tens of μm or more -> cannot measure fine patterns directly",
                           "· Roughness · non-uniformity · anisotropy need extra models",
                           "Remedy: fix the model with XRR/TEM references"]):
        f.text(656, 512 + i * 36, s, 14 if i < 5 else 15, bold=(i == 5), fill=C["sig"] if i == 5 else C["ink"])
    return f
