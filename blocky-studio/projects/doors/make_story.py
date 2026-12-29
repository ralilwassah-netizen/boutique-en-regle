"""Writes story.json for 'Doors Open Somewhere New' (9:16). Shots are listed in order with the word index they start on.
usage: .venv/bin/python projects/doors/make_story.py   (run from the studio folder)"""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]
fr = lambda i: round(W[i]["t"] * 30)
shots = []; CUE = [0]
def at(i): CUE[0] = i; return i
f = lambda i: fr(i) - fr(CUE[0])                      # word index -> local frame of the shot being written

# ---------------------------------------------------------------- light
SKY = lambda top, hor, haze, cover=0.36, light="#ffffff", dark="#aebcd8", h=0.06: {"top": top, "horizon": hor, "gradientHeight": 0.5, "haze": haze, "hazeHeight": h, "cloudLight": light, "cloudDark": dark, "cloudCover": cover, "cloudScale": 1.3, "cloudSeed": 5}
L = lambda hs, hg, hi, kc, ki, d: {"hemi": {"sky": hs, "ground": hg, "intensity": hi}, "key": {"color": kc, "intensity": ki, "from": list(d), "shadow": True}}
POST = lambda bloom=0.25, exp=1, sat=1.05, gain=(1, 1, 1), thr=0.92: {"toneMapping": "none", "exposure": exp, "bloom": {"strength": bloom, "radius": 0.7, "threshold": thr}, "ao": {"radius": 1.3, "intensity": 1}, "grade": {"saturation": sat, "contrast": 1.0, "lift": [0, 0, 0], "gain": list(gain), "gamma": 1, "vignette": 0}}
BLUE = SKY("#4f86d8", "#b4d2f4", "#e2edf9")
DAY = {"sky": BLUE, "fog": {"color": "#cfdcf2", "density": 0.0034}, "lights": L("#dfe6ff", "#9a948c", 0.95, "#fff0d8", 3.2, (0.55, 0.62, 0.6))}
DAWN = {"sky": SKY("#2c3568", "#d98f9a", "#eab0a0", 0.45, "#f0b8b0", "#5a5080", 0.08), "fog": {"color": "#7a6890", "density": 0.005}, "lights": L("#9a96cc", "#4a3c50", 1.15, "#ffc4a8", 1.7, (0.4, 0.45, 0.8))}
NIGHT = {"sky": SKY("#070914", "#1a2038", "#1a2038", 0.2, "#2a3454", "#0c1020"), "fog": {"color": "#141a30", "density": 0.007}, "lights": L("#6a7ab0", "#23243a", 1.1, "#ffe2b8", 2.0, (0.3, 0.5, 0.8)), "post": POST(0.3)}
NIGHT_S = {**NIGHT, "lights": L("#7a8ac0", "#2a2c44", 1.25, "#dfe4ff", 1.7, (0.35, 0.55, 0.75))}   # the town without its morning
IN = {"lights": L("#e6ddd2", "#8a7a6a", 1.55, "#ffe6c0", 2.5, (-0.55, 0.6, 0.6))}
IN_WARM = {"lights": L("#eedcc4", "#8a6c54", 1.4, "#ffdcae", 2.5, (-0.5, 0.5, 0.65)), "post": POST(0.22, 1, 1.0, (1.01, 1.0, 0.97))}
GSKY = SKY("#5b92dc", "#ffd694", "#ffe6b4", 0.42, "#fff2d8", "#e0a878", 0.09)
GOLD = {"sky": GSKY, "fog": {"color": "#f4d4a0", "density": 0.0036}, "lights": L("#ffe6cc", "#a07850", 1.0, "#ffd89c", 3.0, (0.45, 0.45, 0.7)), "post": POST(0.32, 1, 1.08, (1.03, 1.0, 0.94))}
FIELD_G = {"dark": "#1c1a24", "light": "#4a4450", "straw": "#6a6270"}                          # bare cold soil
FIELD_GOLD = {"dark": "#9a7434", "light": "#e0b458", "straw": "#ffe08a"}
OFF = {"count": 0}
VILLAGE = {"bowls": None, "kerb": None, "houses": {"wall": "#d6c3a2", "wallDark": "#a8906c", "roofColor": "#c05a44", "roofDark": "#8e3c30", "window": "#4a5a70", "sides": ["left", "right"], "x": 9.5, "rightX": 9.5, "rightZ0": 2, "gap": 2.5}}
CASTLE_IN = {}

