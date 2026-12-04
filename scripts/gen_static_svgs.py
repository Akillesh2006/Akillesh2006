#!/usr/bin/env python3
"""Generate the static (no-data) animated SVGs for the profile README.

Writes into ../assets : hero.svg, boot.svg, constellation.svg, card-*.svg
Pure SMIL + CSS keyframes, no scripts, no external fonts, so they animate inside <img> on GitHub.
Run:  python3 scripts/gen_static_svgs.py
"""
import os
import random
import textwrap
from xml.sax.saxutils import escape

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
os.makedirs(OUT, exist_ok=True)

BG = "#05010f"
PINK = "#ff2bd6"
CYAN = "#22d3ee"
VIOLET = "#a78bfa"
GREEN = "#34d399"
AMBER = "#fbbf24"
MONO = "'JetBrains Mono','Cascadia Mono',Consolas,'DejaVu Sans Mono','Liberation Mono',monospace"
SANS = "'Segoe UI','Helvetica Neue',Arial,'Liberation Sans',sans-serif"

SRGB = 'color-interpolation-filters="sRGB"'


def write(name, svg):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(svg)
    print("wrote", name, len(svg) // 1024, "KB")


def glow(fid, std=3):
    return (f'<filter id="{fid}" x="-30%" y="-30%" width="160%" height="160%" {SRGB}>'
            f'<feGaussianBlur stdDeviation="{std}" result="b"/>'
            f'<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')


# --------------------------------------------------------------------------- hero
def hero():
    W, H = 1200, 340
    rnd = random.Random(7)
    chars = "01{}<>/;=+*#$%&ABCDEF0123456789"
    cols = 61
    step = W / cols
    cl = 18
    lh = 15
    colh = cl * lh
    rain = []
    palette = ["gG", "gG", "gC", "gM", "gC"]
    for i in range(cols):
        x = round(step * i + step / 2, 1)
        g = palette[i % len(palette)]
        tsp = "".join(f'<tspan x="{x}" dy="{lh if j else 0}">{escape(rnd.choice(chars))}</tspan>' for j in range(cl))
        dur = round(rnd.uniform(5, 11), 1)
        begin = -round(rnd.uniform(0, dur), 1)
        rain.append(
            f'<g><animateTransform attributeName="transform" type="translate" '
            f'from="0 {-colh - 10}" to="0 {H + 20}" dur="{dur}s" begin="{begin}s" repeatCount="indefinite"/>'
            f'<text y="0" font-family="{MONO}" font-size="14" text-anchor="middle" fill="url(#{g})">{tsp}</text></g>'
        )

    roles = ["FULL-STACK ENGINEER", "NATIVE ANDROID / KOTLIN", "APPLIED GENERATIVE AI", "SPRING BOOT / NODE / REACT"]
    n = len(roles)
    dur = 4 * n
    role_svg = []
    for k, r in enumerate(roles):
        a, b = k / n, (k + 1) / n
        e = 0.02
        pts = {0.0: 0, 1.0: 0}
        pts[a] = 0
        pts[a + e] = 1
        pts[b - e] = 1
        pts[b] = 0
        if k == 0:
            pts[0.0] = 1
            pts.pop(a + e, None)
            pts[0.0] = 1
        times = sorted(pts)
        kt = ";".join(f"{t:.3f}" for t in times)
        vals = ";".join(str(pts[t]) for t in times)
        txt = "> " + r
        role_svg.append(
            f'<text x="600" y="246" text-anchor="middle" font-family="{MONO}" font-size="22" font-weight="700" '
            f'fill="{CYAN}" textLength="{len(txt) * 13.2:.0f}" lengthAdjust="spacingAndGlyphs" filter="url(#glowS)" opacity="0">'
            f'{escape(txt)}<animate attributeName="opacity" values="{vals}" keyTimes="{kt}" dur="{dur}s" repeatCount="indefinite"/></text>'
        )

    corners = []
    for (cx, cy, sx, sy) in [(22, 22, 1, 1), (W - 22, 22, -1, 1), (22, H - 22, 1, -1), (W - 22, H - 22, -1, -1)]:
        corners.append(f'<path d="M{cx} {cy + 34 * sy} V{cy} H{cx + 34 * sx}" fill="none" stroke="{CYAN}" stroke-width="2"/>')

    title = "AKILLESH K P"
    tl = 760
    tattrs = (f'x="600" y="176" text-anchor="middle" font-family="{SANS}" font-weight="900" font-size="88" '
              f'textLength="{tl}" lengthAdjust="spacingAndGlyphs"')
    sub = "B.E. CSE '28  /  CIT CHENNAI  /  OPEN TO SDE ROLES"
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Akillesh K P, matrix rain banner">
<defs>
<linearGradient id="gG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GREEN}" stop-opacity="0"/><stop offset="1" stop-color="#bbf7d0" stop-opacity="0.95"/></linearGradient>
<linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{CYAN}" stop-opacity="0"/><stop offset="1" stop-color="#cffafe" stop-opacity="0.95"/></linearGradient>
<linearGradient id="gM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{PINK}" stop-opacity="0"/><stop offset="1" stop-color="#fbcfe8" stop-opacity="0.95"/></linearGradient>
<radialGradient id="bgL" cx="0.1" cy="0.2" r="0.7"><stop offset="0" stop-color="{PINK}" stop-opacity="0.28"/><stop offset="1" stop-color="{PINK}" stop-opacity="0"/></radialGradient>
<radialGradient id="bgR" cx="0.92" cy="0.9" r="0.7"><stop offset="0" stop-color="{CYAN}" stop-opacity="0.24"/><stop offset="1" stop-color="{CYAN}" stop-opacity="0"/></radialGradient>
<radialGradient id="shade" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="{BG}" stop-opacity="0.88"/><stop offset="0.65" stop-color="{BG}" stop-opacity="0.55"/><stop offset="1" stop-color="{BG}" stop-opacity="0"/></radialGradient>
<linearGradient id="scan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{CYAN}" stop-opacity="0"/><stop offset="0.5" stop-color="{CYAN}" stop-opacity="0.8"/><stop offset="1" stop-color="{PINK}" stop-opacity="0"/></linearGradient>
<pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity="0.28"/></pattern>
{glow("glow", 5)}{glow("glowS", 2.5)}
<clipPath id="frame"><rect width="{W}" height="{H}"/></clipPath>
</defs>
<style>
.m{{animation:gm 5.5s infinite steps(1,end)}}
.c{{animation:gc 5.5s infinite steps(1,end)}}
@keyframes gm{{0%,86%,100%{{opacity:0;transform:translate(0,0)}}87%{{opacity:.85;transform:translate(-7px,2px)}}89%{{opacity:.85;transform:translate(5px,-2px)}}91%{{opacity:0}}95%{{opacity:.7;transform:translate(-4px,0)}}96%{{opacity:0}}}}
@keyframes gc{{0%,86%,100%{{opacity:0;transform:translate(0,0)}}87%{{opacity:.85;transform:translate(7px,-2px)}}89%{{opacity:.85;transform:translate(-5px,2px)}}91%{{opacity:0}}95%{{opacity:.7;transform:translate(4px,0)}}96%{{opacity:0}}}}
.hud{{animation:hp 3s ease-in-out infinite}}
@keyframes hp{{0%,100%{{opacity:.35}}50%{{opacity:1}}}}
</style>
<g clip-path="url(#frame)">
<rect width="{W}" height="{H}" fill="{BG}"/>
<rect width="{W}" height="{H}" fill="url(#bgL)"/><rect width="{W}" height="{H}" fill="url(#bgR)"/>
<g opacity="0.62">{"".join(rain)}</g>
<ellipse cx="600" cy="175" rx="560" ry="150" fill="url(#shade)"/>
<rect width="{W}" height="{H}" fill="url(#lines)"/>
<text x="600" y="92" text-anchor="middle" font-family="{MONO}" font-size="13" fill="{VIOLET}" textLength="300" lengthAdjust="spacing">SYS://AKILLESH.NODE</text>
<circle cx="782" cy="88" r="4" fill="{GREEN}"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
<text x="794" y="92" font-family="{MONO}" font-size="13" fill="{GREEN}" textLength="52" lengthAdjust="spacing">ONLINE</text>
<g class="m" style="mix-blend-mode:screen"><text {tattrs} fill="{PINK}">{title}</text></g>
<g class="c" style="mix-blend-mode:screen"><text {tattrs} fill="{CYAN}">{title}</text></g>
<text {tattrs} fill="#f5f3ff" filter="url(#glow)" stroke="{PINK}" stroke-opacity="0.35" stroke-width="1">{title}</text>
{"".join(role_svg)}
<text x="600" y="290" text-anchor="middle" font-family="{MONO}" font-size="12" fill="{VIOLET}" textLength="{len(sub) * 7.4:.0f}" lengthAdjust="spacing">{escape(sub)}</text>
<g class="hud">{"".join(corners)}</g>
<rect x="0" y="-4" width="{W}" height="3" fill="url(#scan)"><animate attributeName="y" values="-4;{H}" dur="6s" repeatCount="indefinite"/></rect>
</g>
</svg>'''
    write("hero.svg", svg)


# --------------------------------------------------------------------------- boot
def boot():
    W, H = 960, 330
    T = 19.0
    cw = 7.2          # monospace advance at 12px
    fs = 12
    lines = [
        ("$ ./orbit-station --boot", None, "#e9d5ff"),
        ("mounting /dev/cit-chennai ................", "OK", GREEN),
        ("loading stack: java typescript kotlin python", "OK", GREEN),
        ("linking spring-boot-3 / node / react / next", "OK", GREEN),
        ("starting android toolchain (compose, mvvm)", "OK", GREEN),
        ("calibrating applied-genai module ..........", "OK", GREEN),
        ("syncing leetcode (440+ solved) ............", "OK", GREEN),
        ("syncing github telemetry ..................", "LIVE", CYAN),
        ("scanning for opportunities ................", "OPEN", PINK),
        ("", None, "#fff"),
        ("> status: all systems nominal. welcome aboard.", None, CYAN),
    ]
    x0, y0, lh = 36, 92, 19
    css, body = [], []
    t = 0.6
    for i, (txt, tag, col) in enumerate(lines):
        y = y0 + i * lh
        if not txt:
            t += 0.5
            continue
        w = len(txt) * cw
        dur = max(0.5, len(txt) * 0.022)
        s, e = t / T * 100, (t + dur) / T * 100
        n = len(txt)
        css.append(
            f"@keyframes k{i}{{0%,{s:.3f}%{{transform:translateX(0);animation-timing-function:steps({n},end)}}"
            f"{e:.3f}%,99%{{transform:translateX({w:.1f}px)}}99.01%,100%{{transform:translateX(0)}}}}"
            f".k{i}{{animation:k{i} {T}s infinite}}"
        )
        body.append(f'<text x="{x0}" y="{y}" font-family="{MONO}" font-size="{fs}" fill="{col}" '
                    f'textLength="{w:.1f}" lengthAdjust="spacing" xml:space="preserve">{escape(txt)}</text>')
        body.append(f'<rect class="k{i}" x="{x0 - 1}" y="{y - 14}" width="{w + 6:.1f}" height="19" fill="#090417"/>')
        if tag:
            tx = x0 + w + 14
            tcol = col
            fade_s, fade_e = e, e + 0.3 / T * 100 * T / 1
            body.append(
                f'<text x="{tx:.1f}" y="{y}" font-family="{MONO}" font-size="{fs}" font-weight="700" fill="{tcol}" opacity="0">'
                f'[ {tag} ]<animate attributeName="opacity" values="0;0;1;1;0;0" '
                f'keyTimes="0;{(t + dur) / T:.4f};{(t + dur + 0.2) / T:.4f};0.97;0.985;1" dur="{T}s" repeatCount="indefinite"/></text>'
            )
        t += dur + 0.45
    last_y = y0 + (len(lines) - 1) * lh
    caret_x = x0 + len(lines[-1][0]) * cw + 6
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Terminal boot sequence">
<defs>
<linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{PINK}"/><stop offset="1" stop-color="{CYAN}"/></linearGradient>
<pattern id="sl" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity="0.25"/></pattern>
{glow("g", 2)}
</defs>
<style>
{"".join(css)}
.fade{{animation:fd {T}s infinite}}
@keyframes fd{{0%,97%{{opacity:1}}99%,100%{{opacity:0}}}}
.caret{{animation:cb 1s steps(1,end) infinite}}
@keyframes cb{{0%,50%{{opacity:1}}50.01%,100%{{opacity:0}}}}
</style>
<rect width="{W}" height="{H}" fill="{BG}"/>
<rect x="8" y="8" width="{W - 16}" height="{H - 16}" rx="12" fill="#090417" stroke="url(#bar)" stroke-width="1.5"/>
<path d="M9 40 H{W - 9}" stroke="#2a1745"/>
<circle cx="30" cy="25" r="5" fill="#ff5f57"/><circle cx="50" cy="25" r="5" fill="#febc2e"/><circle cx="70" cy="25" r="5" fill="#28c840"/>
<text x="{W / 2}" y="29" text-anchor="middle" font-family="{MONO}" font-size="12" fill="{VIOLET}">akillesh@orbit-station: ~</text>
<g class="fade" filter="url(#g)">{"".join(body)}
<rect class="caret" x="{caret_x:.1f}" y="{last_y - 11}" width="8" height="14" fill="{CYAN}"/></g>
<rect x="9" y="41" width="{W - 18}" height="{H - 50}" rx="0" fill="url(#sl)" opacity="0.6" pointer-events="none"/>
</svg>'''
    write("boot.svg", svg)


# --------------------------------------------------------------------------- constellation
def constellation():
    W, H = 960, 540
    rnd = random.Random(11)
    clusters = [
        ("LANGUAGES", CYAN, 170, 190, ["Java", "TypeScript", "Kotlin", "Python", "JavaScript", "SQL"]),
        ("BACKEND", PINK, 480, 170, ["Spring Boot", "Node.js", "REST APIs", "Microservices", "Auth / JWT"]),
        ("FRONT + MOBILE", VIOLET, 790, 190, ["React", "Next.js", "HTML / CSS", "Android", "Jetpack Compose"]),
        ("APPLIED AI", GREEN, 300, 425, ["GenAI", "Prompting", "LLM APIs", "RAG"]),
        ("DATA + CLOUD", AMBER, 660, 425, ["Git", "Docker", "Firebase", "CI / CD"]),
    ]
    import math
    parts, bgstars, shoot, links = [], [], [], []
    for _ in range(110):
        x, y, r = rnd.uniform(6, W - 6), rnd.uniform(6, H - 6), rnd.choice([0.6, 0.8, 1.0, 1.3])
        d = round(rnd.uniform(1.5, 4.5), 1)
        b = -round(rnd.uniform(0, d), 1)
        bgstars.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r}" fill="#e9d5ff"><animate attributeName="opacity" '
                       f'values=".15;.9;.15" dur="{d}s" begin="{b}s" repeatCount="indefinite"/></circle>')
    for i, (sx, sy, dx, dy, dur, begin) in enumerate([(60, 40, 260, 120, 6, 1), (700, 20, 240, 130, 8, 4), (380, 300, 220, 110, 9, 7)]):
        ang = math.degrees(math.atan2(dy, dx))
        shoot.append(
            f'<g opacity="0"><animateTransform attributeName="transform" type="translate" from="{sx} {sy}" to="{sx + dx} {sy + dy}" '
            f'dur="1.4s" begin="{begin};{begin + dur}s" repeatCount="indefinite"/>'
            f'<animate attributeName="opacity" values="0;1;0" dur="1.4s" begin="{begin};{begin + dur}s" repeatCount="indefinite"/>'
            f'<line x1="-70" y1="0" x2="0" y2="0" stroke="url(#tail)" stroke-width="2" transform="rotate({ang:.0f})"/></g>'
        )
        # repeat via a per-star dur loop
    # use simple looping instead of begin lists
    shoot = []
    for (sx, sy, dx, dy, per, begin) in [(60, 40, 260, 120, 7, 1), (700, 20, 240, 130, 9, 4), (380, 300, 220, 110, 11, 7)]:
        ang = math.degrees(math.atan2(dy, dx))
        shoot.append(
            f'<g opacity="0"><animateTransform attributeName="transform" type="translate" values="{sx} {sy};{sx} {sy};{sx + dx} {sy + dy}" '
            f'keyTimes="0;.001;{1.4 / per:.3f}" dur="{per}s" begin="{begin}s" repeatCount="indefinite" calcMode="linear"/>'
            f'<animate attributeName="opacity" values="0;1;0;0" keyTimes="0;{0.7 / per:.3f};{1.4 / per:.3f};1" dur="{per}s" begin="{begin}s" repeatCount="indefinite"/>'
            f'<line x1="-80" y1="0" x2="0" y2="0" stroke="url(#tail)" stroke-width="2" stroke-linecap="round" transform="rotate({ang:.0f})"/></g>'
        )

    hubs = []
    for name, col, cx, cy, items in clusters:
        hubs.append((cx, cy, col))
        k = len(items)
        rx, ry = 62, 56
        nodes = []
        for j, it in enumerate(items):
            a = -math.pi / 2 + 2 * math.pi * j / k + 0.35
            nodes.append((cx + rx * math.cos(a), cy + ry * math.sin(a), it, math.cos(a)))
        # spokes and ring links
        for (x, y, _, _) in nodes:
            links.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="{col}" stroke-opacity="0.35" stroke-width="1"/>')
        for j in range(k):
            a, b = nodes[j], nodes[(j + 1) % k]
            links.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{col}" stroke-opacity="0.16" stroke-width="1"/>')
        # cluster title
        ty = cy - ry - 34
        parts.append(
            f'<text x="{cx}" y="{ty}" text-anchor="middle" font-family="{MONO}" font-size="13" font-weight="700" fill="{col}" '
            f'stroke="{BG}" stroke-width="5" paint-order="stroke" letter-spacing="2" filter="url(#gl)">{escape(name)}</text>'
        )
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="7" fill="{col}" filter="url(#gl)"><animate attributeName="r" values="6;9;6" dur="3s" repeatCount="indefinite"/></circle>'
                     f'<circle cx="{cx}" cy="{cy}" r="16" fill="none" stroke="{col}" stroke-opacity="0.4"><animate attributeName="r" values="12;24;12" dur="4s" repeatCount="indefinite"/>'
                     f'<animate attributeName="stroke-opacity" values=".5;0;.5" dur="4s" repeatCount="indefinite"/></circle>')
        for (x, y, it, c) in nodes:
            d = round(rnd.uniform(1.8, 3.6), 1)
            anchor = "start" if c >= -0.15 else "end"
            lx = x + (11 if anchor == "start" else -11)
            parts.append(
                f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4" fill="{col}" filter="url(#gl)"><animate attributeName="opacity" values="1;.45;1" dur="{d}s" begin="-{rnd.uniform(0, d):.1f}s" repeatCount="indefinite"/></circle>'
                f'<text x="{lx:.1f}" y="{y + 4:.1f}" text-anchor="{anchor}" font-family="{MONO}" font-size="12" fill="#f5f3ff" '
                f'stroke="{BG}" stroke-width="4" paint-order="stroke">{escape(it)}</text>'
            )
    # inter-cluster dashed constellation lines
    order = [0, 1, 2, 4, 3, 0]
    inter = []
    for a, b in zip(order, order[1:]):
        (x1, y1, c1), (x2, y2, c2) = hubs[a], hubs[b]
        inter.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#a78bfa" stroke-opacity="0.22" stroke-dasharray="3 7">'
                     f'<animate attributeName="stroke-dashoffset" values="0;-20" dur="2s" repeatCount="indefinite"/></line>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Animated skill constellation">
<defs>
<radialGradient id="nb1" cx="0.2" cy="0.3" r="0.6"><stop offset="0" stop-color="{PINK}" stop-opacity="0.18"/><stop offset="1" stop-color="{PINK}" stop-opacity="0"/></radialGradient>
<radialGradient id="nb2" cx="0.85" cy="0.8" r="0.6"><stop offset="0" stop-color="{CYAN}" stop-opacity="0.16"/><stop offset="1" stop-color="{CYAN}" stop-opacity="0"/></radialGradient>
<linearGradient id="tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
{glow("gl", 3)}
</defs>
<rect width="{W}" height="{H}" fill="{BG}"/><rect width="{W}" height="{H}" fill="url(#nb1)"/><rect width="{W}" height="{H}" fill="url(#nb2)"/>
{"".join(bgstars)}
{"".join(inter)}
{"".join(links)}
{"".join(parts)}
{"".join(shoot)}
</svg>'''
    write("constellation.svg", svg)


# --------------------------------------------------------------------------- project cards
CARDS = [
    ("card-skillbridge.svg", "SKILLBRIDGE AI", "ANDROID + AI", PINK,
     "AI-powered career-readiness Android app that turns skill gaps into a personalised learning path.",
     ["Kotlin", "Compose", "MVVM", "GenAI"]),
    ("card-devops.svg", "AI DEVOPS MONITOR", "OBSERVABILITY", CYAN,
     "Watches service health in real time and uses generative AI to explain incidents in plain language.",
     ["Spring Boot", "Docker", "GenAI"]),
    ("card-adaptive.svg", "ADAPTIVE COMMUNITY", "FULL-STACK", VIOLET,
     "Community platform whose feeds and tools adapt to what each member actually engages with.",
     ["React", "Node.js", "REST"]),
    ("card-campusconnect.svg", "CAMPUSCONNECT", "WEB APP", GREEN,
     "One place for campus life: events, clubs and student collaboration in a fast, typed web app.",
     ["Next.js", "TypeScript", "Tailwind"]),
]


def card(fname, title, status, col, desc, stack):
    W, H = 440, 210
    cid = fname.split("-")[1].split(".")[0]
    pw = len(status) * 6.8 + 38
    lines = textwrap.wrap(desc, 49)[:3]
    d = "".join(
        f'<text x="24" y="{104 + i * 18}" font-family="{MONO}" font-size="11.5" fill="#c4b5fd">{escape(l)}</text>'
        for i, l in enumerate(lines))
    chips, cx = [], 24
    for s in stack:
        w = len(s) * 6.5 + 18
        chips.append(f'<rect x="{cx:.1f}" y="164" width="{w:.1f}" height="20" rx="10" fill="{col}" fill-opacity="0.12" stroke="{col}" stroke-opacity="0.55"/>'
                     f'<text x="{cx + w / 2:.1f}" y="178" text-anchor="middle" font-family="{MONO}" font-size="10.5" fill="#f5f3ff">{escape(s)}</text>')
        cx += w + 8
    perim = 2 * (W - 4 + H - 4)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{escape(title)} project card">
<defs>
<linearGradient id="bd{cid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{col}"/><stop offset="1" stop-color="{CYAN if col != CYAN else PINK}"/></linearGradient>
<linearGradient id="bg{cid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#120626"/><stop offset="1" stop-color="#07020f"/></linearGradient>
<pattern id="sl{cid}" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" fill-opacity="0.22"/></pattern>
{glow("g" + cid, 2)}
</defs>
<style>
.run{{stroke-dasharray:90 {perim - 90:.0f};animation:rn 4.5s linear infinite}}
@keyframes rn{{to{{stroke-dashoffset:-{perim:.0f}}}}}
.arr{{animation:ar 1.6s ease-in-out infinite}}
@keyframes ar{{0%,100%{{transform:translateX(0)}}50%{{transform:translateX(4px)}}}}
</style>
<rect x="2" y="2" width="{W - 4}" height="{H - 4}" rx="14" fill="url(#bg{cid})" stroke="{col}" stroke-opacity="0.28" stroke-width="1"/>
<rect x="2" y="2" width="{W - 4}" height="{H - 4}" rx="14" fill="url(#sl{cid})"/>
<rect class="run" x="2" y="2" width="{W - 4}" height="{H - 4}" rx="14" fill="none" stroke="url(#bd{cid})" stroke-width="2.5" filter="url(#g{cid})"/>
<text x="24" y="42" font-family="{SANS}" font-weight="800" font-size="19" fill="#f5f3ff" letter-spacing="1" textLength="{len(title) * 12.2:.0f}" lengthAdjust="spacingAndGlyphs" filter="url(#g{cid})">{escape(title)}</text>
<rect x="24" y="54" width="{pw:.1f}" height="20" rx="10" fill="{col}" fill-opacity="0.14" stroke="{col}"/>
<circle cx="38" cy="64" r="3.2" fill="{col}"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle>
<text x="48" y="68" font-family="{MONO}" font-size="10.5" font-weight="700" fill="{col}">{escape(status)}</text>
{d}
{"".join(chips)}
<text x="{W - 24}" y="198" text-anchor="end" font-family="{MONO}" font-size="10.5" font-weight="700" fill="{col}">OPEN REPO <tspan class="arr">&#9656;</tspan></text>
</svg>'''
    write(fname, svg)


if __name__ == "__main__":
    hero()
    boot()
    constellation()
    for c in CARDS:
        card(*c)
