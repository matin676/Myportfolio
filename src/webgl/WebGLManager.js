import * as THREE from 'three';
import colorMixVert from '../shaders/colorMix.vert?raw';
import colorMixFrag from '../shaders/colorMix.frag?raw';
import { ArchitectureScene } from './ArchitectureScene.js';
import { BallPhysicsSystem } from './BallPhysicsSystem.js';

/**
 * Coordinates the Three.js WebGLRenderer, scroll-driven gouache background shader,
 * fracturable 3D architectural monoliths, translucent InstancedMesh spheres,
 * touch interaction, and rolling FPS-based Auto-Lite adaptation.
 */
export class WebGLManager {
  constructor(
    container,
    {
      reducedMotion = false,
      isDark = false,
      notFoundMode = false,
      onAutoLite,
      onContextLost,
      onContextRestored,
      onError,
    } = {}
  ) {
    this.container = container;
    this.reducedMotion = reducedMotion;
    this.notFoundMode = notFoundMode;
    this.userOverrodeLite = false;
    this.onAutoLite = onAutoLite;
    this.onContextLost = onContextLost;
    this.onContextRestored = onContextRestored;
    this.onError = onError;
    this.disposed = false;
    this.themeMix = isDark ? 1.0 : 0.0;
    this.targetThemeMix = this.themeMix;

    // Rolling FPS monitor state
    this._fpsWarmup = 0;
    this._fpsSampleSum = 0;
    this._fpsSampleCount = 0;

    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !reducedMotion,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(
      reducedMotion ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.setSize(this.width, this.height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.setClearColor(isDark ? 0x121214 : 0xf7f5f0, 1);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, this.width / Math.max(this.height, 1), 0.1, 50);
    this.camera.position.set(0, 0, 7.5);

    this.clock = new THREE.Clock();
    this.scrollProgress = 0;
    this.scrollVelocity = 0;

    this.pointerNdc = new THREE.Vector2(0, 0);
    this.pointerUv = new THREE.Vector2(0.5, 0.5);
    this.pointerWorld = new THREE.Vector3(0, 0, 0);
    this.pointerActive = false;

    this.raycaster = new THREE.Raycaster();
    this.planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.worldBounds = { x: 4.5, y: 2.8 };
    this.headerElements = [];
    this.headerColliders = [];
    this._burstOrigin = new THREE.Vector3(0, 0.15, 0.25);

    this._buildBackgroundPlane();
    this.architecture = new ArchitectureScene(this.scene);
    this.balls = new BallPhysicsSystem(this.scene, {
      maxCount: 24,
      initialCount: 14,
      reducedMotion,
    });

    this._computeWorldBounds();
    this._bindEvents();

    this.renderer.compile(this.scene, this.camera);
    const programs = this.renderer.info?.programs || [];
    for (let i = 0; i < programs.length; i++) {
      if (programs[i]?.diagnostics && programs[i].diagnostics.runnable === false) {
        throw new Error('GLSL shader program failed to compile');
      }
    }

    this._paused = document.hidden;
    if (!this._paused) {
      this._rafId = requestAnimationFrame(this._animate);
    }
  }

  _buildBackgroundPlane() {
    this.bgGeometry = new THREE.PlaneGeometry(2, 2);
    this.bgMaterial = new THREE.ShaderMaterial({
      vertexShader: colorMixVert,
      fragmentShader: colorMixFrag,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
        uScrollVelocity: { value: 0 },
        uResolution: { value: new THREE.Vector2(this.width, this.height) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uReducedMotion: { value: this.reducedMotion ? 1.0 : 0.0 },
        uThemeMix: { value: this.themeMix },
      },
    });
    this.bgMesh = new THREE.Mesh(this.bgGeometry, this.bgMaterial);
    this.bgMesh.renderOrder = -10;
    this.bgMesh.frustumCulled = false;
    this.scene.add(this.bgMesh);
  }

  _computeWorldBounds() {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const halfH = Math.tan(vFov * 0.5) * this.camera.position.z;
    const halfW = halfH * this.camera.aspect;
    this.worldBounds.x = halfW * 0.94;
    this.worldBounds.y = halfH * 0.92;
  }

  _updateHeaderColliders() {
    this.headerColliders.length = 0;
    if (!this.headerElements.length) return;

    const halfW = this.worldBounds.x / 0.94;
    const halfH = this.worldBounds.y / 0.92;

    for (let i = 0; i < this.headerElements.length; i++) {
      const el = this.headerElements[i];
      if (!el || !el.isConnected) continue;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > this.height) continue;

      const minX = ((rect.left / this.width) * 2 - 1) * halfW;
      const maxX = ((rect.right / this.width) * 2 - 1) * halfW;
      const maxY = (-(rect.top / this.height) * 2 + 1) * halfH;
      const minY = (-(rect.bottom / this.height) * 2 + 1) * halfH;

      this.headerColliders.push({ minX, maxX, minY, maxY });
    }
  }