NO_MIST = {"mist": {"color": "#d4dcee", "puffs": []}}
SCENES = {
    "lane":   dict(set="fireStreet", setParams=VILLAGE, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -10], "extent": 40}),
    "laneD":  dict(set="fireStreet", setParams=VILLAGE, look="DAY_SUN", lookOverrides=DAWN, shadow={"focus": [0, 0, -10], "extent": 40}),
    "laneN":  dict(set="fireStreet", setParams={**VILLAGE, "houses": {**VILLAGE["houses"], "lit": 0.8, "windowLit": "#ffcf86"}}, look="NIGHT_EMBER", lookOverrides=NIGHT_S, shadow={"focus": [0, 0, -10], "extent": 40}),
    "laneG":  dict(set="fireStreet", setParams=VILLAGE, look="DAY_SUN", lookOverrides=GOLD, shadow={"focus": [0, 0, -10], "extent": 40}),
    "canal":  dict(set="waterStreet", setParams={"kerb": None, "houses": {"x": 13, "gap": 3}, "ground": {"stone": "#94b86c", "stoneDark": "#80a45c", "gap": "#7a9c56"}}, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -6], "extent": 34}),
    "kitchen": dict(set="kitchen", setParams={"chairs": [], "table": None}, look="INTERIOR_NEUTRAL", lookOverrides=IN, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "home":   dict(set="kitchen", setParams={"chairs": [], "table": None, "wall": "#dccfb4", "wallDark": "#c4b492", "tile": "#7fa89c", "tileDark": "#5f8a7e", "stoneBand": None, "floor": "#c89a68", "floorDark": "#a87c50"}, look="INTERIOR_NEUTRAL", lookOverrides=IN_WARM, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "hall":   dict(set="nightField", setParams={"houses": OFF}, look="INTERIOR_NEUTRAL", lookOverrides=IN, shadow={"focus": [0, 3, 2], "extent": 18}),
    "castle": dict(set="fireCourtyard", setParams={"stone": "#e0b09c", "stoneDark": "#ac7866", "mortar": "#8a6256", "floor": "#b8988a", "floorDark": "#8a6e60"}, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -8], "extent": 40}),
    "volcano": dict(set="volcano", setParams={"erupt": True}, look="DAY_SUN", lookOverrides={**DAY, "sky": SKY("#6a5a78", "#f0a878", "#f4b088", 0.5, "#e8b8a0", "#5a4858"), "fog": {"color": "#d8a088", "density": 0.0016}}, shadow={"focus": [0, 0, 2], "extent": 16}),
    "plaza":  dict(set="tabletPlaza", setParams={"sign": {"x": -9.55, "y": -80, "z": -18, "w": 4, "h": 7, "panel": "#786a92", "trim": "#847690", "glyph": "#8f8068", "yaw": 0}}, look="DAY_COOL", lookOverrides={"sky": BLUE, "lights": L("#dfe6ff", "#9a948c", 1.0, "#fff0d8", 2.8, (0.5, 0.62, 0.62))}, shadow={"focus": [0, 0, -4], "extent": 26}),
    "plazaN": dict(set="tabletPlaza", setParams={"sign": {"x": -9.55, "y": -80, "z": -18, "w": 4, "h": 7, "panel": "#786a92", "trim": "#847690", "glyph": "#8f8068", "yaw": 0}}, look="NIGHT_EMBER", lookOverrides=NIGHT_S, shadow={"focus": [0, 0, -4], "extent": 26}, mist=0),
    "field":  dict(set="nightField", setParams={"houses": OFF, "ground": FIELD_G}, look="NIGHT_EMBER", lookOverrides=NIGHT, shadow={"focus": [0, 0, -8], "extent": 34}),
    "fieldTown": dict(set="nightField", setParams={"houses": {"z": -120, "lit": 0.6, "roof": "#6a3a30"}, "ground": FIELD_G}, look="NIGHT_EMBER", lookOverrides={**NIGHT, "fog": {"color": "#141a30", "density": 0.004}}, shadow={"focus": [0, 0, -8], "extent": 34}),
    "fieldG": dict(set="nightField", setParams={"houses": OFF, "ground": FIELD_GOLD}, look="DAY_SUN", lookOverrides=GOLD, shadow={"focus": [0, 0, -8], "extent": 34}),
    "aerial": dict(set="aerialKingdoms", setParams={}, look="DAY_SUN", lookOverrides={}, shadow={"focus": [0, 0, -600], "extent": 700}),
}

