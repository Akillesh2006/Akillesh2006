#!/usr/bin/env python3
"""Live profile data: writes assets/live-stats.svg, assets/live-feed.svg, data/profile.json.

Stdlib only. Env: GH_USER, LC_USER, GH_TOKEN (optional; needed for the contribution calendar).
Flags: --demo (synthetic data for previews), --out DIR (write under DIR instead of repo root).
Every network call falls back to FALLBACK data, so the script never fails offline.
"""
import argparse, datetime as dt, json, math, os, random, sys, urllib.request
from xml.sax.saxutils import escape

GH_USER = os.environ.get("GH_USER", "Akillesh2006")
LC_USER = os.environ.get("LC_USER", "Akilleshcit")
GH_TOKEN = os.environ.get("GH_TOKEN", "")
WEEKS = 20

BG, PINK, CYAN, VIOLET, GREEN, DIM, TXT = "#05010f", "#ff2bd6", "#22d3ee", "#a78bfa", "#34d399", "#6b6a8f", "#e6e4ff"
FONT = "'JetBrains Mono','DejaVu Sans Mono',Consolas,monospace"

FALLBACK = {
    "leetcode": {"user": LC_USER, "solved": 440, "easy": 223, "medium": 208, "hard": 9,
                 "rating": 1536, "top": 35.55},
    "github": {"user": GH_USER, "repos": 19, "followers": 1, "stars": 0,
               "languages": [{"name": "TypeScript", "pct": 37.5}, {"name": "JavaScript", "pct": 37.5},
                             {"name": "Kotlin", "pct": 12.5}]},
    "contributions": {"weeks": WEEKS, "streak": 0, "longest": 0, "total": 0, "days": []},
    "feed": ["awaiting first sync", "SkillBridge AI // Android + GenAI",
             "AI DevOps Monitor // observability", "LeetCode 440 solved"],
    "last_activity": "awaiting first sync",
}


def http(url, data=None, headers=None, timeout=15):
    h = {"User-Agent": "profile-sync", "Accept": "application/json"}
    h.update(headers or {})
    req = urllib.request.Request(url, data=data, headers=h)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def gh_headers():
    return {"Authorization": "Bearer " + GH_TOKEN} if GH_TOKEN else {}


# ---------------------------------------------------------------- fetchers
def fetch_github():
    try:
        u = http(f"https://api.github.com/users/{GH_USER}", headers=gh_headers())
        repos = http(f"https://api.github.com/users/{GH_USER}/repos?per_page=100&type=owner",
                     headers=gh_headers())
        counts = {}
        for r in repos:
            if r.get("language") and not r.get("fork"):
                counts[r["language"]] = counts.get(r["language"], 0) + 1
        tot = sum(counts.values()) or 1
        langs = [{"name": k, "pct": round(v * 100 / tot, 1)}
                 for k, v in sorted(counts.items(), key=lambda kv: -kv[1])[:3]]
        return {"user": GH_USER, "repos": u.get("public_repos", len(repos)),
                "followers": u.get("followers", 0),
                "stars": sum(r.get("stargazers_count", 0) for r in repos),
                "languages": langs or FALLBACK["github"]["languages"]}
    except Exception as e:
        print("github fallback:", e, file=sys.stderr)
        return dict(FALLBACK["github"])


def fetch_contributions():
    if not GH_TOKEN:
        return dict(FALLBACK["contributions"])
    q = ("query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{"
         "totalContributions weeks{contributionDays{date contributionCount}}}}}}")
    try:
        d = http("https://api.github.com/graphql",
                 data=json.dumps({"query": q, "variables": {"u": GH_USER}}).encode(),
                 headers=dict(gh_headers(), **{"Content-Type": "application/json"}))
        cal = d["data"]["user"]["contributionsCollection"]["contributionCalendar"]
        days = [x["contributionCount"] for w in cal["weeks"] for x in w["contributionDays"]]
        return summarize(days, cal["totalContributions"])
    except Exception as e:
        print("contributions fallback:", e, file=sys.stderr)
        return dict(FALLBACK["contributions"])


