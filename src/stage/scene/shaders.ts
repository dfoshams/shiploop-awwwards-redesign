/* GLSL for the vessel stage: sky, ocean, exhaust, loop ring, wind lines. */

/** Shared sky model — used by the dome and by the ocean's reflections. */
export const SKY_CHUNK = /* glsl */ `
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uSunGlow;

vec3 skyColor(vec3 dir) {
  float h = clamp(dir.y, -0.2, 1.0);
  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.11, h));
  col = mix(col, uZenith, smoothstep(0.07, 0.6, h));
  float sd = max(dot(dir, uSunDir), 0.0);
  float low = 1.0 - smoothstep(0.0, 0.5, h);
  col += uSunColor * (pow(sd, 10.0) * 0.16 * low + pow(sd, 90.0) * 0.5) * uSunGlow;
  col += uSunColor * smoothstep(0.99984, 0.99991, sd) * 5.0 * step(-0.02, uSunDir.y);
  col = mix(col, uHorizon * 1.05, exp(-abs(h) * 34.0) * 0.32);
  return col;
}
`;

export const NOISE_CHUNK = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p, int oct) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++) { if (i >= oct) break; v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}
`;

export const SKY_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
  gl_Position.z = gl_Position.w; // always at the far plane
}
`;

export const SKY_FRAG = /* glsl */ `
${SKY_CHUNK}
${NOISE_CHUNK}
uniform float uStars;
uniform float uTime;
uniform float uClouds;
uniform int uOct;
varying vec3 vWorld;
void main() {
  vec3 dir = normalize(vWorld - cameraPosition);
  vec3 col = skyColor(dir);
  // thin cloud bands near the horizon, lit toward the sun
  if (uClouds > 0.0 && dir.y > -0.02) {
    vec2 uv = dir.xz / (dir.y + 0.16) * 0.9 + vec2(uTime * 0.004, 0.0);
    float c = fbm(uv * vec2(1.0, 2.6), uOct);
    c = smoothstep(0.56, 0.9, c) * smoothstep(0.3, 0.02, dir.y);
    float lit = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0), 6.0);
    vec3 cloudCol = mix(uMid * 0.8 + uZenith * 0.25, uSunColor * 0.75 + uHorizon * 0.35, lit * uSunGlow);
    col = mix(col, cloudCol, c * uClouds);
  }
  if (uStars > 0.0 && dir.y > 0.04) {
    vec3 d = dir * 420.0;
    float s = hash21(floor(d.xy) + floor(d.z) * 7.13);
    float star = step(0.9975, s) * smoothstep(0.04, 0.35, dir.y);
    col += vec3(0.75, 0.85, 1.0) * star * uStars * (0.6 + 0.4 * sin(uTime * 2.0 + s * 90.0));
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Four Gerstner waves; the same set is evaluated on the CPU for ship motion. */
export const OCEAN_VERT = /* glsl */ `
uniform float uTime;
uniform float uShift;
uniform vec4 uWaves[4];   // dir.x, dir.y, steepness, wavelength
uniform float uCalm;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vHeight;

vec3 gerstner(vec4 w, vec2 p, float dist, inout vec3 tangent, inout vec3 binormal) {
  float k = 6.2831853 / w.w;
  float c = sqrt(9.8 / k);
  vec2 d = normalize(w.xy);
  // short waves fade out with distance so they never alias against the grid
  float s = w.z * uCalm * smoothstep(w.w * 34.0, w.w * 12.0, dist);
  float f = k * (dot(d, p) - c * uTime);
  float a = s / k;
  float sf = sin(f), cf = cos(f);
  tangent += vec3(-d.x * d.x * s * sf, d.x * s * cf, -d.x * d.y * s * sf);
  binormal += vec3(-d.x * d.y * s * sf, d.y * s * cf, -d.y * d.y * s * sf);
  return vec3(d.x * a * cf, a * sf, d.y * a * cf);
}

