import * as THREE from 'three';
import ballVert from '../shaders/ball.vert?raw';
import ballFrag from '../shaders/ball.frag?raw';

// Muted, airy sea-glass & frosted-resin tints harmonized with the sunlit studio palette
const SEA_GLASS_PALETTE = [
  '#8DD3B8', // Sea-glass sage
  '#8BB2F4', // Pale cobalt glass
  '#F4A58E', // Soft terracotta blush
  '#F2CB83', // Warm honey ochre
  '#E6DFD1', // Frosted alabaster
  '#BFC4D6', // Cool studio mist
];

/**
 * Lean InstancedMesh translucent sphere system with damped spring steering,
 * stratified spacing, and zero per-frame allocations.
 */
export class BallPhysicsSystem {
  constructor(scene, { maxCount = 24, initialCount = 14, reducedMotion = false } = {}) {
    this.scene = scene;
    this.maxCount = maxCount;
    this.reducedMotion = reducedMotion;
    this.activeCount = reducedMotion ? Math.min(8, maxCount) : Math.min(initialCount, maxCount);
    this.recycleCursor = this.activeCount;
    this.lastBurstMs = 0;

    // Moderate shared SphereGeometry (28x24)
    this.geometry = new THREE.SphereGeometry(1, 28, 24);
    this.squashArray = new Float32Array(maxCount * 4);
    this.squashAttr = new THREE.InstancedBufferAttribute(this.squashArray, 4);
    this.squashAttr.setUsage(THREE.DynamicDrawUsage);
    this.geometry.setAttribute('aSquash', this.squashAttr);

    this.material = new THREE.ShaderMaterial({
      vertexShader: ballVert,
      fragmentShader: ballFrag,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uLiteMode: { value: reducedMotion ? 1.0 : 0.0 },
        uThemeMix: { value: 0.0 },
      },
    });

    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, maxCount);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.renderOrder = 2;
    this.mesh.frustumCulled = false;

    this.balls = [];

    // Pre-allocated scratch math objects (zero allocations in update loop)
    this._matPos = new THREE.Vector3();
    this._matQuat = new THREE.Quaternion();
    this._matScale = new THREE.Vector3();
    this._mat4 = new THREE.Matrix4();
    this._tmpColor = new THREE.Color();
    this._smoothedPointer = new THREE.Vector3();
    this._prevPointer = new THREE.Vector3();
    this._pointerVel = new THREE.Vector3();
    this._hasPointerInit = false;

    this._initBalls();
    this.scene.add(this.mesh);
  }

  _initBalls() {
    // Stratified golden-angle distribution so spheres never clump in one corner
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < this.maxCount; i++) {
      const t = (i + 0.5) / this.maxCount;
      const r = Math.sqrt(t);
      const theta = i * goldenAngle;

      const normX = Math.cos(theta) * r * 1.15;
      const normY = Math.sin(theta) * r * 0.92;
      const depthZ = ((i % 5) - 2) * 0.38;
      const radius = 0.16 + ((i * 7) % 5) * 0.042;

      const colorHex = SEA_GLASS_PALETTE[i % SEA_GLASS_PALETTE.length];
      this._tmpColor.set(colorHex);
      this.mesh.setColorAt(i, this._tmpColor);

      const px = THREE.MathUtils.clamp(normX * 3.4, -3.6, 3.6);
      const py = THREE.MathUtils.clamp(normY * 2.1, -2.1, 2.1);

      this.balls.push({
        active: i < this.activeCount,
        normX: THREE.MathUtils.clamp(normX, -0.88, 0.88),
        normY: THREE.MathUtils.clamp(normY, -0.82, 0.82),
        pos: new THREE.Vector3(px, py, depthZ),
        lastPos: new THREE.Vector3(px, py, depthZ),
        lastActive: i < this.activeCount,
        vel: new THREE.Vector3(0, 0, 0),
        anchor: new THREE.Vector3(px, py, depthZ),
        radius,
        squashAmt: 0,
        lastSquashAmt: 0,
        squashDir: new THREE.Vector3(0, 1, 0),
      });

      this._writeInstanceMatrix(i);
    }

    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.squashAttr.needsUpdate = true;
  }

  _writeInstanceMatrix(i) {
    const b = this.balls[i];
    if (!b.active) {
      this._matPos.set(0, -999, -999);
      this._matScale.setScalar(0.0001);
    } else {
      this._matPos.copy(b.pos);
      this._matScale.setScalar(b.radius);
    }
    this._mat4.compose(this._matPos, this._matQuat, this._matScale);
    this.mesh.setMatrixAt(i, this._mat4);

    const i4 = i * 4;
    this.squashArray[i4] = b.squashDir.x;
    this.squashArray[i4 + 1] = b.squashDir.y;
    this.squashArray[i4 + 2] = b.squashDir.z;
    this.squashArray[i4 + 3] = b.squashAmt;
  }

  /**
   * Gentle, debounced burst of translucent spheres bounded to maxCount.
   */
  spawnBurst(worldPos, count = 2) {
    const now = performance.now();
    if (now - this.lastBurstMs < 280) return false;
    this.lastBurstMs = now;

    const cap = this.reducedMotion ? Math.min(12, this.maxCount) : this.maxCount;
    const spawnCount = this.reducedMotion ? 1 : Math.min(count, 3);

    for (let k = 0; k < spawnCount; k++) {
      let idx = -1;
      if (this.activeCount < cap) {
        idx = this.activeCount;
        this.activeCount++;
      } else {
        idx = this.recycleCursor % cap;
        this.recycleCursor++;
      }

      const b = this.balls[idx];
      const angle = (k / spawnCount) * Math.PI * 2 + (now % 100) * 0.02;
      const speed = 1.45 + (k % 2) * 0.45;

      b.active = true;
      b.pos.set(
        worldPos.x + Math.cos(angle) * 0.16,
        worldPos.y + Math.sin(angle) * 0.16,
        ((idx % 3) - 1) * 0.35
      );
      b.vel.set(
        Math.cos(angle) * speed,
        Math.sin(angle) * speed + 0.35,
        ((idx % 2) - 0.5) * 0.3
      );
      b.squashDir.copy(b.vel).normalize();
      b.squashAmt = 0.22;

      const colorHex = SEA_GLASS_PALETTE[(idx + Math.floor(now * 0.01)) % SEA_GLASS_PALETTE.length];
      this._tmpColor.set(colorHex);
      this.mesh.setColorAt(idx, this._tmpColor);
    }

    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
    return true;
  }

  setReducedMotion(reduced) {
    this.reducedMotion = reduced;
    this.material.uniforms.uLiteMode.value = reduced ? 1.0 : 0.0;
    const cap = reduced ? 8 : 14;
    if (reduced && this.activeCount > cap) {
      for (let i = cap; i < this.maxCount; i++) {
        this.balls[i].active = false;
      }
      this.activeCount = cap;
    } else if (!reduced && this.activeCount < cap) {
      for (let i = this.activeCount; i < cap; i++) {
        this.balls[i].active = true;
      }
      this.activeCount = cap;
    }
  }

  update({
    dt,
    time,
    pointerWorld,
    pointerActive,
    scrollVelocity,
    bounds,
    architectureCollider,
    headerColliders,
    headerColliderCount = 0,
    reducedMotion,
    themeMix = 0,
  }) {
    const stepDt = Math.min(dt, 0.05);
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uThemeMix.value = themeMix;

    // Smoothly track pointer position with exponential damping to avoid jerky snaps
    if (pointerActive) {
      if (!this._hasPointerInit) {
        this._smoothedPointer.copy(pointerWorld);
        this._prevPointer.copy(pointerWorld);
        this._hasPointerInit = true;
      } else {
        const pointerLerp = 1.0 - Math.exp(-10.0 * stepDt);
        this._smoothedPointer.lerp(pointerWorld, pointerLerp);
      }

      this._pointerVel
        .subVectors(this._smoothedPointer, this._prevPointer)
        .divideScalar(Math.max(stepDt, 0.008))
        .clampLength(0, 7.5);
      this._prevPointer.copy(this._smoothedPointer);
    } else {
      this._pointerVel.multiplyScalar(Math.exp(-6.0 * stepDt));
    }

    const motionMult = reducedMotion ? 0.35 : 1.0;
    const damping = Math.exp(-3.1 * stepDt);
    const n = this.balls.length;

    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      if (!b.active) {
        this._writeInstanceMatrix(i);
        continue;
      }

      // Scale anchor gently to current viewport bounds
      b.anchor.x = b.normX * bounds.x * 0.92;
      b.anchor.y = b.normY * bounds.y * 0.9;

      // Serene harmonic float around stratified home anchor
      const driftX = Math.sin(time * 0.42 + i * 1.37) * 0.28 * motionMult;
      const driftY = Math.cos(time * 0.36 + i * 1.13) * 0.24 * motionMult;

      // Damped spring return toward anchor
      const springK = 1.45;
      b.vel.x += (b.anchor.x + driftX - b.pos.x) * springK * stepDt;
      b.vel.y += (b.anchor.y + driftY - b.pos.y) * springK * stepDt;
      b.vel.z += (b.anchor.z - b.pos.z) * 1.2 * stepDt;

      // Soft buoyant scroll drift (bounded, never violent)
      if (!reducedMotion && Math.abs(scrollVelocity) > 0.02) {
        const clampedVel = THREE.MathUtils.clamp(scrollVelocity, -2.5, 2.5);
        b.vel.y -= clampedVel * 0.48 * stepDt;
        b.vel.x += Math.sin(i * 1.9 + time) * Math.abs(clampedVel) * 0.16 * stepDt;
      }

      // Smooth potential-field steering around cursor (spheres part & glide gracefully)
      if (pointerActive && !reducedMotion) {
        const dx = b.pos.x - this._smoothedPointer.x;
        const dy = b.pos.y - this._smoothedPointer.y;
        const distSq = dx * dx + dy * dy;
        const steerRadius = 1.85 + b.radius;

        if (distSq < steerRadius * steerRadius && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1.0 - dist / steerRadius;
          const smoothFalloff = falloff * falloff * (3.0 - 2.0 * falloff);
          const nx = dx / dist;
          const ny = dy / dist;

          // Radial parting + gentle tangential glide
          const radialForce = 4.6 * smoothFalloff * stepDt;
          const swirlSign = i % 2 === 0 ? 1 : -1;
          const tangentForce = 1.15 * smoothFalloff * swirlSign * stepDt;

          b.vel.x += nx * radialForce - ny * tangentForce + this._pointerVel.x * 0.08 * smoothFalloff * stepDt;
          b.vel.y += ny * radialForce + nx * tangentForce + this._pointerVel.y * 0.08 * smoothFalloff * stepDt;

          b.squashDir.set(nx, ny, 0).normalize();
          const targetSquash = smoothFalloff * 0.16;
          if (b.squashAmt < targetSquash) {
            b.squashAmt = targetSquash;
          }
        }
      }

      // Exponential velocity damping
      b.vel.multiplyScalar(damping);
      b.vel.clampLength(0, 4.8);

      // Integrate
      b.pos.addScaledVector(b.vel, stepDt);

      // Soft viewport curtain bounds
      const limitX = bounds.x - b.radius * 0.85;
      const limitY = bounds.y - b.radius * 0.85;
      if (b.pos.x > limitX) {
        b.pos.x = limitX;
        b.vel.x = -Math.abs(b.vel.x) * 0.68;
      } else if (b.pos.x < -limitX) {
        b.pos.x = -limitX;
        b.vel.x = Math.abs(b.vel.x) * 0.68;
      }

      if (b.pos.y > limitY) {
        b.pos.y = limitY;
        b.vel.y = -Math.abs(b.vel.y) * 0.68;
      } else if (b.pos.y < -limitY) {
        b.pos.y = -limitY;
        b.vel.y = Math.abs(b.vel.y) * 0.68;
      }

      if (b.pos.z > 1.1) {
        b.pos.z = 1.1;
        b.vel.z *= -0.6;
      } else if (b.pos.z < -1.2) {
        b.pos.z = -1.2;
        b.vel.z *= -0.6;
      }

      // Softly steer around active 3D architectural sculpture
      if (architectureCollider) {
        const cdx = b.pos.x - architectureCollider.position.x;
        const cdy = b.pos.y - architectureCollider.position.y;
        const cdz = b.pos.z - architectureCollider.position.z;
        const minDist = b.radius + architectureCollider.radius;
        const dSq = cdx * cdx + cdy * cdy + cdz * cdz;
        if (dSq < minDist * minDist && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const nx = cdx / d;
          const ny = cdy / d;
          const nz = cdz / d;
          b.pos.x = architectureCollider.position.x + nx * minDist;
          b.pos.y = architectureCollider.position.y + ny * minDist;
          b.pos.z = architectureCollider.position.z + nz * minDist;

          const vn = b.vel.x * nx + b.vel.y * ny + b.vel.z * nz;
          if (vn < 0) {
            b.vel.x -= 1.45 * vn * nx;
            b.vel.y -= 1.45 * vn * ny;
            b.vel.z -= 1.45 * vn * nz;
          }
        }
      }

      // Softly clear DOM section headers
      if (headerColliders && headerColliderCount > 0) {
        for (let h = 0; h < headerColliderCount; h++) {
          const box = headerColliders[h];
          const clampedX = THREE.MathUtils.clamp(b.pos.x, box.minX, box.maxX);
          const clampedY = THREE.MathUtils.clamp(b.pos.y, box.minY, box.maxY);
          const hdx = b.pos.x - clampedX;
          const hdy = b.pos.y - clampedY;
          const hdSq = hdx * hdx + hdy * hdy;
          if (hdSq < b.radius * b.radius && hdSq > 0.00001) {
            const hd = Math.sqrt(hdSq);
            const nx = hdx / hd;
            const ny = hdy / hd;
            b.pos.x = clampedX + nx * b.radius;
            b.pos.y = clampedY + ny * b.radius;
            const vn = b.vel.x * nx + b.vel.y * ny;
            if (vn < 0) {
              b.vel.x -= 1.4 * vn * nx;
              b.vel.y -= 1.4 * vn * ny;
            }
          }
        }
      }

      // Smooth squash-and-stretch decay
      const speed = b.vel.length();
      const targetVelSquash = reducedMotion ? 0 : Math.min(speed * 0.025, 0.14);
      if (speed > 0.25 && b.squashAmt < targetVelSquash) {
        b.squashDir.copy(b.vel).normalize();
        b.squashAmt = THREE.MathUtils.lerp(b.squashAmt, targetVelSquash, 1.0 - Math.exp(-8.0 * stepDt));
      } else {
        b.squashAmt *= Math.exp(-7.5 * stepDt);
      }
    }

    // Soft sphere-sphere separation (skipped in Lite Mode to lower substeps)
    if (!reducedMotion) {
      for (let i = 0; i < n; i++) {
        const a = this.balls[i];
        if (!a.active) continue;
        for (let j = i + 1; j < n; j++) {
          const b = this.balls[j];
          if (!b.active) continue;

          const dx = b.pos.x - a.pos.x;
          const dy = b.pos.y - a.pos.y;
          const dz = b.pos.z - a.pos.z;
          const minDist = a.radius + b.radius + 0.14;
          const dSq = dx * dx + dy * dy + dz * dz;

          if (dSq < minDist * minDist && dSq > 0.00001) {
            const d = Math.sqrt(dSq);
            const nx = dx / d;
            const ny = dy / d;
            const nz = dz / d;
            const overlap = (minDist - d) * 0.35;

            a.pos.x -= nx * overlap;
            a.pos.y -= ny * overlap;
            a.pos.z -= nz * overlap;
            b.pos.x += nx * overlap;
            b.pos.y += ny * overlap;
            b.pos.z += nz * overlap;

            const rvx = b.vel.x - a.vel.x;
            const rvy = b.vel.y - a.vel.y;
            const rvz = b.vel.z - a.vel.z;
            const velAlongNormal = rvx * nx + rvy * ny + rvz * nz;

            if (velAlongNormal < 0) {
              const impulse = -(1 + 0.55) * velAlongNormal * 0.45;
              a.vel.x -= impulse * nx;
              a.vel.y -= impulse * ny;
              a.vel.z -= impulse * nz;
              b.vel.x += impulse * nx;
              b.vel.y += impulse * ny;
              b.vel.z += impulse * nz;
            }
          }
        }
      }
    }

    let matrixDirty = false;
    let squashDirty = false;
    const eps = 0.0001;

    for (let i = 0; i < n; i++) {
      const b = this.balls[i];
      const posMoved =
        b.active !== b.lastActive ||
        Math.abs(b.pos.x - b.lastPos.x) >= eps ||
        Math.abs(b.pos.y - b.lastPos.y) >= eps ||
        Math.abs(b.pos.z - b.lastPos.z) >= eps;
      const squashChanged = Math.abs(b.squashAmt - b.lastSquashAmt) >= eps;

      if (posMoved || squashChanged) {
        this._writeInstanceMatrix(i);
        if (posMoved) {
          b.lastPos.copy(b.pos);
          b.lastActive = b.active;
          matrixDirty = true;
        }
        if (squashChanged) {
          b.lastSquashAmt = b.squashAmt;
          squashDirty = true;
        }
      }
    }

    if (matrixDirty) {
      this.mesh.instanceMatrix.needsUpdate = true;
    }
    if (squashDirty) {
      this.squashAttr.needsUpdate = true;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
    this.scene.remove(this.mesh);
  }
}
