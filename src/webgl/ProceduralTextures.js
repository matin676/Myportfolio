import * as THREE from 'three';

/**
 * Generates deterministic, lightweight procedural CanvasTextures (no network requests)
 * for matte ceramic speckles, studio clay grain, and soft baked ambient occlusion.
 */
export function createCeramicTexture({
  baseColor = '#F3EFE6',
  speckleColor = '#18181B',
  accentColor = '#FF5A36',
  size = 256,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base warm studio clay fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  // Subtle soft radial AO gradient
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.1,
    size * 0.5,
    size * 0.5,
    size * 0.72
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  grad.addColorStop(1, 'rgba(24, 24, 27, 0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic PRNG for organic clay mineral flecks
  let seed = 42197;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.4;
    ctx.globalAlpha = 0.04 + rand() * 0.08;
    ctx.fillStyle = rand() > 0.85 ? accentColor : speckleColor;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle architectural grid grooves
  ctx.globalAlpha = 0.06;
  ctx.strokeStyle = speckleColor;
  ctx.lineWidth = 1;
  const step = size / 4;
  for (let p = step; p < size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