void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec2 p = w.xz + vec2(uShift, 0.0);
  vec3 tangent = vec3(1.0, 0.0, 0.0);
  vec3 binormal = vec3(0.0, 0.0, 1.0);
  vec3 disp = vec3(0.0);
  float dist = distance(w.xz, cameraPosition.xz);
  for (int i = 0; i < 4; i++) disp += gerstner(uWaves[i], p, dist, tangent, binormal);
  float fade = smoothstep(2600.0, 900.0, dist);
  w.xyz += disp * fade;
  vWorld = w.xyz;
  vHeight = disp.y * fade;
  vNormal = normalize(mix(vec3(0.0, 1.0, 0.0), normalize(cross(binormal, tangent)), fade));
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const OCEAN_FRAG = /* glsl */ `
${SKY_CHUNK}
${NOISE_CHUNK}
uniform float uTime;
uniform float uShift;
uniform vec3 uDeep;
uniform vec3 uScatter;
uniform vec3 uFoamTint;
uniform float uFog;
uniform float uSpeed;
uniform float uDetail;
uniform float uSunPower;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vHeight;

float hullHalf(float x) {
  if (x > 58.0) return 16.1 * sqrt(max(0.0, 1.0 - pow(clamp((x - 58.0) / 52.0, 0.0, 1.0), 2.0)));
  if (x < -78.0) return 16.1 * (1.0 - 0.5 * pow(clamp((-78.0 - x) / 33.0, 0.0, 1.0), 1.6));
  return 16.1;
}

void main() {
  vec3 V = normalize(cameraPosition - vWorld);
  float dist = length(cameraPosition - vWorld);
  vec2 p = vWorld.xz + vec2(uShift, 0.0);

  // fine ripples, faded with distance
  float dFade = smoothstep(900.0, 40.0, dist) * uDetail;
  vec2 q = p * 0.075;
  float n1 = vnoise(q + vec2(uTime * 0.35, uTime * 0.12));
  float n2 = vnoise(q * 2.3 - vec2(uTime * 0.2, uTime * 0.41));
  float e = 0.35;
  float nx = vnoise(q + vec2(e, 0.0) + vec2(uTime * 0.35, uTime * 0.12)) - n1;
  float nz = vnoise(q + vec2(0.0, e) + vec2(uTime * 0.35, uTime * 0.12)) - n1;
  float nx2 = vnoise(q * 2.3 + vec2(e, 0.0) - vec2(uTime * 0.2, uTime * 0.41)) - n2;
  float nz2 = vnoise(q * 2.3 + vec2(0.0, e) - vec2(uTime * 0.2, uTime * 0.41)) - n2;
  vec3 N = normalize(vNormal + vec3(-(nx + nx2 * 0.6), 0.0, -(nz + nz2 * 0.6)) * 0.32 * dFade);

  float NdV = max(dot(N, V), 0.0);
  float fres = 0.02 + 0.98 * pow(1.0 - NdV, 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 refl = skyColor(R);

  float sunUp = smoothstep(-0.05, 0.08, uSunDir.y);
  float diff = max(dot(N, uSunDir), 0.0) * 0.5 + 0.5;
  vec3 body = mix(uDeep, uScatter, clamp(vHeight * 0.22 + 0.25, 0.0, 1.0) * 0.55) * (0.55 + 0.45 * diff);
  vec3 col = mix(body, refl, fres);

  vec3 H = normalize(uSunDir + V);
  float spec = pow(max(dot(N, H), 0.0), uSunPower) * 3.2 + pow(max(dot(N, H), 0.0), 70.0) * 0.12;
  col += uSunColor * spec * uSunGlow * sunUp;

  // wake, hull-side and bow foam (ship frame; the pattern moves with the water)
  vec2 s = vWorld.xz;
  float foam = 0.0;
  float d = -110.0 - s.x;
  if (d > 0.0) {
    float centre = exp(-pow(s.y / (8.0 + d * 0.05), 2.0)) * exp(-d / 620.0);
    float edge = exp(-pow((abs(s.y) - d * 0.34 - 6.0) / (1.3 + d * 0.014), 2.0)) * exp(-d / 380.0);
    foam = centre * 0.95 + edge * 0.7;
  }
  if (s.x > -114.0 && s.x < 118.0) {
    float hb = hullHalf(s.x);
    float side = exp(-pow((abs(s.y) - hb - 0.6) / (1.4 + max(0.0, s.x - 60.0) * 0.03), 2.0));
    foam = max(foam, side * (0.25 + 0.75 * smoothstep(20.0, 108.0, s.x)));
  }
  foam = max(foam, exp(-pow(length(vec2(s.x - 114.0, s.y * 0.8)) / 10.0, 2.0)) * 0.9);
  float fn = fbm(p * 0.07, 4);
  float fn2 = fbm(p * 0.33 + 7.3, 2);
  foam *= smoothstep(0.3, 0.7, fn * 0.65 + fn2 * 0.45) * uSpeed;
  foam += smoothstep(1.9, 2.6, vHeight) * smoothstep(0.66, 0.82, fn2) * 0.22 * smoothstep(500.0, 80.0, dist);
  vec3 foamCol = uFoamTint * (0.55 + 0.45 * diff);
  col = mix(col, foamCol, clamp(foam, 0.0, 1.0));

  // distance fog into the horizon colour seen in this direction
  float f = 1.0 - exp(-pow(dist * uFog, 1.6));
  vec3 fogCol = skyColor(normalize(vec3(-V.x, 0.015, -V.z)));
  col = mix(col, fogCol, clamp(f, 0.0, 1.0));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Stateless exhaust particles drifting aft from the funnel. */
export const SMOKE_VERT = /* glsl */ `
uniform float uTime;
uniform vec3 uOrigin;
uniform float uScale;
attribute float aSeed;
attribute vec3 aRand;
varying float vAge;
varying float vSeed;
void main() {
  float age = fract(uTime * 0.075 + aSeed);
  vAge = age;
  vSeed = aSeed;
  vec3 pos = uOrigin + vec3(
    -age * 78.0 - aRand.x * 6.0,
    age * 30.0 + age * age * 16.0 + aRand.y * 2.0,
    -age * 52.0 + (aRand.z - 0.5) * (4.0 + age * 40.0) + sin(age * 6.0 + aSeed * 30.0) * 3.0
  );
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = (9.0 + age * 72.0) * uScale / max(1.0, -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

export const SMOKE_FRAG = /* glsl */ `
uniform float uSmoke;
uniform vec3 uTint;
uniform vec3 uLight;
varying float vAge;
varying float vSeed;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  float a = smoothstep(0.5, 0.05, r);
  a = a * a * smoothstep(0.0, 0.05, vAge) * pow(1.0 - vAge, 1.5) * uSmoke * 0.34;
  vec3 col = mix(uTint, uTint * 0.6 + uLight * 0.4, vAge);
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** The pay-as-you-save loop drawn on the sea around the ship. */
export const RING_VERT = /* glsl */ `
varying vec2 vLocal;
void main() {
  vLocal = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const RING_FRAG = /* glsl */ `
uniform float uRing;
uniform float uStep;
uniform float uTime;
uniform vec3 uColor;
varying vec2 vLocal;
void main() {
  float ang = atan(vLocal.y, vLocal.x);           // -pi..pi
  float a = fract(0.25 - ang / 6.2831853 + 1.0);  // 0 at 12 o'clock, clockwise
  float lit = smoothstep(uStep / 6.0 + 0.004, uStep / 6.0 - 0.004, a);
  float head = fract(uTime * 0.06);
  float pulse = exp(-pow((a - head) * 36.0, 2.0)) + exp(-pow((a - head + 1.0) * 36.0, 2.0));
  float alpha = uRing * (0.16 + lit * 0.7 + pulse * 0.6);
  gl_FragColor = vec4(uColor * (0.7 + lit * 0.6), alpha);
}
`;

export const WIND_VERT = /* glsl */ `
attribute float aT;
attribute float aPhase;
varying float vT;
varying float vPhase;
void main() {
  vT = aT; vPhase = aPhase;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const WIND_FRAG = /* glsl */ `
uniform float uWind;
uniform float uTime;
uniform vec3 uColor;
varying float vT;
varying float vPhase;
void main() {
  float w = fract(vT * 1.6 - uTime * 0.32 + vPhase);
  float dash = smoothstep(0.0, 0.08, w) * smoothstep(0.42, 0.1, w);
  float alpha = dash * sin(vT * 3.14159) * uWind * 0.55;
  gl_FragColor = vec4(uColor, alpha);
}
`;