# ---------------------------------------------------------------- people, cameras
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), **kw):
    """faces/clips: (name, word) or (name, None) = already held when the shot starts"""
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}), "faces": [{"f": 0, "v": face}] + [{"word": w, "v": v} for v, w in faces]}
    if clips: a["clips"] = [{"clip": c, "at": -20} if w is None else {"clip": c, "word": w} for c, w in clips]
    if "look" in kw: kw["look"] = [round(kw["look"][0] * 0.07, 3), round(-kw["look"][1] * 0.06, 3)]     # (right, up), -1..1
    a.update(kw); return a
PAIR = {"neutralTalk": "eyesClosedTalk", "bigHappy": "laugh", "laugh": "bigHappy", "worried": "nervous", "nervous": "worried", "blank": "worried", "deadpan": "blank", "smug": "happyArcs",
        "dotSmile": "happyArcs", "happyArcs": "dotSmile", "angryFrown": "angryTalk", "angryTalk": "angryFrown", "hollowShock": "blank", "grittedAngry": "angryTalk", "disgust": "deadpan"}
def cam(target, frm, push=0.14, whip=None, shake=None, fov=47, rise=0, pan=None, to=None, drift=0.6):
    t, p0 = list(target), list(frm); near = math.dist(p0, t) < 8.8
    p1 = list(to) if to else [p0[i] + (t[i] - p0[i]) * (min(push, 0.06) if near else push) for i in range(3)]; p1[1] += rise
    if not to: p1[0] += drift * (0.5 if near else 1) * (-1 if len(shots) % 2 else 1)              # a little sideways drift, alternating
    keys = [{"f": -1, "pos": p0, "target": [t[0] + whip, t[1], t[2]]}, {"f": 4, "pos": p0, "target": t, "ease": "easeOutCubic"}] if whip else [{"u": 0, "pos": p0, "target": t}]
    keys.append({"u": 1, "pos": p1, "target": list(pan) if pan else t, "ease": "linear" if not to else "easeInOutSine"})
    return {"fov": fov, "keys": keys, **({"shake": shake} if shake else {})}
