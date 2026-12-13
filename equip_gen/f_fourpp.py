import math
from common import *


def build():
    car = "".join(f".c{i}{{animation:c{i} 3s linear {i*0.5}s infinite}}" for i in range(6))
    css = (".flow{stroke-dasharray:6 8;animation:fl .9s linear infinite}@keyframes fl{to{stroke-dashoffset:-14}}"
           ".hall{animation:hd 3s ease-in infinite}@keyframes hd{0%{transform:translate(0px,0px);opacity:0}10%{opacity:1}100%{transform:translate(200px,-60px);opacity:1}}"
           + car)
    f = Fig("fourpp-hall", "Four-point-probe sheet resistance + Hall measurement · Four-point Probe & Hall Effect",
            "Outer probes drive current, inner probes read voltage -> contact-free sheet resistance; add a field for density and mobility", css)
    a = f.add
    # ---- 4-point probe head ----
    a('<rect x="150" y="96" width="300" height="70" rx="8" fill="url(#gDark)" stroke="#262b33"/>')
    xs = [210, 270, 330, 390]
    for i, x in enumerate(xs):
        a(f'<rect x="{x-9}" y="166" width="18" height="40" fill="url(#gMetal)" stroke="#3a414d"/>')
        for k in range(6):
            a(f'<path d="M{x-7},{172+k*5} l14,3" stroke="#475569"/>')
        a(f'<rect x="{x-3}" y="206" width="6" height="74" fill="#94a3b8" stroke="#475569"/><path d="M{x-3},280 l3,10 l3,-10z" fill="#475569"/>')
    a('<rect x="80" y="290" width="440" height="12" fill="#a78bfa" stroke="#5b21b6"/><rect x="80" y="302" width="440" height="40" fill="url(#gGlass)" stroke="#60a5fa"/>')
    # Current lines (half-circles between the outer probes)
    for r in (40, 60, 80):
        a(f'<path d="M210,296 C{210+r*0.3},{296+r*0.5} {390-r*0.3},{296+r*0.5} 390,296" stroke="#2563eb" stroke-width="1.4" fill="none" class="flow" opacity=".8"/>')
    # Instruments
    a('<rect x="140" y="380" width="140" height="64" rx="6" fill="#1f2937"/><rect x="320" y="380" width="140" height="64" rx="6" fill="#1f2937"/>')
    f.text(210, 408, "Current source I", 15, bold=True, fill="#fff", anchor="middle")
    f.text(210, 432, "constant current", 14, fill="#cbd5e1", anchor="middle")
    f.text(390, 408, "Voltmeter V", 15, bold=True, fill="#fff", anchor="middle")
    f.text(390, 432, "high input resistance", 14, fill="#cbd5e1", anchor="middle")
    a('<path d="M210,96 V80 H120 V412 H140 M390,96 V70 H560 V412 H460" stroke="#2563eb" stroke-width="2" fill="none"/>')
    a('<path d="M270,96 V86 H300 V380 M330,96 V90 H352 V380" stroke="#dc2626" stroke-width="2" fill="none"/>')
    for i, nm in enumerate(["I+", "V+", "V−", "I−"]):
        f.text(xs[i] + 12, 236, nm, 14, bold=True, fill="#2563eb" if i in (0, 3) else "#dc2626")
    a('<path d="M270,262 h60" stroke="#141a26"/><path d="M270,256 v12 M330,256 v12" stroke="#141a26"/>')
    f.text(300, 254, "s", 15, bold=True, anchor="middle")
    f.text(132, 364, "Film/glass · t ≪ s (~1 mm)", 14, fill=C["sub"])
    f.text(40, 488, "Rs = (π / ln2) · V / I ≈ 4.532 · V / I   [Ω/□]", 18, bold=True)
    f.text(40, 514, "ρ = Rs · t     (assumes an infinitely wide, thin film)", 15)
    for i, s in enumerate(["· Small samples or probes near an edge need a correction factor",
                           "· Reverse the current direction and average -> removes thermoelectric voltage and offset",
                           "· Map of several points (e.g. 49 on a wafer) -> uniformity %",
                           "· Probe pressure can pierce or scratch soft films and flexible substrates"]):
        f.text(40, 548 + i * 26, s, 14, fill=C["sub"])
    f.text(40, 664, "Transparent-electrode figure of merit (Haacke): Φ = T¹⁰ / Rs", 16, bold=True, fill=C["sig"])
    f.text(40, 690, "T = transmittance at 550 nm. Compare Rs before/after bending (R/R₀)", 14, fill=C["sub"])
    f.text(40, 714, "Note: the thinner the film, the higher T and Rs — look at both together", 14, fill=C["sub"])
    # ---- Hall / van der Pauw ----
    f.panel(612, 80, 568, 400, "Hall measurement · van der Pauw layout", "Hall / van der Pauw")
    a('<rect x="660" y="160" width="120" height="210" rx="6" fill="#b91c1c"/><rect x="1010" y="160" width="120" height="210" rx="6" fill="#1d4ed8"/>')
    f.text(720, 280, "N", 26, bold=True, fill="#fff", anchor="middle")
    f.text(1070, 280, "S", 26, bold=True, fill="#fff", anchor="middle")
    a('<path d="M800,190 L990,190 L990,360 L800,360 Z" fill="#ddd6fe" stroke="#5b21b6"/>')
    for (x, y, nm) in ((800, 190, "1"), (990, 190, "2"), (990, 360, "3"), (800, 360, "4")):
        a(f'<circle cx="{x}" cy="{y}" r="9" fill="#facc15" stroke="#854d0e"/>')
        f.text(x + (-16 if x < 900 else 16), y + (-8 if y < 300 else 22), nm, 15, bold=True, anchor="middle")
    for i in range(6):
        a(f'<circle cx="810" cy="{220+i*22}" r="5" fill="#2563eb" class="hall" style="animation-delay:{i*0.5}s"/>')
    f.text(895, 140, "B ⊥ film (out of the page)", 14, anchor="middle", fill=C["sub"])
    f.text(895, 396, "I: flows 1->3 · V_H: between 2–4", 14, anchor="middle")
    f.text(895, 418, "Lorentz force F = q v × B pushes carriers to one side", 14, anchor="middle", fill=C["sub"])
    for i, s in enumerate(["n_s = I·B / (q·|V_H|)    n = n_s / t", "μ = 1 / (q · n_s · Rs)    sign -> n-type/p-type"]):
        f.text(632, 446 + i * 24, s, 15, bold=True, fill=C["e"])
    # ---- van der Pauw equation ----
    f.panel(612, 494, 568, 242, "van der Pauw sheet resistance", "")
    f.text(632, 540, "exp(−πR_A/Rs) + exp(−πR_B/Rs) = 1", 17, bold=True)
    f.text(632, 560, "R_A = V₄₃/I₁₂, R_B = V₁₄/I₂₃ (going around the edges)", 14, fill=C["sub"])
    f.text(632, 584, "If R_A = R_B then Rs = (π/ln2)·R ≈ 4.532·R", 14, fill=C["sub"])
    for i, s in enumerate(["Conditions: uniform thickness, no holes, small contacts at the edge",
                           "Any shape OK — a symmetric square (clover shape) gives the least error",
                           "Films with high n and low μ like this give a small V_H, so watch the noise",
                           "-> large B; average over reversed I and B"]):
        f.text(632, 618 + i * 28, s, 14, fill=C["ink"] if i < 3 else C["sig"], bold=(i == 3))
    return f
