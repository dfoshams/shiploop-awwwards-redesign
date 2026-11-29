import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Procedural 75,000 DWT Panamax bulk carrier (≈225 m × 32.2 m), modelled in
 * metres with the bow towards +X and the waterline at y = 0. Gearless, seven
 * holds, accommodation and funnel aft — the demonstration vessel of the model.
 * Four medium Flettner rotors (≈24 m × 4 m) stand on the centreline between
 * hatches; they "rise" when the retrofit is introduced.
 */

export const HALF_BEAM = 16.1;
const KEEL = -5;
const TRANSOM_X = -111;
export const ROTOR_X = [-50.4, -2.9, 44.6, 90.6];
export const ROTOR_H = 24;
const HATCH_X = [-62.25, -38.5, -14.75, 9, 32.75, 56.5, 80.25];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Main-deck height with sheer, forecastle and poop deck. */
export function deckY(x: number) {
  const fwd = Math.max(0, (x - 30) / 82);
  let y = 10 + fwd * fwd * 1.4;
  y += 2.4 * smoothstep(92, 96.5, x);
  y += 2.4 * smoothstep(-86, -90.5, x);
  return y;
}

/** Half-breadth of the hull at (x, y). */
export function halfBreadth(x: number, y: number) {
  const yn = clamp((y - KEEL) / (deckY(x) - KEEL), 0, 1);
  if (x >= 58) {
    const stem = 109.5 + 0.28 * (y - KEEL);
    const u = clamp((x - 58) / (stem - 58), 0, 1);
    const p = 1.9 + 0.9 * yn;
    return HALF_BEAM * Math.pow(Math.max(0, 1 - Math.pow(u, p)), 1 / p);
  }
  if (x <= -78) {
    const u = clamp((-78 - x) / (-78 - TRANSOM_X), 0, 1);
    return HALF_BEAM * (1 - lerp(0.62, 0.28, yn) * Math.pow(u, 1.6));
  }
  return HALF_BEAM;
}

const C = (hex: string) => new THREE.Color(hex);
const COL = {
  bottom: C('#7a302b'),
  boot: C('#d9dee3'),
  topside: C('#22354c'),
  topsideHi: C('#4a6482'),
  deck: C('#4a2b27'),
};

/** Heights of hull rows; pairs are close together so colour bands stay crisp. */
const ROWS = [KEEL, -1.8, 2.5, 2.56, 2.86, 2.92, 5.6, 8.2, 1.0 /* deck-relative: last row */];

function hullColor(y: number, top: number) {
  if (y < 2.53) return COL.bottom;
  if (y < 2.89) return COL.boot;
  return y > top - 0.5 ? COL.topsideHi : COL.topside;
}

/** Station x positions, with the forebody in "u" space so the stem closes. */
function stations(): { x: (y: number) => number }[] {
  const list: { x: (y: number) => number }[] = [];
  const aft = 10, mid = 6, fore = 26;
  for (let i = 0; i <= aft; i++) { const x = lerp(TRANSOM_X, -78, i / aft); list.push({ x: () => x }); }
  for (let i = 1; i < mid; i++) { const x = lerp(-78, 58, i / mid); list.push({ x: () => x }); }
  for (let i = 0; i <= fore; i++) {
    const u = 1 - Math.pow(1 - i / fore, 1.5);
    list.push({ x: (y: number) => 58 + u * (109.5 + 0.28 * (y - KEEL) - 58) });
  }
  return list;
}

