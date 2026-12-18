import * as THREE from 'three';

export const TILE = 16;
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 4;

export const TILES = {
  grass_top: 0,
  grass_side: 1,
  dirt: 2,
  stone: 3,
  cobble: 4,
  sand: 5,
  log_side: 6,
  log_top: 7,
  leaves: 8,
  planks: 9,
  glass: 10,
  water: 11,
  brick: 12,
  coal: 13,
  bedrock: 14,
  gravel: 15,
  tallgrass: 16,
  flower_red: 17,
  flower_yellow: 18,
  snow: 19,
  obsidian: 20,
  mossy: 21,
};

const PALETTES = {
  grass: ['#4f8f34', '#5b9d3f', '#67a94a', '#3f7a2b', '#74b354', '#467f2f'],
  dirt: ['#7a5434', '#845b38', '#6f4b2e', '#8d6440', '#654327', '#916a45'],
  stone: ['#7d7d7d', '#888888', '#737373', '#8f8f8f', '#6b6b6b', '#9a9a9a'],
  sand: ['#dbcd8a', '#e4d796', '#d2c47f', '#ecdfa2', '#c8ba75', '#e8dc9d'],
  water: ['#2f659f', '#356fa9', '#2a5c92', '#3b79b5', '#25537f', '#4081bd'],
  snow: ['#eef7fb', '#e2eff7', '#f6fcff', '#d6e7f2', '#ffffff', '#cfe2ee'],
  obsidian: ['#1a1026', '#241633', '#120b1b', '#2d1c3f', '#0d0713', '#38234c'],
};

function rand(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function put(ctx, x, y, color, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
  ctx.globalAlpha = 1;
}

function noiseFill(ctx, ox, oy, palette, seed, alpha = 1) {
  const rnd = rand(seed);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      put(ctx, ox + x, oy + y, palette[(rnd() * palette.length) | 0], alpha);
    }
  }
}

function drawGrassTop(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.grass, 11);
  const rnd = rand(88);
  for (let i = 0; i < 22; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#86c463' : '#356d26');
  }
  for (let i = 0; i < 6; i++) {
    const x = ox + ((rnd() * 15) | 0);
    const y = oy + ((rnd() * 4) | 0);
    put(ctx, x, y, '#a7c97a');
  }
}

function drawGrassSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.dirt, 21);
  const rnd = rand(7);
  for (let x = 0; x < 16; x++) {
    const depth = 3 + ((rnd() * 3) | 0);
    for (let y = 0; y < depth; y++) {
      put(ctx, ox + x, oy + y, rnd() > 0.45 ? '#5b9d3f' : '#4f8f34');
    }
    put(ctx, ox + x, oy + depth, '#3c6d29');
  }
}

function drawStone(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.stone, 41);
  const rnd = rand(43);
  for (let i = 0; i < 10; i++) {
    const x = ox + ((rnd() * 15) | 0);
    const y = oy + ((rnd() * 15) | 0);
    put(ctx, x, y, '#5e5e5e');
    put(ctx, x + 1, y, '#929292');
  }
  // cracks
  for (let i = 0; i < 3; i++) {
    let x = ox + ((rnd() * 16) | 0);
    let y = oy + ((rnd() * 16) | 0);
    for (let j = 0; j < 5; j++) {
      put(ctx, x, y, '#5b5b5b');
      x = Math.min(15, Math.max(0, x + (rnd() > 0.55 ? 1 : 0)));
      y = Math.min(15, Math.max(0, y + 1));
    }
  }
}

function drawCobble(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.stone, 51);
  const rnd = rand(52);
  for (let by = 0; by < 4; by++) {
    for (let bx = 0; bx < 4; bx++) {
      const x = ox + bx * 4;
      const y = oy + by * 4;
      ctx.fillStyle = '#5d5d5d';
      ctx.fillRect(x, y, 4, 1);
      ctx.fillRect(x, y, 1, 4);
      ctx.fillStyle = rnd() > 0.5 ? '#949494' : '#858585';
      ctx.fillRect(x + 1, y + 1, 3, 3);
    }
  }
  for (let i = 0; i < 10; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), '#a5a5a5');
  }
}

function drawLogSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#6b4a2b', '#744f2e', '#5b3d23', '#7d5633', '#674626'], 61);
  const rnd = rand(62);
  for (let x = 0; x < 16; x += 3) {
    ctx.fillStyle = 'rgba(43, 28, 15, 0.55)';
    ctx.fillRect(ox + x, oy, 1, 16);
  }
  for (let i = 0; i < 14; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#8d623b' : '#4c331c');
  }
}

