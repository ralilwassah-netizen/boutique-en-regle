// Small identity pieces worn on top of the outfit. Head pieces share the head's space (radius 0.6, height 1.2, origin at
// the chin; eyes at y 0.67, mouth at y 0.18). Body pieces share the torso's space (x -1..1, y 2..4, z -0.5..0.5).
import * as THREE from "three";
import type { CharacterDef } from "../../schema/cast";

type V = [number, number, number];
const matte = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, p: V, r: V = [0, 0, 0]) => {
  const x = new THREE.Mesh(geo, m);
  x.position.set(...p); x.rotation.set(...r); x.castShadow = true; x.receiveShadow = true;
  g.add(x);
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

export const buildHeadExtras = (e: NonNullable<CharacterDef["extras"]>) => {
  const g = new THREE.Group();
  if (e.beard) { // hangs over the chest from just under the mouth, with whiskers up the sides, so the mouth stays readable
    const m = matte(e.beard, { flatShading: true });
    const hang = new THREE.CylinderGeometry(0.56, 0.16, 0.86, 7).scale(1, 1, 0.42);
    add(g, hang, m, [0, -0.33, 0.5]);
    m.side = THREE.DoubleSide;
    const wrap = (h: number, y: number, from: number, to: number) => add(g, new THREE.CylinderGeometry(0.635, 0.62, h, 10, 1, true, from, to - from), m, [0, y, 0]);
    wrap(0.12, 0.05, -1.35, 1.35);                        // along the jaw, under the mouth
    for (const s of [-1, 1]) wrap(0.52, 0.3, s > 0 ? 0.95 : -1.75, s > 0 ? 1.75 : -0.95); // whiskers in front of the ears
  }
  if (e.moustache) {
    const m = matte(e.moustache);
    for (const s of [-1, 1]) add(g, box(0.3, 0.09, 0.1), m, [s * 0.14, 0.335, 0.6], [0, s * 0.24, s * -0.22]);
  }
  if (e.glasses) {
    const m = matte(e.glasses, { roughness: 0.5 });
    for (const s of [-1, 1]) {
      add(g, new THREE.TorusGeometry(0.19, 0.022, 8, 28), m, [s * 0.215, 0.67, 0.59], [0, s * 0.34, 0]);
      add(g, box(0.02, 0.03, 0.5), m, [s * 0.6, 0.7, 0.24]);
    }
    add(g, box(0.09, 0.03, 0.03), m, [0, 0.69, 0.63]);
  }
  if (e.topHat) {
    const m = matte(e.topHat);
    add(g, new THREE.CylinderGeometry(0.98, 0.98, 0.07, 28), m, [0, 1.02, 0]);
    add(g, new THREE.CylinderGeometry(0.68, 0.64, 0.85, 28), m, [0, 1.46, 0]);
    add(g, new THREE.CylinderGeometry(0.665, 0.655, 0.15, 28), matte(e.hatBand ?? "#d9a93a"), [0, 1.14, 0]);
  }
  if (e.captainHat) { // a ship captain's cap, a size too big
    const g0 = g, hat = new THREE.Group(); hat.position.y = 0.12; g0.add(hat);
    const m = matte(e.captainHat), gold = matte("#f0c030", { roughness: 0.45 });
    add(hat, new THREE.CylinderGeometry(0.76, 0.72, 0.34, 28), m, [0, 1.06, 0]); add(hat, new THREE.CylinderGeometry(1.08, 0.78, 0.36, 28), matte("#fbf8f0"), [0, 1.4, 0.02], [0.06, 0, 0]); add(hat, new THREE.CylinderGeometry(1.0, 1.08, 0.08, 28), matte("#fbf8f0"), [0, 1.62, 0.03], [0.06, 0, 0]);
    add(hat, new THREE.CylinderGeometry(0.775, 0.755, 0.08, 28), gold, [0, 0.96, 0]); add(hat, new THREE.CylinderGeometry(0.8, 0.8, 0.07, 28, 1, false, -1.15, 2.3), matte("#15171e", { roughness: 0.35 }), [0, 0.95, 0.14], [0.06, 0, 0]);
    add(hat, box(0.1, 0.36, 0.08), gold, [0, 1.32, 0.9]); add(hat, box(0.34, 0.09, 0.08), gold, [0, 1.2, 0.87]); add(hat, box(0.22, 0.08, 0.08), gold, [0, 1.42, 0.93]);
  }
  if (e.badge) { // turns a brimmed hat into a fire helmet: a ridge over the top and a shield on the front
    const m = matte(e.badge);
    add(g, box(0.12, 0.2, 1.2), m, [0, 1.38, 0]);
    add(g, box(0.42, 0.44, 0.08), m, [0, 1.16, 0.74], [-0.3, 0, 0]);
  }
  return g;
};

export const buildBodyExtras = (e: NonNullable<CharacterDef["extras"]>) => {
  const g = new THREE.Group();
  if (e.backpack) {
    const m = matte(e.backpack), dark = matte("#" + new THREE.Color(e.backpack).multiplyScalar(0.6).getHexString());
    add(g, box(1.5, 1.6, 0.6), m, [0, 3.1, -0.8]);
    add(g, box(1.1, 0.6, 0.16), dark, [0, 2.75, -1.17]);
    for (const s of [-1, 1]) { add(g, box(0.24, 1.75, 0.05), m, [s * 0.66, 3.13, 0.52]); add(g, box(0.24, 0.05, 1.06), m, [s * 0.66, 4.02, 0]); }
  }
  return g;
};
