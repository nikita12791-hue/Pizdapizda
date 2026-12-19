import * as THREE from 'three';

export interface CliffTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates crisp winter snowy-white relief textures with subtle windswept
 * snowdrift bands and icy-blue micro-shading so every mountain reads bright,
 * clean white while preserving natural 3D slope depth.
 */
export function createCliffTerrainTextures(
  repeatX = 6,
  repeatY = 4,
): CliffTexturePair {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Deterministic pseudo-random generator
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Pure bright snowy white base
  ctx.fillStyle = '#f4f8fd';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Soft windswept snowdrift contours
  for (let y = 0; y < size; y += 8) {
    const wave = Math.sin(y * 0.14) * 12;
    const tone = 236 + Math.floor(Math.sin(y * 0.23) * 10 + (rand() - 0.5) * 10);
    const r = Math.min(255, tone - 3);
    const g = Math.min(255, tone);
    const b = Math.min(255, tone + 8);
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= size; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.049 + wave) * 3.5 + (rand() - 0.5) * 2.5);
    }
    ctx.lineTo(size, y + 10);
    ctx.lineTo(0, y + 10);
    ctx.closePath();
    ctx.fill();

    const bv = Math.max(95, Math.min(210, 145 + Math.floor(Math.sin(y * 0.23) * 26 + (rand() - 0.5) * 22)));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 8);
  }

  // Gentle frosted snow pillows & pale icy-blue drift shadows
  for (let i = 0; i < 360; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rw = 5 + rand() * 18;
    const rh = 3 + rand() * 10;
    const isHighlight = rand() > 0.42;
    const alpha = 0.16 + rand() * 0.24;
    if (isHighlight) {
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      bCtx.fillStyle = `rgba(218, 218, 218, ${alpha})`;
    } else {
      ctx.fillStyle = `rgba(208, 222, 239, ${alpha})`;
      bCtx.fillStyle = `rgba(112, 112, 112, ${alpha})`;
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
    bCtx.beginPath();
    bCtx.ellipse(cx, cy, rw, rh, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Crisp subtle snow-crystal sparkles
  for (let i = 0; i < 280; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 0.8 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.3 ? 'rgba(255, 255, 255, 0.5)' : 'rgba(216, 230, 245, 0.32)';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeatX, repeatY);
  bumpMap.needsUpdate = true;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}