function drawLogTop(ctx, ox, oy) {
  ctx.fillStyle = '#a98254';
  ctx.fillRect(ox, oy, 16, 16);
  const rnd = rand(71);
  for (let r = 7; r >= 1; r -= 2) {
    ctx.strokeStyle = r === 7 ? '#6b4a2b' : '#7e5b35';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ox + 8, oy + 8, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5a3e27';
  ctx.fillRect(ox + 7, oy + 7, 2, 2);
  for (let i = 0; i < 8; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), '#8d6a42');
  }
}

function drawLeaves(ctx, ox, oy) {
  const rnd = rand(81);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (rnd() < 0.18) continue;
      const c = rnd();
      put(
        ctx,
        ox + x,
        oy + y,
        c < 0.33 ? '#2e6b27' : c < 0.66 ? '#3d8330' : c < 0.9 ? '#4c9939' : '#64ad4c',
        rnd() < 0.06 ? 0.45 : 1,
      );
    }
  }
}

function drawPlanks(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a67c4b', '#b08552', '#996f42', '#b98f5c', '#8f653a'], 91);
  for (let y = 3; y < 16; y += 4) {
    ctx.fillStyle = '#6d4a28';
    ctx.fillRect(ox, oy + y, 16, 1);
  }
  const rnd = rand(92);
  for (let y = 0; y < 4; y++) {
    const offset = ((rnd() * 12) | 0) + 2;
    ctx.fillStyle = 'rgba(95, 62, 32, 0.6)';
    ctx.fillRect(ox + offset, oy + y * 4, 1, 4);
  }
}

function drawGlass(ctx, ox, oy) {
  // transparent pane with a cool tint and highlights
  ctx.fillStyle = 'rgba(178, 226, 241, 0.16)';
  ctx.fillRect(ox, oy, 16, 16);
  ctx.strokeStyle = 'rgba(214, 249, 255, 0.75)';
  ctx.strokeRect(ox + 0.5, oy + 0.5, 15, 15);
  const rnd = rand(101);
  for (let i = 0; i < 8; i++) {
    put(ctx, ox + 1 + ((rnd() * 14) | 0), oy + 1 + ((rnd() * 14) | 0), 'rgba(228, 255, 255, 0.55)');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(ox + 3 + i, oy + 10 - i, 1, 1);
  }
}

function drawWater(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.water, 111, 0.82);
  const rnd = rand(112);
  for (let y = 2; y < 16; y += 4) {
    for (let x = 0; x < 16; x++) {
      if (rnd() > 0.4) put(ctx, ox + x, oy + y, '#5e95cc', 0.55);
    }
  }
}

function drawBrick(ctx, ox, oy) {
  ctx.fillStyle = '#b9ada0';
  ctx.fillRect(ox, oy, 16, 16);
  const rnd = rand(121);
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 0 : 4;
    for (let col = -1; col < 3; col++) {
      const x = ox + offset + col * 8;
      const y = oy + row * 4;
      ctx.fillStyle = rnd() > 0.5 ? '#9c4434' : '#8b3a2d';
      ctx.fillRect(x + 1, y + 1, 7, 3);
      ctx.fillStyle = '#b85c48';
      ctx.fillRect(x + 1, y + 1, 6, 1);
    }
  }
}

function drawCoal(ctx, ox, oy) {
  drawStone(ctx, ox, oy);
  const rnd = rand(131);
  for (let i = 0; i < 5; i++) {
    const cx = 2 + ((rnd() * 12) | 0);
    const cy = 2 + ((rnd() * 12) | 0);
    ctx.fillStyle = '#202020';
    ctx.fillRect(ox + cx, oy + cy, 2, 2);
    put(ctx, ox + cx + 1, oy + cy + 1, '#3c3c3c');
  }
}

function drawBedrock(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#3a3a3a', '#2e2e2e', '#464646', '#252525', '#515151'], 141);
  const rnd = rand(142);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = rnd() > 0.5 ? '#5b5b5b' : '#1b1b1b';
    ctx.fillRect(ox + ((rnd() * 14) | 0), oy + ((rnd() * 14) | 0), 2, 2);
  }
}

