# Shared tools for equipment drawings: self-contained SVG strings + text overlap check
import re, html, unicodedata

W, H = 1200, 750
FONT = "Inter, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

C = dict(
    ink="#141a26", sub="#4a5263", faint="#9aa3b2", line="#2b3240",
    bg="#f5f7fa", panel="#ffffff", vac="#e8edf3",
    e="#2563eb", ion="#ea580c", xr="#7c3aed", laser="#dc2626", light="#d97706",
    sig="#059669", cu="#b8692e",
)

DEFS = """
<linearGradient id="gMetal" x1="0" x2="1"><stop offset="0" stop-color="#9aa2af"/><stop offset=".35" stop-color="#d4d9e0"/><stop offset="1" stop-color="#7d8594"/></linearGradient>
<linearGradient id="gMetalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d9e0"/><stop offset="1" stop-color="#8a92a0"/></linearGradient>
<linearGradient id="gDark" x1="0" x2="1"><stop offset="0" stop-color="#4b5361"/><stop offset=".4" stop-color="#6b7484"/><stop offset="1" stop-color="#3a414d"/></linearGradient>
<linearGradient id="gCu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a46a"/><stop offset="1" stop-color="#a65b25"/></linearGradient>
<linearGradient id="gGlass" x1="0" x2="1"><stop offset="0" stop-color="#dbeafe" stop-opacity=".9"/><stop offset="1" stop-color="#93c5fd" stop-opacity=".7"/></linearGradient>
<linearGradient id="gSi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ca3af"/><stop offset="1" stop-color="#6b7280"/></linearGradient>
<radialGradient id="gGlow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#93c5fd" stop-opacity=".7"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#7d8594" stroke-width="1.2"/></pattern>
"""


def esc(s):
    return html.escape(str(s), quote=False)


def tw(s, fs, bold=False):
    """Rough text width estimate (px)."""
    w = 0
    for ch in str(s):
        if unicodedata.east_asian_width(ch) in "WF":
            w += fs * 0.98
        elif ch == " ":
            w += fs * 0.28
        elif ch.isupper() or ch in "mwMW%@":
            w += fs * 0.64
        elif ch.isdigit():
            w += fs * 0.56
        elif ch in "il.,:;'|!()[]·":
            w += fs * 0.3
        else:
            w += fs * 0.52
    return w * (1.05 if bold else 1)


