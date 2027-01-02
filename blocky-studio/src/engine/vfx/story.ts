// Story props that move: doors that swing, a fridge, furniture, a tree, a rope, and the light that comes through a door.
// Keys are [localFrame, value] pairs, eased between (see `track`). Everything is a pure function of the frame.
import * as THREE from "three";
import { ease } from "../core/ease";
import { hash01 } from "../core/rng";
import { buildItem, canvasTex } from "../items";
import { noiseCanvas, toTexture } from "../tex/textures";
import { vfx } from "./index";

type K = [number, number][];
const track = (keys: K | number | undefined, f: number, name = "easeOutCubic") => {
  if (keys === undefined) return 0;
  if (typeof keys === "number") return keys;
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) { const [a, b] = [keys[i - 1], keys[i]]; return a[1] + (b[1] - a[1]) * ease(name, (f - a[0]) / Math.max(1e-6, b[0] - a[0])); }
  return keys[keys.length - 1][1];
};
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...o });
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = k.receiveShadow = true; g.add(k); return k;
};
const Bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const mul = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const place = (g: THREE.Object3D, p: Record<string, any>) => { g.position.set(...((p.pos ?? [0, 0, 0]) as [number, number, number])); g.rotation.y = THREE.MathUtils.degToRad(p.yaw ?? 0); g.scale.setScalar(p.scale ?? 1); };

const woodCache = new Map<string, THREE.Texture>();
const wood = (color: string, rep: [number, number]) => {
  const k = color + rep.join();
  if (!woodCache.has(k)) woodCache.set(k, toTexture(noiseCanvas({ size: 256, seed: 6, dark: mul(color, 0.62), light: color, baseCells: 3, octaves: 5, contrast: 1.5, grain: 0.3 }), rep));
  return new THREE.MeshStandardMaterial({ map: woodCache.get(k)!, roughness: 0.85 });
};

