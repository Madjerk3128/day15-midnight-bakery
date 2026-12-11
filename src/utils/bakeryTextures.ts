import * as THREE from "three";

function hash2(x: number, y: number, seed = 101): number {
  let n =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(
  x: number,
  y: number,
  period: number,
  seed: number
): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;

  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((yi % period) + period) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0, seed);
  const b = hash2(x1, y0, seed);
  const c = hash2(x0, y1, seed);
  const d = hash2(x1, y1, seed);

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number
): number {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * smoothNoise(u * freq, v * freq, freq, seed + i * 37);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function makeCanvas(
  width: number,
  height = width
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function heightToNormal(
  heights: Float32Array,
  size: number,
  strength = 2.2
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;

      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;

      let nx = -dx;
      let ny = -dy;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const i = (y * size + x) * 4;
      data[i] = Math.round((nx * 0.5 + 0.5) * 255);
      data[i + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      data[i + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function tuneTex(
  tex: THREE.Texture,
  repeatX = 1,
  repeatY = 1,
  srgb = false
): THREE.Texture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface PbrTextureSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

let cachedWood: PbrTextureSet | null = null;
let cachedCobble: PbrTextureSet | null = null;
let cachedPlaster: PbrTextureSet | null = null;
let cachedFur: { map: THREE.Texture; normalMap: THREE.Texture; fuzzAlpha: THREE.Texture } | null = null;
let cachedFrosting: PbrTextureSet | null = null;
let cachedStrawberry: PbrTextureSet | null = null;
let cachedSign: THREE.Texture | null = null;
let cachedPlaque: THREE.Texture | null = null;

export function getWoodTextures(): PbrTextureSet {
  if (cachedWood) return cachedWood;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [rCanvas, rCtx] = makeCanvas(size);
  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const grain = Math.sin(
        (v * 22 + fbm(u, v, 4, 4, 17) * 5.2) * Math.PI * 2
      );
      const fiber = fbm(u * 2, v * 0.5, 16, 3, 29);
      const plank = y % 64 < 2 ? 0.15 : 1;
      const h = (0.5 + 0.25 * grain + 0.25 * fiber) * plank;
      heights[y * size + x] = h;

      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(92 + h * 58);
      cImg.data[idx + 1] = Math.round(54 + h * 38);
      cImg.data[idx + 2] = Math.round(32 + h * 22);
      cImg.data[idx + 3] = 255;

      const rough = Math.round(135 + (1 - h) * 75);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  cachedWood = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 2, 2, true),
    normalMap: tuneTex(heightToNormal(heights, size, 2.0), 2, 2, false),
    roughnessMap: tuneTex(new THREE.CanvasTexture(rCanvas), 2, 2, false),
  };
  return cachedWood;
}

export function getCobbleTextures(): PbrTextureSet {
  if (cachedCobble) return cachedCobble;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [rCanvas, rCtx] = makeCanvas(size);
  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const heights = new Float32Array(size * size);

  const cols = 6;
  const rows = 8;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const row = Math.floor(v * rows);
      const offset = (row % 2) * 0.5;
      const cellU = (u * cols + offset) % 1;
      const cellV = (v * rows) % 1;
      const edgeX = Math.min(cellU, 1 - cellU) * 2;
      const edgeY = Math.min(cellV, 1 - cellV) * 2;
      const dome = Math.pow(Math.min(edgeX, edgeY), 0.45);
      const stoneVar = hash2(Math.floor(u * cols + offset), row, 53) * 0.16;
      const micro = fbm(u, v, 12, 3, 71) * 0.18;
      const h = Math.max(0.05, Math.min(1, dome * 0.78 + stoneVar + micro));
      heights[y * size + x] = h;

      const isMortar = dome < 0.24;
      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(isMortar ? 24 : 44 + h * 36);
      cImg.data[idx + 1] = Math.round(isMortar ? 26 : 48 + h * 34);
      cImg.data[idx + 2] = Math.round(isMortar ? 36 : 62 + h * 40);
      cImg.data[idx + 3] = 255;

      const rough = Math.round(isMortar ? 115 : 165 + (1 - h) * 55);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  cachedCobble = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 6, 6, true),
    normalMap: tuneTex(heightToNormal(heights, size, 3.0), 6, 6, false),
    roughnessMap: tuneTex(new THREE.CanvasTexture(rCanvas), 6, 6, false),
  };
  return cachedCobble;
}

export function getPlasterTextures(): PbrTextureSet {
  if (cachedPlaster) return cachedPlaster;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const cImg = cCtx.createImageData(size, size);
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const h = fbm(u, v, 8, 4, 91);
      heights[y * size + x] = h;
      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(218 + h * 26);
      cImg.data[idx + 1] = Math.round(196 + h * 24);
      cImg.data[idx + 2] = Math.round(168 + h * 22);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  cachedPlaster = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 2, 2, true),
    normalMap: tuneTex(heightToNormal(heights, size, 1.3), 2, 2, false),
  };
  return cachedPlaster;
}

