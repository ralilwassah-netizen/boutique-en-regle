// Everything wet: fish, boats, floating furniture, spray, puddles, roofs standing out of a flood, a dry sea floor.
// Keys are [localFrame, value] pairs like in story.ts. Every effect is a pure function of the frame.
import * as THREE from "three";
import { ease } from "../core/ease";
import { hash01 } from "../core/rng";
import { vfx, type Vfx } from "./index";

type K = [number, number][];
type V3 = [number, number, number];
export const track = (keys: K | number | undefined, f: number, name = "easeInOutSine") => {
  if (keys === undefined) return 0;
  if (typeof keys === "number") return keys;
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return a[1] + (b[1] - a[1]) * ease(name, (f - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return keys[keys.length - 1][1];
};
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const Bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const Cy = (a: number, b: number, h: number, n = 20, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = k.receiveShadow = true; g.add(k); return k;
};
const rad = THREE.MathUtils.degToRad;
const mul = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();

// ---------------------------------------------------------------- fish
// One chunky fish, nose toward +Z. Returns the group and its tail.
export const buildFish = (color = "#f07a2a", stripe = "#fff4e2") => {
  const g = new THREE.Group(), m = M(color, { roughness: 0.5 }), w = M(stripe, { roughness: 0.5 }), dark = M("#1a1620"), fin = M(mul(color, 0.72));
  put(g, Bx(0.62, 1.0, 1.5), m); put(g, Bx(0.5, 0.76, 0.34), m, 0, 0, 0.88); put(g, Bx(0.46, 0.66, 0.4), m, 0, 0, -0.9);
  put(g, Bx(0.66, 1.04, 0.24), w, 0, 0, 0.32); put(g, Bx(0.66, 1.04, 0.2), w, 0, 0, -0.38);
  put(g, Bx(0.12, 0.42, 0.8), fin, 0, 0.66, -0.1); put(g, Bx(0.3, 0.1, 0.1), dark, 0, -0.14, 1.05);
  for (const s of [-1, 1]) { put(g, Bx(0.08, 0.36, 0.36), M("#ffffff"), s * 0.31, 0.16, 0.72); put(g, Bx(0.1, 0.2, 0.2), dark, s * 0.33, 0.16, 0.78); put(g, Bx(0.08, 0.3, 0.44), fin, s * 0.36, -0.2, 0.05, 0, s * 0.5, s * 0.5); }
  const tail = new THREE.Group(); tail.position.z = -1.05; g.add(tail);
  put(tail, Bx(0.16, 0.74, 0.74), fin, 0, 0, -0.3, Math.PI / 4);
  return { g, tail };
};
const FISH = ["#f07a2a", "#f2c52e", "#e2507a", "#5a7ae0", "#9a5ad0", "#3fb47a"];
// pos, size, color; one of
//   jump: { from, to, height, f0, f1, every? }   leaps in an arc (hidden before and after), repeating every n frames
//   path: [[f, x, y, z], ...]                    swims along points
//   flop: true                                   lies on the ground and hops
//   count + radius: a school circling pos (speed in radians per frame)
vfx.add("fish", (p, seed) => {
  const root = new THREE.Group(), n = p.count ?? 1, at = (p.pos ?? [0, 0, 0]) as V3, size = p.size ?? 1;
  const all = Array.from({ length: n }, (_, i) => { const k = buildFish(p.color ?? FISH[(i + (seed % 3)) % FISH.length]); k.g.rotation.order = "YXZ"; k.g.scale.setScalar(size * (n > 1 ? 0.7 + 0.6 * hash01(i, 4) : 1)); root.add(k.g); return k; });
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  const aim = (g: THREE.Object3D, d: THREE.Vector3) => { g.rotation.y = Math.atan2(d.x, d.z); g.rotation.x = -Math.atan2(d.y, Math.hypot(d.x, d.z)); };
  const jump = (f: number, v: THREE.Vector3, j: any) => { const u = (f - j.f0) / (j.f1 - j.f0); v.set(j.from[0] + (j.to[0] - j.from[0]) * u, j.from[1] + (j.to[1] - j.from[1]) * u + j.height * 4 * u * (1 - u), j.from[2] + (j.to[2] - j.from[2]) * u); return u; };
  const along = (f: number, v: THREE.Vector3, keys: number[][]) => { let i = 1; while (i < keys.length - 1 && f > keys[i][0]) i++; const q = keys[i - 1], r = keys[i], u = (f - q[0]) / (r[0] - q[0]); v.set(q[1] + (r[1] - q[1]) * u, q[2] + (r[2] - q[2]) * u, q[3] + (r[3] - q[3]) * u); };
  return { object: root, update: (f) => all.forEach(({ g, tail }, i) => {
    tail.rotation.y = 0.6 * Math.sin(f * 0.75 + i * 1.7);
    if (p.jump) { let t = f; if (p.jump.every && f >= p.jump.f0) t = p.jump.f0 + ((f - p.jump.f0) % p.jump.every); const u = jump(t, a, p.jump); jump(t + 0.5, b, p.jump); g.visible = u >= 0 && u <= 1; g.position.copy(a); aim(g, b.sub(a)); }
    else if (p.path) { along(f, a, p.path); along(f + 0.5, b, p.path); g.position.copy(a); g.position.y += 0.12 * Math.sin(f * 0.2); aim(g, b.sub(a)); g.rotation.y += 0.12 * Math.sin(f * 0.75); }
    else if (p.flop) { const u = ((f + (p.phase ?? 0)) % 13) / 13, s = Math.floor((f + (p.phase ?? 0)) / 13); g.position.set(at[0] + 0.15 * Math.sin(s * 2.1), at[1] + 0.33 * size + 1.1 * 4 * u * (1 - u) * size, at[2]); g.rotation.set(0.35 * Math.sin(u * 6.28), rad(p.yaw ?? 70) + s * 0.5, Math.PI / 2 + 0.5 * Math.sin(u * 6.28)); }
    else if (n > 1) { const R = (p.radius ?? 5) * (0.45 + 0.75 * hash01(i, 7)), w = (p.speed ?? 0.03) * (0.8 + 0.5 * hash01(i, 8)), t = f * w + hash01(i, 9) * 6.28; g.position.set(at[0] + R * Math.sin(t), at[1] + (hash01(i, 10) - 0.5) * (p.height ?? 4) + 0.25 * Math.sin(f * 0.1 + i), at[2] + R * 0.7 * Math.cos(t)); g.rotation.set(0, Math.atan2(Math.cos(t), -0.7 * Math.sin(t)) + 0.12 * Math.sin(f * 0.7 + i), 0); }
    else { g.position.set(at[0], at[1] + 0.12 * Math.sin(f * 0.18), at[2]); g.rotation.y = rad(p.yaw ?? 90) + 0.14 * Math.sin(f * 0.7); }
  }) };
});

// ---------------------------------------------------------------- spray: blocky drops thrown from a point
// pos, dir, speed (studs per frame), spread (0..1), n drops in the air, life, gravity. from/until: frames it runs.
// burst: [frames] throws all drops at once instead. box: size of the opening. shape "ball" + negative gravity = bubbles.
vfx.add("spray", (p, seed) => {
  const n = p.n ?? 220, life = p.life ?? 26, sp = p.speed ?? 0.5, spread = p.spread ?? 0.25, gr = p.gravity ?? 0.022, at = (p.pos ?? [0, 0, 0]) as V3, box = (p.box ?? [0.2, 0.2, 0.2]) as V3, size = p.size ?? 0.26;
  const dir = new THREE.Vector3(...((p.dir ?? [0, 1, 0]) as V3)).normalize(), cols = (p.colors ?? ["#5fc4dc", "#a8e6f0", "#ffffff", "#3fa8cc"]) as string[], c = new THREE.Color(), q = new THREE.Object3D();
  const im = new THREE.InstancedMesh(p.shape === "ball" ? new THREE.IcosahedronGeometry(0.5, 1) : Bx(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.3, emissive: new THREE.Color(p.glow ?? "#2a6a80"), emissiveIntensity: 0.35, transparent: !!p.opacity, opacity: p.opacity ?? 1 }), n);
  im.frustumCulled = false; im.castShadow = false; for (let i = 0; i < n; i++) im.setColorAt(i, c.set(cols[i % cols.length]));
  return { object: im, update: (f) => {
    for (let i = 0; i < n; i++) {
      let age = -1, k = 0;
      if (p.burst) { for (const b of p.burst as number[]) if (f >= b && f - b < life) { age = f - b; k = b; } }
      else { const x = f - (i * life) / n; k = Math.floor(x / life); age = x - k * life; const born = f - age; if (born < (p.from ?? -1e6) || born > (p.until ?? 1e6)) age = -1; }
      const h = (a: number) => hash01(i * 7 + a + k * 131, seed) - 0.5;
      if (age < 0) q.scale.setScalar(0); else {
        const v = sp * (0.75 + 0.5 * (h(1) + 0.5));
        q.position.set(at[0] + h(2) * box[0] + (dir.x * v + h(3) * spread * sp * 2) * age, Math.max(p.floor ?? -1e6, at[1] + h(4) * box[1] + (dir.y * v + h(5) * spread * sp * 2) * age - gr * age * age * 0.5), at[2] + h(6) * box[2] + (dir.z * v + h(7) * spread * sp * 2) * age);
        q.rotation.set(age * 0.2 + i, age * 0.15, 0); q.scale.setScalar(size * (0.5 + 1.1 * (h(8) + 0.5)) * Math.min(1, (life - age) / (life * 0.3)));
      }
      q.updateMatrix(); im.setMatrixAt(i, q.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  } };
});

// ---------------------------------------------------------------- puddle: a growing splat of water on the floor
vfx.add("puddle", (p, seed) => {
  const w = vfx.get("water")({ ...p, pos: [0, 0, 0], size: [1, 1] }, seed), m = w.object as THREE.Mesh, s = new THREE.Shape(), N = 64;
  for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 2, r = 1 + 0.16 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 5 + 2) + 0.05 * Math.sin(a * 9); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  m.geometry = new THREE.ShapeGeometry(s, 2); const at = (p.pos ?? [0, 0.05, 0]) as V3; m.position.set(...at);
  return { object: m, update: (f, c) => { const r = Math.max(0.001, track(p.r ?? 3, f, "easeOutQuad")); m.scale.set(r, r * (p.squash ?? 0.7), 1); w.update(f, c); m.position.y = at[1]; } };
});

// ---------------------------------------------------------------- float: other effects riding the waves together
// of: [effects, placed around 0]; pos, yaw; amp, period, roll (degrees), phase; path: [[f, x, z], ...]; level: keys added to y
export const bobY = (f: number, amp: number, period: number, phase = 0) => amp * Math.sin((f / period + phase) * Math.PI * 2);
vfx.add("float", (p, seed) => {
  const g = new THREE.Group(), at = (p.pos ?? [0, 0, 0]) as V3, kids: Vfx[] = (p.of as any[]).map((q, i) => { const k = vfx.get(q.type)(q, seed + i * 31); g.add(k.object); return k; });
  g.rotation.order = "YXZ"; const keys = p.path as number[][] | undefined, period = p.period ?? 46, roll = p.roll ?? 3;
  return { object: g, update: (f, c) => {
    const x = keys ? track(keys.map((k) => [k[0], k[1]] as [number, number]), f, "linear") : at[0], z = keys ? track(keys.map((k) => [k[0], k[2]] as [number, number]), f, "linear") : at[2];
    g.position.set(x, at[1] + track(p.level, f) + bobY(f, p.amp ?? 0.14, period, p.phase), z);
    g.rotation.set(rad(roll * 0.7 * Math.sin((f / period + 0.3) * 6.28)) + rad(p.tiltX ?? 0), rad(p.yaw ?? 0) + rad((p.turn ?? 0) * f), rad(roll * Math.sin((f / period + (p.phase ?? 0) + 0.1) * 6.28)) + rad(p.tilt ?? 0));
    for (const k of kids) k.update(f, c);
  } };
});

// ---------------------------------------------------------------- boat: a stubby rowing boat with a mast, bow toward +X
vfx.add("boat", (p) => {
  const g = new THREE.Group(), L = 4.4, W = 1.9, hull = M(p.color ?? "#c8453a"), wood = M("#9a6a3e"), pale = M("#d8b07a"), trim = M(p.trim ?? "#f6efe0");
  g.position.set(...((p.pos ?? [0, 0, 0]) as V3)); g.rotation.order = "YXZ"; g.rotation.y = rad(p.yaw ?? 0); g.scale.setScalar(p.scale ?? 1);
  const plan = (k: number, l = 1) => { const s = new THREE.Shape(); s.moveTo(-L * 0.9 * l, -W * 0.72 * k); s.lineTo(L * 0.25 * l, -W * k); s.quadraticCurveTo(L * 0.85 * l, -W * 0.7 * k, L * 1.15 * l, 0); s.quadraticCurveTo(L * 0.85 * l, W * 0.7 * k, L * 0.25 * l, W * k); s.lineTo(-L * 0.9 * l, W * 0.72 * k); s.closePath(); return s; };
  const ring = (k: number, l: number, in_k: number, in_l: number, h: number, y: number, m: THREE.Material) => { const s = plan(k, l); s.holes.push(plan(in_k, in_l)); put(g, new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }), m, 0, y, 0, -Math.PI / 2); };
  put(g, new THREE.ExtrudeGeometry(plan(0.78, 0.88), { depth: 0.5, bevelEnabled: false, curveSegments: 10 }), hull, 0, 0, 0, -Math.PI / 2);
  ring(0.9, 0.94, 0.72, 0.84, 0.6, 0.45, hull); ring(1, 1, 0.82, 0.9, 0.55, 1.0, hull); ring(1.05, 1.03, 0.82, 0.9, 0.22, 1.52, trim);
  put(g, new THREE.ExtrudeGeometry(plan(0.74, 0.86), { depth: 0.08, bevelEnabled: false }), pale, 0, 0.52, 0, -Math.PI / 2);
  for (const x of [-2.4, 1.6]) put(g, Bx(0.8, 0.16, W * 1.75), wood, x, 1.15, 0);
  if (p.mast !== false) {
    put(g, Cy(0.12, 0.15, 7.2, 10), wood, -0.3, 4.1, 0); const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(3.6, 0); sail.lineTo(0, 4.9); sail.closePath();
    put(g, new THREE.ExtrudeGeometry(sail, { depth: 0.08, bevelEnabled: false }), M("#fbf3e0", { side: THREE.DoubleSide }), -0.1, 2.5, 0); put(g, Bx(0.98, 0.5, 0.06), M("#f0c030"), -0.85, 7.4, 0);
    for (const [y, l] of [[3.2, 2.9], [4.5, 1.95], [5.7, 1.1]]) put(g, Bx(l, 0.42, 0.12), hull, -0.1 + l / 2, y, 0.04);
  }
  const tilt = (p.tilt ?? [0, 0]) as [number, number];
  return { object: g, update: (f) => { g.rotation.x = rad(tilt[0]) ; g.rotation.z = rad(tilt[1]); g.position.y = ((p.pos ?? [0, 0, 0]) as V3)[1] + track(p.lift, f); } };
});