function hullGeometry() {
  const st = stations();
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const rings: number[][] = [];
  for (const s of st) {
    // approximate deck height at the top of this (possibly slanted) station
    let xt = s.x(10);
    let top = deckY(xt);
    xt = s.x(top); top = deckY(xt);
    const ys = ROWS.slice(0, -1).filter(y => y < top - 0.4);
    ys.push(top - 0.62, top - 0.35, top);
    const ring: number[] = [];
    // starboard (+z) from deck down, bottom centre, port (-z) back up
    const side = (sign: number, order: number[]) => {
      for (const y of order) {
        const x = s.x(y);
        const b = halfBreadth(x, y);
        ring.push(pos.length / 3);
        pos.push(x, y, sign * b);
        const c = hullColor(y, top);
        col.push(c.r, c.g, c.b);
      }
    };
    side(1, [...ys].reverse());
    ring.push(pos.length / 3);
    const xb = s.x(KEEL);
    pos.push(xb, KEEL, 0);
    col.push(COL.bottom.r, COL.bottom.g, COL.bottom.b);
    side(-1, ys);
    rings.push(ring);
  }
  // rings can differ in row count where deck height changes; resample to the max
  const n = Math.max(...rings.map(r => r.length));
  const norm = rings.map(r => {
    if (r.length === n) return r;
    const out: number[] = [];
    for (let i = 0; i < n; i++) out.push(r[Math.round((i / (n - 1)) * (r.length - 1))]);
    return out;
  });
  for (let s = 0; s < norm.length - 1; s++) {
    const a = norm[s], b = norm[s + 1];
    for (let i = 0; i < n - 1; i++) {
      idx.push(a[i], a[i + 1], b[i]);
      idx.push(a[i + 1], b[i + 1], b[i]);
    }
  }
  // transom cap
  const t = norm[0];
  const ci = pos.length / 3;
  pos.push(TRANSOM_X - 0.02, 3, 0);
  col.push(COL.topside.r, COL.topside.g, COL.topside.b);
  for (let i = 0; i < n - 1; i++) idx.push(ci, t[i + 1], t[i]);
  idx.push(ci, t[0], t[n - 1]);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function deckGeometry() {
  const pos: number[] = [];
  const idx: number[] = [];
  const N = 90, W = 8;
  for (let i = 0; i <= N; i++) {
    const x = lerp(TRANSOM_X + 0.3, 112.6, i / N);
    const y0 = deckY(x);
    const b = Math.max(0.05, halfBreadth(x, y0) - 0.15);
    for (let j = 0; j <= W; j++) {
      const v = j / W * 2 - 1;
      pos.push(x, y0 + 0.02 + 0.25 * (1 - v * v), v * b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) {
    const a = i * (W + 1) + j, b = a + W + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};

function hatchGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (const x of HATCH_X) {
    const y = deckY(x);
    parts.push(box(15.4, 1.5, 16.6, x, y + 0.75, 0));          // coaming
    const top = new THREE.BoxGeometry(15.0, 0.7, 16.2, 1, 1, 2);
    const p = top.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && Math.abs(p.getZ(i)) < 0.1) p.setY(i, p.getY(i) + 0.35); // peaked ridge
    top.translate(x, y + 1.85, 0);
    top.computeVertexNormals();
    parts.push(top);
  }
  return mergeGeometries(parts.map(g => g.toNonIndexed()));
}

function hatchSeams() {
  const parts: THREE.BufferGeometry[] = [];
  for (const x of HATCH_X) {
    const y = deckY(x) + 2.32;
    for (const dx of [-3.8, 0, 3.8]) parts.push(box(0.18, 0.12, 16.3, x + dx, y, 0));
    parts.push(box(15.1, 0.12, 0.22, x, y + 0.05, 0));
  }
  return mergeGeometries(parts.map(g => g.toNonIndexed()));
}

/** Accommodation block, bridge wings, mast and forecastle fittings. */
function superstructure() {
  const base = deckY(-95);
  const tiers = 6, th = 2.85;
  const white: THREE.BufferGeometry[] = [];
  const glass: THREE.BufferGeometry[] = [];
  for (let t = 0; t < tiers; t++) {
    const y0 = base + t * th;
    const back = -103 + (t > 3 ? 0.6 : 0);
    const front = -87 - (t === tiers - 1 ? 0.4 : 0);
    const half = t === tiers - 1 ? 13.0 : 12.0;
    white.push(box(front - back, th - 0.25, half * 2, (front + back) / 2, y0 + th / 2, 0));
    // window bands: front and both sides
    glass.push(box(0.12, 0.62, half * 2 - 2.4, front + 0.07, y0 + th * 0.6, 0));
    glass.push(box(front - back - 2.6, 0.62, 0.12, (front + back) / 2, y0 + th * 0.6, half + 0.07));
    glass.push(box(front - back - 2.6, 0.62, 0.12, (front + back) / 2, y0 + th * 0.6, -half - 0.07));
  }
  const bridgeY = base + tiers * th;
  white.push(box(12.5, 2.6, HALF_BEAM * 2, -94.2, bridgeY + 1.3, 0));          // bridge deck with wings
  glass.push(box(0.12, 1.25, HALF_BEAM * 2 - 1.2, -87.9, bridgeY + 1.45, 0));    // wheelhouse windows
  white.push(box(7, 0.5, 9, -95, bridgeY + 2.85, 0));                            // monkey island
  // mast + radar
  white.push(box(0.7, 7.5, 0.7, -95.5, bridgeY + 6.6, 0));
  white.push(box(0.4, 0.25, 6.5, -95.5, bridgeY + 8.2, 0));
  white.push(box(1.4, 0.25, 0.3, -95.5, bridgeY + 9.9, 0));
  // forecastle: foremast + windlass houses
  const fy = deckY(104);
  white.push(box(0.6, 9.5, 0.6, 103.5, fy + 4.75, 0));
  white.push(box(3.2, 1.2, 2.2, 100, fy + 0.6, 4.2));
  white.push(box(3.2, 1.2, 2.2, 100, fy + 0.6, -4.2));
  // small deck house aft of hatch 1 (bosun store)
  white.push(box(4, 2.6, 6, 88.2, deckY(88) + 1.3, 9));
  return {
    white: mergeGeometries(white.map(g => g.toNonIndexed())),
    glass: mergeGeometries(glass.map(g => g.toNonIndexed())),
    bridgeY,
  };
}

function funnelGeometry() {
  const base = deckY(-106);
  const h = 22;
  const g = new THREE.CylinderGeometry(3.6, 4.6, h, 28, 6);
  g.scale(1.55, 1, 1);
  // rake the funnel aft
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - (p.getY(i) + h / 2) * 0.12);
  g.translate(-106.5, base + h / 2, 0);
  g.computeVertexNormals();
  const band = new THREE.CylinderGeometry(3.85, 3.95, 2.4, 28, 1, true);
  band.scale(1.58, 1, 1);
  band.translate(-106.5 - (h - 4.5) * 0.12, base + h - 4.5, 0);
  const pipes = mergeGeometries([
    new THREE.CylinderGeometry(0.9, 0.9, 3, 12).translate(-109.6, base + h + 1.3, 1.2).toNonIndexed(),
    new THREE.CylinderGeometry(0.6, 0.6, 2.6, 12).translate(-109.2, base + h + 1.1, -1.4).toNonIndexed(),
  ]);
  return { body: g, band, pipes, top: new THREE.Vector3(-109.4, base + h + 2.6, 0) };
}

/** One rotor: base, cylinder with a dark seam (so spin reads), endplate. */
function rotorGeometry() {
  const cyl = new THREE.CylinderGeometry(2, 2, ROTOR_H, 40, 8);
  cyl.translate(0, 2.4 + ROTOR_H / 2, 0);
  const cols: number[] = [];
  const p = cyl.attributes.position as THREE.BufferAttribute;
  const white = C('#eef2f5'), seam = C('#2a3644'), ring = C('#1fb3cc');
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const y = p.getY(i);
    let c = white;
    if (a > 0 && a < 0.42) c = seam;
    if (y > ROTOR_H - 0.4 && y < ROTOR_H + 1.2) c = ring;
    cols.push(c.r, c.g, c.b);
  }
  cyl.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const base = new THREE.CylinderGeometry(2.7, 3.1, 2.4, 28);
  base.translate(0, 1.2, 0);
  const plate = new THREE.CylinderGeometry(3.4, 3.4, 0.35, 40);
  plate.translate(0, 2.4 + ROTOR_H + 0.18, 0);
  const paint = (g: THREE.BufferGeometry, hex: string) => {
    const c = C(hex);
    const n = g.attributes.position.count;
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0).map((_, i) => (i % 3 === 0 ? c.r : i % 3 === 1 ? c.g : c.b)), 3));
    return g;
  };
  return mergeGeometries([cyl.toNonIndexed(), paint(base, '#5b6876').toNonIndexed(), paint(plate, '#e6ebef').toNonIndexed()]);
}