export function getTeddyFurTextures(): {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  fuzzAlpha: THREE.Texture;
} {
  if (cachedFur) return cachedFur;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const [aCanvas, aCtx] = makeCanvas(size);
  const heights = new Float32Array(size * size);

  cCtx.fillStyle = "#a36738";
  cCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const x = hash2(i, 1, 13) * size;
    const y = hash2(i, 2, 19) * size;
    const len = 4 + hash2(i, 3, 23) * 6;
    const ang = -Math.PI * 0.5 + (hash2(i, 4, 31) - 0.5) * 0.85;
    const tone = i % 3;
    cCtx.strokeStyle =
      tone === 0
        ? "rgba(214, 152, 92, 0.55)"
        : tone === 1
          ? "rgba(118, 68, 32, 0.55)"
          : "rgba(176, 114, 62, 0.5)";
    cCtx.lineWidth = 1.1 + hash2(i, 5, 41) * 1.1;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();
  }

  const img = cCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < size * size; i++) {
    heights[i] = img.data[i * 4] / 255;
  }

  aCtx.clearRect(0, 0, size, size);
  for (let i = 0; i < 4800; i++) {
    const x = hash2(i, 7, 61) * size;
    const y = hash2(i, 8, 67) * size;
    const r = 0.7 + hash2(i, 9, 73) * 1.3;
    aCtx.fillStyle =
      i % 2 === 0 ? "rgba(220, 162, 102, 0.72)" : "rgba(146, 88, 44, 0.65)";
    aCtx.beginPath();
    aCtx.arc(x, y, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  cachedFur = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 2, 2, true),
    normalMap: tuneTex(heightToNormal(heights, size, 1.9), 2, 2, false),
    fuzzAlpha: tuneTex(new THREE.CanvasTexture(aCanvas), 3, 3, true),
  };
  return cachedFur;
}

export function getFrostingTextures(): PbrTextureSet {
  if (cachedFrosting) return cachedFrosting;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const cImg = cCtx.createImageData(size, size);
  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const swirl = Math.sin((v * 4 + Math.sin(u * Math.PI * 3) * 0.18) * Math.PI * 2);
      const h = 0.65 + 0.09 * swirl + fbm(u, v, 8, 3, 127) * 0.14;
      heights[y * size + x] = h;
      const idx = (y * size + x) * 4;
      cImg.data[idx] = Math.round(248 + h * 7);
      cImg.data[idx + 1] = Math.round(234 + h * 15);
      cImg.data[idx + 2] = Math.round(220 + h * 20);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  cachedFrosting = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 2, 1, true),
    normalMap: tuneTex(heightToNormal(heights, size, 1.6), 2, 1, false),
  };
  return cachedFrosting;
}

export function getStrawberryTextures(): PbrTextureSet {
  if (cachedStrawberry) return cachedStrawberry;
  const size = 256;
  const [cCanvas, cCtx] = makeCanvas(size);
  const heights = new Float32Array(size * size);

  cCtx.fillStyle = "#d92b4b";
  cCtx.fillRect(0, 0, size, size);

  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const cx = ((col + (row % 2) * 0.5) / 12) * size;
      const cy = ((row + 0.5) / 12) * size;
      cCtx.fillStyle = "#8a1127";
      cCtx.beginPath();
      cCtx.ellipse(cx, cy, 4, 6, 0, 0, Math.PI * 2);
      cCtx.fill();

      cCtx.fillStyle = "#f9d67a";
      cCtx.beginPath();
      cCtx.ellipse(cx, cy + 0.5, 2.2, 3.6, 0, 0, Math.PI * 2);
      cCtx.fill();
    }
  }

  const img = cCtx.getImageData(0, 0, size, size);
  for (let i = 0; i < size * size; i++) {
    heights[i] = img.data[i * 4 + 1] / 255;
  }

  cachedStrawberry = {
    map: tuneTex(new THREE.CanvasTexture(cCanvas), 2, 2, true),
    normalMap: tuneTex(heightToNormal(heights, size, 2.4), 2, 2, false),
  };
  return cachedStrawberry;
}

export function getBakerySignTexture(): THREE.Texture {
  if (cachedSign) return cachedSign;
  const [canvas, ctx] = makeCanvas(1024, 256);

  // Espresso walnut plaque base
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#2b1610");
  grad.addColorStop(0.5, "#1f100b");
  grad.addColorStop(1, "#2a150e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Double gold filigree border
  ctx.strokeStyle = "#f5b763";
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 988, 220);
  ctx.strokeStyle = "rgba(255, 224, 156, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, 960, 192);

  // Main title
  ctx.fillStyle = "#ffdfa0";
  ctx.font = '700 58px "Playfair Display", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(245, 183, 99, 0.65)";
  ctx.shadowBlur = 18;
  ctx.fillText("NETRAA'S LITTLE BAKERY", 512, 114);

  // Subtitle flourish
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f2a4b8";
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("✦  MIDNIGHT PATISSERIE  •  EST. FOR YOU  ✦", 512, 178);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedSign = tex;
  return tex;
}

export function getCakePlaqueTexture(): THREE.Texture {
  if (cachedPlaque) return cachedPlaque;
  const [canvas, ctx] = makeCanvas(512, 256);

  // Warm ivory fondant oval
  ctx.fillStyle = "#fff6e8";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#e898a8";
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.strokeStyle = "#f5b763";
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 460, 204);

  ctx.fillStyle = "#5c271c";
  ctx.font = 'italic 700 44px "Playfair Display", Georgia, serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("15 Days of Smiles ❤️", 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedPlaque = tex;
  return tex;
}

export function disposeAllBakeryTextures(): void {
  const sets = [
    cachedWood,
    cachedCobble,
    cachedPlaster,
    cachedFrosting,
    cachedStrawberry,
  ];
  sets.forEach((s) => {
    if (!s) return;
    s.map.dispose();
    s.normalMap.dispose();
    s.roughnessMap?.dispose();
  });
  if (cachedFur) {
    cachedFur.map.dispose();
    cachedFur.normalMap.dispose();
    cachedFur.fuzzAlpha.dispose();
  }
  cachedSign?.dispose();
  cachedPlaque?.dispose();

  cachedWood = null;
  cachedCobble = null;
  cachedPlaster = null;
  cachedFur = null;
  cachedFrosting = null;
  cachedStrawberry = null;
  cachedSign = null;
  cachedPlaque = null;
}
