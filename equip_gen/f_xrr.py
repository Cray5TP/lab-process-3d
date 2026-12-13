import math, cmath
from common import *

LAM = 1.5406  # Å


def parratt(two_theta_deg, layers, sub):
    """layers: [(delta, beta, t[Å], sigma[Å])] top->bottom, sub: (delta, beta, sigma). Reflectivity R."""
    th = math.radians(two_theta_deg / 2)
    k = 2 * math.pi / LAM
    media = [(0, 0)] + [(d, b) for d, b, _, _ in layers] + [(sub[0], sub[1])]
    kz = [k * cmath.sqrt(math.sin(th) ** 2 - 2 * d + 2j * b) for d, b in media]
    sig = [l[3] for l in layers] + [sub[2]]
    thick = [l[2] for l in layers]
    R = 0
    for j in range(len(media) - 2, -1, -1):
        r = (kz[j] - kz[j + 1]) / (kz[j] + kz[j + 1]) * cmath.exp(-2 * kz[j] * kz[j + 1] * sig[j] ** 2)
        if j == len(media) - 2:
            X = r
        else:
            ph = cmath.exp(2j * kz[j + 1] * thick[j])
            X = (r + X * ph) / (1 + r * X * ph)
    return abs(X) ** 2


OXIDE = (2.0e-5, 1.7e-6)
SI = (7.44e-6, 1.7e-7)


