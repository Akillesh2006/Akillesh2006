#!/usr/bin/env python3
"""Generate assets/live-stats.svg from live GitHub + LeetCode data.

Standard library only. Safe to run offline: every network call falls back to
the last known values in FALLBACK, so the workflow never breaks the profile.

Env vars:
  GH_USER   GitHub username        (default: Akillesh2006)
  LC_USER   LeetCode username      (default: Akilleshcit)
  GH_TOKEN  optional token to raise the GitHub API rate limit
"""
import json
import os
import sys
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

GH_USER = os.environ.get("GH_USER", "Akillesh2006")
LC_USER = os.environ.get("LC_USER", "Akilleshcit")
GH_TOKEN = os.environ.get("GH_TOKEN", "")

OUT = Path(__file__).resolve().parent.parent / "assets" / "live-stats.svg"

FALLBACK = {
    "repos": 19,
    "followers": 1,
    "stars": 0,
    "langs": [("TypeScript", 3), ("JavaScript", 3), ("Kotlin", 1), ("Java", 1)],
    "lc_total": 440,
    "lc_easy": 223,
    "lc_medium": 208,
    "lc_hard": 9,
}


def http_json(url, data=None, headers=None):
    req = urllib.request.Request(url, data=data, headers=headers or {})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.load(resp)


def fetch_github():
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "profile-kit"}
    if GH_TOKEN:
        headers["Authorization"] = f"Bearer {GH_TOKEN}"
    user = http_json(f"https://api.github.com/users/{GH_USER}", headers=headers)
    repos = http_json(
        f"https://api.github.com/users/{GH_USER}/repos?per_page=100&type=owner",
        headers=headers,
    )
    langs = Counter(r["language"] for r in repos if r.get("language") and not r.get("fork"))
    return {
        "repos": user["public_repos"],
        "followers": user["followers"],
        "stars": sum(r["stargazers_count"] for r in repos),
        "langs": langs.most_common(4),
    }


def fetch_leetcode():
    query = (
        "query($u:String!){matchedUser(username:$u){submitStatsGlobal{"
        "acSubmissionNum{difficulty count}}}}"
    )
    body = json.dumps({"query": query, "variables": {"u": LC_USER}}).encode()
    res = http_json(
        "https://leetcode.com/graphql",
        data=body,
        headers={"Content-Type": "application/json", "User-Agent": "profile-kit"},
    )
    rows = res["data"]["matchedUser"]["submitStatsGlobal"]["acSubmissionNum"]
    by = {r["difficulty"]: r["count"] for r in rows}
    return {
        "lc_total": by["All"],
        "lc_easy": by["Easy"],
        "lc_medium": by["Medium"],
        "lc_hard": by["Hard"],
    }


def collect():
    data = dict(FALLBACK)
    live = []
    for name, fn in (("github", fetch_github), ("leetcode", fetch_leetcode)):
        try:
            data.update(fn())
            live.append(name)
        except Exception as exc:  # network, rate limit, schema change
            print(f"[warn] {name} fetch failed, using fallback: {exc}", file=sys.stderr)
    data["live"] = live
    return data


def bar(x, y, label, value, total, color, width=200):
    frac = 0 if total == 0 else min(value / total, 1)
    filled = max(2, round(width * frac)) if value else 0
    return (
        f'<text x="{x}" y="{y}" class="lbl">{label}</text>'
        f'<rect x="{x + 70}" y="{y - 10}" width="{width}" height="10" rx="5" fill="#1e1b4b"/>'
        f'<rect x="{x + 70}" y="{y - 10}" width="{filled}" height="10" rx="5" fill="{color}">'
        f'<animate attributeName="width" from="0" to="{filled}" dur="1.2s" fill="freeze"/></rect>'
        f'<text x="{x + 282}" y="{y}" class="val">{value}</text>'
    )


def render(d):
    total = d["lc_total"] or 1
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    langs = d["langs"] or [("n/a", 0)]
    lang_total = sum(c for _, c in langs) or 1
    palette = ["#f0abfc", "#67e8f9", "#a78bfa", "#f9a8d4"]

    lang_bars = "".join(
        bar(360, 118 + i * 24, name, count, lang_total, palette[i % 4], width=150)
        for i, (name, count) in enumerate(langs)
    )
    status = "live" if len(d["live"]) == 2 else ("partial" if d["live"] else "cached")

    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="720" height="230" viewBox="0 0 720 230" role="img" aria-label="Live profile stats">
  <style>
    .t {{ font: 700 15px 'Fira Code', Consolas, monospace; fill: #f0abfc; }}
    .lbl {{ font: 12px 'Fira Code', Consolas, monospace; fill: #c4b5fd; }}
    .val {{ font: 700 12px 'Fira Code', Consolas, monospace; fill: #f5f3ff; }}
    .big {{ font: 700 26px 'Fira Code', Consolas, monospace; fill: #f5f3ff; }}
    .sm {{ font: 11px 'Fira Code', Consolas, monospace; fill: #818cf8; }}
  </style>
  <rect width="720" height="230" rx="14" fill="#020617" stroke="#312e81"/>
  <text x="24" y="30" class="t">LEETCODE · @{LC_USER}</text>
  <text x="24" y="66" class="big">{d["lc_total"]}</text>
  <text x="90" y="66" class="lbl">solved</text>
  {bar(24, 100, "Easy", d["lc_easy"], total, "#4ade80")}
  {bar(24, 124, "Medium", d["lc_medium"], total, "#facc15")}
  {bar(24, 148, "Hard", d["lc_hard"], total, "#f87171")}
  <text x="360" y="30" class="t">GITHUB · @{GH_USER}</text>
  <text x="360" y="66" class="big">{d["repos"]}</text>
  <text x="410" y="66" class="lbl">repos · {d["followers"]} followers · {d["stars"]} stars</text>
  {lang_bars}
  <line x1="24" y1="196" x2="696" y2="196" stroke="#312e81"/>
  <circle cx="30" cy="212" r="3.5" fill="#4ade80"><animate attributeName="opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
  <text x="42" y="216" class="sm">data: {status} · refreshed {stamp}</text>
</svg>
'''


def main():
    data = collect()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(render(data), encoding="utf-8")
    print(f"wrote {OUT} (sources live: {data['live'] or 'none, cached'})")


if __name__ == "__main__":
    main()