// what is seen through a door that is not opened onto a real set: small flat paintings
const PICTURES: Record<string, (g: CanvasRenderingContext2D) => void> = {
  sea: (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#6fd6e6"); s.addColorStop(0.5, "#2a9cc4"); s.addColorStop(1, "#135a8c"); g.fillStyle = s; g.fillRect(0, 0, 256, 512); g.fillStyle = "rgba(255,255,255,0.16)"; for (const x of [20, 95, 180]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 46, 0); g.lineTo(x - 10, 512); g.lineTo(x - 90, 512); g.fill(); } [[70, 150, "#f2c52e", 1], [180, 250, "#f07a2a", -1], [90, 360, "#e2507a", 1]].forEach(([x, y, c, d]) => { const X = x as number, Y = y as number, D = d as number; g.fillStyle = c as string; g.fillRect(X - 26, Y - 17, 52, 34); g.beginPath(); g.moveTo(X - D * 22, Y); g.lineTo(X - D * 50, Y - 20); g.lineTo(X - D * 50, Y + 20); g.fill(); g.fillStyle = "#fff"; g.fillRect(X + D * 12 - 5, Y - 10, 11, 11); g.fillStyle = "#111"; g.fillRect(X + D * 14 - 3, Y - 7, 6, 6); }); },
  sand: (g) => { g.fillStyle = "#8ccaf0"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#f4dca4"; g.fillRect(0, 270, 256, 242); g.fillStyle = "#e0c080"; for (let i = 0; i < 9; i++) g.fillRect(hash01(i, 2) * 220, 300 + i * 23, 60, 5); g.fillStyle = "#c8453a"; g.beginPath(); g.moveTo(90, 300); g.lineTo(200, 284); g.lineTo(176, 330); g.lineTo(112, 336); g.fill(); g.fillStyle = "#fbf3e0"; g.beginPath(); g.moveTo(140, 290); g.lineTo(122, 190); g.lineTo(190, 280); g.fill(); },
  dark: (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#05060c"); s.addColorStop(0.62, "#10152a"); s.addColorStop(0.63, "#07080f"); s.addColorStop(1, "#020308"); g.fillStyle = s; g.fillRect(0, 0, 256, 512); },
  morning: (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#ffe9b0"); s.addColorStop(0.55, "#fff6da"); s.addColorStop(1, "#ffc870"); g.fillStyle = s; g.fillRect(0, 0, 256, 512); },
  sunrise: (g) => { const s = g.createLinearGradient(0, 0, 0, 307); s.addColorStop(0, "#5f9ae0"); s.addColorStop(0.45, "#ffd98a"); s.addColorStop(0.8, "#ffe9b8"); s.addColorStop(1, "#ffb85a"); g.fillStyle = s; g.fillRect(0, 0, 256, 307); const r = g.createRadialGradient(128, 268, 8, 128, 268, 105); r.addColorStop(0, "#ffffff"); r.addColorStop(0.3, "#fffbe6"); r.addColorStop(0.36, "rgba(255,226,140,0.85)"); r.addColorStop(1, "rgba(255,200,100,0)"); g.save(); g.beginPath(); g.rect(0, 0, 256, 307); g.clip(); g.translate(64, 0); g.scale(0.5, 1); g.fillStyle = r; g.fillRect(-128, 0, 512, 400); g.restore(); const q = g.createLinearGradient(0, 307, 0, 512); q.addColorStop(0, "#ffd27a"); q.addColorStop(1, "#b8843e"); g.fillStyle = q; g.fillRect(0, 307, 256, 205); },
  beach: (g) => { g.fillStyle = "#6fb8ee"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#fff6d0"; g.beginPath(); g.arc(180, 110, 34, 0, 7); g.fill(); g.fillStyle = "#2aa0b8"; g.fillRect(0, 250, 256, 110); g.fillStyle = "#f2d79a"; g.fillRect(0, 350, 256, 162); g.fillStyle = "#e85a4a"; g.beginPath(); g.moveTo(30, 330); g.lineTo(130, 330); g.lineTo(80, 270); g.fill(); g.fillStyle = "#7a5a3a"; g.fillRect(77, 300, 6, 120); },
  castle: (g) => { g.fillStyle = "#3a2c34"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#54404a"; for (let y = 0; y < 330; y += 32) for (let x = (y / 32) % 2 ? -20 : 0; x < 256; x += 48) g.fillRect(x + 2, y + 2, 43, 27); g.fillStyle = "#241a20"; g.fillRect(0, 330, 256, 182); g.fillStyle = "#c02a2a"; g.beginPath(); g.moveTo(104, 330); g.lineTo(152, 330); g.lineTo(210, 512); g.lineTo(46, 512); g.fill(); g.fillStyle = "#ffb84a"; for (const x of [40, 216]) { g.beginPath(); g.arc(x, 170, 16, 0, 7); g.fill(); } },
  volcano: (g) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#7a2a1c"); s.addColorStop(0.6, "#ff9a3a"); g.fillStyle = s; g.fillRect(0, 0, 256, 512); g.fillStyle = "#2e2024"; g.beginPath(); g.moveTo(0, 440); g.lineTo(100, 180); g.lineTo(156, 180); g.lineTo(256, 440); g.fill(); g.fillRect(0, 430, 256, 90); g.strokeStyle = "#ffd05a"; g.lineWidth = 9; g.beginPath(); g.moveTo(120, 182); g.lineTo(108, 280); g.lineTo(130, 360); g.lineTo(112, 440); g.moveTo(140, 182); g.lineTo(158, 300); g.lineTo(182, 420); g.stroke(); },
  snow: (g) => { g.fillStyle = "#a9c8ea"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#e4eefa"; g.beginPath(); g.moveTo(0, 340); g.lineTo(80, 180); g.lineTo(150, 320); g.lineTo(200, 230); g.lineTo(256, 340); g.fill(); g.fillStyle = "#f8fbff"; g.fillRect(0, 330, 256, 182); },
  space: (g) => { g.fillStyle = "#0a0a24"; g.fillRect(0, 0, 256, 512); g.fillStyle = "#fff"; for (let i = 0; i < 70; i++) g.fillRect(hash01(i, 3) * 256, hash01(i, 9) * 512, 3, 3); g.fillStyle = "#d8784a"; g.beginPath(); g.arc(170, 200, 52, 0, 7); g.fill(); g.strokeStyle = "#f0c890"; g.lineWidth = 9; g.beginPath(); g.ellipse(170, 200, 88, 20, -0.3, 0, 7); g.stroke(); },
  jungle: (g) => { g.fillStyle = "#bfe08a"; g.fillRect(0, 0, 256, 512); ["#2e6a34", "#3f8a3e", "#235428"].forEach((c, k) => { g.fillStyle = c; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(hash01(i, k) * 256, 120 + k * 150 + hash01(i, k + 5) * 80, 60, 90, i, 0, 7); g.fill(); } }); },
};
// a night sky: small square stars. gain dims them, n is how many.
vfx.add("stars", (p) => {
  const n = p.n ?? 1700, R = p.radius ?? 420, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = hash01(i, 1) * Math.PI * 2, e = 0.03 + 1.2 * hash01(i, 2) ** 1.3, b = (p.gain ?? 0.8) * (0.35 + 0.65 * hash01(i, 3) ** 2);
    pos.set([Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R], i * 3); c.set(hash01(i, 4) > 0.75 ? "#ffe2b0" : "#cfdcff").multiplyScalar(b); col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const o = new THREE.Points(geo, new THREE.PointsMaterial({ size: p.size ?? 3, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  o.frustumCulled = false; return { object: o, update: (_f, cam) => { o.position.copy(cam.position); } };
});

// dry grass and stones scattered over area [x0, z0, x1, z1]; the tufts lean with the wind. clear: [x, z, radius][] kept empty.
vfx.add("meadow", (p) => {
  const g = new THREE.Group(), [x0, z0, x1, z1] = (p.area ?? [-26, -60, 26, 8]) as number[], n = p.n ?? 900, H = p.height ?? 0.75, clear = (p.clear ?? []) as [number, number, number][];
  const blades: number[] = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, r = 0.1 + 0.05 * (i % 2), l = 0.7 + 0.3 * hash01(i, 5), x = Math.cos(a) * r, z = Math.sin(a) * r, dx = -Math.sin(a) * 0.055, dz = Math.cos(a) * 0.055; blades.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 3.6, l, z * 3.6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(blades, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(blades.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const grass = new THREE.InstancedMesh(geo, M("#ffffff", { side: THREE.DoubleSide, roughness: 1 }), n), stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0), M(p.stone ?? "#77707a", { flatShading: true, roughness: 1 }), Math.round(n / 12));
  const c = new THREE.Color(), at: number[][] = [], q = new THREE.Object3D(), cols = (p.colors ?? ["#8a7a5c", "#6f6a58", "#a08c62"]) as string[];
  const spot = (i: number, s: number) => { const x = x0 + (x1 - x0) * hash01(i, s), z = z0 + (z1 - z0) * hash01(i, s + 1), hit = clear.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r); return hit ? null : [x, z]; };
  for (let i = 0; i < n; i++) { const s = spot(i, 11); if (!s) continue; grass.setColorAt(at.length, c.set(cols[i % cols.length]).multiplyScalar(0.8 + 0.4 * hash01(i, 13))); at.push([s[0], s[1], hash01(i, 14) * 6.28, H * (0.5 + 0.9 * hash01(i, 15) ** 2)]); }
  grass.count = at.length; let m = 0;
  for (let i = 0; i < stones.instanceMatrix.count; i++) { const s = spot(i, 31); if (!s) continue; q.position.set(s[0], 0.05, s[1]); q.rotation.set(hash01(i, 33) * 6, hash01(i, 34) * 6, 0); q.scale.set(0.5 + hash01(i, 35), 0.35 + 0.5 * hash01(i, 36), 0.5 + hash01(i, 37)); q.updateMatrix(); stones.setMatrixAt(m++, q.matrix); }
  stones.count = m; stones.castShadow = stones.receiveShadow = grass.castShadow = grass.receiveShadow = true; grass.frustumCulled = stones.frustumCulled = false; g.add(grass, stones);
  return { object: g, update: (f) => { at.forEach(([x, z, y, s], i) => { q.position.set(x, 0, z); q.rotation.set(0.1 * Math.sin(f * 0.11 + x * 0.5 + z * 0.3), y, 0.12 + 0.12 * Math.sin(f * 0.083 + x * 0.4)); q.scale.set(s * 1.5, s, s * 1.5); q.updateMatrix(); grass.setMatrixAt(i, q.matrix); }); grass.instanceMatrix.needsUpdate = true; } };
});

const pictures = new Map<string, THREE.Texture>();
const picture = (n: string) => { if (!PICTURES[n]) throw new Error(`unknown door picture "${n}". Known: ${Object.keys(PICTURES).join(", ")}`); if (!pictures.has(n)) pictures.set(n, canvasTex(256, 512, PICTURES[n])); return pictures.get(n)!; };

// ---------------------------------------------------------------- door
// pos = the middle of the threshold, facing +Z (yaw turns it). size [width, height]. open: keys of the hinge angle in degrees
// (0 shut, 100 wide open toward the viewer; negative swings away). hinge "left" | "right" as seen from the front.
// through: a painting name, or omitted to look at the real set behind. gain brightens the painting (above 1 it glows).
// light: [frame, intensity] keys of a warm lamp in the doorway. label: a sign over the door. wall: { width, height, color,
// floor, depth } puts the door in a room wall that hides the set until the door opens.
vfx.add("door", (p) => {
  const g = new THREE.Group(); place(g, p);
  const [w, h] = (p.size ?? [3.4, 6.4]) as [number, number], k = p.big ? h / 9 : 1, t = 0.42 * k, color = p.color ?? "#8a5a34", frame = p.frame ?? mul(color, 0.62), dep = p.depth ?? (p.big ? 0.3 : 0.9) * k;
  const fm = wood(frame, [1, 1]);
  for (const s of [-1, 1]) put(g, Bx(t, h + t, dep), fm, s * (w / 2 + t / 2), (h + t) / 2, -dep / 2 + 0.3 * k);
  put(g, Bx(w + t * 2.6, t, dep * 1.1), fm, 0, h + t / 2, -dep / 2 + 0.3 * k);
  let portal: THREE.ShaderMaterial | null = null;
  if (p.through && p.back) {
    portal = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: picture(p.through) }, cam: { value: new THREE.Vector3() }, half: { value: w / 2 }, top: { value: h }, z: { value: -p.back }, gain: { value: 1 } },
      vertexShader: "varying vec3 vP; varying vec2 vUv; uniform float z; void main(){ vUv = uv; vP = vec3(position.xy, z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 vP; varying vec2 vUv; uniform sampler2D map; uniform vec3 cam; uniform float half_; uniform float top; uniform float gain; void main(){ vec3 q = mix(cam, vP, cam.z / (cam.z - vP.z)); if (abs(q.x) > half_ || q.y > top || q.y < 0.0) discard; gl_FragColor = vec4(texture2D(map, vUv).rgb * gain, 1.0); }" });
    portal.uniforms.half_ = portal.uniforms.half; delete portal.uniforms.half;
    const S = h * 3.4, pl = new THREE.Mesh(new THREE.PlaneGeometry(S, S).translate(0, S * 0.5 - S * 0.4 + 5, 0), portal); pl.position.z = -p.back; pl.frustumCulled = false; g.add(pl);
  } else if (p.through) {
    const m = new THREE.MeshBasicMaterial({ map: picture(p.through), fog: false, toneMapped: false }); m.color.setScalar(p.gain ?? 1);
    const pl = put(g, new THREE.PlaneGeometry(w, h), m, 0, h / 2, -dep * 0.55 + 0.02); pl.castShadow = pl.receiveShadow = false;
  }
  const side = p.hinge === "right" ? 1 : -1, hinge = new THREE.Group(); hinge.position.set(side * w / 2, 0, 0.12 * k); g.add(hinge);
  const leaf = wood(color, p.big ? [3, 4] : [1, 1]), inset = wood(mul(color, 0.8), [1, 1]), lx = -side * w / 2, th = 0.24 * k;
  put(hinge, Bx(w - 0.04, h - 0.04, th), leaf, lx, h / 2, 0);
  const cols = 2, rows = p.big ? 3 : 2;
  for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) for (const z of [1, -1])
    put(hinge, Bx(w * 0.36, (h / rows) * 0.74, 0.06 * k), inset, lx + (a - 0.5) * w * 0.44, ((b + 0.5) / rows) * h, z * (th / 2 + 0.02 * k));
  const brass = M(p.knob ?? "#e8bc48", { metalness: 0.3, roughness: 0.35 });
  for (const z of [1, -1]) put(hinge, new THREE.SphereGeometry(0.17 * k, 16, 12), brass, lx - side * w * 0.41, h * 0.46, z * (th / 2 + 0.16 * k));
  if (p.big) for (const y of [0.14, 0.5, 0.86]) put(hinge, Bx(w * 0.3, 0.5 * k, 0.1 * k), M("#4a4650", { metalness: 0.4, roughness: 0.5 }), lx + side * w * 0.34, y * h, th / 2 + 0.09 * k); // iron straps
  if (p.big) { // planks, studs round every panel and on the straps: a door this size needs surface to read as big
    const dark = M(mul(color, 0.42)), stud = new THREE.InstancedMesh(Bx(0.15 * k, 0.15 * k, 0.12 * k), M("#4a4650", { metalness: 0.45, roughness: 0.45 }), 2000), m4 = new THREE.Matrix4(); let n = 0;
    const nail = (x: number, y: number, z: number) => stud.setMatrixAt(n++, m4.makeTranslation(x, y, z));
    const pw = w * 0.36, ph = (h / rows) * 0.74, zf = th / 2 + 0.05 * k;
    for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
      const cx = lx + (a - 0.5) * w * 0.44, cy = ((b + 0.5) / rows) * h;
      for (let i = 1; i < 5; i++) put(hinge, Bx(0.05 * k, ph, 0.02 * k), dark, cx - pw / 2 + (pw * i) / 5, cy, zf + 0.005 * k);
      for (let i = 0; i < 10; i++) put(hinge, Bx(pw / 5, 0.045 * k, 0.02 * k), dark, cx - pw / 2 + (pw * ((i % 5) + 0.5)) / 5, cy + (hash01(i + a * 10, b) - 0.5) * ph * 0.86, zf + 0.005 * k); // where the boards end
      for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) nail(cx + (i / 6 - 0.5) * (pw + 0.34 * k), cy + s * (ph / 2 + 0.17 * k), th / 2 + 0.04 * k);
      for (let i = 1; i < 9; i++) for (const s of [-1, 1]) if (a === 0 || s === 1) nail(a === 0 && s === 1 ? lx : cx + s * (pw / 2 + 0.17 * k), cy + (i / 9 - 0.5) * (ph + 0.34 * k), th / 2 + 0.04 * k);
    }
    for (const y of [0.14, 0.5, 0.86]) for (let i = 0; i < 5; i++) nail(lx + side * w * 0.34 + (i / 4 - 0.5) * w * 0.25, y * h, th / 2 + 0.17 * k);
    stud.count = n; stud.castShadow = stud.receiveShadow = true; hinge.add(stud);
  }
  if (p.label) {
    const tx = canvasTex(512, 128, (c) => { c.fillStyle = "#f4ead0"; c.fillRect(0, 0, 512, 128); c.strokeStyle = "#8a3a2a"; c.lineWidth = 12; c.strokeRect(6, 6, 500, 116); c.fillStyle = "#8a2a22"; c.font = "bold 84px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(p.label, 256, 68); });
    const lm = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }), edge = M("#8a6a44"); put(g, Bx(4.4, 1.1, 0.2), [edge, edge, edge, edge, lm, edge], 0, h + t + 0.75, 0.35);
  }
  if (p.wall) {
    const q = p.wall as Record<string, any>, W = q.width ?? 30, H = q.height ?? 22, wm = M(q.color ?? "#d8c8a8"), bm = M(mul(q.color ?? "#d8c8a8", 0.72)), z = -0.3, sw = (W - w) / 2 - t * 0.5;
    if (q.stripe) wm.map = canvasTex(256, 64, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 64); c.fillStyle = q.stripe; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 26, 64); }), (wm.map!.wrapS = THREE.RepeatWrapping), wm.map!.repeat.set(sw / 7, 1);
    for (const s of [-1, 1]) { put(g, Bx(sw, H, 0.5), wm, s * (w / 2 + t * 0.5 + sw / 2), H / 2, z); put(g, Bx(sw, 0.6, 0.7), bm, s * (w / 2 + t * 0.5 + sw / 2), 0.3, z); }
    put(g, Bx(w + t * 1.2, H - h - t * 0.6, 0.5), wm, 0, h + t * 0.6 + (H - h - t * 0.6) / 2, z);
    const fl = put(g, Bx(W, 0.1, q.depth ?? 26), wood(q.floor ?? "#a87f56", [6, 6]), 0, 0.0, (q.depth ?? 26) / 2 - 0.4); fl.castShadow = false;
  }
  let edge: THREE.MeshBasicMaterial | null = null;
  if (p.big && portal) { edge = new THREE.MeshBasicMaterial({ color: "#000", fog: false }); put(g, Bx(0.08, h, dep * 0.96), edge, -side * (w / 2 - 0.04), h / 2, -dep / 2 + 0.3 * k).castShadow = false; }
  let lamp: THREE.PointLight | null = null;
  if (p.light) { lamp = new THREE.PointLight(p.lightColor ?? "#ffcf8a", 0, 0, 1.1); lamp.position.set(0, h * 0.5, 1.6 * k); g.add(lamp); }
  return { object: g, update: (f, cam) => { hinge.rotation.y = side * THREE.MathUtils.degToRad(track(p.open ?? 0, f, p.ease)); if (lamp) lamp.intensity = track(p.light, f); if (edge) edge.color.set("#ffd68a").multiplyScalar(1.6 * Math.min(1, Math.abs(track(p.open ?? 0, f, p.ease)) / 1.5)); if (portal) { portal.uniforms.gain.value = track(p.gain ?? 1, f); g.updateMatrixWorld(true); g.worldToLocal((portal.uniforms.cam.value as THREE.Vector3).copy(cam.position)); } } };
});