/** A thin light strip along the boot-top — the "efficiency" glow in the closing. */
function glowStrip() {
  const pos: number[] = [];
  const idx: number[] = [];
  const N = 120;
  for (const sign of [1, -1]) {
    const start = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const x = lerp(TRANSOM_X + 0.5, 109, i / N);
      for (const y of [2.62, 2.82]) pos.push(x, y, sign * (halfBreadth(x, y) + 0.08));
    }
    for (let i = 0; i < N; i++) {
      const a = start + i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export interface Vessel {
  group: THREE.Group;
  rotors: THREE.Group[];
  windows: THREE.MeshStandardMaterial;
  glow: THREE.MeshBasicMaterial;
  navLights: THREE.Mesh[];
  funnelTop: THREE.Vector3;
  anchors: Record<string, THREE.Vector3>;
  dispose: () => void;
}

export function buildVessel(): Vessel {
  const group = new THREE.Group();
  const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const mesh = new THREE.Mesh(g, m);
    group.add(mesh);
    disposables.push(g, m);
    return mesh;
  };

  const hullMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.12 });
  add(hullGeometry(), hullMat);
  add(deckGeometry(), new THREE.MeshStandardMaterial({ color: COL.deck, roughness: 0.85, metalness: 0.1 }));
  add(hatchGeometry(), new THREE.MeshStandardMaterial({ color: C('#56677a'), roughness: 0.6, metalness: 0.35 }));
  add(hatchSeams(), new THREE.MeshStandardMaterial({ color: C('#2c3846'), roughness: 0.8 }));

  const sup = superstructure();
  add(sup.white, new THREE.MeshStandardMaterial({ color: C('#dfe4e8'), roughness: 0.72, metalness: 0.05 }));
  const windows = new THREE.MeshStandardMaterial({ color: C('#0d151f'), roughness: 0.45, metalness: 0.15, emissive: C('#ffd59a'), emissiveIntensity: 0 });
  add(sup.glass, windows);

  const f = funnelGeometry();
  add(f.body, new THREE.MeshStandardMaterial({ color: C('#283342'), roughness: 0.55, metalness: 0.3 }));
  add(f.band, new THREE.MeshStandardMaterial({ color: C('#e9edf0'), roughness: 0.6, side: THREE.DoubleSide }));
  add(f.pipes, new THREE.MeshStandardMaterial({ color: C('#11161d'), roughness: 0.9 }));

  const rotorGeo = rotorGeometry();
  const rotorMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.15, emissive: C('#22d3ee'), emissiveIntensity: 0 });
  disposables.push(rotorGeo, rotorMat);
  const rotors: THREE.Group[] = ROTOR_X.map(x => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(rotorGeo, rotorMat);
    g.add(m);
    g.position.set(x, deckY(x), 0);
    g.scale.set(1, 0.001, 1);
    g.visible = false;
    group.add(g);
    return g;
  });

  const glow = new THREE.MeshBasicMaterial({ color: C('#5eead4'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  add(glowStrip(), glow);

  // navigation lights: port red, starboard green, masthead white
  const lightGeo = new THREE.SphereGeometry(0.55, 10, 8);
  disposables.push(lightGeo);
  const mk = (hex: string, x: number, y: number, z: number) => {
    const m = new THREE.MeshBasicMaterial({ color: C(hex), transparent: true, opacity: 0 });
    disposables.push(m);
    const mesh = new THREE.Mesh(lightGeo, m);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const navLights = [
    mk('#ff4d4d', -88.4, sup.bridgeY + 1.6, -HALF_BEAM + 0.3),
    mk('#3dff8a', -88.4, sup.bridgeY + 1.6, HALF_BEAM - 0.3),
    mk('#fff6e0', -95.5, sup.bridgeY + 10.6, 0),
    mk('#fff6e0', 103.5, deckY(104) + 9.8, 0),
  ];

  const anchors: Record<string, THREE.Vector3> = {
    funnel: f.top.clone().add(new THREE.Vector3(0, 2, 0)),
    bridge: new THREE.Vector3(-88, sup.bridgeY + 3, HALF_BEAM),
    bow: new THREE.Vector3(110, deckY(110) + 2, 0),
    stern: new THREE.Vector3(TRANSOM_X, 6, 0),
    midship: new THREE.Vector3(-45, 6, HALF_BEAM),
    deck: new THREE.Vector3(40, deckY(40) + 3, 0),
    waterline: new THREE.Vector3(72, 0.6, halfBreadth(72, 0.6)),
    hatch: new THREE.Vector3(HATCH_X[1], deckY(HATCH_X[1]) + 2.6, 0),
    wake: new THREE.Vector3(-190, 0, 0),
  };
  ROTOR_X.forEach((x, i) => { anchors[`rotor${i}`] = new THREE.Vector3(x, deckY(x) + 2.4 + ROTOR_H + 1, 0); });

  return {
    group, rotors, windows, glow, navLights, funnelTop: f.top, anchors,
    dispose: () => disposables.forEach(d => d.dispose()),
  };
}