function drawGravel(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#77716b', '#8a827b', '#66605a', '#968d85', '#5a554f', '#9b8f85'], 151);
  const rnd = rand(152);
  for (let i = 0; i < 18; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#a89c90' : '#4d4842');
  }
}

function drawTallGrass(ctx, ox, oy) {
  ctx.clearRect(ox, oy, 16, 16);
  const rnd = rand(161);
  for (let i = 0; i < 7; i++) {
    const x = 2 + ((rnd() * 12) | 0);
    const h = 5 + ((rnd() * 8) | 0);
    for (let y = 0; y < h; y++) {
      put(ctx, ox + x, oy + 15 - y, y > h - 3 ? '#78b34f' : '#4d8a32', y > h - 3 ? 0.9 : 1);
    }
  }
}

function drawFlower(ctx, ox, oy, petal) {
  ctx.clearRect(ox, oy, 16, 16);
  const rnd = rand(171);
  for (let y = 9; y < 16; y++) put(ctx, ox + 8, oy + y, '#3f7a2b');
  put(ctx, ox + 7, oy + 12, '#4d8a32');
  put(ctx, ox + 9, oy + 14, '#4d8a32');
  ctx.fillStyle = petal;
  ctx.fillRect(ox + 6, oy + 4, 4, 4);
  ctx.fillRect(ox + 5, oy + 6, 2, 2);
  ctx.fillRect(ox + 9, oy + 6, 2, 2);
  ctx.fillStyle = '#f7dc68';
  ctx.fillRect(ox + 7, oy + 5, 2, 2);
  for (let i = 0; i < 5; i++) put(ctx, ox + 6 + ((rnd() * 4) | 0), oy + 4 + ((rnd() * 4) | 0), '#ff8d7a', 0.7);
}

function drawSnow(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.snow, 191);
  const rnd = rand(192);
  for (let i = 0; i < 12; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#ffffff' : '#bfd8e8');
  }
}

function drawObsidian(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.obsidian, 201);
  const rnd = rand(202);
  for (let i = 0; i < 8; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), '#6b4a9a');
  }
}

function drawMossy(ctx, ox, oy) {
  drawCobble(ctx, ox, oy);
  const rnd = rand(211);
  for (let i = 0; i < 22; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), '#3f7a2b', rnd() * 0.7 + 0.3);
  }
}

const DRAWERS = [
  drawGrassTop,
  drawGrassSide,
  (ctx, ox, oy) => noiseFill(ctx, ox, oy, PALETTES.dirt, 31),
  drawStone,
  drawCobble,
  (ctx, ox, oy) => noiseFill(ctx, ox, oy, PALETTES.sand, 41),
  drawLogSide,
  drawLogTop,
  drawLeaves,
  drawPlanks,
  drawGlass,
  drawWater,
  drawBrick,
  drawCoal,
  drawBedrock,
  drawGravel,
  drawTallGrass,
  (ctx, ox, oy) => drawFlower(ctx, ox, oy, '#d94a4a'),
  (ctx, ox, oy) => drawFlower(ctx, ox, oy, '#f0c64a'),
  drawSnow,
  drawObsidian,
  drawMossy,
];

export function makeAtlas() {
  const canvas = document.createElement('canvas');
  canvas.width = TILE * ATLAS_COLS;
  canvas.height = TILE * ATLAS_ROWS;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  DRAWERS.forEach((draw, i) => {
    const col = i % ATLAS_COLS;
    const row = (i / ATLAS_COLS) | 0;
    draw(ctx, col * TILE, row * TILE);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  return { canvas, texture };
}

export function tileDataURL(atlasCanvas, tile, size = 64) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const col = tile % ATLAS_COLS;
  const row = (tile / ATLAS_COLS) | 0;
  ctx.drawImage(atlasCanvas, col * TILE, row * TILE, TILE, TILE, 0, 0, size, size);
  return canvas.toDataURL();
}

export function tileUV(tile) {
  const col = tile % ATLAS_COLS;
  const row = (tile / ATLAS_COLS) | 0;
  const inset = 0.02 / 8;
  const u0 = col / ATLAS_COLS + inset;
  const u1 = (col + 1) / ATLAS_COLS - inset;
  // CanvasTexture is flipped vertically (flipY = true), so the top row of the
  // canvas maps to the top of the UV space.
  const v1 = 1 - row / ATLAS_ROWS - inset;
  const v0 = 1 - (row + 1) / ATLAS_ROWS + inset;
  return [u0, v0, u1, v1];
}
