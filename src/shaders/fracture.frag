precision highp float;

uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uAccentColor;
uniform vec3 uDarkColorA;
uniform vec3 uDarkColorB;
uniform vec3 uDarkAccentColor;
uniform sampler2D uTexture;
uniform float uTime;
uniform float uHover;
uniform float uThemeMix;
uniform float uLiteMode;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFracture;
varying float vShardIndex;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Studio three-point lighting adapted smoothly across Light & Dark themes
  vec3 keyDir    = normalize(vec3(0.55, 0.82, 0.65));
  vec3 fillDir   = normalize(vec3(-0.70, 0.35, 0.45));
  vec3 bounceDir = normalize(vec3(0.0, -1.0, 0.25));

  float fillDiff   = max(dot(N, fillDir), 0.0);
  float bounceDiff = max(dot(N, bounceDir), 0.0);

  float wrapKey = clamp((dot(N, keyDir) + 0.35) / 1.35, 0.0, 1.0);
  vec3 halfVec  = normalize(keyDir + V);
  float spec    = pow(max(dot(N, halfVec), 0.0), mix(28.0, 34.0, uThemeMix)) * mix(0.24, 0.30, uThemeMix);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0) * mix(0.18, 0.28, uThemeMix);

  // Procedural baked clay/AO texture sample (simplified in Lite Mode)
  vec4 tex = texture2D(uTexture, vUv * 1.5);
  float ceramicSpeckle = mix(hash12(floor(vUv * 180.0)) * mix(0.045, 0.032, uThemeMix), 0.0, uLiteMode);

  vec3 colA   = mix(uColorA, uDarkColorA, uThemeMix);
  vec3 colB   = mix(uColorB, uDarkColorB, uThemeMix);
  vec3 accent = mix(uAccentColor, uDarkAccentColor, uThemeMix);

  vec3 baseClay = mix(colA, colB, clamp(vUv.y * 0.7 + vShardIndex * 0.3, 0.0, 1.0));
  baseClay *= (0.88 + 0.18 * tex.rgb);
  baseClay -= ceramicSpeckle;

  // Reveal warm accent pigment on fractured shard edges
  vec3 innerCore = mix(baseClay, accent, mix(0.62, 0.56, uThemeMix));
  vec3 albedo = mix(baseClay, innerCore, smoothstep(0.08, 0.65, vFracture));

  // Adjusted ambient & key contrast for deep warm dark mode vs sunlit light mode
  float ambientLevel = mix(0.48, 0.34, uThemeMix);
  float keyGain      = mix(0.56, 0.74, uThemeMix);
  vec3 lit = albedo * (ambientLevel + keyGain * wrapKey + 0.18 * fillDiff + 0.12 * bounceDiff);

  vec3 highlightTint = mix(vec3(1.0, 0.97, 0.92), vec3(0.96, 0.95, 0.92), uThemeMix);
  lit += highlightTint * (spec + fresnel * (0.6 + 0.4 * uHover));

  // Subtle ambient occlusion in shard seams
  float seamAo = 1.0 - smoothstep(0.0, 0.2, vFracture) * mix(0.12, 0.22, uThemeMix);
  lit *= seamAo;

  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
}
