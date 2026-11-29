import * as THREE from 'three';
import { buildVessel, ROTOR_X, deckY } from './vessel';
import { OCEAN_FRAG, OCEAN_VERT, RING_FRAG, RING_VERT, SKY_FRAG, SKY_VERT, SMOKE_FRAG, SMOKE_VERT, WIND_FRAG, WIND_VERT } from './shaders';
import type { StageState } from '../director';

export interface Quality {
  tier: 'high' | 'low';
  dpr: number;
  oceanSeg: number;
  smoke: number;
  wind: boolean;
  cloudOctaves: number;
}

export interface FrameOptions {
  time: number;
  pointer: { x: number; y: number };
  snap: boolean;
  frozen: boolean;
}

export interface StageScene {
  canvas: HTMLCanvasElement;
  resize(w: number, h: number): void;
  frame(state: StageState, dt: number, o: FrameOptions): void;
  project(name: string): { x: number; y: number; ok: boolean };
  setPixelRatio(r: number): void;
  dispose(): void;
}

const C = (hex: string) => new THREE.Color(hex);

interface Mood {
  zenith: THREE.Color; mid: THREE.Color; horizon: THREE.Color; sun: THREE.Color; sunDir: THREE.Vector3; sunI: number; glow: number;
  hemiSky: THREE.Color; hemiGround: THREE.Color; hemiI: number; deep: THREE.Color; scatter: THREE.Color; foam: THREE.Color;
  fog: number; exposure: number; stars: number; lights: number; clouds: number; power: number; smokeTint: THREE.Color;
}

const dir = (elev: number, az: number) => {
  const e = THREE.MathUtils.degToRad(elev), a = THREE.MathUtils.degToRad(az);
  return new THREE.Vector3(Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)).normalize();
};

/** 0 · dusk (the problem) — 1 · blue hour (the data) — 2 · dawn (the future). */
const MOODS: Mood[] = [
  {
    zenith: C('#040b1c'), mid: C('#132443'), horizon: C('#8c5e57'), sun: C('#ffae80'), sunDir: dir(2.2, -62), sunI: 2.1, glow: 0.9,
    hemiSky: C('#5d73a0'), hemiGround: C('#121a27'), hemiI: 1.0, deep: C('#020c17'), scatter: C('#123a4a'), foam: C('#b9c6d2'),
    fog: 0.0006, exposure: 0.95, stars: 0, lights: 0.4, clouds: 0.45, power: 900, smokeTint: C('#353d4a'),
  },
  {
    zenith: C('#030814'), mid: C('#0b1a33'), horizon: C('#1d3656'), sun: C('#a9c3ff'), sunDir: dir(24, 58), sunI: 1.15, glow: 0.22,
    hemiSky: C('#3d5d90'), hemiGround: C('#08101b'), hemiI: 1.25, deep: C('#020a14'), scatter: C('#082436'), foam: C('#8a9aac'),
    fog: 0.0007, exposure: 1.08, stars: 1, lights: 1, clouds: 0.35, power: 1400, smokeTint: C('#2a3340'),
  },
  {
    zenith: C('#2c5f97'), mid: C('#7fa6c9'), horizon: C('#f0d3b2'), sun: C('#fff0d6'), sunDir: dir(7.5, -118), sunI: 2.9, glow: 0.95,
    hemiSky: C('#b4d0ee'), hemiGround: C('#33475c'), hemiI: 1.25, deep: C('#0b2d48'), scatter: C('#2a7e91'), foam: C('#eef3f6'),
    fog: 0.00046, exposure: 1.0, stars: 0, lights: 0.06, clouds: 0.6, power: 700, smokeTint: C('#8b95a1'),
  },
];

