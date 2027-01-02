"""Writes story.json for "There's an Ocean in My Kitchen" (9:16), episode 2. Same world and helpers as projects/doors.
usage: .venv/bin/python projects/ocean/make_story.py   (run from the studio folder)"""
import os, json
HERE = os.path.dirname(os.path.abspath(__file__))
base = open(os.path.join(HERE, "..", "doors", "make_story.py"), encoding="utf-8").read()
exec(base[:base.index("exec(open(")].replace("json.dumps(SCENES[scene])", "json.dumps(SCENES[scene])"), globals())      # light, sets, cameras, props: see there
N_END = len(W) - 1

# ---------------------------------------------------------------- new places
SAND = {"dark": "#d2a860", "light": "#f2d698", "straw": "#fbe8b8"}
SEADAY = {"sky": SKY("#4a8ee0", "#bfe2f8", "#e6f4fb"), "fog": {"color": "#cfe6f4", "density": 0.004}, "lights": L("#e2ecff", "#7aa0a8", 1.0, "#fff0d4", 3.0, (0.5, 0.6, 0.65))}
DRY = {"sky": SKY("#5aa0e6", "#ffe8bc", "#fff0cf", 0.25), "fog": {"color": "#f6e2b4", "density": 0.005}, "lights": L("#eaf0ff", "#c09a60", 1.0, "#ffeecb", 3.0, (0.5, 0.62, 0.6))}
DEEP = {"sky": SKY("#2f9ac0", "#1a6a98", "#1a6a98", 0), "fog": {"color": "#1f7ea8", "density": 0.03}, "lights": L("#b4f0fa", "#4a98b0", 1.9, "#e4fdff", 2.4, (0.2, 0.55, 0.8)), "post": POST(0.3, 1, 1.08, (0.94, 1.02, 1.05))}
IN_WET = {"lights": L("#dcecf0", "#6fa0b0", 1.5, "#ffe9c8", 2.5, (-0.55, 0.6, 0.6))}
SCENES["kitchenW"] = {**SCENES["kitchen"], "lookOverrides": IN_WET}
SCENES["town"] = dict(set="nightField", setParams={"houses": OFF, "ground": SAND}, look="DAY_SUN", lookOverrides=SEADAY, shadow={"focus": [0, 4, -4], "extent": 34})
SCENES["bed"] = dict(set="nightField", setParams={"houses": OFF, "ground": SAND}, look="DAY_SUN", lookOverrides=DRY, shadow={"focus": [0, 0, -4], "extent": 30})
SCENES["deep"] = dict(set="nightField", setParams={"houses": OFF, "ground": {"dark": "#4a8a90", "light": "#8ac8c0", "straw": "#b0e0d0"}}, look="DAY_SUN", lookOverrides=DEEP, shadow={"focus": [0, 0, -2], "extent": 24})

# ---------------------------------------------------------------- water and things on it
def sea(y=3.2, level=None, opacity=0.86, waves=0.12, size=(70, 70), pos=(0, 0), **kw):
    return {"type": "water", "size": list(size), "pos": [pos[0], 0 if level else y, pos[1]], "opacity": opacity, "waves": waves, "deep": "#2f9fc0", "light": "#6fd0dc", **({"level": level} if level else {}), **kw}
def bob(y, amp=0.14, period=46, phase=0.0, n=150):
    """lift keys that ride the same wave as a `float` effect with the same amp, period and phase"""
    out = [{"f": -60, "v": y}]; k = -2
    while True:
        t = period * (0.25 - phase + k / 2)
        if t > n: return out
        if t > -60: out.append({"f": round(t, 2), "v": round(y + amp * (1 if k % 2 == 0 else -1), 3), "ease": "sine"})
        k += 1
def fl(of, pos, yaw=0, **kw): return {"type": "float", "of": of if isinstance(of, list) else [of], "pos": list(pos), "yaw": yaw, **kw}
def fish(**kw): return {"type": "fish", **kw}
def leap(a, b, h, f0, f1, size=1, color=None, every=None): return fish(size=size, jump={"from": a, "to": b, "height": h, "f0": f0, "f1": f1, **({"every": every} if every else {})}, **({"color": color} if color else {}))
def spray(pos, dir, **kw): return {"type": "spray", "pos": list(pos), "dir": list(dir), **kw}
def splash(pos, at, n=60, speed=0.3, size=0.17, **kw): return spray(pos, (0, 1, 0), burst=at if isinstance(at, list) else [at], n=n, speed=speed, spread=0.55, life=24, gravity=0.036, size=size, **kw)
def torrent(pos, yaw=0, **kw): return {"type": "torrent", "pos": list(pos), "yaw": yaw, **kw}
# a kitchen table, legs up: the raft
RAFT = props(B((0, 0, 0), (6.6, 0.4, 4.4), "#c8a468"), B((0, -0.25, 0), (5.8, 0.3, 3.6), "#a8844c"), *[B((x, 1.35, z), (0.45, 2.4, 0.45), "#b8925a") for x in (-2.9, 2.9) for z in (-1.8, 1.8)])
CHAIR = props(B((0, 0, 0), (2.2, 0.22, 2.2), "#d8503e"), B((0, 1.5, -1.0), (2.2, 2.2, 0.2), "#d8503e"), *[B((x, -0.9, z), (0.25, 1.8, 0.25), "#a83a2c") for x in (-0.9, 0.9) for z in (-0.9, 0.9)])
POT = props(C((0, 0, 0), 1.5, 2.0, "#8a98a4"), C((0, 1.02, 0), 1.62, 0.18, "#b4c0ca"), B((1.9, 0.6, 0), (0.9, 0.25, 0.5), "#5a6670"), B((-1.9, 0.6, 0), (0.9, 0.25, 0.5), "#5a6670"))
TUB = props(B((0, 0, 1.35), (5.2, 2.0, 0.35), "#f8f6f0"), B((0, 0, -1.35), (5.2, 2.0, 0.35), "#f8f6f0"), B((2.45, 0, 0), (0.35, 2.0, 3.0), "#f8f6f0"), B((-2.45, 0, 0), (0.35, 2.0, 3.0), "#f8f6f0"), B((0, -0.8, 0), (5.0, 0.3, 2.6), "#e0dcd4"), B((0, 1.05, 1.35), (5.5, 0.2, 0.6), "#ffffff"), C((2.1, 1.6, 0), 0.14, 1.2, "#e0b040"))
def house(x, z, y=1.4, w=14, d=11, roof=5, color="#d6c3a2", rc="#c05a44", yaw=0, **kw): return {"type": "house", "pos": [x, y, z], "size": [w, d], "roof": roof, "color": color, "roofColor": rc, "yaw": yaw, **kw}
seat = lambda y: round(y - 1.5, 3)
def ridge(x, z, y, n, w=9, pal="fire", seed=1, **kw): return crowd([x - w / 2, z, x + w / 2, z + 0.1], n, pal, 0, 0, seed, y=y + 0.45, sit=1, **kw)
SB = lambda **kw: {"type": "seabed", **kw}

exec(open(os.path.join(HERE, "shots.py"), encoding="utf-8").read())

for i, s in enumerate(shots):                                   # every face stays alive: a second expression half-way through
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else N_END
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR: a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})
story = {"width": 720, "height": 1280, "audio": "audio/ocean.wav", "names": ["Bram"], "sfx": [], "endHoldFrames": 34, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w", encoding="utf-8"), indent=1)
print(f"{len(shots)} shots -> story.json; mean shot {W[-1]['end'] / len(shots):.2f} s")