// ---------------------------------------------------------------- house: a town house that can stand deep in water
// pos = ridge-side centre at the eaves' height (walls go down `wall` studs). size [width, depth]; roof = height of the gable, 0 = flat terrace
vfx.add("house", (p, seed) => {
  const g = new THREE.Group(), [w, d] = (p.size ?? [14, 11]) as [number, number], H = p.wall ?? 12, rf = p.roof ?? 5, wall = M(p.color ?? "#d6c3a2"), roof = M(p.roofColor ?? "#c05a44", { roughness: 0.9 }), dark = M(mul(p.roofColor ?? "#c05a44", 0.78)), trim = M("#f0e6d2"), win = M("#4a5a70", { roughness: 0.3 });
  g.position.set(...((p.pos ?? [0, 0, 0]) as V3)); g.rotation.y = rad(p.yaw ?? 0);
  put(g, Bx(w, H, d), wall, 0, -H / 2, 0);
  for (let i = 0; i < Math.round(w / 4); i++) for (const y of [-2.2, -7]) { const x = (i - (Math.round(w / 4) - 1) / 2) * 3.8; put(g, Bx(1.9, 2.3, 0.2), trim, x, y, d / 2 + 0.02); put(g, Bx(1.45, 1.85, 0.24), win, x, y, d / 2 + 0.05); }
  if (rf) {
    const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, rf); s.closePath(); put(g, new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2), wall, 0, 0, 0, 0, Math.PI / 2);
    const len = Math.hypot(d / 2 + 0.8, rf * (1 + 1.6 / d)), ang = Math.atan2(rf, d / 2), rows = 6;
    for (const sgn of [-1, 1]) for (let i = 0; i < rows; i++) { const u = (i + 0.5) / rows; put(g, Bx(w + 1.2, 0.34, len / rows + 0.14), i % 2 ? roof : dark, 0, rf * (1 - u) * (1 + 1.6 / d) - 1.6 * rf / d * 0.5 + 0.2, sgn * (d / 2 + 0.8) * u, sgn * (ang + 0.06)); }
    put(g, Bx(w + 1.3, 0.4, 0.7), dark, 0, rf + 0.22, 0);
  } else { put(g, Bx(w + 0.8, 0.5, d + 0.8), roof, 0, 0.0, 0); for (const sgn of [-1, 1]) put(g, Bx(0.6, 0.5, d + 0.8), dark, sgn * (w / 2 + 0.1), 0.45, 0); put(g, Bx(w + 0.8, 0.5, 0.6), dark, 0, 0.45, -d / 2 - 0.1); }
  if (p.chimney !== false) { const x = (hash01(seed, 3) > 0.5 ? 1 : -1) * w * 0.3; put(g, Bx(1.5, 3.4, 1.5), M("#b0826a"), x, (rf || 0) + 0.9, -d * 0.16); put(g, Bx(1.9, 0.4, 1.9), dark, x, (rf || 0) + 2.7, -d * 0.16); }
  return { object: g, update: () => {} };
});

