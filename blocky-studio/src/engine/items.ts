// Small things characters hold or that lie around: built once, used both as a hand prop (actor "prop") and as an effect
// (vfx "item"). Each faces +Z and stands on / hangs around its own origin. update(f) must be a pure function of the frame.
import * as THREE from "three";

export type Item = { object: THREE.Group; update: (f: number) => void };
export const ITEMS = ["compass", "map", "jar", "bag", "bread", "bucket", "rod", "nozzle"] as const;
const M = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
const put = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); k.castShadow = k.receiveShadow = true; g.add(k); return k;
};
const Bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const mapTexture = () => canvasTex(768, 512, (g) => {
  g.fillStyle = "#ecd9a8"; g.fillRect(0, 0, 768, 512);
  g.fillStyle = "rgba(150,110,50,0.18)"; for (let i = 1; i < 4; i++) g.fillRect(i * 192 - 3, 0, 6, 512);
  g.strokeStyle = "#b0482e"; g.lineWidth = 7; g.setLineDash([22, 14]);
  g.beginPath(); g.moveTo(90, 400); g.bezierCurveTo(220, 180, 300, 460, 420, 250); g.bezierCurveTo(500, 120, 600, 330, 690, 110); g.stroke(); g.setLineDash([]);
  const cols = ["#7a4a2a", "#3f7f8c", "#8a3a3a", "#5a7a3a", "#6a4a8a"];
  [[70, 330], [200, 170], [300, 340], [430, 150], [520, 300], [640, 60], [610, 390], [120, 90]].forEach(([x, y], i) => {
    g.fillStyle = "#3a2618"; g.fillRect(x - 5, y - 5, 66, 100); g.fillStyle = cols[i % 5]; g.fillRect(x, y, 56, 95); g.fillStyle = "#f0c84a"; g.beginPath(); g.arc(x + 44, y + 52, 6, 0, 7); g.fill();
  });
  g.strokeStyle = "#7a5a2c"; g.lineWidth = 12; g.strokeRect(6, 6, 756, 500);
});

