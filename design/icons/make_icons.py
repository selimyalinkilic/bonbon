#!/usr/bin/env python3
"""Generates the Bonbon icon set: one SVG per icon, sprite.svg, icons.json.
Grid 24x24, stroke 2.5, round caps and joins, currentColor.
Optional pastel tint layer (class t) offset by 2px behind the outline, filled via --bb-icon-tint."""
import json, os, sys

OUT = sys.argv[1]
WITH_TINT = False  # plain line icons; the tint layer was dropped (set True to emit the optional fill layer again)
os.makedirs(os.path.join(OUT, "svg"), exist_ok=True)


def circ(cx, cy, r):
    return f"M{cx - r} {cy}a{r} {r} 0 1 0 {2 * r} 0a{r} {r} 0 1 0 -{2 * r} 0z"


C9 = circ(12, 12, 9)

# name: (category, tags, stroke paths, tint paths)
ICONS = {
    # interface
    "check": ("interface", "tick done ok", ["M5 12.5l4.5 4.5L19 7"], []),
    "plus": ("interface", "add new", ["M12 5v14M5 12h14"], []),
    "minus": ("interface", "remove less", ["M5 12h14"], []),
    "close": ("interface", "x cancel dismiss", ["M6 6l12 12M18 6L6 18"], []),
    "menu": ("interface", "hamburger navigation", ["M4 7h16M4 12h16M4 17h16"], []),
    "more": ("interface", "dots ellipsis", ["M6 12h.01M12 12h.01M18 12h.01"], []),
    "search": ("interface", "find magnifier", [circ(11, 11, 6), "M16 16l4 4"], [circ(11, 11, 6)]),
    "settings": ("interface", "preferences slider", ["M4 7h9M17 7h3M4 17h3M11 17h9", circ(15, 7, 2), circ(9, 17, 2)], [circ(15, 7, 2), circ(9, 17, 2)]),
    "filter": ("interface", "funnel narrow", ["M4 5h16l-6 7.5V19l-4 1.5v-8L4 5z"], ["M4 5h16l-6 7.5V19l-4 1.5v-8L4 5z"]),
    "eye": ("interface", "show visible", ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", circ(12, 12, 3)], ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"]),
    "eye-off": ("interface", "hide hidden", ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z", circ(12, 12, 3), "M4 4l16 16"], []),
    "lock": ("interface", "security private", ["M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z", "M8 11V8a4 4 0 0 1 8 0v3", "M12 14.5v2"], ["M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z"]),
    "link": ("interface", "chain url", ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"], []),
    "external-link": ("interface", "open new tab", ["M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"], []),
    "loader": ("interface", "loading spinner", ["M12 3a9 9 0 1 0 9 9"], []),
    "sparkle": ("interface", "shine celebrate", ["M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z", "M19 16v4M17 18h4"], ["M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7z"]),
    "sun": ("interface", "light theme", [circ(12, 12, 4), "M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"], [circ(12, 12, 4)]),
    "moon": ("interface", "dark theme night", ["M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"], ["M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"]),
    # arrows
    "chevron-down": ("arrows", "arrow expand", ["M6 9l6 6 6-6"], []),
    "chevron-up": ("arrows", "arrow collapse", ["M6 15l6-6 6 6"], []),
    "chevron-left": ("arrows", "arrow back", ["M15 6l-6 6 6 6"], []),
    "chevron-right": ("arrows", "arrow forward", ["M9 6l6 6-6 6"], []),
    "arrow-up": ("arrows", "up", ["M12 19V5M6 11l6-6 6 6"], []),
    "arrow-down": ("arrows", "down", ["M12 5v14M6 13l6 6 6-6"], []),
    "arrow-left": ("arrows", "left back", ["M19 12H5M11 6l-6 6 6 6"], []),
    "arrow-right": ("arrows", "right forward", ["M5 12h14M13 6l6 6-6 6"], []),
    "download": ("arrows", "save get", ["M12 4v11M7 11l5 5 5-5M5 20h14"], []),
    "upload": ("arrows", "send file", ["M12 16V5M7 9l5-5 5 5M5 20h14"], []),
    # status
    "info": ("status", "information about", [C9, "M12 11v5M12 7.5h.01"], [C9]),
    "alert": ("status", "warning caution", ["M12 4L3 19h18L12 4z", "M12 10v4M12 16.5h.01"], ["M12 4L3 19h18L12 4z"]),
    "circle-check": ("status", "success complete", [C9, "M8 12.5l2.7 2.7L16 9.5"], [C9]),
    "circle-x": ("status", "error failed", [C9, "M9 9l6 6M15 9l-6 6"], [C9]),
    "clock": ("status", "time hour", [C9, "M12 7v5l3 2"], [C9]),
    # communication
    "bell": ("communication", "notification ring", ["M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z", "M10 20a2 2 0 0 0 4 0"], ["M6 10a6 6 0 0 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10z"]),
    "mail": ("communication", "email letter", ["M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z", "M4 8l8 6 8-6"], ["M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z"]),
    "send": ("communication", "paper plane", ["M20.5 3.5L3.5 10l6.5 4 4 6.5 6.5-17z", "M20.5 3.5L10 14"], ["M20.5 3.5L3.5 10l6.5 4 4 6.5 6.5-17z"]),
    "inbox": ("communication", "incoming tray", ["M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z", "M3 13h5l1.5 2.5h5L16 13h5"], ["M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"]),
    "chat": ("communication", "message comment talk", ["M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"], ["M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"]),
    # objects
    "user": ("objects", "person profile account", [circ(12, 8, 4), "M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"], [circ(12, 8, 4)]),
    "home": ("objects", "house start", ["M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8z", "M10 20v-5h4v5"], ["M4 11l8-7 8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8z"]),
    "heart": ("objects", "like favorite", ["M12 20s-7.5-4.6-8.9-9.4C2.2 7.5 4 5 6.7 5c1.9 0 3.5 1 5.3 3 1.8-2 3.4-3 5.3-3 2.7 0 4.5 2.5 3.6 5.6C19.5 15.4 12 20 12 20z"], ["M12 20s-7.5-4.6-8.9-9.4C2.2 7.5 4 5 6.7 5c1.9 0 3.5 1 5.3 3 1.8-2 3.4-3 5.3-3 2.7 0 4.5 2.5 3.6 5.6C19.5 15.4 12 20 12 20z"]),
    "star": ("objects", "favorite rating", ["M12 3.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1-5.4-3 -5.4 3 1.2-6.1-4.5-4.2 6.1-.7L12 3.5z"], ["M12 3.5l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1-5.4-3 -5.4 3 1.2-6.1-4.5-4.2 6.1-.7L12 3.5z"]),
    "bookmark": ("objects", "save read later", ["M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"], ["M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"]),
    "trash": ("objects", "delete bin", ["M5 7h14", "M10 7V4.5h4V7", "M6.5 7l1 12a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5l1-12", "M10 11v6M14 11v6"], ["M6.5 7h11l-1 12a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 19l-1-12z"]),
    "edit": ("objects", "pencil write", ["M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5 4 20z", "M14.5 6l3.5 3.5"], ["M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5 4 20z"]),
    "copy": ("objects", "duplicate clipboard", ["M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z", "M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"], ["M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"]),
    "calendar": ("objects", "date day", ["M6 5.5h12a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2z", "M4 10h16", "M8 3.5v4M16 3.5v4"], ["M6 5.5h12a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2z"]),
}

# draw-on: icons whose last stroke path gets pathLength=1 so CSS can animate the checkmark
DRAW = {"check": "all", "circle-check": "last"}

ATTRS = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"'


def inner(name):
    cat, tags, strokes, tints = ICONS[name]
    parts = []
    if WITH_TINT and tints:
        t = "".join(f'<path d="{d}"/>' for d in tints)
        parts.append(f'<g class="t" stroke="none" style="fill:var(--bb-icon-tint,none)">{t}</g>')
    for i, d in enumerate(strokes):
        pl = ""
        mode = DRAW.get(name)
        if mode == "all" or (mode == "last" and i == len(strokes) - 1):
            pl = ' pathLength="1"'
        parts.append(f'<path d="{d}"{pl}/>')
    return "".join(parts)


for name in ICONS:
    with open(os.path.join(OUT, "svg", f"{name}.svg"), "w") as f:
        f.write(f'<svg {ATTRS} aria-hidden="true">{inner(name)}</svg>\n')

with open(os.path.join(OUT, "sprite.svg"), "w") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n')
    for name in ICONS:
        f.write(f'<symbol id="bb-icon-{name}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">{inner(name)}</g></symbol>\n')
    f.write("</svg>\n")

meta = [{"name": n, "category": ICONS[n][0], "tags": ICONS[n][1].split(), "tint": WITH_TINT and bool(ICONS[n][3])} for n in ICONS]
with open(os.path.join(OUT, "icons.json"), "w") as f:
    json.dump({"grid": 24, "strokeWidth": 2.5, "count": len(meta), "icons": meta}, f, ensure_ascii=False, indent=1)

print(len(ICONS), "icons")