// ---------------------------------------------------------------- seabed: starfish, shells, weed and stones left dry on the sand
vfx.add("seabed", (p) => {
  const g = new THREE.Group(), [x0, z0, x1, z1] = (p.area ?? [-26, -60, 26, 10]) as number[], n = p.n ?? 130, clear = (p.clear ?? []) as V3[], cols = ["#e8705a", "#f0a83a", "#d85a8a", "#8a6ad0"];
  const star = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, r = i % 2 ? 0.32 : 0.85; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }).rotateX(-Math.PI / 2); })();
  const shell = new THREE.SphereGeometry(0.5, 8, 5, 0, 6.283, 0, 1.57).scale(1, 0.6, 0.85), rock = new THREE.DodecahedronGeometry(0.9, 0), weeds: THREE.Group[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * hash01(i, 1), z = z0 + (z1 - z0) * hash01(i, 2), t = hash01(i, 3), s = 0.55 + 0.8 * hash01(i, 4), ry = hash01(i, 5) * 6.28; if (clear.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r)) continue;
    if (t < 0.3) put(g, star, M(cols[i % 4]), x, 0.04, z, 0, ry).scale.setScalar(s);
    else if (t < 0.55) put(g, shell, M(i % 2 ? "#f6e2d0" : "#f2b8a8"), x, 0, z, 0, ry).scale.setScalar(s);
    else if (t < 0.75) put(g, rock, M(i % 2 ? "#a08a78" : "#8a7a72", { flatShading: true }), x, 0.15 * s, z, ry, ry).scale.set(s * 1.5, s, s * 1.3);
    else { const w = new THREE.Group(); w.position.set(x, 0, z); for (let k = 0; k < 4; k++) { const h = (1.1 + 1.6 * hash01(i, 20 + k)) * s; put(w, Bx(0.28, h, 0.1), M(k % 2 ? "#3f8f5a" : "#5aa84a"), (k - 1.5) * 0.34, h / 2, 0.2 * (k % 2), p.wet ? 0 : 0.35 * (k % 2 ? 1 : -1), ry, (k - 1.5) * -0.22); } g.add(w); weeds.push(w); }
  }
  if (p.coral) for (let i = 0; i < 9; i++) { const c = new THREE.Group(), m = M(cols[i % 4]), s = i % 2 ? -1 : 1; c.position.set(s * (6 + 7 * hash01(i, 40)), 0, z0 + (z1 - z0 - 12) * hash01(i, 41)); for (let k = 0; k < 6; k++) put(c, Cy(0.25, 0.4, 3, 7), m, (hash01(k, i) - 0.5) * 2.4, 1.4, (hash01(k, i + 9) - 0.5) * 1.6, 0, 0, (hash01(k, i + 20) - 0.5) * 1.2); c.scale.setScalar(0.8 + hash01(i, 42)); g.add(c); }
  return { object: g, update: (f) => { if (p.wet) weeds.forEach((w, i) => { w.rotation.z = 0.22 * Math.sin(f * 0.07 + i); }); } };
});