  registerHeaderElements(elements) {
    this.headerElements = elements.filter(Boolean);
  }

  setScrollState({ progress, smoothedVelocity }) {
    this.scrollProgress = progress;
    this.scrollVelocity = smoothedVelocity;
  }

  setReducedMotion(reduced, { manual = true } = {}) {
    if (manual) {
      this.userOverrodeLite = true;
    }
    this.reducedMotion = reduced;
    this.bgMaterial.uniforms.uReducedMotion.value = reduced ? 1.0 : 0.0;
    this.renderer.setPixelRatio(
      reduced ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.balls.setReducedMotion(reduced);
  }

  setTheme(isDark) {
    this.targetThemeMix = isDark ? 1.0 : 0.0;
    this.renderer.setClearColor(isDark ? 0x121214 : 0xf7f5f0, 1);
    if (this.reducedMotion) {
      this.themeMix = this.targetThemeMix;
      this.bgMaterial.uniforms.uThemeMix.value = this.themeMix;
    }
  }

  setNotFoundMode(active) {
    this.notFoundMode = Boolean(active);
    if (this.notFoundMode && !this.reducedMotion) {
      this.architecture.triggerFractureImpulse(0.75);
    }
  }

  triggerNotFoundFracture() {
    this.architecture.triggerFractureImpulse(0.95);
    this.balls.spawnBurst(this._burstOrigin, 3);
  }

  triggerBurstAtCenter() {
    return this.balls.spawnBurst(this._burstOrigin, 3);
  }

  _projectPointerToWorld(clientX, clientY) {
    this.pointerNdc.set(
      (clientX / Math.max(this.width, 1)) * 2 - 1,
      -(clientY / Math.max(this.height, 1)) * 2 + 1
    );
    this.pointerUv.set(
      clientX / Math.max(this.width, 1),
      1 - clientY / Math.max(this.height, 1)
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    this.raycaster.ray.intersectPlane(this.planeZ, this.pointerWorld);
    this.pointerActive = true;
  }

  _onPointerMove = (e) => {
    this._projectPointerToWorld(e.clientX, e.clientY);
  };

  _onPointerDown = (e) => {
    const target = e.target;
    if (target && target.closest && target.closest('a, button, [role="dialog"]')) {
      return;
    }
    this._projectPointerToWorld(e.clientX, e.clientY);
    this.balls.spawnBurst(this.pointerWorld, 2);
    if (this.notFoundMode) {
      this.architecture.triggerFractureImpulse(0.9);
    }
  };

  _onPointerUp = (e) => {
    if (e.pointerType === 'touch') {
      this.pointerActive = false;
    }
  };

  _onResize = () => {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.camera.aspect = this.width / Math.max(this.height, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(
      this.reducedMotion ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.bgMaterial.uniforms.uResolution.value.set(this.width, this.height);
    this._computeWorldBounds();
  };

  _onVisibilityChange = () => {
    if (this.disposed) return;
    if (document.hidden) {
      this._paused = true;
      cancelAnimationFrame(this._rafId);
    } else {
      this._paused = false;
      this.clock.getDelta();
      this._rafId = requestAnimationFrame(this._animate);
    }
  };

  _onContextLost = (e) => {
    e.preventDefault();
    this._paused = true;
    cancelAnimationFrame(this._rafId);
    if (this.onContextLost) {
      this.onContextLost();
    }
  };

  _onContextRestored = () => {
    if (this.disposed) return;
    this._paused = false;
    this.clock.getDelta();
    if (this.onContextRestored) {
      this.onContextRestored();
    }
    this._rafId = requestAnimationFrame(this._animate);
  };

  _bindEvents() {
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('pointerdown', this._onPointerDown, { passive: true });
    window.addEventListener('pointerup', this._onPointerUp, { passive: true });
    window.addEventListener('pointercancel', this._onPointerUp, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    this.renderer.domElement.addEventListener('webglcontextlost', this._onContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this._onContextRestored, false);
  }

  _checkAutoLite(rawDt) {
    if (this.reducedMotion || this.userOverrodeLite || document.hidden) return;
    if (!Number.isFinite(rawDt) || rawDt <= 0 || rawDt > 0.25) return;

    // Allow initial shader compile warmup (~1.5s) before sampling FPS
    if (this._fpsWarmup < 1.5) {
      this._fpsWarmup += rawDt;
      return;
    }

    this._fpsSampleSum += rawDt;
    this._fpsSampleCount++;

    if (this._fpsSampleCount >= 45) {
      const avgDt = this._fpsSampleSum / this._fpsSampleCount;
      this._fpsSampleSum = 0;
      this._fpsSampleCount = 0;

      // Average FPS below ~40fps (avg frame time > 25ms) -> auto-enable Lite Mode
      if (avgDt > 0.025) {
        this.setReducedMotion(true, { manual: false });
        if (this.onAutoLite) {
          this.onAutoLite();
        }
      }
    }
  }

  _animate = () => {
    if (this.disposed || this._paused) return;

    const rawDt = this.clock.getDelta();
    this._checkAutoLite(rawDt);

    const dt = Number.isFinite(rawDt) && rawDt > 0 ? Math.min(rawDt, 0.033) : 0.016;
    const elapsed = Number.isFinite(this.clock.elapsedTime) ? this.clock.elapsedTime : 0;

    // Smooth ~420ms damped lerp for theme transitions (guarded against NaN)
    if (!Number.isFinite(this.themeMix)) {
      this.themeMix = this.targetThemeMix;
    }
    if (Math.abs(this.targetThemeMix - this.themeMix) > 0.0005) {
      const themeLerp = 1.0 - Math.exp(-7.8 * dt);
      this.themeMix += (this.targetThemeMix - this.themeMix) * themeLerp;
    } else {
      this.themeMix = this.targetThemeMix;
    }

    this.bgMaterial.uniforms.uTime.value = elapsed;
    this.bgMaterial.uniforms.uScrollProgress.value = this.scrollProgress;
    this.bgMaterial.uniforms.uScrollVelocity.value = this.scrollVelocity;
    this.bgMaterial.uniforms.uThemeMix.value = this.themeMix;
    this.bgMaterial.uniforms.uMouse.value.lerp(this.pointerUv, 1.0 - Math.exp(-8.0 * dt));

    const activeCollider = this.architecture.update({
      time: elapsed,
      scrollProgress: this.scrollProgress,
      scrollVelocity: this.scrollVelocity,
      pointer: this.pointerNdc,
      viewportWidth: this.width,
      reducedMotion: this.reducedMotion,
      themeMix: this.themeMix,
      notFoundMode: this.notFoundMode,
    });

    this._updateHeaderColliders();

    this.balls.update({
      dt,
      time: elapsed,
      pointerWorld: this.pointerWorld,
      pointerActive: this.pointerActive,
      scrollVelocity: this.scrollVelocity,
      bounds: this.worldBounds,
      architectureCollider: activeCollider,
      headerColliders: this.headerColliders,
      reducedMotion: this.reducedMotion,
      themeMix: this.themeMix,
    });

    try {
      this.renderer.render(this.scene, this.camera);
    } catch (err) {
      this._paused = true;
      cancelAnimationFrame(this._rafId);
      if (this.onError) {
        this.onError(err);
      }
      return;
    }

    this._rafId = requestAnimationFrame(this._animate);
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this._rafId);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
    this.renderer.domElement.removeEventListener('webglcontextlost', this._onContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this._onContextRestored);

    this.architecture.dispose();
    this.balls.dispose();
    this.bgGeometry.dispose();
    this.bgMaterial.dispose();
    this.scene.remove(this.bgMesh);

    this.renderer.dispose();
    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
