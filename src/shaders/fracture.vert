attribute vec3 aCentroid;
attribute vec3 aRandom;
attribute float aShardIndex;

uniform float uTime;
uniform float uFracture;
uniform float uScrollVelocity;
uniform float uHover;
uniform vec2 uPointer;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFracture;
varying float vShardIndex;

vec3 rotateAroundAxis(vec3 v, vec3 axis, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

void main() {
  vUv = uv;
  vShardIndex = aShardIndex;

  // Staggered shard breakup curve driven by scroll transition + scroll velocity
  float velBoost = clamp(abs(uScrollVelocity) * 0.22, 0.0, 0.45);
  float fractureAmount = clamp(uFracture + velBoost * 0.65, 0.0, 1.35);
  float shardGate = smoothstep(aShardIndex * 0.42, aShardIndex * 0.42 + 0.58, fractureAmount);
  float hoverLift = uHover * 0.08 * (0.5 + 0.5 * sin(uTime * 2.2 + aShardIndex * 6.2831));

  vFracture = clamp(shardGate, 0.0, 1.0);

  vec3 localOffset = position - aCentroid;
  vec3 rotAxis = normalize(aRandom - vec3(0.5) + vec3(0.0013, 0.0027, 0.0031));
  float spinAngle = shardGate * (2.4 + aRandom.x * 2.1) * sign(aRandom.y - 0.5);

  // Rotate each shard around its own centroid and gently shrink at peak shatter
  vec3 rotatedLocal = rotateAroundAxis(localOffset, rotAxis, spinAngle);
  rotatedLocal *= mix(1.0, 0.78, shardGate);

  // Peel & displace outward along normal + scroll curl trajectory
  vec3 outwardDir = normalize(normal + (aRandom - vec3(0.5)) * 1.15);
  float peelDist = shardGate * (0.95 + aRandom.z * 1.35) + hoverLift;
  vec3 swirl = vec3(
    sin(uTime * 1.4 + aShardIndex * 9.0) * 0.18,
    cos(uTime * 1.1 + aShardIndex * 7.0) * 0.16 - uScrollVelocity * 0.18,
    cos(uTime * 1.3 + aShardIndex * 5.0) * 0.15
  ) * shardGate;

  // Subtle pointer repulsion near monolith
  vec3 displaced = aCentroid + rotatedLocal + outwardDir * peelDist + swirl;
  displaced.x += uPointer.x * 0.08 * shardGate;
  displaced.y += uPointer.y * 0.08 * shardGate;

  vec3 rotatedNormal = normalize(rotateAroundAxis(normal, rotAxis, spinAngle));
  vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

  vWorldPos = worldPosition.xyz;
  vNormal = normalize((modelMatrix * vec4(rotatedNormal, 0.0)).xyz);

  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
