attribute vec4 aSquash;

uniform float uTime;

varying vec3 vNormal;
varying vec3 vViewDir;
varying vec3 vColor;
varying vec2 vUv;
varying float vSquashAmt;
varying float vDepth;

void main() {
  vUv = uv;
  #ifdef USE_INSTANCING_COLOR
    vColor = instanceColor;
  #else
    vColor = vec3(0.60, 0.85, 0.76);
  #endif

  vec3 squashDir = normalize(aSquash.xyz + vec3(0.0, 0.0001, 0.0));
  float squash = clamp(aSquash.w, -0.24, 0.32);
  vSquashAmt = abs(squash);

  // Gentle volume-preserving squash and stretch along motion vector
  float along = dot(position, squashDir);
  vec3 parallel = squashDir * along;
  vec3 perp = position - parallel;

  float stretchParallel = 1.0 + squash;
  float stretchPerp = 1.0 / sqrt(max(0.65, stretchParallel));
  vec3 deformedPos = parallel * stretchParallel + perp * stretchPerp;

  vec3 nParallel = squashDir * dot(normal, squashDir);
  vec3 nPerp = normal - nParallel;
  vec3 deformedNormal = normalize(nParallel / stretchParallel + nPerp / stretchPerp);

  vec4 worldPosition = instanceMatrix * vec4(deformedPos, 1.0);
  vNormal = normalize((instanceMatrix * vec4(deformedNormal, 0.0)).xyz);
  vViewDir = normalize(cameraPosition - worldPosition.xyz);

  vec4 viewPos = viewMatrix * worldPosition;
  vDepth = clamp((-viewPos.z - 5.2) / 4.5, 0.0, 1.0);

  gl_Position = projectionMatrix * viewPos;
}