function mood(m: number): Mood {
  const i = m <= 1 ? 0 : 1;
  const t = THREE.MathUtils.clamp(m - i, 0, 1);
  const a = MOODS[i], b = MOODS[i + 1];
  const col = (k: keyof Mood) => (a[k] as THREE.Color).clone().lerp(b[k] as THREE.Color, t);
  const num = (k: keyof Mood) => THREE.MathUtils.lerp(a[k] as number, b[k] as number, t);
  return {
    zenith: col('zenith'), mid: col('mid'), horizon: col('horizon'), sun: col('sun'), sunDir: a.sunDir.clone().lerp(b.sunDir, t).normalize(),
    sunI: num('sunI'), glow: num('glow'), hemiSky: col('hemiSky'), hemiGround: col('hemiGround'), hemiI: num('hemiI'),
    deep: col('deep'), scatter: col('scatter'), foam: col('foam'), fog: num('fog'), exposure: num('exposure'),
    stars: num('stars'), lights: num('lights'), clouds: num('clouds'), power: num('power'), smokeTint: col('smokeTint'),
  };
}

/** Same four Gerstner waves as the ocean shader: dir.x, dir.z, steepness, wavelength. */
const WAVES: [number, number, number, number][] = [
  [1.0, 0.25, 0.07, 140],
  [0.6, 1.0, 0.08, 75],
  [-0.3, 1.0, 0.09, 38],
  [0.95, -0.45, 0.1, 19],
];

function waveHeight(x: number, z: number, t: number, shift: number, calm: number) {
  let y = 0;
  for (const [dx, dz, s, L] of WAVES) {
    const len = Math.hypot(dx, dz);
    const k = (2 * Math.PI) / L;
    const c = Math.sqrt(9.8 / k);
    const f = k * ((dx / len) * (x + shift) + (dz / len) * z - c * t);
    y += ((s * calm) / k) * Math.sin(f);
  }
  return y;
}

const RING_R = 152;