// ---------------------------------------------------------------- light
// beam: a strip of light lying on the ground from [x, z] to [x, z]; grow: keys 0..1 of how far it has reached; width [near door, far end]
vfx.add("beam", (p) => {
  const [x0, z0] = p.from as [number, number], [x1, z1] = p.to as [number, number], len = Math.hypot(x1 - x0, z1 - z0), [w0, w1] = (p.width ?? [0.5, 2.4]) as [number, number];
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-w0 / 2, 0, 0, w0 / 2, 0, 0, -w1 / 2, 0, 1, w1 / 2, 0, 1], 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); geo.setIndex([0, 2, 1, 1, 2, 3]);
  const tx = canvasTex(64, 256, (c) => { const s = c.createLinearGradient(0, 0, 64, 0); s.addColorStop(0, "rgba(255,255,255,0)"); s.addColorStop(0.3, "rgba(255,255,255,1)"); s.addColorStop(0.7, "rgba(255,255,255,1)"); s.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = s; c.fillRect(0, 0, 64, 256); c.globalCompositeOperation = "destination-in"; const e = c.createLinearGradient(0, 0, 0, 256); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(p.soft ?? 0.14, "rgba(0,0,0,1)"); c.fillStyle = e; c.fillRect(0, 0, 64, 256); });
  const m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }); m.color.set(p.color ?? "#ffcf80").multiplyScalar(p.gain ?? 1.1);
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x0, p.y ?? 0.06, z0); mesh.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  return { object: mesh, update: (f) => mesh.scale.set(1, 1, Math.max(0.001, track(p.grow ?? 1, f, "easeOutQuad") * len)) };
});
// glow: a soft disc of light facing the camera; gain: keys. rays: long thin shafts fanning out of pos
vfx.add("glow", (p) => {
  const halo = canvasTex(256, 256, (k) => { for (let i = 0; i < 12; i++) { const r = k.createRadialGradient(128, 128, 0, 128, 128, 126 * (1 - i / 14)); r.addColorStop(0, "rgba(255,255,255,0.11)"); r.addColorStop(1, "rgba(255,255,255,0)"); k.fillStyle = r; k.fillRect(0, 0, 256, 256); } });
  const m = new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }), s = new THREE.Sprite(m), c = new THREE.Color(p.color ?? "#ffc66a");
  s.position.set(...(p.pos as [number, number, number])); s.scale.setScalar(p.size ?? 20);
  return { object: s, update: (f) => { m.color.copy(c).multiplyScalar(track(p.gain ?? 0.8, f)); } };
});
vfx.add("rays", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 14, L = p.length ?? 60, c = new THREE.Color(p.color ?? "#ffd48a"); g.position.set(...(p.pos as [number, number, number]));
  const tx = canvasTex(32, 128, (k) => { const s = k.createLinearGradient(0, 128, 0, 0); s.addColorStop(0, "rgba(255,255,255,0.9)"); s.addColorStop(1, "rgba(255,255,255,0)"); k.fillStyle = s; k.beginPath(); k.moveTo(13, 128); k.lineTo(19, 128); k.lineTo(32, 0); k.lineTo(0, 0); k.fill(); });
  const mats: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < n; i++) { const m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }), q = new THREE.Mesh(new THREE.PlaneGeometry(L * (0.07 + 0.1 * hash01(i, seed)), L).translate(0, L / 2, 0), m); q.rotation.z = (i / n) * Math.PI * 2 + hash01(i, seed + 4) * 0.4; g.add(q); mats.push(m); }
  return { object: g, update: (f, cam) => { g.quaternion.copy(cam.quaternion); g.rotateZ(f * (p.turn ?? 0.004)); mats.forEach((m, i) => m.color.copy(c).multiplyScalar(track(p.gain ?? 0.25, f) * (0.6 + 0.4 * Math.sin(f * 0.12 + i * 2.1)))); } };
});
vfx.add("lamp", (p) => { const l = new THREE.PointLight(p.color ?? "#ffcf8a", 0, 0, p.decay ?? 1.1); l.position.set(...(p.pos as [number, number, number])); return { object: l, update: (f) => { l.intensity = track(p.gain ?? 20, f); } }; });

