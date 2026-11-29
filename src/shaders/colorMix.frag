precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uScrollProgress;
uniform float uScrollVelocity;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uReducedMotion;
uniform float uThemeMix;

// Simplex 2D noise (Ashima / Ian McEwan)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float val = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    val += amp * snoise(p);
    p = rot * p * 1.95 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return val;
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float themeMix = clamp(uThemeMix, 0.0, 1.0);
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect;
  vec2 mouseUv = (uMouse - 0.5) * aspect;

  float motionScale = mix(1.0, 0.18, uReducedMotion);
  float t = uTime * 0.14 * motionScale;
  float vel = clamp(abs(uScrollVelocity), 0.0, 2.5) * motionScale;

  // Light palette: Sunlit studio gouache (normalized 0.0 - 1.0)
  vec3 lBaseA      = vec3(0.968, 0.961, 0.941); // #F7F5F0
  vec3 lBaseB      = vec3(0.929, 0.914, 0.875); // #EDE9DF
  vec3 lTerracotta = vec3(1.000, 0.353, 0.212); // #FF5A36
  vec3 lCobalt     = vec3(0.145, 0.388, 0.922); // #2563EB
  vec3 lOchre      = vec3(0.961, 0.620, 0.043); // #F59E0B
  vec3 lSage       = vec3(0.063, 0.725, 0.506); // #10B981

  // Dark palette: Rich warm charcoal & espresso-slate editorial pigments
  vec3 dBaseA      = vec3(0.086, 0.086, 0.098); // #161619
  vec3 dBaseB      = vec3(0.137, 0.133, 0.157); // #232228
  vec3 dTerracotta = vec3(0.878, 0.427, 0.325); // #E06D53
  vec3 dCobalt     = vec3(0.357, 0.553, 0.937); // #5B8DEF
  vec3 dOchre      = vec3(0.898, 0.663, 0.235); // #E5A93C
  vec3 dSage       = vec3(0.204, 0.702, 0.541); // #34B38A

  vec3 cBaseA      = mix(lBaseA, dBaseA, themeMix);
  vec3 cBaseB      = mix(lBaseB, dBaseB, themeMix);
  vec3 cTerracotta = mix(lTerracotta, dTerracotta, themeMix);
  vec3 cCobalt     = mix(lCobalt, dCobalt, themeMix);
  vec3 cOchre      = mix(lOchre, dOchre, themeMix);
  vec3 cSage       = mix(lSage, dSage, themeMix);

  // Scroll-driven primary & secondary pigment progression
  float s = clamp(uScrollProgress, 0.0, 1.0) * 4.0;
  vec3 pigA = cTerracotta;
  vec3 pigB = cOchre;

  if (s < 1.0) {
    pigA = mix(cTerracotta, cCobalt, smoothstep(0.0, 1.0, s));
    pigB = mix(cOchre, mix(cBaseB, cCobalt, 0.35), smoothstep(0.0, 1.0, s));
  } else if (s < 2.0) {
    float k = smoothstep(1.0, 2.0, s);
    pigA = mix(cCobalt, cTerracotta, k);
    pigB = mix(mix(cBaseB, cCobalt, 0.35), cOchre, k);
  } else if (s < 3.0) {
    float k = smoothstep(2.0, 3.0, s);
    pigA = mix(cTerracotta, cSage, k);
    pigB = mix(cOchre, cCobalt, k);
  } else {
    float k = smoothstep(3.0, 4.0, s);
    pigA = mix(cSage, cOchre, k);
    pigB = mix(cCobalt, cTerracotta, k);
  }

  // Fluid domain-warped coordinate space
  vec2 flow = vec2(
    fbm(uv * 1.35 + vec2(t * 0.7, uScrollProgress * 2.2)),
    fbm(uv * 1.35 + vec2(-t * 0.5, uScrollProgress * 1.7 + 4.1))
  );

  // Pointer ink-ripple influence
  float dMouse = length(uv - mouseUv);
  float mouseSwirl = exp(-dMouse * 2.8) * 0.28 * motionScale;
  vec2 warpedUv = uv + flow * (0.28 + vel * 0.16) + normalize(uv - mouseUv + vec2(0.0001, 0.0002)) * mouseSwirl;

  // Metaball pigment pools that drift and bleed across scroll
  vec2 p1 = vec2(sin(t + uScrollProgress * 4.2) * 0.42, cos(t * 0.8 + uScrollProgress * 3.1) * 0.28);
  vec2 p2 = vec2(cos(t * 0.9 - uScrollProgress * 3.6) * 0.48, sin(t * 1.1 + uScrollProgress * 2.4) * 0.32);
  vec2 p3 = mouseUv * 0.65 + vec2(0.18 * sin(t * 1.2), -0.15 * cos(t * 0.9));

  float m1 = 0.26 / (length(warpedUv - p1) + 0.22);
  float m2 = 0.24 / (length(warpedUv - p2) + 0.24);
  float m3 = 0.17 / (length(warpedUv - p3) + 0.25);

  float field1 = smoothstep(0.42, 0.90, m1 + flow.x * 0.24);
  float field2 = smoothstep(0.44, 0.92, m2 + flow.y * 0.24);
  float field3 = smoothstep(0.40, 0.86, m3);

  float baseNoise = clamp(0.35 + 0.42 * snoise(uv * 1.55 + uScrollProgress), 0.0, 1.0);
  vec3 basePaper = mix(cBaseA, cBaseB, baseNoise);
  vec3 color = basePaper;

  // Balanced wash visibility in both Light and Dark modes (avoiding black crush)
  float washStrength = mix(0.25 + vel * 0.07, 0.44 + vel * 0.11, themeMix);
  float pigmentMixA  = mix(0.55, 0.48, themeMix);
  float pigmentMixB  = mix(0.50, 0.42, themeMix);

  color = mix(color, mix(basePaper, pigA, pigmentMixA), field1 * washStrength);
  color = mix(color, mix(basePaper, pigB, pigmentMixB), field2 * (washStrength * 0.9));
  color = mix(color, mix(basePaper, cOchre, mix(0.38, 0.36, themeMix)), field3 * mix(0.14, 0.24, themeMix));

  // Gouache bleed edge tint
  float bleedEdge = smoothstep(0.15, 0.45, abs(field1 - field2)) * mix(0.06, 0.09, themeMix);
  color = mix(color, pigA * mix(0.92, 0.62, themeMix), bleedEdge);

  // Subtle paper/charcoal grain so texture stays tactile in dark mode
  float grainAmp = mix(0.026, 0.024, themeMix);
  float grain = (hash21(gl_FragCoord.xy + fract(uTime) * 19.0) - 0.5) * grainAmp;
  float fineFiber = snoise(vUv * uResolution * 0.18) * 0.009;
  color += grain + fineFiber;

  // Soft studio vignette without crushing dark edges to black
  float vignette = smoothstep(1.42, 0.32, length(uv));
  vec3 edgeTone = mix(cBaseB * 0.96, cBaseA * 0.92, themeMix);
  color = mix(edgeTone, color, 0.88 + 0.12 * vignette);

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