// ---------------------------------------------------------------- torrent: a solid tongue of water pouring out of an opening and curving down
// pos = the foot of the opening, yaw = where it pours (0 = +Z). width, height at the opening, reach; grow: [frame, 0..1] keys
vfx.add("torrent", (p, seed) => {
  const root = new THREE.Group(), w = p.width ?? 3.4, h = p.height ?? 5, L = p.reach ?? 6, body = vfx.get("water")({ deep: "#3aa8c8", light: "#86dce6", foamAmount: 0.3, scale: 0.7, flow: -3.2, ...p, pos: [0, 0, 0], size: [1, 1], waves: 0, level: undefined }, seed), m = body.object as THREE.Mesh;
  root.position.set(...((p.pos ?? [0, 0, 0]) as V3)); root.rotation.y = rad(p.yaw ?? 0);
  const N = 22, X = 8, geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (X + 1) * 3), idx: number[] = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < X; j++) { const a = i * (X + 1) + j, b = a + X + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); m.geometry = geo; m.rotation.set(0, 0, 0); m.position.set(0, 0, 0); m.frustumCulled = false; root.add(m);
  (m.material as THREE.ShaderMaterial).side = THREE.DoubleSide;
  return { object: root, update: (f, c) => {
    const k = p.grow === undefined ? 1 : track(p.grow, f);
    for (let i = 0; i <= N; i++) for (let j = 0; j <= X; j++) {  // an arch across, a falling curve along; the lip ripples
      const u = i / N, v = (j / X) * 2 - 1, edge = Math.sqrt(Math.max(0, 1 - v ** 6)), wide = (w / 2) * (1 + 0.55 * u * u), rip = 0.14 * Math.sin(f * 0.9 - u * 9 + j * 1.3) + 0.1 * Math.sin(f * 0.6 + j * 2.1 - u * 5), q = (i * (X + 1) + j) * 3;
      pos[q] = v * wide; pos[q + 1] = Math.max(-0.4, h * k * (1 - u ** 2.2) * edge + rip * u); pos[q + 2] = L * k * u + 0.25 * Math.sin(f * 0.7 + j * 1.9) * u;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); root.visible = k > 0.02; body.update(f, c); m.position.y = 0;
  } };
});