// ---------------------------------------------------------------- things
vfx.add("item", (p) => { const g = new THREE.Group(); place(g, p); const it = buildItem(p.name, { spin: p.spin }); g.add(it.object); if (p.tilt) it.object.rotation.set(p.tilt[0] ?? 0, 0, p.tilt[1] ?? 0); return { object: g, update: (f) => { it.update(f); if (p.lift) it.object.position.y = track(p.lift, f, "easeOutQuad"); } }; });
vfx.add("fridge", (p) => {
  const g = new THREE.Group(); place(g, p); const c = p.color ?? "#e6eef0", m = M(c, { roughness: 0.4 }), W = 3.4, H = 7, D = 2.6;
  put(g, Bx(0.2, H, D), m, -W / 2 + 0.1, H / 2, 0); put(g, Bx(0.2, H, D), m, W / 2 - 0.1, H / 2, 0); put(g, Bx(W, 0.2, D), m, 0, H - 0.1, 0); put(g, Bx(W, 0.3, D), m, 0, 0.15, 0); put(g, Bx(W, H, 0.2), m, 0, H / 2, -D / 2 + 0.1);
  const pm = new THREE.MeshBasicMaterial({ map: picture(p.through ?? "volcano"), toneMapped: false, fog: false }); pm.color.setScalar(p.gain ?? 1.5); put(g, new THREE.PlaneGeometry(W - 0.4, H - 0.5), pm, 0, H / 2, -D / 2 + 0.3).castShadow = false;
  const hinge = new THREE.Group(); const hs = p.hinge === "left" ? -1 : 1; hinge.position.set(hs * W / 2, 0, D / 2); g.add(hinge); put(hinge, Bx(W, H * 0.98, 0.35), m, -hs * W / 2, H / 2, 0.18); put(hinge, Bx(0.16, 1.8, 0.2), M("#8a949c", { metalness: 0.4, roughness: 0.4 }), hs * (-W + 0.35), H * 0.55, 0.5);
  for (const [x, y, k] of [[-1.2, 5.6, "#e0503a"], [-0.6, 5.1, "#f0c03a"], [-1.7, 4.9, "#3a8ac0"]] as const) put(hinge, Bx(0.32, 0.32, 0.06), M(k), hs * x, y, 0.38, 0, 0, 0.2); // magnets
  const l = new THREE.PointLight("#ff8a3a", 0, 0, 1.1); l.position.set(0, 4, D / 2 + 0.6); g.add(l);
  return { object: g, update: (f) => { const a = track(p.open ?? 0, f); hinge.rotation.y = hs * THREE.MathUtils.degToRad(a); l.intensity = Math.min(1, a / 60) * (p.light ?? 26); } };
});
vfx.add("couch", (p) => {
  const g = new THREE.Group(); place(g, p); const c = p.color ?? "#d8604a", a = M(c), b = M(mul(c, 0.8)), d = M(mul(c, 1.25));
  put(g, Bx(8, 1.3, 3), b, 0, 0.95, 0); put(g, Bx(8, 3, 0.9), a, 0, 2.4, -1.3); for (const s of [-1, 1]) { put(g, Bx(1, 2.3, 3.1), a, s * 4.1, 1.35, 0); put(g, Bx(3.7, 0.6, 2.5), d, s * 1.92, 1.8, 0.2); put(g, Bx(1.4, 1.4, 0.5), M(s < 0 ? "#f0c84a" : "#4a9aa8"), s * 2.9, 2.7, -0.5, -0.2, 0, s * 0.15); }
  return { object: g, update: () => {} };
});
vfx.add("tree", (p, seed) => {
  const g = new THREE.Group(); place(g, p); const bark = wood("#7a5638", [1, 2]);
  put(g, new THREE.CylinderGeometry(0.65, 0.95, 13, 9), bark, 0, 6.5, 0); put(g, new THREE.CylinderGeometry(0.3, 0.42, 5.2, 7), bark, 2.4, 6.9, 0.4, 0, 0, -1.25);
  const greens = ["#4f8f3c", "#66a548", "#3f7a34"];
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = i < 9 ? 3.4 : 1.4; put(g, new THREE.IcosahedronGeometry(2.1 + hash01(i, seed) * 0.9, 0), M(greens[i % 3], { flatShading: true }), Math.cos(a) * r, 14.4 + (i % 4) * 1.3 + (i >= 9 ? 2.4 : 0), Math.sin(a) * r - 0.6, i, i * 2); }
  return { object: g, update: () => {} };
});
vfx.add("rope", (p) => {
  const pts = (p.points as [number, number, number][]).map((q) => new THREE.Vector3(...q)), g = new THREE.Group();
  put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, p.radius ?? 0.13, 8), M(p.color ?? "#d9b878"));
  return { object: g, update: () => {} };
});
