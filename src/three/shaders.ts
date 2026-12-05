import * as THREE from "three";

export const hexVec = (hex: string) => {
  const c = new THREE.Color(hex);
  // ShaderMaterial output is not colour-managed, so keep raw sRGB-looking values.
  return new THREE.Vector3(
    Math.pow(c.r, 1 / 2.2),
    Math.pow(c.g, 1 / 2.2),
    Math.pow(c.b, 1 / 2.2),
  );
};

export const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 mod289(vec4 x){return x - floor(x * (1.0 / 289.0)) * 289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

/* ───────────── Planet ───────────── */
export const planetVertex = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform float uDistort;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;
varying float vN;
void main(){
  vec3 p = position;
  float n = snoise(p * 1.35 + vec3(0.0, uTime * 0.22, 0.0));
  float n2 = snoise(p * 3.2 - vec3(uTime * 0.12));
  float disp = (n * 0.045 + n2 * 0.012) * uDistort;
  vec3 np = p + normal * disp;
  vN = n;
  vPos = np;
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(np, 1.0);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const planetFragment = /* glsl */ `
${NOISE_GLSL}
uniform float uTime;
uniform float uOpacity;
uniform vec3 uVolt;
uniform vec3 uPlasma;
uniform vec3 uAcid;
varying vec3 vNormal;
varying vec3 vPos;
varying vec3 vView;
varying float vN;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.3);

  float lat = vPos.y;
  vec3 grad = mix(uAcid, uPlasma, smoothstep(-0.95, -0.05, lat));
  grad = mix(grad, uVolt, smoothstep(-0.05, 0.85, lat));

  // swirling gas-giant bands, domain-warped by noise
  float warp = snoise(vPos * 1.5 + vec3(uTime * 0.04, 0.0, 0.0));
  float bands = sin(lat * 7.5 + warp * 2.4 + uTime * 0.12) * 0.5 + 0.5;
  vec3 bandCol = mix(uVolt, uPlasma, smoothstep(0.15, 0.8, bands));
  bandCol = mix(bandCol, uAcid, smoothstep(0.82, 1.0, bands) * 0.7);

  // sparse, thin glowing cracks
  float ridge = pow(1.0 - abs(snoise(vPos * 1.7 + vec3(0.0, uTime * 0.05, 0.0))), 16.0);

  vec3 body = mix(vec3(0.02, 0.0, 0.06), vec3(0.07, 0.02, 0.2), smoothstep(-0.5, 0.9, vN * 0.5 + 0.5));
  float light = max(dot(N, normalize(vec3(-0.5, 0.6, 0.65))), 0.0);
  body += bandCol * (0.07 + 0.3 * light) * (0.45 + 0.55 * bands);

  vec3 col = body;
  col += grad * ridge * 1.5;

  float lon = atan(vPos.z, vPos.x);
  float latLine = smoothstep(0.965, 1.0, abs(sin(lat * 16.0)));
  float lonLine = smoothstep(0.965, 1.0, abs(sin(lon * 8.0)));
  col += grad * (latLine + lonLine) * (0.12 + 0.55 * fres);

  float sweep = smoothstep(0.02, 0.0, abs(fract(lat * 0.45 + uTime * 0.09) - 0.5) - 0.012);
  col += uPlasma * sweep * 0.55;

  col += mix(uPlasma, uVolt, lat * 0.5 + 0.5) * fres * 1.7;

  gl_FragColor = vec4(col, uOpacity);
}
`;

/* ───────────── Atmosphere ───────────── */
export const atmosphereVertex = /* glsl */ `
varying vec3 vNormal;
void main(){
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
export const atmosphereFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec3 vNormal;
void main(){
  float k = pow(max(0.0, 0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
  vec3 c = mix(uColorA, uColorB, smoothstep(-0.6, 0.6, vNormal.y));
  gl_FragColor = vec4(c * 1.1, clamp(k * 0.8, 0.0, 1.0));
}
`;

/* ───────────── Hologram (floating shapes) ───────────── */
export const holoVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorld;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * wp;
  vNormal = normalize(normalMatrix * normal);
  vView = -mv.xyz;
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * mv;
}
`;
export const holoFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uTime;
uniform float uFade;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vWorld;
void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vView);
  float fres = pow(1.0 - abs(dot(N, V)), 1.8);
  float mixv = clamp(N.y * 0.5 + 0.5 + sin(uTime * 0.6 + vWorld.y * 0.4) * 0.2, 0.0, 1.0);
  vec3 col = mix(uColorA, uColorB, mixv);
  float scan = smoothstep(0.42, 0.5, fract(vWorld.y * 2.6 - uTime * 0.25)) * 0.12;
  float a = fres * 0.6 + 0.05 + scan * 0.8;
  gl_FragColor = vec4(col * (0.45 + fres * 1.3), a * uFade);
}
`;

/* ───────────── Particles ───────────── */
export const particleVertex = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uPR;
uniform float uVel;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec3 p = position;
  p.x += sin(uTime * 0.21 + aPhase * 6.2831) * 0.28;
  p.y += cos(uTime * 0.17 + aPhase * 6.2831) * 0.28;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float depth = max(0.5, -mv.z);
  gl_PointSize = min(aSize * uPR * (16.0 / depth) * (1.0 + uVel), 26.0 * uPR);
  gl_Position = projectionMatrix * mv;
  vColor = aColor;
  vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.3 + aPhase * 40.0));
}
`;
export const particleFragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;
