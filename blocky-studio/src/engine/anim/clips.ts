// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
const hold = (tracks: Record<string, number>, n = 4): Clip => ({ tracks: Object.fromEntries(Object.entries(tracks).map(([k, v]) => [k, [{ f: 0, v: 0 }, { f: n, v, ease: "snap" }]])) });
clips.add("holdBoth", hold({ "L.shoulderPitch": 74, "R.shoulderPitch": 74 }));                                             // carrying a map or a rope in front
clips.add("slump", hold({ torsoPitch: 7, headPitch: 26, "L.shoulderPitch": 8, "R.shoulderPitch": 8 }, 8));                 // staring at the ground
clips.add("backHurt", hold({ torsoPitch: 22, headPitch: -14, "R.shoulderPitch": -34, "L.shoulderPitch": 26 }, 5));          // bent over, a hand on the back
clips.add("leanBack", hold({ torsoPitch: -13, headPitch: 10, "L.shoulderPitch": -8, "R.shoulderPitch": -8 }, 1));           // resting against a wall behind
clips.add("callOut", hold({ "R.shoulderPitch": 138, "R.shoulderRoll": -8, "L.shoulderPitch": 138, "L.shoulderRoll": -8, headPitch: -8 }, 3)); // shouting with both hands up
clips.add("pointAt", hold({ "R.shoulderPitch": 92, torsoPitch: -5 }, 3));
clips.add("lookUp", hold({ headPitch: -24, torsoPitch: -4 }, 5));
clips.add("wipeEyes", hold({ "R.shoulderPitch": 126, "R.shoulderRoll": -40, headPitch: 14 }, 5));
clips.add("pushBack", {                                                                                                  // shoving with the back, face to the camera
  loop: true, period: 22,
  tracks: { ...both("shoulderPitch", [{ f: 0, v: -26 }]), ...both("shoulderRoll", [{ f: 0, v: 22 }]), torsoPitch: [{ f: 0, v: -10 }, { f: 9, v: -20, ease: "sine" }, { f: 22, v: -10, ease: "sine" }], headPitch: [{ f: 0, v: 8 }, { f: 9, v: 17, ease: "sine" }, { f: 22, v: 8, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 12 }], "R.hipPitch": [{ f: 0, v: -6 }] },
});
clips.add("sit", { tracks: { ...both("hipPitch", [{ f: 0, v: 86 }]), torsoPitch: [{ f: 0, v: -3 }] } });                      // lift = seat height - 1.5
clips.add("tread", {                                                                                                      // keeping afloat, upright
  loop: true, period: 24,
  tracks: { ...both("shoulderRoll", [{ f: 0, v: 82 }, { f: 12, v: 54, ease: "sine" }, { f: 24, v: 82, ease: "sine" }]), ...both("shoulderPitch", [{ f: 0, v: 24 }]), "L.hipPitch": [{ f: 0, v: 22 }, { f: 12, v: -22, ease: "sine" }, { f: 24, v: 22, ease: "sine" }], "R.hipPitch": [{ f: 0, v: -22 }, { f: 12, v: 22, ease: "sine" }, { f: 24, v: -22, ease: "sine" }] },
});
clips.add("swim", {                                                                                                       // breast stroke and flutter kick; lay the actor down with "pitch"
  loop: true, period: 26,
  tracks: { ...both("shoulderPitch", [{ f: 0, v: 172 }, { f: 13, v: 96, ease: "sine" }, { f: 26, v: 172, ease: "sine" }]), ...both("shoulderRoll", [{ f: 0, v: 6 }, { f: 9, v: 62, ease: "sine" }, { f: 15, v: 50, ease: "sine" }, { f: 26, v: 6, ease: "sine" }]), headPitch: [{ f: 0, v: -42 }],
    "L.hipPitch": [{ f: 0, v: 24 }, { f: 6.5, v: -24, ease: "sine" }, { f: 13, v: 24, ease: "sine" }, { f: 19.5, v: -24, ease: "sine" }, { f: 26, v: 24, ease: "sine" }], "R.hipPitch": [{ f: 0, v: -24 }, { f: 6.5, v: 24, ease: "sine" }, { f: 13, v: -24, ease: "sine" }, { f: 19.5, v: 24, ease: "sine" }, { f: 26, v: -24, ease: "sine" }] },
});
clips.add("push", {                                                                                                       // both hands on something heavy, rocking
  loop: true, period: 24,
  tracks: { ...both("shoulderPitch", [{ f: 0, v: 86 }]), torsoPitch: [{ f: 0, v: 15 }, { f: 10, v: 23, ease: "sine" }, { f: 24, v: 15, ease: "sine" }], headPitch: [{ f: 0, v: 6 }],
    "L.hipPitch": [{ f: 0, v: 22 }], "R.hipPitch": [{ f: 0, v: -26 }] },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  return pose;
};