def build():
    css = (".flow{stroke-dasharray:6 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-14}}"
           ".ph{animation:ph 2.4s ease-in-out infinite}@keyframes ph{0%,100%{opacity:.25}50%{opacity:1}}"
           ".cur{animation:cu 10s linear infinite}@keyframes cu{from{transform:translate(0px,0px)}to{transform:translate(500px,0px)}}")
    f = Fig("xrr", "XRR X-ray Reflectivity",
            "Shining X-rays at a very low angle (0–5°) makes surface and interface reflections interfere -> thickness, density and roughness at once, even for non-crystalline films", css)
    a = f.add
    # ---- setup (angles exaggerated) ----
    f.panel(20, 80, 580, 300, "Setup", "Angles are exaggerated in the drawing")
    y0 = 252
    a(f'<rect x="36" y="{y0-34}" width="86" height="56" rx="6" fill="url(#gDark)" stroke="#262b33"/><rect x="46" y="{y0-22}" width="50" height="30" rx="3" fill="{C["vac"]}"/>')
    a(f'<rect x="80" y="{y0-18}" width="10" height="22" fill="#b45309"/>')
    a(f'<path d="M140,{y0+12} Q180,{y0+4} 220,{y0+12} l0,8 Q180,{y0+12} 140,{y0+20} z" fill="#64748b" stroke="#1f2937"/>')
    for k in range(4):
        a(f'<path d="M142,{y0+14+k*1.6:.1f} Q180,{y0+6+k*1.6:.1f} 218,{y0+14+k*1.6:.1f}" stroke="#cbd5e1" stroke-width=".7" fill="none"/>')
    a(f'<rect x="244" y="{y0+6}" width="26" height="18" fill="#cbd5e1" stroke="#475569"/><rect x="284" y="{y0-22}" width="26" height="18" fill="#cbd5e1" stroke="#475569"/>')
    a(f'<rect x="326" y="{y0-22}" width="5" height="16" fill="#1f242c"/><rect x="326" y="{y0+6}" width="5" height="16" fill="#1f242c"/>')
    # Sample + knife edge
    a(f'<rect x="396" y="{y0+40}" width="130" height="10" fill="#a78bfa" stroke="#5b21b6"/><rect x="396" y="{y0+50}" width="130" height="20" fill="url(#gSi)"/>')
    a(f'<rect x="380" y="{y0+70}" width="162" height="18" rx="3" fill="url(#gDark)" stroke="#262b33"/>')
    a(f'<path d="M452,{y0-30} h16 v58 l-8,8 l-8,-8 z" fill="#475569" stroke="#1f2937"/>')
    a(f'<rect x="540" y="{y0-12}" width="5" height="16" fill="#1f242c"/><rect x="540" y="{y0+16}" width="5" height="16" fill="#1f242c"/>')
    a(f'<rect x="552" y="{y0-16}" width="36" height="40" rx="5" fill="url(#gDark)" stroke="#262b33"/>')
    beam = f"M96,{y0-6} L180,{y0+8} L257,{y0+8} L297,{y0-6} L340,{y0-6} L461,{y0+40} L570,{y0+4}"
    a(f'<path d="{beam}" stroke="{C["xr"]}" stroke-width="2.6" fill="none" class="flow"/>')
    f.lab(36, 150, "X-ray tube", "Cu Kα", 70, y0 - 34, "r")
    f.lab(140, 188, "Göbel mirror", "Parallel beam", 180, y0 + 8, "r")
    f.lab(250, 150, "Ge(220) mono", "", 296, y0 - 22, "r")
    f.lab(250, 340, "Incident slit", "", 328, y0 + 22, "l")
    f.lab(470, 150, "Knife edge", "", 468, y0 - 24, "r")
    f.lab(380, 360, "Sample", "Film/Si", 410, y0 + 46, "r")
    f.lab(482, 190, "Detector", "", 570, y0 - 16, "r")
    # ---- interface interference ----
    f.panel(20, 394, 580, 342, "Surface and interface reflections interfere", "")
    a('<rect x="40" y="520" width="540" height="64" fill="#ddd6fe"/>')
    rough = "M40,584 " + " ".join(f"L{40+i*6},{584+3*math.sin(i*1.3)+2*math.sin(i*0.5):.1f}" for i in range(91)) + " L580,680 L40,680 Z"
    a(f'<path d="{rough}" fill="url(#gSi)"/>')
    a('<line x1="40" y1="520" x2="580" y2="520" stroke="#5b21b6" stroke-width="1.5"/>')
    th = math.radians(14)
    a(f'<line x1="80" y1="{520-140*math.tan(th):.1f}" x2="220" y2="520" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
    a(f'<line x1="220" y1="520" x2="360" y2="{520-140*math.tan(th):.1f}" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
    a('<path d="M220,520 L311,584 L402,520" stroke="#7c3aed" stroke-width="2" stroke-dasharray="4 3" fill="none"/>')
    a(f'<line x1="402" y1="520" x2="540" y2="{520-138*math.tan(th):.1f}" stroke="{C["xr"]}" stroke-width="2.4" class="flow"/>')
    a('<path d="M570,520 v64" stroke="#141a26"/><path d="M564,520 h12 M564,584 h12" stroke="#141a26"/>')
    f.text(560, 558, "t", 16, bold=True, anchor="end")
    f.text(50, 512, "Air", 14, fill=C["sub"])
    f.text(50, 546, "Film (density ρ)", 14, bold=True)
    f.text(50, 640, "Substrate", 14, fill="#fff")
    f.text(300, 612, "Interface roughness σ", 14, fill="#fff")
    f.text(40, 704, "Density ρ -> critical angle θc (θc ∝ √ρ)", 14, fill=C["xr"], bold=True)
    f.text(330, 704, "Thickness t -> fringe spacing", 14, fill=C["e"], bold=True)
    f.text(40, 726, "Roughness σ -> decay rate of the curve", 14, fill=C["laser"], bold=True)
    f.text(330, 726, "Fitting model: Parratt recursion", 14, fill=C["sub"])
    # ---- reflectivity curve ----
    f.panel(612, 80, 568, 420, "Reflectivity curve (calculated: 30 nm oxide / Si)", "")
    gx, gy, gw, gh = 670, 120, 490, 320
    a(f'<rect x="{gx}" y="{gy}" width="{gw}" height="{gh}" fill="#fbfcfe" stroke="#d5dae2"/>')
    def X(t2): return gx + t2 / 5 * gw
    def Y(R): return gy + (0 - math.log10(max(R, 1e-8))) / 8 * gh
    for dec in range(0, 9, 2):
        a(f'<line x1="{gx}" y1="{Y(10**-dec):.1f}" x2="{gx+gw}" y2="{Y(10**-dec):.1f}" stroke="#eef1f5"/>')
        f.text(gx - 6, Y(10 ** -dec) + 5, f"10^-{dec}" if dec else "1", 14, anchor="end", fill=C["sub"])
    for v in range(6):
        f.text(X(v), gy + gh + 20, str(v), 14, anchor="middle", fill=C["sub"])
    f.text(gx + gw, gy + gh + 42, "2θ (°)", 14, anchor="end", fill=C["sub"])
    for sigma, col, dash in ((4, C["e"], ""), (12, C["laser"], ' stroke-dasharray="6 4"')):
        pts = []
        for i in range(1, 501):
            t2 = i * 0.01
            R = parratt(t2, [(OXIDE[0], OXIDE[1], 300, sigma)], (SI[0], SI[1], 3))
            pts.append(f"{X(t2):.1f},{Y(R):.1f}")
        a(f'<polyline points="{" ".join(pts)}" stroke="{col}" stroke-width="1.8" fill="none"{dash}/>')
    tc2 = 2 * math.degrees(math.sqrt(2 * OXIDE[0]))
    a(f'<line x1="{X(tc2):.1f}" y1="{gy}" x2="{X(tc2):.1f}" y2="{gy+gh}" stroke="{C["xr"]}" stroke-dasharray="3 3"/>')
    f.text(X(tc2) + 6, gy + 22, f"2θc ≈ {tc2:.2f}° (end of total reflection)", 14, fill=C["xr"], bold=True)
    # Fringe spacing marker (Δ2θ ≈ λ/t)
    d2 = math.degrees(LAM / 300)
    xa = 1.5
    a(f'<path d="M{X(xa):.1f},{gy+250} h{X(xa+d2)-X(xa):.1f}" stroke="#141a26" stroke-width="1.5"/><path d="M{X(xa):.1f},{gy+244} v12 M{X(xa+d2):.1f},{gy+244} v12" stroke="#141a26"/>')
    f.text(X(xa) + 50, gy + 272, f"Kiessig fringe spacing Δ2θ ≈ λ/t ≈ {d2:.2f}°", 14, anchor="middle")
    f.text(gx + gw - 8, gy + 60, "Solid: σ = 0.4 nm", 14, anchor="end", fill=C["e"])
    f.text(gx + gw - 8, gy + 80, "Dotted: σ = 1.2 nm", 14, anchor="end", fill=C["laser"])
    a(f'<g class="cur"><line x1="{gx}" y1="{gy}" x2="{gx}" y2="{gy+gh}" stroke="#141a26" stroke-opacity=".35"/></g>')
    f.text(gx + 8, gy + 18, "log R", 14, fill=C["sub"])
    # ---- comparison ----
    f.panel(612, 514, 568, 222, "Measurement range and limits", "")
    for i, s in enumerate(["· Thickness: ~1 nm to a few hundred nm (thicker = fringes too dense)",
                           "· Density is precise — a value ellipsometry cannot measure",
                           "· Roughness: valid below a few nm (fringes vanish when large)",
                           "· Sample must be flat and wide (the beam spreads to cm at low angles)",
                           "· The result is a model fit — several solutions depending on initial values and layer count",
                           "· Independent of crystallinity: amorphous films are fine too (unlike XRD)"]):
        f.text(628, 552 + i * 29, s, 14, fill=C["ink"] if i % 2 == 0 else C["sub"])
    return f