export const buildItem = (name: string, o: { spin?: number; seedPhase?: number; color?: string } = {}): Item => {
  const g = new THREE.Group();
  let update = (_: number) => {};
  if (name === "compass") {
    const gold = M("#e2ae3a", { metalness: 0.35, roughness: 0.35 });
    put(g, new THREE.CylinderGeometry(0.62, 0.62, 0.2, 36), gold, 0, 0, 0, Math.PI / 2);
    put(g, new THREE.TorusGeometry(0.6, 0.075, 10, 40), gold, 0, 0, 0.1);
    put(g, new THREE.TorusGeometry(0.15, 0.04, 8, 20), gold, 0, 0.78, 0);
    const dial = canvasTex(256, 256, (c) => {
      c.fillStyle = "#f7f2e2"; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.strokeStyle = c.fillStyle = "#2a2430"; c.lineWidth = 5;
      for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(0, -118); c.lineTo(0, i % 6 ? -106 : -94); c.stroke(); c.rotate(Math.PI / 12); }
      c.font = "bold 42px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; [["N", 0, -70], ["S", 0, 72], ["E", 72, 2], ["W", -70, 2]].forEach(([t, x, y]) => c.fillText(t as string, x as number, y as number));
    });
    put(g, new THREE.CircleGeometry(0.55, 40), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.6 }), 0, 0, 0.11);
    const n = new THREE.Group(); n.position.z = 0.16; g.add(n);
    const tri = (dir: number, c: string) => { const s = new THREE.Shape(); s.moveTo(-0.075, 0); s.lineTo(0.075, 0); s.lineTo(0, dir * 0.42); put(n, new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide, roughness: 0.5 })); };
    tri(1, "#d0342a"); tri(-1, "#39424e"); put(n, new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), gold, 0, 0, 0.01, Math.PI / 2);
    const spin = o.spin ?? 0;
    update = (f) => { n.rotation.z = -0.5 + (spin ? f * spin : Math.sin(f * 0.35) * 0.08); }; // resting needle trembles a little
  } else if (name === "map") {
    const m = new THREE.MeshStandardMaterial({ map: mapTexture(), roughness: 0.9, side: THREE.DoubleSide });
    const geo = new THREE.PlaneGeometry(3.3, 2.2, 8, 1), p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(((p.getX(i) / 3.3 + 0.5) * 4) % 2 - 1) * 0.16);   // folds
    geo.computeVertexNormals(); put(g, geo, m);
  } else if (name === "jar") {
    put(g, new THREE.CylinderGeometry(0.42, 0.42, 0.82, 20), M("#b81e3a", { roughness: 0.25 }));
    put(g, new THREE.CylinderGeometry(0.36, 0.42, 0.14, 20), M("#e8dfe2", { roughness: 0.2 }), 0, 0.46);
    put(g, Bx(0.5, 0.42, 0.04), M("#f7efdc"), 0, -0.02, 0.41); put(g, Bx(0.22, 0.2, 0.05), M("#d03048"), 0, -0.02, 0.42);
  } else if (name === "lid") {
    put(g, new THREE.CylinderGeometry(0.4, 0.4, 0.16, 20), M("#f0c03a"));
  } else if (name === "bag" || name === "bread") {
    if (name === "bag") { put(g, Bx(1.0, 1.3, 0.7), M("#c49a62"), 0, 0, 0); put(g, Bx(1.04, 0.16, 0.74), M("#a87f4a"), 0, 0.6, 0); put(g, Bx(0.5, 0.4, 0.02), M("#e8d3a8"), 0, -0.1, 0.36); }
    const y = name === "bag" ? 0.85 : 0, crust = M("#b9803e"), mould = M("#6fae4a");
    const loaf = new THREE.Group(); loaf.position.y = y; loaf.rotation.z = name === "bag" ? 0.25 : Math.PI / 2 - 0.15; g.add(loaf);
    put(loaf, new THREE.CapsuleGeometry(0.3, 1.1, 6, 12), crust);
    for (const k of [-0.35, 0, 0.35]) put(loaf, Bx(0.34, 0.08, 0.1), M("#e0b478"), 0, k, 0.27, 0, 0, 0.5);
    for (const [a, b, r] of [[0.16, 0.42, 0.13], [-0.14, 0.14, 0.1], [0.1, -0.22, 0.12], [-0.12, -0.5, 0.09], [0.0, 0.68, 0.1]]) put(loaf, new THREE.SphereGeometry(r, 8, 6), mould, a, b, 0.24); // three years old
  } else if (name === "bucket") {
    const tin = M(o.color ?? "#9aa8b4", { metalness: 0.25, roughness: 0.45, side: THREE.DoubleSide });
    put(g, new THREE.CylinderGeometry(0.72, 0.5, 1.1, 18, 1, true), tin); put(g, new THREE.CylinderGeometry(0.5, 0.5, 0.06, 18), tin, 0, -0.52); put(g, new THREE.TorusGeometry(0.72, 0.06, 8, 24), tin, 0, 0.55, 0, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.67, 0.67, 0.04, 18), M("#4fb8d6", { roughness: 0.2, emissive: "#2a8ab0", emissiveIntensity: 0.3 }), 0, 0.42); put(g, new THREE.TorusGeometry(0.7, 0.045, 8, 20, Math.PI), M("#5a636c"), 0, 0.55, 0);
  } else if (name === "rod") {
    put(g, new THREE.CylinderGeometry(0.05, 0.1, 5.6, 8), M("#8a5a30"), 0, 1.9, 1.5, 0.7); put(g, new THREE.CylinderGeometry(0.022, 0.022, 3.8, 5), M("#f4f4f4"), 0, 2.15, 3.3); put(g, new THREE.SphereGeometry(0.2, 10, 8), M("#e0402e"), 0, 0.3, 3.3);
  } else if (name === "nozzle") {
    put(g, new THREE.CylinderGeometry(0.16, 0.3, 1.5, 14), M("#e0b040", { metalness: 0.4, roughness: 0.35 }), 0, 0, 0.6, Math.PI / 2); put(g, new THREE.CylinderGeometry(0.24, 0.24, 0.9, 14), M("#b8322a"), 0, 0, -0.4, Math.PI / 2);
  }
  return { object: g, update };
};