def summarize(all_days, total):
    longest = run = 0
    for c in all_days:
        run = run + 1 if c > 0 else 0
        longest = max(longest, run)
    streak = 0
    seq = list(all_days)
    if seq and seq[-1] == 0:  # today may not have commits yet
        seq = seq[:-1]
    for c in reversed(seq):
        if c > 0:
            streak += 1
        else:
            break
    return {"weeks": WEEKS, "streak": streak, "longest": longest, "total": total,
            "days": all_days[-WEEKS * 7:]}


def fetch_events():
    try:
        ev = http(f"https://api.github.com/users/{GH_USER}/events/public?per_page=30",
                  headers=gh_headers())
        out = []
        for e in ev:
            repo = e.get("repo", {}).get("name", "").split("/")[-1]
            t = e.get("type", "")
            if t == "PushEvent":
                n = len(e.get("payload", {}).get("commits", [])) or 1
                out.append(f"PUSH {n} commit{'s' if n > 1 else ''} -> {repo}")
            elif t == "CreateEvent":
                out.append(f"CREATE {e['payload'].get('ref_type', 'repo')} {repo}")
            elif t == "PullRequestEvent":
                out.append(f"PR {e['payload'].get('action', '')} {repo}")
            elif t == "IssuesEvent":
                out.append(f"ISSUE {e['payload'].get('action', '')} {repo}")
            elif t == "WatchEvent":
                out.append(f"STAR {repo}")
            if len(out) >= 8:
                break
        last = ev[0]["created_at"][:10] if ev else ""
        return out, last
    except Exception as e:
        print("events fallback:", e, file=sys.stderr)
        return None, None


def fetch_leetcode():
    q = ("query($u:String!){matchedUser(username:$u){submitStatsGlobal{acSubmissionNum{difficulty count}}}"
         "userContestRanking(username:$u){rating topPercentage}}")
    try:
        d = http("https://leetcode.com/graphql",
                 data=json.dumps({"query": q, "variables": {"u": LC_USER}}).encode(),
                 headers={"Content-Type": "application/json", "Referer": "https://leetcode.com"})["data"]
        by = {x["difficulty"]: x["count"] for x in d["matchedUser"]["submitStatsGlobal"]["acSubmissionNum"]}
        rk = d.get("userContestRanking") or {}
        fb = FALLBACK["leetcode"]
        return {"user": LC_USER, "solved": by.get("All", 0), "easy": by.get("Easy", 0),
                "medium": by.get("Medium", 0), "hard": by.get("Hard", 0),
                "rating": int(round(rk.get("rating", fb["rating"]))),
                "top": round(rk.get("topPercentage", fb["top"]), 2)}
    except Exception as e:
        print("leetcode fallback:", e, file=sys.stderr)
        return dict(FALLBACK["leetcode"])


def demo_data():
    rnd = random.Random(7)
    days = [0 if rnd.random() < .3 else rnd.choice([1, 2, 3, 5, 8, 12]) for _ in range(WEEKS * 7)]
    days[-3:] = [3, 5, 2]
    c = summarize(days, sum(days) * 2)
    return {"leetcode": dict(FALLBACK["leetcode"]),
            "github": {"user": GH_USER, "repos": 19, "followers": 12, "stars": 7,
                       "languages": [{"name": "TypeScript", "pct": 38.0}, {"name": "JavaScript", "pct": 27.0},
                                     {"name": "Kotlin", "pct": 14.0}]},
            "contributions": c,
            "feed": ["PUSH 3 commits -> SkillBridge-AI", "PR opened AI-DevOps-Monitor",
                     "CREATE repository CampusConnect", "STAR Adaptive-Community", "PUSH 1 commit -> Akillesh2006"],
            "last_activity": "today"}


