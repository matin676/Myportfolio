import * as THREE from "three";
import fractureVert from "../shaders/fracture.vert?raw";
import fractureFrag from "../shaders/fracture.frag?raw";
import { createCeramicTexture } from "./ProceduralTextures.js";

/**
 * Converts a Three.js BufferGeometry into a non-indexed shard geometry
 * with per-shard centroid, deterministic random axis, and ordered shard index.
 */
function buildFracturableGeometry(sourceGeo, preferredGroupVerts = 6) {
  const nonIndexed = sourceGeo.index
    ? sourceGeo.toNonIndexed()
    : sourceGeo.clone();
  nonIndexed.computeVertexNormals();

  const posAttr = nonIndexed.getAttribute("position");
  const vertCount = posAttr.count;
  const groupVerts =
    vertCount % preferredGroupVerts === 0 ? preferredGroupVerts : 3;
  const shardCount = Math.floor(vertCount / groupVerts);

  const centroids = new Float32Array(vertCount * 3);
  const randoms = new Float32Array(vertCount * 3);
  const shardIndices = new Float32Array(vertCount);

  let seed = 9173;
  const rand = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let s = 0; s < shardCount; s++) {
    const base = s * groupVerts;
    let cx = 0;
    let cy = 0;
    let cz = 0;

    for (let k = 0; k < groupVerts; k++) {
      const idx = base + k;
      cx += posAttr.getX(idx);
      cy += posAttr.getY(idx);
      cz += posAttr.getZ(idx);
    }

    cx /= groupVerts;
    cy /= groupVerts;
    cz /= groupVerts;

    const rx = rand();
    const ry = rand();
    const rz = rand();
    // Order shards smoothly from top-to-bottom + organic randomness
    const normalizedHeight = THREE.MathUtils.clamp((cy + 2.2) / 4.4, 0, 1);
    const orderedIdx = THREE.MathUtils.clamp(
      normalizedHeight * 0.65 + rx * 0.35,
      0,
      1,
    );

    for (let k = 0; k < groupVerts; k++) {
      const idx = base + k;
      const i3 = idx * 3;
      centroids[i3] = cx;
      centroids[i3 + 1] = cy;
      centroids[i3 + 2] = cz;

      randoms[i3] = rx;
      randoms[i3 + 1] = ry;
      randoms[i3 + 2] = rz;

      shardIndices[idx] = orderedIdx;
    }
  }

  nonIndexed.setAttribute("aCentroid", new THREE.BufferAttribute(centroids, 3));
  nonIndexed.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));
  nonIndexed.setAttribute(
    "aShardIndex",
    new THREE.BufferAttribute(shardIndices, 1),
  );

  return nonIndexed;
}

/**
 * Merges multiple non-indexed BufferGeometries (with position, normal, uv) into one.
 */
function mergeSimpleGeometries(geometries) {
  let totalVerts = 0;
  const prepared = geometries.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g.clone();
    ng.computeVertexNormals();
    if (!ng.getAttribute("uv")) {
      const count = ng.getAttribute("position").count;
      ng.setAttribute(
        "uv",
        new THREE.BufferAttribute(new Float32Array(count * 2), 2),
      );
    }
    totalVerts += ng.getAttribute("position").count;
    return ng;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of prepared) {
    const p = g.getAttribute("position").array;
    const n = g.getAttribute("normal").array;
    const u = g.getAttribute("uv").array;

    positions.set(p, offset * 3);
    normals.set(n, offset * 3);
    uvs.set(u, offset * 2);
    offset += g.getAttribute("position").count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  return merged;
}

export class ArchitectureScene {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.ceramicTexture = createCeramicTexture();
    this.sculptures = [];
    this.disposables = [];
    this.notFoundImpulse = 0;
    this._activeCollider = {
      position: new THREE.Vector3(),
      radius: 1.0,
    };