export function createScene(canvas: HTMLCanvasElement, q: Quality): StageScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: q.tier === 'high', alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(q.dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a1528, 0.0006);
  const camera = new THREE.PerspectiveCamera(34, 1, 1, 9000);

  /* ── Sky ─────────────────────────────────────────────── */
  const skyUniforms = {
    uZenith: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunColor: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunGlow: { value: 1 }, uStars: { value: 0 }, uTime: { value: 0 },
    uClouds: { value: 0.6 }, uOct: { value: q.cloudOctaves },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(6000, 40, 20),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false }),
  );
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  /* ── Ocean ───────────────────────────────────────────── */
  const OCEAN_SIZE = 3600;
  const oceanGeo = new THREE.PlaneGeometry(OCEAN_SIZE, OCEAN_SIZE, q.oceanSeg, q.oceanSeg);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanUniforms = {
    ...skyUniforms,
    uShift: { value: 0 },
    uWaves: { value: WAVES.map(w => new THREE.Vector4(...w)) },
    uCalm: { value: 1 },
    uDeep: { value: new THREE.Color() }, uScatter: { value: new THREE.Color() }, uFoamTint: { value: new THREE.Color() },
    uFog: { value: 0.0006 }, uSpeed: { value: 1 }, uDetail: { value: q.tier === 'high' ? 1 : 0.7 }, uSunPower: { value: 900 },
  };
  const ocean = new THREE.Mesh(oceanGeo, new THREE.ShaderMaterial({ vertexShader: OCEAN_VERT, fragmentShader: OCEAN_FRAG, uniforms: oceanUniforms, fog: false }));
  ocean.frustumCulled = false;
  scene.add(ocean);
  const oceanStep = OCEAN_SIZE / q.oceanSeg;

  /* ── Vessel ──────────────────────────────────────────── */
  const vessel = buildVessel();
  scene.add(vessel.group);

  /* ── Lights + environment ────────────────────────────── */
  const hemi = new THREE.HemisphereLight(0x6f86b0, 0x10151f, 0.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  scene.add(sun, sun.target);
  const pmrem = new THREE.PMREMGenerator(renderer);
  {
    const m = mood(0.8);
    skyUniforms.uZenith.value.copy(m.zenith); skyUniforms.uMid.value.copy(m.mid); skyUniforms.uHorizon.value.copy(m.horizon);
    skyUniforms.uSunColor.value.copy(m.sun); skyUniforms.uSunDir.value.copy(m.sunDir);
    const envScene = new THREE.Scene();
    const envSky = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), new THREE.ShaderMaterial({ vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, uniforms: { ...skyUniforms, uStars: { value: 0 }, uClouds: { value: 0 } }, side: THREE.BackSide, depthWrite: false }));
    envScene.add(envSky);
    const rt = pmrem.fromScene(envScene, 0, 0.1, 400);
    scene.environment = rt.texture;
    envSky.geometry.dispose();
    (envSky.material as THREE.Material).dispose();
  }

  /* ── Exhaust ─────────────────────────────────────────── */
  const smokeGeo = new THREE.BufferGeometry();
  const seeds = new Float32Array(q.smoke);
  const rands = new Float32Array(q.smoke * 3);
  for (let i = 0; i < q.smoke; i++) { seeds[i] = i / q.smoke; rands[i * 3] = Math.random(); rands[i * 3 + 1] = Math.random(); rands[i * 3 + 2] = Math.random(); }
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.smoke * 3), 3));
  smokeGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  smokeGeo.setAttribute('aRand', new THREE.BufferAttribute(rands, 3));
  const smokeUniforms = { uTime: { value: 0 }, uOrigin: { value: new THREE.Vector3() }, uScale: { value: 600 }, uSmoke: { value: 0.7 }, uTint: { value: new THREE.Color('#3b4350') }, uLight: { value: new THREE.Color('#ffffff') } };
  const smoke = new THREE.Points(smokeGeo, new THREE.ShaderMaterial({ vertexShader: SMOKE_VERT, fragmentShader: SMOKE_FRAG, uniforms: smokeUniforms, transparent: true, depthWrite: false }));
  smoke.frustumCulled = false;
  scene.add(smoke);

  /* ── Pay-as-you-save loop ring + stage nodes ─────────── */
  const ringUniforms = { uRing: { value: 0 }, uStep: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color('#22d3ee') } };
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(RING_R - 1.6, RING_R + 1.6, 256, 1),
    new THREE.ShaderMaterial({ vertexShader: RING_VERT, fragmentShader: RING_FRAG, uniforms: ringUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 1.4;
  scene.add(ring);
  const ringAnchors: THREE.Vector3[] = [];
  const nodeGeo = new THREE.CircleGeometry(5.5, 32);
  const nodeMats: THREE.MeshBasicMaterial[] = [];
  for (let i = 0; i < 6; i++) {
    // node i sits at "i o'clock × 2", clockwise from 12 when seen from above
    const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
    const v = new THREE.Vector3(Math.cos(a) * RING_R, 1.6, Math.sin(a) * RING_R);
    ringAnchors.push(v);
    const mat = new THREE.MeshBasicMaterial({ color: C('#22d3ee'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    nodeMats.push(mat);
    const node = new THREE.Mesh(nodeGeo, mat);
    node.rotation.x = -Math.PI / 2;
    node.position.copy(v);
    scene.add(node);
  }

  /* ── Wind streamlines (desktop tier) ─────────────────── */
  const windUniforms = { uWind: { value: 0 }, uTime: { value: 0 }, uColor: { value: new THREE.Color('#bff6ff') } };
  let windLines: THREE.LineSegments | null = null;
  if (q.wind) {
    const pos: number[] = [], ts: number[] = [], ph: number[] = [];
    const SEG = 40;
    for (let j = 0; j < 30; j++) {
      const rx = ROTOR_X[j % 4] + (Math.random() - 0.5) * 26;
      const h = deckY(rx) + 5 + Math.random() * 24;
      const phase = Math.random();
      let prev: [number, number, number] | null = null;
      for (let i = 0; i <= SEG; i++) {
        const t = i / SEG;
        const z = 150 - t * 300;
        const x = rx - 9 * Math.tanh(-z / 45) + Math.sin(t * 7 + j) * 0.8;
        const y = h + Math.sin(t * 3.1 + j) * 1.2;
        if (prev) { pos.push(...prev, x, y, z); ts.push((i - 1) / SEG, t); ph.push(phase, phase); }
        prev = [x, y, z];
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1));
    windLines = new THREE.LineSegments(g, new THREE.ShaderMaterial({ vertexShader: WIND_VERT, fragmentShader: WIND_FRAG, uniforms: windUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    windLines.frustumCulled = false;
    scene.add(windLines);
  }

  /* ── Frame loop state ────────────────────────────────── */
  const camPos = new THREE.Vector3(-210, 16, 330);
  const camTarget = new THREE.Vector3(10, 9, 0);
  const desiredPos = new THREE.Vector3();
  const desiredTarget = new THREE.Vector3();
  let fov = 34;
  let shift = 0;
  let first = true;
  let width = 1, height = 1;
  let rotorAngle = 0;
  const heave = { y: 0, pitch: 0, roll: 0 };
  const tmp = new THREE.Vector3();

  const resize = (w: number, h: number) => {
    width = Math.max(1, w); height = Math.max(1, h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    smokeUniforms.uScale.value = height * q.dpr * 0.9;
  };

  const frame = (s: StageState, dt: number, o: FrameOptions) => {
    const t = o.frozen ? 40 : o.time;
    const m = mood(s.mood);

    // mood → uniforms, lights, fog, exposure
    skyUniforms.uZenith.value.copy(m.zenith); skyUniforms.uMid.value.copy(m.mid); skyUniforms.uHorizon.value.copy(m.horizon);
    skyUniforms.uSunColor.value.copy(m.sun); skyUniforms.uSunDir.value.copy(m.sunDir);
    skyUniforms.uSunGlow.value = m.glow; skyUniforms.uStars.value = m.stars; skyUniforms.uClouds.value = m.clouds; skyUniforms.uTime.value = t;
    oceanUniforms.uDeep.value.copy(m.deep); oceanUniforms.uScatter.value.copy(m.scatter); oceanUniforms.uFoamTint.value.copy(m.foam);
    oceanUniforms.uFog.value = m.fog; oceanUniforms.uSunPower.value = m.power; oceanUniforms.uSpeed.value = 0.35 + 0.65 * s.speed;
    (scene.fog as THREE.FogExp2).color.copy(m.horizon).lerp(m.zenith, 0.35);
    (scene.fog as THREE.FogExp2).density = m.fog * 0.75;
    hemi.color.copy(m.hemiSky); hemi.groundColor.copy(m.hemiGround); hemi.intensity = m.hemiI;
    sun.color.copy(m.sun); sun.intensity = m.sunI;
    sun.position.copy(m.sunDir).multiplyScalar(500);
    renderer.toneMappingExposure = m.exposure;
    vessel.windows.emissiveIntensity = 0.28 * m.lights;
    vessel.navLights.forEach(l => { (l.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(m.lights * 1.2, 0, 1); });

    // ship motion: the water slides aft past a ship held at the origin
    if (!o.frozen) shift += dt * 6.7 * (0.3 + 0.7 * s.speed);
    oceanUniforms.uTime.value = t;
    oceanUniforms.uShift.value = shift;
    const hb = waveHeight(95, 0, t, shift, 1), hs = waveHeight(-95, 0, t, shift, 1);
    const hp = waveHeight(0, -15, t, shift, 1), hst = waveHeight(0, 15, t, shift, 1);
    const k = o.frozen ? 1 : 1 - Math.exp(-dt * 1.8);
    heave.y += ((hb + hs + hp + hst) / 4 * 0.55 - heave.y) * k;
    heave.pitch += (Math.atan2(hb - hs, 190) * 0.6 - heave.pitch) * k;
    heave.roll += (Math.atan2(hp - hst, 30) * 0.45 - heave.roll) * k;
    vessel.group.position.y = heave.y;
    vessel.group.rotation.set(heave.roll, 0, heave.pitch);
    vessel.group.updateMatrixWorld();

    // rotors rise, then spin
    const r = THREE.MathUtils.clamp(s.rotors, 0, 1);
    const ease = r * r * (3 - 2 * r);
    if (!o.frozen) rotorAngle += dt * s.spin * 3.4;
    vessel.rotors.forEach((g, i) => {
      const local = THREE.MathUtils.clamp(ease * 1.6 - i * 0.2, 0, 1);
      g.visible = local > 0.002;
      g.scale.set(1, Math.max(0.001, local), 1);
      g.rotation.y = rotorAngle + i * 0.9;
    });
    (vessel.rotors[0].children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>).material.emissiveIntensity = 0.12 * s.glow;
    vessel.glow.opacity = 0.85 * s.glow;

    // exhaust
    tmp.copy(vessel.funnelTop).applyMatrix4(vessel.group.matrixWorld);
    smokeUniforms.uOrigin.value.copy(tmp);
    smokeUniforms.uTime.value = t;
    smokeUniforms.uSmoke.value = s.smoke;
    smokeUniforms.uTint.value.copy(m.smokeTint);
    smokeUniforms.uLight.value.copy(m.sun).multiplyScalar(0.6).add(m.hemiSky.clone().multiplyScalar(0.4));
    smoke.visible = s.smoke > 0.01;

    // loop ring
    ringUniforms.uRing.value = s.ring; ringUniforms.uStep.value = s.ringStep; ringUniforms.uTime.value = t;
    ring.visible = s.ring > 0.01;
    nodeMats.forEach((mat, i) => { mat.opacity = s.ring * (i < s.ringStep - 0.02 ? 1 : 0.28); mat.visible = s.ring > 0.01; });

    // wind
    if (windLines) { windUniforms.uWind.value = s.wind; windUniforms.uTime.value = t; windLines.visible = s.wind > 0.01; }

    // camera: blended keyframe + portrait reframing + drift + pointer parallax, critically damped
    desiredTarget.set(...s.target);
    desiredPos.set(...s.cam);
    let f = s.fov;
    const aspect = width / height;
    if (aspect < 1.05) {
      const g = 1.05 / aspect - 1;
      desiredPos.sub(desiredTarget).multiplyScalar(1 + g * 0.6).add(desiredTarget);
      f += g * 7;
    }
    if (!o.frozen && s.drift > 0) {
      desiredPos.x += Math.sin(t * 0.07) * 7 * s.drift;
      desiredPos.y += Math.sin(t * 0.11) * 1.6 * s.drift;
      desiredPos.z += Math.cos(t * 0.05) * 6 * s.drift;
    }
    desiredPos.x += o.pointer.x * 9; desiredPos.y += o.pointer.y * 4;
    desiredTarget.x += o.pointer.x * 3; desiredTarget.y += o.pointer.y * 1.5;
    if (first || o.snap) { camPos.copy(desiredPos); camTarget.copy(desiredTarget); fov = f; first = false; }
    else {
      const a = 1 - Math.exp(-dt * 3.0);
      camPos.lerp(desiredPos, a); camTarget.lerp(desiredTarget, a); fov += (f - fov) * a;
    }
    camPos.y = Math.max(camPos.y, 4);
    camera.position.copy(camPos);
    camera.lookAt(camTarget);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    // keep the finite ocean under the camera, snapped to its grid so vertices don't swim
    ocean.position.set(Math.round(camPos.x / oceanStep) * oceanStep, 0, Math.round(camPos.z / oceanStep) * oceanStep);
    sky.position.copy(camPos);

    renderer.render(scene, camera);
  };

  const project = (name: string) => {
    if (name.startsWith('ring')) tmp.copy(ringAnchors[Number(name.slice(4))] ?? ringAnchors[0]);
    else {
      const a = vessel.anchors[name];
      if (!a) return { x: 0, y: 0, ok: false };
      tmp.copy(a).applyMatrix4(vessel.group.matrixWorld);
    }
    tmp.project(camera);
    const ok = tmp.z > -1 && tmp.z < 1 && Math.abs(tmp.x) < 1.08 && Math.abs(tmp.y) < 1.08;
    return { x: (tmp.x * 0.5 + 0.5) * width, y: (-tmp.y * 0.5 + 0.5) * height, ok };
  };

  const dispose = () => {
    vessel.dispose();
    scene.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach(x => x.dispose()); else mat?.dispose();
    });
    scene.environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  const setPixelRatio = (r: number) => { renderer.setPixelRatio(r); resize(width, height); smokeUniforms.uScale.value = height * r * 0.9; };

  return { canvas, resize, frame, project, setPixelRatio, dispose };
}