# ---------------------------------------------------------------- rendering
def t(x, y, s, size=11, fill=TXT, weight=400, anchor="start", extra=""):
    return (f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" fill="{fill}" '
            f'font-weight="{weight}" text-anchor="{anchor}" {extra}>{escape(str(s))}</text>')


def defs():
    return f'''<defs>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
<feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".035"/></pattern>
<linearGradient id="bar" x1="0" x2="1"><stop offset="0" stop-color="{PINK}"/><stop offset="1" stop-color="{CYAN}"/></linearGradient>
<linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="{PINK}"/><stop offset=".5" stop-color="{VIOLET}"/><stop offset="1" stop-color="{CYAN}"/></linearGradient>
</defs>'''


def panel(x, y, w, h, title, delay=0):
    return (f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="#0b0620" fill-opacity=".85" '
            f'stroke="url(#edge)" stroke-opacity=".55"/>'
            f'<path d="M{x+8} {y}H{x+30}" stroke="{CYAN}" stroke-width="2"/>'
            + t(x + 14, y + 22, title, 10, CYAN, 800, extra='letter-spacing="2"') + '</g>')


def heat_color(c, mx):
    if c <= 0:
        return "#1a1238", .9
    lv = min(4, 1 + int(3 * c / max(mx, 1)))
    return [None, "#5b1b63", "#a3219a", PINK, "#ff8af0"][lv], 1