    this._buildSculptures();
    this._buildNotFoundSculpture();
  }

  /**
   * Temporarily makes every sculpture visible while compiling shaders/VAOs
   * so mid-page scroll transitions never stall on first GPU upload.
   */
  withAllVisible(fn) {
    const prevStates = this.sculptures.map((s) => s.mesh.visible);
    const prevNf = this.notFoundSculpture ? this.notFoundSculpture.mesh.visible : false;

    for (let i = 0; i < this.sculptures.length; i++) {
      this.sculptures[i].mesh.visible = true;
    }
    if (this.notFoundSculpture) {
      this.notFoundSculpture.mesh.visible = true;
    }

    try {
      fn();
    } finally {
      for (let i = 0; i < this.sculptures.length; i++) {
        this.sculptures[i].mesh.visible = prevStates[i];
      }
      if (this.notFoundSculpture) {
        this.notFoundSculpture.mesh.visible = prevNf;
      }
    }
  }

  _createMaterial({
    colorA,
    colorB,
    accent,
    darkColorA = "#27272D",
    darkColorB = "#1C1C21",
    darkAccent = "#E06D53",
  }) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: fractureVert,
      fragmentShader: fractureFrag,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uFracture: { value: 0 },
        uScrollVelocity: { value: 0 },
        uHover: { value: 0 },
        uThemeMix: { value: 0 },
        uLiteMode: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color(colorA) },
        uColorB: { value: new THREE.Color(colorB) },
        uAccentColor: { value: new THREE.Color(accent) },
        uDarkColorA: { value: new THREE.Color(darkColorA) },
        uDarkColorB: { value: new THREE.Color(darkColorB) },
        uDarkAccentColor: { value: new THREE.Color(darkAccent) },
        uTexture: { value: this.ceramicTexture },
      },
    });
    this.disposables.push(mat);
    return mat;
  }

  _buildSculptures() {
    // 0: Hero - Danny-Garcia-inspired Stepped Studio Arch & Keystone
    const heroParts = [];
    const leftPillar = new THREE.BoxGeometry(0.62, 2.2, 0.62, 2, 6, 2);
    leftPillar.translate(-0.82, -0.2, 0);
    heroParts.push(leftPillar);

    const rightPillar = new THREE.BoxGeometry(0.62, 2.2, 0.62, 2, 6, 2);
    rightPillar.translate(0.82, -0.2, 0);
    heroParts.push(rightPillar);

    const lintel = new THREE.BoxGeometry(2.45, 0.54, 0.72, 6, 2, 2);
    lintel.translate(0, 1.15, 0);
    heroParts.push(lintel);

    const plinth = new THREE.BoxGeometry(2.75, 0.36, 1.1, 6, 1, 2);
    plinth.translate(0, -1.45, 0);
    heroParts.push(plinth);

    const keystone = new THREE.IcosahedronGeometry(0.46, 1);
    keystone.translate(0, 0.08, 0.12);
    heroParts.push(keystone);

    this._registerSculpture({
      centerProgress: 0.0,
      geometry: buildFracturableGeometry(mergeSimpleGeometries(heroParts), 3),
      colorA: "#F5F0E6",
      colorB: "#E2DDD2",
      accent: "#FF5A36",
      darkColorA: "#2A292E",
      darkColorB: "#1E1E23",
      darkAccent: "#E06D53",
      baseScale: 1.0,
      colliderRadius: 1.55,
    });

    // 1: Experience @ TCS - Concurrency Twin Columns & Balance Beam
    const expParts = [];
    const colA = new THREE.CylinderGeometry(0.42, 0.48, 2.5, 14, 6);
    colA.translate(-0.72, -0.1, 0);
    expParts.push(colA);

    const colB = new THREE.CylinderGeometry(0.42, 0.48, 2.5, 14, 6);
    colB.translate(0.72, 0.1, 0);
    expParts.push(colB);

    const beam = new THREE.BoxGeometry(2.35, 0.32, 0.58, 6, 2, 2);
    beam.rotateZ(-0.08);
    beam.translate(0, 1.25, 0);
    expParts.push(beam);

    const orb = new THREE.OctahedronGeometry(0.42, 1);
    orb.translate(0, -0.55, 0.28);
    expParts.push(orb);

    this._registerSculpture({
      centerProgress: 0.25,
      geometry: buildFracturableGeometry(mergeSimpleGeometries(expParts), 3),
      colorA: "#EDF2FB",
      colorB: "#D8E3F8",
      accent: "#2563EB",
      darkColorA: "#232836",
      darkColorB: "#1A1F2B",
      darkAccent: "#5B8DEF",
      baseScale: 0.98,
      colliderRadius: 1.5,
    });

    // 2: Projects - Breakable Architectural Showcase Plinths
    const projParts = [];
    for (let i = 0; i < 3; i++) {
      const slab = new THREE.BoxGeometry(1.75 - i * 0.24, 1.05, 0.34, 5, 3, 1);
      slab.rotateY((i - 1) * 0.22);
      slab.rotateZ((i - 1) * -0.06);
      slab.translate((i - 1) * 0.28, (i - 1) * 0.55, (1 - i) * 0.32);
      projParts.push(slab);
    }

    this._registerSculpture({
      centerProgress: 0.52,
      geometry: buildFracturableGeometry(mergeSimpleGeometries(projParts), 3),
      colorA: "#FFF3EE",
      colorB: "#F8DFD6",
      accent: "#FF5A36",
      darkColorA: "#2E2523",
      darkColorB: "#221B19",
      darkAccent: "#E06D53",
      baseScale: 1.02,
      colliderRadius: 1.55,
    });

    // 3: Skills & Education - Tactile Ceramic Totem Stack
    const skillParts = [];
    const baseDisc = new THREE.CylinderGeometry(1.05, 1.15, 0.44, 18, 2);
    baseDisc.translate(0, -1.15, 0);
    skillParts.push(baseDisc);

    const torusRing = new THREE.TorusGeometry(0.68, 0.24, 10, 22);
    torusRing.rotateX(Math.PI * 0.35);
    torusRing.translate(0, -0.1, 0);
    skillParts.push(torusRing);

    const crown = new THREE.DodecahedronGeometry(0.56, 0);
    crown.translate(0, 1.05, 0);
    skillParts.push(crown);

    this._registerSculpture({
      centerProgress: 0.77,
      geometry: buildFracturableGeometry(mergeSimpleGeometries(skillParts), 3),
      colorA: "#ECF7F2",
      colorB: "#D6EFE4",
      accent: "#10B981",
      darkColorA: "#1F2A26",
      darkColorB: "#18211E",
      darkAccent: "#34B38A",
      baseScale: 1.0,
      colliderRadius: 1.45,
    });

    // 4: Contact - Studio Seal Medallion
    const contactParts = [];
    const sealRing = new THREE.TorusGeometry(0.95, 0.22, 12, 24);
    contactParts.push(sealRing);

    const innerSeal = new THREE.CylinderGeometry(0.54, 0.54, 0.34, 16, 2);
    innerSeal.rotateX(Math.PI * 0.5);
    contactParts.push(innerSeal);

    this._registerSculpture({
      centerProgress: 1.0,
      geometry: buildFracturableGeometry(
        mergeSimpleGeometries(contactParts),
        3,
      ),
      colorA: "#FEF7E8",
      colorB: "#F5E7C6",
      accent: "#F59E0B",
      darkColorA: "#2C271E",
      darkColorB: "#201C16",
      darkAccent: "#E5A93C",
      baseScale: 1.0,
      colliderRadius: 1.35,
    });
  }

  _registerSculpture({
    centerProgress,
    geometry,
    colorA,
    colorB,
    accent,
    darkColorA,
    darkColorB,
    darkAccent,
    baseScale,
    colliderRadius,
  }) {
    const material = this._createMaterial({
      colorA,
      colorB,
      accent,
      darkColorA,
      darkColorB,
      darkAccent,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.setScalar(baseScale);
    this.group.add(mesh);
    this.disposables.push(geometry);

    this.sculptures.push({
      centerProgress,
      mesh,
      material,
      baseScale,
      colliderRadius,
      worldCenter: new THREE.Vector3(),
      currentFracture: 1,
    });
  }

  _buildNotFoundSculpture() {
    const parts = [];
    const buildFour = (offsetX) => {
      const rightStem = new THREE.BoxGeometry(0.24, 1.38, 0.34, 2, 4, 1);
      rightStem.translate(offsetX + 0.24, 0, 0);
      parts.push(rightStem);

      const crossbar = new THREE.BoxGeometry(0.84, 0.22, 0.34, 3, 1, 1);
      crossbar.translate(offsetX + 0.04, -0.06, 0);
      parts.push(crossbar);

      const leftBar = new THREE.BoxGeometry(0.22, 0.78, 0.34, 1, 3, 1);
      leftBar.translate(offsetX - 0.28, 0.32, 0);
      parts.push(leftBar);
    };

    buildFour(-1.18);

    const zeroRing = new THREE.TorusGeometry(0.46, 0.16, 12, 24);
    zeroRing.scale(0.82, 1.35, 1.0);
    parts.push(zeroRing);

    buildFour(1.18);

    const plinth = new THREE.BoxGeometry(3.3, 0.24, 0.72, 6, 1, 2);
    plinth.translate(0, -1.02, 0);
    parts.push(plinth);

    const geometry = buildFracturableGeometry(mergeSimpleGeometries(parts), 3);
    const material = this._createMaterial({
      colorA: "#F5F0E6",
      colorB: "#E2DDD2",
      accent: "#FF5A36",
      darkColorA: "#2A292E",
      darkColorB: "#1E1E23",
      darkAccent: "#E06D53",
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.visible = false;
    this.group.add(mesh);
    this.disposables.push(geometry);

    this.notFoundSculpture = {
      mesh,
      material,
      baseScale: 0.92,
      colliderRadius: 1.65,
      worldCenter: new THREE.Vector3(),
      currentFracture: 0,
    };
  }

  triggerFractureImpulse(strength = 0.95) {
    this.notFoundImpulse = Math.min(
      1.25,
      Math.max(this.notFoundImpulse, strength),
    );
  }

  update({
    time,
    scrollProgress,
    scrollVelocity,
    pointer,
    viewportWidth,
    reducedMotion,
    themeMix = 0,
    notFoundMode = false,
  }) {
    // Place the sculptural anchor smoothly on the right studio third on wide screens,
    // and gently centered in background on narrow viewports
    const isNarrow = viewportWidth < 900;
    const anchorX = isNarrow ? 0.0 : 2.35;
    const scaleFactor = isNarrow ? 0.78 : 1.0;

    if (notFoundMode && this.notFoundSculpture) {
      for (let i = 0; i < this.sculptures.length; i++) {
        this.sculptures[i].mesh.visible = false;
      }

      const nf = this.notFoundSculpture;
      nf.mesh.visible = true;

      this.notFoundImpulse *= reducedMotion ? 0.75 : 0.91;
      if (this.notFoundImpulse < 0.002) this.notFoundImpulse = 0;

      const velShock = reducedMotion
        ? 0
        : Math.min(Math.abs(scrollVelocity) * 0.25, 0.45);
      const targetFracture =
        (reducedMotion ? this.notFoundImpulse * 0.18 : this.notFoundImpulse) +
        velShock;
      nf.currentFracture += (targetFracture - nf.currentFracture) * 0.16;

      nf.mesh.position.set(
        isNarrow ? 0.0 : 2.1,
        Math.sin(time * 0.75) * (reducedMotion ? 0.02 : 0.1) +
          pointer.y * (reducedMotion ? 0.03 : 0.12),
        -0.35,
      );
      nf.mesh.scale.setScalar(nf.baseScale * (isNarrow ? 0.72 : 1.0));

      const targetRotY =
        pointer.x * (reducedMotion ? 0.1 : 0.42) +
        Math.sin(time * 0.4) * (reducedMotion ? 0.02 : 0.1);
      const targetRotX = -pointer.y * (reducedMotion ? 0.06 : 0.24);
      nf.mesh.rotation.y += (targetRotY - nf.mesh.rotation.y) * 0.08;
      nf.mesh.rotation.x += (targetRotX - nf.mesh.rotation.x) * 0.08;

      nf.material.uniforms.uTime.value = time;
      nf.material.uniforms.uFracture.value = nf.currentFracture;
      nf.material.uniforms.uScrollVelocity.value = reducedMotion
        ? 0
        : scrollVelocity;
      nf.material.uniforms.uPointer.value.set(pointer.x, pointer.y);
      nf.material.uniforms.uHover.value = 1.0;
      nf.material.uniforms.uThemeMix.value = themeMix;
      nf.material.uniforms.uLiteMode.value = reducedMotion ? 1.0 : 0.0;

      nf.worldCenter.copy(nf.mesh.position);
      this._activeCollider.position.copy(nf.worldCenter);
      this._activeCollider.radius =
        nf.colliderRadius * scaleFactor * (1 - nf.currentFracture * 0.2);
      return this._activeCollider;
    }

    if (this.notFoundSculpture) {
      this.notFoundSculpture.mesh.visible = false;
    }

    let activeCollider = null;
    let bestProximity = -1;

    for (let i = 0; i < this.sculptures.length; i++) {
      const item = this.sculptures[i];
      const dist = Math.abs(scrollProgress - item.centerProgress);

      // Proximity window: 0 at center, 1+ outside section
      const normDist = THREE.MathUtils.clamp(dist / 0.22, 0, 1.35);
      const visibility = 1.0 - THREE.MathUtils.smoothstep(dist, 0.14, 0.28);

      item.mesh.visible = visibility > 0.01;
      if (!item.mesh.visible) continue;

      // Velocity fracture: scrolling fast physically fractures even the active sculpture!
      const velShock = reducedMotion
        ? 0
        : Math.min(Math.abs(scrollVelocity) * 0.35, 0.72);
      const targetFracture = Math.pow(normDist, 1.35) * 1.15 + velShock;
      item.currentFracture += (targetFracture - item.currentFracture) * 0.14;

      // Vertical parallax glide across section transition
      const signedOffset = (item.centerProgress - scrollProgress) * 12.0;
      item.mesh.position.set(
        anchorX + pointer.x * (reducedMotion ? 0.05 : 0.22),
        signedOffset * 0.45 +
          Math.sin(time * 0.7 + i) * (reducedMotion ? 0.02 : 0.11),
        -0.4 - normDist * 1.2,
      );

      item.mesh.scale.setScalar(
        item.baseScale * scaleFactor * (0.65 + 0.35 * visibility),
      );

      // Tactile pointer-reactive tilt
      const targetRotY = pointer.x * 0.38 + Math.sin(time * 0.35 + i) * 0.16;
      const targetRotX =
        -pointer.y * 0.25 + (scrollProgress - item.centerProgress) * 1.6;
      item.mesh.rotation.y += (targetRotY - item.mesh.rotation.y) * 0.08;
      item.mesh.rotation.x += (targetRotX - item.mesh.rotation.x) * 0.08;

      item.material.uniforms.uTime.value = time;
      item.material.uniforms.uFracture.value = item.currentFracture;
      item.material.uniforms.uScrollVelocity.value = reducedMotion
        ? 0
        : scrollVelocity;
      item.material.uniforms.uPointer.value.set(pointer.x, pointer.y);
      item.material.uniforms.uHover.value = Math.max(0, 1 - normDist);
      item.material.uniforms.uThemeMix.value = themeMix;
      item.material.uniforms.uLiteMode.value = reducedMotion ? 1.0 : 0.0;

      if (visibility > bestProximity) {
        bestProximity = visibility;
        item.worldCenter.copy(item.mesh.position);
        this._activeCollider.position.copy(item.worldCenter);
        this._activeCollider.radius =
          item.colliderRadius *
          scaleFactor *
          (1 - item.currentFracture * 0.25);
        activeCollider = this._activeCollider;
      }
    }

    return activeCollider;
  }

  dispose() {
    this.ceramicTexture.dispose();
    for (const d of this.disposables) {
      d.dispose();
    }
    this.scene.remove(this.group);
  }
}