# 9:16: the frame is 0.49 x distance wide. Faces sit just above the middle, the caption crosses the chest or the ground
def med(x, z, side=2.4, dist=11, h=4.4, ty=3.7, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def close(x, z, side=1.4, dist=7.4, h=4.7, ty=4.15, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def two(x, z, side=3.0, dist=14.5, h=4.8, ty=3.6, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
def wide(x, z, side=5, dist=26, h=8, ty=5, **kw): return cam([x, ty, z], [x + side, h, z + dist], **kw)
IMPACT = lambda k=0, n=10, a=0.5: [{"f0": k, "f1": k + n, "ampDeg": [a, a], "mode": "alt", "decay": 0.75}]
RUMBLE = lambda k=0, n=60, a=0.35: [{"f0": k, "f1": k + n, "ampDeg": [0.04, a], "mode": "alt", "bursts": 2}]

# ---------------------------------------------------------------- things
COL = ["#c8453a", "#3a7fb0", "#e0a83a", "#4f9a5a", "#8a5aa8", "#d8703a", "#2f9a92", "#b84a7a"]
def door(x, z, yaw=0, color="#8a5a34", through=None, open=0, **kw): return {"type": "door", "pos": [x, 0, z], "yaw": yaw, "color": color, "open": open, **({"through": through} if through else {}), **kw}
PICS = ["beach", "space", "jungle", "castle", "snow", "volcano"]
def lane_doors(open=0, through="mix", gain=1, n=6, z0=-3, step=9, light=0, delay=0):
    """a door in every house front, both sides of the lane; open = degrees, keys, or a function of the door's number"""
    out = []
    for i in range(n):
        for s in (-1, 1):
            k = i * 2 + (s > 0); o = open(k) if callable(open) else open
            out.append(door(s * 8.9, z0 - i * step - (2 if s > 0 else 0), -s * 90, COL[(k * 3) % 8], PICS[k % 6] if through == "mix" else through, o, depth=3.4, gain=gain, hinge="right" if s < 0 else "left", size=[3.6, 6.8],
                            **({"light": [[0, light], [1, light]] if not callable(open) else [[q[0], light * min(1, q[1] / 60)] for q in o]} if light and k < 5 else {})))
    return out
def room(label=None, color="#c8453a", through=None, open=0, wall="#d8c8a8", stripe=None, x=0, z=0, **kw):
    return door(x, z, 0, color, through, open, wall={"width": 34, "height": 20, "color": wall, "floor": "#a87f56", "depth": 30, **({"stripe": stripe} if stripe else {})}, **({"label": label} if label else {}), **kw)
GZ = -16
def giant(open=-2.5, light=11, glow=0.35, rays=0, picture="sunrise", gain=1.5, sun=False, **kw):
    """the biggest door in the world: keys of the opening angle (negative = pushed away from us), warm light through the gap"""
    v = [{"type": "door", "pos": [0, 0, GZ], "size": [17, 24], "big": True, "color": "#8a5f3a", "frame": "#5e4028", "knob": "#ffc84a", "open": open, "through": picture, "back": 24, "gain": gain, "ease": "easeInOutSine", **kw},
         {"type": "glow", "pos": [-0.7, 9.2, GZ - 17] if sun else [8.2, 10, GZ - 1.5], "size": 22, "gain": glow, "color": "#ffb75a"}, {"type": "lamp", "pos": [10.5, 11, GZ + 5], "gain": light, "color": "#ffd2a0", "decay": 0.8}]
    if rays: v.append({"type": "rays", "pos": [-0.7, 9.2, GZ - 1] if sun else [6.5, 11, GZ - 1], "length": 46, "gain": rays, "count": 16})
    return v
def item(name, x, y, z, **kw): return {"type": "item", "name": name, "pos": [x, y, z], **kw}
def props(*it): return {"type": "props", "items": list(it)}
B = lambda pos, size, color, **kw: {"shape": "box", "pos": list(pos), "size": list(size), "color": color, **kw}
C = lambda pos, r, h, color, **kw: {"shape": "cyl", "pos": list(pos), "size": [r, h], "color": color, **kw}
KITCHEN = props(B((-5, 1.5, -9.4), (15, 3, 2.4), "#f0ece2"), B((-5, 3.1, -9.4), (15.4, 0.25, 2.7), "#8a5f3e"), B((-9, 1.6, -8.1), (2.6, 2.2, 0.1), "#3a7fb0"), B((-5.6, 1.6, -8.1), (2.6, 2.2, 0.1), "#3a7fb0"), B((-2.2, 1.6, -8.1), (2.6, 2.2, 0.1), "#3a7fb0"),
                B((-5, 6.2, -10.2), (9, 0.25, 1.4), "#8a5f3e"), C((-8.4, 6.9, -10.2), 0.45, 1.1, "#c8453a"), C((-7.0, 6.8, -10.2), 0.4, 0.9, "#e0a83a"), C((-5.7, 6.9, -10.2), 0.45, 1.1, "#4f9a5a"), C((-4.2, 6.8, -10.2), 0.4, 0.9, "#8a5aa8"), C((-2.6, 6.9, -10.2), 0.45, 1.1, "#d8703a"),
                C((-7.4, 3.7, -9.4), 0.7, 1.0, "#8a949c"), C((-3, 3.5, -9.2), 0.45, 0.6, "#f0c84a"), B((-4, 0.04, -3.5), (9, 0.08, 6), "#b84a4a"), B((-4, 0.06, -3.5), (8, 0.08, 5), "#e8c890"))
HOME = [{"type": "couch", "pos": [-4, 0, -8], "color": "#c8503e"}, props(B((-4, 0.04, -4), (11, 0.08, 7), "#3a7f8c"), B((-4, 0.06, -4), (9.6, 0.08, 5.8), "#e8d0a0"), C((1.9, 2.6, -8.6), 0.1, 5.2, "#6a4a30"), C((1.9, 5.6, -8.6), 1.0, 1.4, "#ffe2a0", glow=0.9),
        B((-7.4, 8.0, -10.6), (2.6, 2.0, 0.15), "#8a5f3e"), B((-7.4, 8.0, -10.5), (2.2, 1.6, 0.1), "#6fb8ee"), B((-3.6, 8.3, -10.6), (1.8, 2.4, 0.15), "#8a5f3e"), B((-3.6, 8.3, -10.5), (1.4, 2.0, 0.1), "#f0c84a"))]
HOME7 = [{**HOME[0], "pos": [-6.6, 0, -8]}, props(B((-2, 0.04, -4), (11, 0.08, 7), "#3a7f8c"), B((-2, 0.06, -4), (9.6, 0.08, 5.8), "#e8d0a0"), B((-3.6, 8.3, -10.6), (1.8, 2.4, 0.15), "#8a5f3e"), B((-3.6, 8.3, -10.5), (1.4, 2.0, 0.1), "#f0c84a"))]
TEARS = lambda x0, z0: props(*[B((x0 + s * 0.34, y, z0 + 0.72), (0.13, 0.3, 0.08), "#8fd4ff", glow=0.5) for s in (-1, 1) for y in (4.32, 3.95)], *[B((x0 + s * x, y, z0 + 0.5), (0.16, 0.16, 0.16), "#8fd4ff", glow=0.5) for s in (-1, 1) for x, y in ((0.95, 4.7), (1.25, 4.4), (1.45, 4.0))])
OPEN = dict(sun=True, gain=0.92, light=12, glow=0.22, rays=0.1)                                           # the door wide open: the sunrise itself is seen
def sides(n, z0, z1, x=9.5, gap=3.6, **kw): return [crowd([-x, z0, -gap, z1], n, "fire", kw.get("facing", 0), kw.get("cheer", 0), 5), crowd([gap, z0, x, z1], n, "water", kw.get("facing", 0), kw.get("cheer", 0), 9)]
def crowd(area, n, pal="fire", facing=0, cheer=0.0, seed=1, **kw): return {"palette": pal, "count": n, "area": area, "facing": facing, "cheer": cheer, "spears": 0, "seed": seed, **kw}
def folk(z0=-46, z1=-7, n=20, facing=0, x=7.0, cheer=0.0, seed=1, **kw): return [crowd([-x, z0, x, z1], n, "fire", facing, cheer, seed, **kw), crowd([-x, z0, x, z1], n, "water", facing, cheer, seed + 7, **kw)]

def S(id, cue, scene, actors, camera, vfx=(), crowds=(), sfx=(), **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    if sc.pop("mist", 1) == 0: sc["setParams"].update(NO_MIST)
    vfx, crowds = [[v] if isinstance(v, dict) else v for v in (vfx, crowds)]
    s = {"id": id, "cue": cue, **sc, "actors": list(actors), "camera": camera, "vfx": [x for v in vfx for x in (v if isinstance(v, list) else [v])], "crowds": [x for v in crowds for x in (v if isinstance(v, list) else [v])], **({"sfx": list(sfx)} if sfx else {})}
    if scene in ("field", "fieldTown", "laneN", "plazaN"): s["vfx"].append({"type": "stars", "gain": 1.1})
    if scene.startswith("field"): s["vfx"].append({"type": "meadow", "clear": [[a["pos"][0], a["pos"][1], 0.8] for a in s["actors"] if "pos" in a] + [[k["pos"][0] + (camera["keys"][-1]["target"][0] - k["pos"][0]) * u, k["pos"][2] + (camera["keys"][-1]["target"][2] - k["pos"][2]) * u, 3.2] for k in camera["keys"] if k["pos"][1] < 2.5 for u in (0, 0.35, 0.7)], **({"colors": ["#c89a4a", "#b08038", "#dcb464"], "stone": "#a8845a"} if scene == "fieldG" else {}), **({"area": [-40, -112, 40, 26], "n": 1500} if scene == "fieldTown" else {})})
    s.update(kw); shots.append(s)
snd = lambda t, w=None, **kw: {"type": t, **({"word": w} if w is not None else {"at": 0}), **kw}

exec(open(os.path.join(HERE, "shots.py"), encoding="utf-8").read())

# doors, steps and night wind (made by scripts/synth_sfx.py). The narrator says the creak never came on the dark morning: no creak there.
DOORS = {"hook": [snd("creak_small", gain=-5)], "bathroom": [snd("creak_small", 12, gain=-5)], "trying": [snd("creak_small", gain=-6)], "trying2": [snd("creak_small", gain=-8)],
         "shut": [snd("door_shut", 50)], "giantcreak": [snd("creak_big", 68, lead=0.35, gain=3)], "everymorning": [snd("creak_big", 293, gain=-7)], "creak": [snd("creak_big", 330, lead=0.15, gain=4)],
         "footsteps": [snd("footsteps", gain=3)], "push2": [snd("creak_big", 373, gain=-2)], "push3": [snd("creak_big", 374, gain=3)], "still": [snd("creak_small", gain=-5)],
         "thenone": [snd("wind_night", dur=round((fr(375) - fr(184)) / 30, 3), gain=-3)]}
for s in shots: s["sfx"] = list(s.get("sfx") or []) + DOORS.pop(s["id"], [])
assert not DOORS, DOORS

# every face stays alive: an actor left on one expression gets a second one half-way through the shot
for i, s in enumerate(shots):
    nxt = shots[i + 1]["cue"] if i + 1 < len(shots) else len(W) - 1
    if fr(nxt) - fr(s["cue"]) < 34 or nxt - s["cue"] < 2: continue
    for a in s["actors"]:
        if len(a["faces"]) == 1 and a["faces"][0]["v"] in PAIR: a["faces"].append({"word": s["cue"] + (nxt - s["cue"] + 1) // 2, "v": PAIR[a["faces"][0]["v"]]})

story = {"width": 720, "height": 1280, "audio": "audio/doors.wav", "names": ["Bram", "Pell's", "Mrs", "Grandpa", "Monday", "Tuesday"], "captionAt": {str(i): W[i]["w"].strip(".") for a in (151, 157, 422) for i in (a, a + 1)}, "sfx": ["Creak"], "endHoldFrames": 34, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w", encoding="utf-8"), indent=1)
print(f"{len(shots)} shots -> story.json; mean shot {W[-1]['end'] / len(shots):.2f} s")
