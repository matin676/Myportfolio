precision highp float;

uniform float uLiteMode;
uniform float uThemeMix;

varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vColor;
varying float vSquashAmt;
varying float vDepth;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float ndotv = max(dot(N, V), 0.0);

  // Subtle sea-glass / frosted-resin Fresnel (IOR ~ 1.30 -> F0 ~ 0.017)
  float fresnel = 0.017 + 0.983 * pow(1.0 - ndotv, 3.2);
  float rimBand = pow(1.0 - ndotv, 2.3);

  // Studio softbox lighting
  vec3 keyDir  = normalize(vec3(0.45, 0.85, 0.65));
  vec3 fillDir = normalize(vec3(-0.6, -0.35, 0.6));

  float wrapDiff  = clamp((dot(N, keyDir) + 0.45) / 1.45, 0.0, 1.0);
  float backGlow  = max(dot(-N, keyDir), 0.0) * 0.22;
  float fillSheen = max(dot(N, fillDir), 0.0) * 0.12;

  // Crisp studio highlight + wide frosted satin bloom (simplified in Lite Mode)
  vec3 H = normalize(keyDir + V);
  float specSharp = pow(max(dot(N, H), 0.0), 68.0) * mix(0.55, 0.42, uThemeMix);
  float specSoft  = mix(pow(max(dot(N, H), 0.0), 12.0) * mix(0.16, 0.10, uThemeMix), 0.0, uLiteMode);

  // Light mode: airy sunlit frosted resin; Dark mode: smoked slate-tinted translucent glass
  vec3 lightCore = mix(vec3(0.98, 0.97, 0.95), vColor, 0.58 + 0.22 * wrapDiff);
  vec3 darkCore  = mix(vec3(0.14, 0.14, 0.17), vColor * 0.68, 0.50 + 0.26 * wrapDiff);
  vec3 glassCore = mix(lightCore, darkCore, uThemeMix);

  vec3 lightRim  = mix(vColor, vec3(1.0, 0.99, 0.97), 0.52);
  vec3 darkRim   = mix(vColor * 0.82, vec3(0.96, 0.95, 0.92), 0.36);
  vec3 rimColor  = mix(lightRim, darkRim, uThemeMix);

  vec3 col = mix(glassCore, rimColor, rimBand * 0.62);
  vec3 specTint = mix(vec3(1.0, 0.99, 0.96), vec3(0.96, 0.95, 0.92), uThemeMix);
  col += specTint * (specSharp + specSoft + backGlow * 0.25 + fillSheen);

  // Controlled translucent opacity so foreground text & cards always stay legible
  float centerAlpha = mix(0.16, 0.11, uThemeMix);
  float rimAlpha    = mix(0.54, 0.42, uThemeMix);
  float baseAlpha   = mix(centerAlpha, rimAlpha, fresnel) + specSharp * 0.28;
  float depthFade   = mix(1.0, 0.72, vDepth);
  float alpha       = clamp(baseAlpha * depthFade + vSquashAmt * 0.05, 0.10, mix(0.70, 0.54, uThemeMix));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
}