class Fig:
    def __init__(self, fid, title, sub, css=""):
        self.fid, self.title, self.subt, self.css = fid, title, sub, css
        self.body = []
        self.boxes = []  # (x0,y0,x1,y1,text)

    def add(self, s):
        self.body.append(s)

    # ---- text ----
    def text(self, x, y, s, fs=15, fill=None, bold=False, anchor="start", cls="", check=True, extra=""):
        fill = fill or C["ink"]
        w = tw(s, fs, bold)
        x0 = x if anchor == "start" else (x - w / 2 if anchor == "middle" else x - w)
        if check:
            self.boxes.append((x0, y - fs * 0.82, x0 + w, y + fs * 0.22, s))
        fw = ' font-weight="700"' if bold else ""
        c = f' class="{cls}"' if cls else ""
        self.add(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{fs}" fill="{fill}"{fw} text-anchor="{anchor}"{c}{extra}>{esc(s)}</text>')
        return w

    def lab(self, tx, ty, name, en, px, py, side="r", fs=15, color=None):
        """Label: bold name + English abbreviation, the leader-line end dot sits on the part."""
        color = color or C["ink"]
        s = name + ("  " + en if en else "")
        wko = tw(name, fs, True)
        w = wko + (tw("  " + en, 14) if en else 0)
        if side == "r":  # text is to the right of the part
            x0 = tx
            lx = tx - 5
        else:
            x0 = tx - w
            lx = tx + 5
        self.boxes.append((x0, ty - fs * 0.82, x0 + w, ty + fs * 0.22, s))
        en_s = f'<tspan font-size="14" font-weight="400" fill="{C["sub"]}">  {esc(en)}</tspan>' if en else ""
        self.add(f'<text x="{x0:.1f}" y="{ty:.1f}" font-size="{fs}" font-weight="700" fill="{color}">{esc(name)}{en_s}</text>')
        if px is not None:
            ly = ty - fs * 0.32
            self.add(f'<path d="M{lx:.1f},{ly:.1f} L{px:.1f},{py:.1f}" stroke="#5b6475" stroke-width="1" fill="none"/>'
                     f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.6" fill="#141a26" stroke="#fff" stroke-width="1"/>')

    def panel(self, x, y, w, h, title=None, en=None):
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#ffffff" stroke="#1a2333" stroke-opacity=".14"/>')
        if title:
            self.text(x + 14, y + 24, title, 16, bold=True)
            if en:
                self.text(x + 14 + tw(title, 16, True) + 8, y + 24, en, 14, fill=C["sub"])

    def check(self):
        bad = []
        b = self.boxes
        for i in range(len(b)):
            x0, y0, x1, y1, s = b[i]
            if x0 < 4 or x1 > W - 4 or y0 < 2 or y1 > H - 2:
                bad.append(("outside", s))
            for j in range(i + 1, len(b)):
                a0, c0, a1, c1, t = b[j]
                if x0 < a1 - 1 and a0 < x1 - 1 and y0 < c1 - 1 and c0 < y1 - 1:
                    bad.append((s, t))
        return bad

    def svg(self):
        head = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" '
                f'aria-label="{esc(self.title)}" font-family="{FONT}">')
        css = (f"text{{font-family:{FONT};}}" + self.css +
               "@media (prefers-reduced-motion: reduce){*{animation:none!important}}")
        t = (f'<rect width="{W}" height="{H}" fill="{C["bg"]}"/>'
             f'<text x="24" y="38" font-size="22" font-weight="800" fill="{C["ink"]}">{esc(self.title)}</text>'
             f'<text x="24" y="62" font-size="15" fill="{C["sub"]}">{esc(self.subt)}</text>')
        self.boxes.append((24, 20, 24 + tw(self.title, 22, True), 43, self.title))
        self.boxes.append((24, 50, 24 + tw(self.subt, 15), 66, self.subt))
        return head + f"<style>{css}</style><defs>{DEFS}</defs>" + t + "\n".join(self.body) + "</svg>"


# ---- parts ----
def lens_pair(x, y, bore, w, h, label_gap=0):
    """Electromagnetic lens cross-section: copper coil inside an iron yoke (C-shape), bore in the middle."""
    s = []
    for side in (-1, 1):
        x0 = x + side * bore / 2 if side > 0 else x - bore / 2 - w
        s.append(f'<rect x="{x0:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="2" fill="url(#gDark)" stroke="#262b33"/>')
        s.append(f'<rect x="{x0+5:.1f}" y="{y+5:.1f}" width="{w-10:.1f}" height="{h-10:.1f}" fill="url(#gCu)" stroke="#7a3d14" stroke-width=".8"/>')
        n = max(2, int((w - 10) // 7))
        for k in range(n):
            cx = x0 + 5 + (k + .5) * (w - 10) / n
            for m in range(max(1, int((h - 10) // 7))):
                cy = y + 5 + (m + .5) * 7
                if cy < y + h - 6:
                    s.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="2.3" fill="none" stroke="#7a3d14" stroke-width=".7"/>')
        # pole piece end
        px = x0 + w if side < 0 else x0
        s.append(f'<rect x="{px - (6 if side<0 else 0):.1f}" y="{y+h*0.35:.1f}" width="6" height="{h*0.3:.1f}" fill="#262b33"/>')
    return "".join(s)


def pump(x, y, w, h, kind="tmp"):
    """Vacuum pump cross-section (turbo: blade rows, ion: cells)."""
    s = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="url(#gMetal)" stroke="#3a414d"/>']
    if kind == "tmp":
        for k in range(5):
            yy = y + 8 + k * (h - 16) / 4
            s.append(f'<path d="M{x+8},{yy:.1f} L{x+w-8},{yy:.1f}" stroke="#3a414d" stroke-width="2"/>')
            for m in range(6):
                xx = x + 10 + m * (w - 20) / 5
                s.append(f'<path d="M{xx:.1f},{yy-3:.1f} l6,6" stroke="#3a414d" stroke-width="1.4"/>')
        s.append(f'<rect x="{x+w/2-3}" y="{y+4}" width="6" height="{h-8}" fill="#3a414d"/>')
    else:
        for m in range(4):
            s.append(f'<rect x="{x+6+m*(w-12)/4:.1f}" y="{y+6}" width="{(w-12)/4-3:.1f}" height="{h-12}" rx="3" fill="none" stroke="#3a414d"/>')
    return "".join(s)


def screw(x, y):
    return f'<circle cx="{x}" cy="{y}" r="2.6" fill="#c9ced6" stroke="#4b5361" stroke-width=".8"/><path d="M{x-1.6},{y} h3.2" stroke="#4b5361" stroke-width=".8"/>'


def write(fig, path):
    bad = fig.check()
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(fig.svg())
    return bad