def render_stats(d):
    lc, gh, co = d["leetcode"], d["github"], d["contributions"]
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="346" viewBox="0 0 900 346" role="img" '
         f'aria-label="Live LeetCode and GitHub telemetry">', defs(),
         f'<rect width="900" height="346" rx="12" fill="{BG}"/><rect width="900" height="346" rx="12" fill="url(#scan)"/>']
    # ---- LeetCode panel
    o.append(panel(14, 14, 280, 318, "LEETCODE // @" + lc["user"]))
    cx, cy, r = 92, 128, 52
    C = 2 * math.pi * r
    o.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#1a1238" stroke-width="12"/>')
    tot = max(lc["easy"] + lc["medium"] + lc["hard"], 1)
    start = 0
    for key, col, dur in (("easy", CYAN, 1.2), ("medium", PINK, 1.5), ("hard", VIOLET, 1.8)):
        ln = C * lc[key] / tot
        if ln > 0:
            o.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="12" '
                     f'stroke-dasharray="0 {C:.1f}" stroke-dashoffset="{-start:.1f}" transform="rotate(-90 {cx} {cy})" filter="url(#glow)">'
                     f'<animate attributeName="stroke-dasharray" from="0 {C:.1f}" to="{max(ln-2,0.1):.1f} {C-ln+2:.1f}" dur="{dur}s" fill="freeze"/></circle>')
        start += ln
    o.append(t(cx, cy + 6, lc["solved"], 24, TXT, 800, "middle", 'filter="url(#glow)"'))
    o.append(t(cx, cy + 22, "SOLVED", 8, DIM, 600, "middle", 'letter-spacing="2"'))
    for i, (lab, key, col) in enumerate((("EASY", "easy", CYAN), ("MEDIUM", "medium", PINK), ("HARD", "hard", VIOLET))):
        y = 96 + i * 30
        o.append(f'<rect x="176" y="{y-9}" width="9" height="9" rx="2" fill="{col}"/>')
        o.append(t(192, y, lab, 9, DIM, 600, extra='letter-spacing="1"'))
        o.append(t(278, y + 1, lc[key], 14, TXT, 800, "end"))
    o.append(f'<line x1="28" y1="204" x2="280" y2="204" stroke="{DIM}" stroke-opacity=".3"/>')
    o.append(t(28, 228, "CONTEST RATING", 9, DIM, 600, extra='letter-spacing="1"'))
    o.append(t(280, 229, f'{lc["rating"]:,}', 16, CYAN, 800, "end", 'filter="url(#glow)"'))
    o.append(t(28, 258, "GLOBAL RANK", 9, DIM, 600, extra='letter-spacing="1"'))
    o.append(t(280, 259, f'TOP {lc["top"]}%', 16, PINK, 800, "end", 'filter="url(#glow)"'))
    o.append(f'<rect x="28" y="280" width="252" height="6" rx="3" fill="#1a1238"/>'
             f'<rect x="28" y="280" width="0" height="6" rx="3" fill="url(#bar)"><animate attributeName="width" from="0" '
             f'to="{252*(1-lc["top"]/100):.0f}" dur="1.6s" fill="freeze"/></rect>')
    o.append(t(28, 306, "percentile standing among ranked contestants", 8, DIM))
    # ---- GitHub panel
    o.append(panel(306, 14, 280, 318, "GITHUB // @" + gh["user"]))
    for i, (lab, key) in enumerate((("REPOS", "repos"), ("FOLLOWERS", "followers"), ("STARS", "stars"))):
        x = 320 + i * 88
        o.append(f'<rect x="{x}" y="38" width="80" height="64" rx="6" fill="#120a2c" stroke="{CYAN}" stroke-opacity=".35"/>')
        o.append(t(x + 40, 72, gh[key], 22, TXT, 800, "middle", 'filter="url(#glow)"'))
        o.append(t(x + 40, 92, lab, 8, DIM, 600, "middle", 'letter-spacing="1"'))
    o.append(t(320, 132, "TOP LANGUAGES", 9, CYAN, 800, extra='letter-spacing="2"'))
    for i, lg in enumerate(gh["languages"][:3]):
        y = 152 + i * 38
        o.append(t(320, y, lg["name"], 11, TXT, 600))
        o.append(t(572, y, f'{lg["pct"]}%', 11, PINK, 800, "end"))
        o.append(f'<rect x="320" y="{y+8}" width="252" height="8" rx="4" fill="#1a1238"/>'
                 f'<rect x="320" y="{y+8}" width="0" height="8" rx="4" fill="url(#bar)"><animate attributeName="width" from="0" '
                 f'to="{252*lg["pct"]/100:.0f}" dur="{1.2+i*.3}s" fill="freeze"/></rect>')
    o.append(f'<line x1="320" y1="268" x2="572" y2="268" stroke="{DIM}" stroke-opacity=".3"/>')
    o.append(f'<circle cx="326" cy="289" r="4" fill="{GREEN}"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>')
    o.append(t(338, 293, "LAST ACTIVITY", 9, DIM, 600, extra='letter-spacing="1"'))
    o.append(t(572, 293, d.get("last_activity", "") or "n/a", 10, TXT, 600, "end"))
    o.append(t(320, 314, "public events, refreshed every 6h", 8, DIM))
    # ---- Contributions panel
    o.append(panel(598, 14, 288, 318, f"CONTRIBUTIONS // {WEEKS}W"))
    days = co.get("days") or []
    mx = max(days) if days else 0
    gx, gy, cs, gap = 612, 42, 10, 3
    for w in range(WEEKS):
        for dy in range(7):
            i = w * 7 + dy
            c = days[i] if i < len(days) else 0
            col, op = heat_color(c, mx)
            o.append(f'<rect x="{gx+w*(cs+gap)}" y="{gy+dy*(cs+gap)}" width="{cs}" height="{cs}" rx="2" fill="{col}" opacity="{op}">'
                     f'<animate attributeName="opacity" from="0" to="{op}" begin="{w*0.06:.2f}s" dur=".4s" fill="freeze"/></rect>')
    if not days:
        o.append(t(gx + 130, gy + 50, "awaiting first sync", 10, DIM, 600, "middle", 'letter-spacing="2"'))
    o.append(t(612, 150, "LESS", 8, DIM))
    for k, cc in enumerate(("#1a1238", "#5b1b63", "#a3219a", PINK, "#ff8af0")):
        o.append(f'<rect x="{640+k*14}" y="142" width="10" height="10" rx="2" fill="{cc}"/>')
    o.append(t(716, 150, "MORE", 8, DIM))
    for i, (lab, key, col) in enumerate((("CURRENT STREAK", "streak", PINK), ("LONGEST (1Y)", "longest", CYAN), ("TOTAL (1Y)", "total", VIOLET))):
        y = 192 + i * 44
        o.append(f'<rect x="612" y="{y-18}" width="260" height="36" rx="6" fill="#120a2c" stroke="{col}" stroke-opacity=".35"/>')
        o.append(t(626, y + 4, lab, 9, DIM, 600, extra='letter-spacing="1"'))
        o.append(t(858, y + 6, f'{co.get(key, 0)}' + ("d" if key != "total" else ""), 18, col, 800, "end", 'filter="url(#glow)"'))
    o.append(t(612, 322, "calendar needs GITHUB_TOKEN in the Action", 8, DIM))
    o.append('</svg>')
    return "\n".join(o)


def render_feed(items):
    sep = "   //   "
    text = sep.join(i.upper() for i in items) + sep
    cw = 7.3
    while len(text) * cw < 800:
        text += text
    w = round(len(text) * cw)
    reps = 2
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="44" viewBox="0 0 900 44" role="img" aria-label="Live activity ticker">',
         defs(), '<clipPath id="c"><rect x="0" y="0" width="900" height="44" rx="8"/></clipPath>',
         f'<rect width="900" height="44" rx="8" fill="{BG}"/><rect width="900" height="44" rx="8" fill="url(#scan)"/>',
         f'<rect x=".5" y=".5" width="899" height="43" rx="8" fill="none" stroke="url(#edge)" stroke-opacity=".6"/>',
         f'<rect x="0" y="0" width="112" height="44" rx="8" fill="#14082e"/>',
         f'<circle cx="20" cy="22" r="4" fill="{GREEN}"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle>',
         t(32, 26, "LIVE FEED", 10, CYAN, 800, extra='letter-spacing="2"'),
         '<g clip-path="url(#c)"><svg x="116" y="0" width="784" height="44"><g>',
         f'<animateTransform attributeName="transform" type="translate" from="0 0" to="-{w} 0" dur="{max(20, w // 60)}s" repeatCount="indefinite"/>']
    for k in range(reps):
        o.append(t(k * w, 27, text, 12, TXT, 600, extra=f'textLength="{len(text)*cw:.0f}" lengthAdjust="spacingAndGlyphs" xml:space="preserve"'))
    o.append('</g></svg></g></svg>')
    return "\n".join(o)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true")
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    root = a.out or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    if a.demo:
        d = demo_data()
    else:
        d = {"leetcode": fetch_leetcode(), "github": fetch_github(), "contributions": fetch_contributions()}
        feed, last = fetch_events()
        d["feed"] = feed or FALLBACK["feed"]
        d["last_activity"] = last or FALLBACK["last_activity"]
    d["feed"] = list(d["feed"]) + [f'LeetCode {d["leetcode"]["solved"]} solved',
                                   f'{d["github"]["repos"]} repos on GitHub']
    out = dict(d)
    out["updated"] = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    os.makedirs(os.path.join(root, "assets"), exist_ok=True)
    os.makedirs(os.path.join(root, "data"), exist_ok=True)
    with open(os.path.join(root, "assets", "live-stats.svg"), "w") as f:
        f.write(render_stats(d))
    with open(os.path.join(root, "assets", "live-feed.svg"), "w") as f:
        f.write(render_feed(d["feed"]))
    with open(os.path.join(root, "data", "profile.json"), "w") as f:
        json.dump(out, f, indent=2)
    print("wrote", os.path.normpath(root))


if __name__ == "__main__":
    main()
