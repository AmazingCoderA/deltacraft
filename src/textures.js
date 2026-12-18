import * as THREE from 'three';

export const TILE = 16;
export const ATLAS_COLS = 8;
export const ATLAS_ROWS = 8;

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
  sandstone_side: 22,
  sandstone_top: 23,
  stone_bricks: 24,
  mossy_bricks: 25,
  birch_log_side: 26,
  birch_log_top: 27,
  birch_leaves: 28,
  spruce_log_side: 29,
  spruce_log_top: 30,
  spruce_leaves: 31,
  ice: 32,
  clay: 33,
  terracotta: 34,
  bookshelf: 35,
  crafting_top: 36,
  crafting_side: 37,
  furnace_front: 38,
  furnace_side: 39,
  tnt_side: 40,
  tnt_top: 41,
  glowstone: 42,
  pumpkin_side: 43,
  pumpkin_top: 44,
  melon_side: 45,
  melon_top: 46,
  cactus_side: 47,
  cactus_top: 48,
  iron_ore: 49,
  gold_ore: 50,
  diamond_ore: 51,
  flower_blue: 52,
  snow_side: 53,
  anchor_side: 54,
  anchor_top: 55,
  anchor_side_charged: 56,
  anchor_top_charged: 57,
  end_crystal: 58,
  totem: 59,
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

function drawSandstoneSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#d9c98a', '#e2d497', '#cfbf7d', '#e9dda5', '#c6b571'], 221);
  for (let y = 3; y < 16; y += 4) {
    ctx.fillStyle = 'rgba(150, 130, 76, 0.5)';
    ctx.fillRect(ox, oy + y, 16, 1);
  }
  ctx.fillStyle = '#b7a565';
  for (let i = 0; i < 5; i++) ctx.fillRect(ox + 2 + i * 3, oy + 1, 2, 1);
}

function drawSandstoneTop(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#e3d595', '#dccb88', '#ecdfa8', '#d5c37a', '#e8db9f'], 222);
  ctx.strokeStyle = 'rgba(170, 150, 92, 0.55)';
  ctx.strokeRect(ox + 2.5, oy + 2.5, 11, 11);
}

function drawStoneBricks(ctx, ox, oy, mossy = false) {
  ctx.fillStyle = '#777777';
  ctx.fillRect(ox, oy, 16, 16);
  const rnd = rand(mossy ? 241 : 231);
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 0 : 4;
    for (let col = -1; col < 3; col++) {
      const x = ox + offset + col * 8;
      const y = oy + row * 4;
      ctx.fillStyle = rnd() > 0.5 ? '#8d8d8d' : '#808080';
      ctx.fillRect(x + 1, y + 1, 7, 3);
      ctx.fillStyle = '#9f9f9f';
      ctx.fillRect(x + 1, y + 1, 6, 1);
    }
  }
  if (mossy) {
    for (let i = 0; i < 24; i++) {
      put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#3f7a2b' : '#57963c', rnd() * 0.7 + 0.3);
    }
  }
}

function drawBirchSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#dad6c7', '#e7e3d5', '#c9c4b4', '#f0ede2', '#d2cdbe'], 251);
  const rnd = rand(252);
  for (let i = 0; i < 12; i++) {
    const x = 1 + ((rnd() * 12) | 0);
    const y = 1 + ((rnd() * 14) | 0);
    ctx.fillStyle = '#3d3b35';
    ctx.fillRect(ox + x, oy + y, 2 + ((rnd() * 3) | 0), 1);
  }
  ctx.fillStyle = '#8f8a7a';
  ctx.fillRect(ox, oy, 1, 16);
  ctx.fillRect(ox + 15, oy, 1, 16);
}

function drawBirchTop(ctx, ox, oy) {
  ctx.fillStyle = '#d9cba8';
  ctx.fillRect(ox, oy, 16, 16);
  for (let r = 7; r >= 1; r -= 2) {
    ctx.strokeStyle = r === 7 ? '#8d7c5a' : '#b8a783';
    ctx.beginPath();
    ctx.arc(ox + 8, oy + 8, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(ox + 7, oy + 7, 2, 2);
}

function drawLeavesColored(ctx, ox, oy, palette, seed, holeChance = 0.16) {
  const rnd = rand(seed);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      if (rnd() < holeChance) continue;
      const c = rnd();
      put(ctx, ox + x, oy + y, palette[Math.min(palette.length - 1, (c * palette.length) | 0)], rnd() < 0.05 ? 0.45 : 1);
    }
  }
}

function drawSpruceSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#4f3925', '#5a412b', '#43301f', '#654b32', '#3c2b1c'], 271);
  const rnd = rand(272);
  for (let x = 0; x < 16; x += 2) {
    ctx.fillStyle = 'rgba(30, 20, 12, 0.55)';
    ctx.fillRect(ox + x, oy, 1, 16);
  }
  for (let i = 0; i < 10; i++) put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), '#756046');
}

function drawSpruceTop(ctx, ox, oy) {
  ctx.fillStyle = '#8b6b45';
  ctx.fillRect(ox, oy, 16, 16);
  for (let r = 7; r >= 1; r -= 2) {
    ctx.strokeStyle = r === 7 ? '#4f3925' : '#6b5436';
    ctx.beginPath();
    ctx.arc(ox + 8, oy + 8, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f2d1c';
  ctx.fillRect(ox + 7, oy + 7, 2, 2);
}

function drawIce(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a9d9f2', '#9acdea', '#b9e5f8', '#8fc3e2', '#c9f0ff'], 281);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ox + 2, oy + 5);
  ctx.lineTo(ox + 7, oy + 2);
  ctx.lineTo(ox + 12, oy + 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ox + 5, oy + 13);
  ctx.lineTo(ox + 11, oy + 10);
  ctx.lineTo(ox + 14, oy + 13);
  ctx.stroke();
}

function drawClay(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#9ea6b0', '#aab2bc', '#929aa4', '#b6bec8', '#8a929c'], 291);
}

function drawTerracotta(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a6603f', '#b36b48', '#985637', '#bd7753', '#8e4f33'], 301);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = 'rgba(255, 220, 190, 0.14)';
    ctx.fillRect(ox + ((i * 5) % 16), oy, 2, 16);
  }
}

function drawBookshelf(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a67c4b', '#b08552', '#996f42'], 311);
  ctx.fillStyle = '#5f3f22';
  ctx.fillRect(ox, oy + 1, 16, 1);
  ctx.fillRect(ox, oy + 8, 16, 1);
  ctx.fillRect(ox, oy + 15, 16, 1);
  const colors = ['#b54a4a', '#4a7fb5', '#4aa86a', '#c9a13f', '#8a5bb5', '#c97a3d', '#3f9aa8', '#b85c8a'];
  const rnd = rand(312);
  for (let shelf = 0; shelf < 2; shelf++) {
    let x = 1;
    while (x < 15) {
      const w = 2 + ((rnd() * 2) | 0);
      const h = 5 + ((rnd() * 2) | 0);
      const col = colors[(rnd() * colors.length) | 0];
      ctx.fillStyle = col;
      ctx.fillRect(ox + x, oy + 2 + shelf * 7 + (6 - h), Math.min(w, 15 - x), h);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(ox + x, oy + 2 + shelf * 7 + (6 - h), 1, h);
      x += w + 1;
    }
  }
}

function drawCraftingTop(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a67c4b', '#b08552', '#996f42'], 321);
  ctx.fillStyle = 'rgba(90, 58, 30, 0.5)';
  for (let i = 0; i < 16; i += 4) {
    ctx.fillRect(ox, oy + i, 16, 1);
    ctx.fillRect(ox + i, oy, 1, 16);
  }
  ctx.strokeStyle = '#5f3f22';
  ctx.strokeRect(ox + 0.5, oy + 0.5, 15, 15);
  ctx.fillStyle = '#5b3a1e';
  ctx.fillRect(ox + 4, oy + 4, 3, 3);
  ctx.fillRect(ox + 9, oy + 9, 3, 3);
  ctx.fillStyle = '#d0d0d0';
  ctx.fillRect(ox + 9, oy + 4, 2, 5);
  ctx.fillRect(ox + 8, oy + 4, 4, 2);
}

function drawCraftingSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#a67c4b', '#b08552', '#996f42'], 322);
  ctx.fillStyle = '#5f3f22';
  ctx.fillRect(ox, oy + 2, 16, 1);
  ctx.fillRect(ox, oy + 13, 16, 1);
  ctx.fillStyle = '#8a8a8a';
  ctx.fillRect(ox + 4, oy + 5, 2, 6);
  ctx.fillRect(ox + 2, oy + 5, 6, 2);
  ctx.fillStyle = '#6b4a28';
  ctx.fillRect(ox + 10, oy + 5, 2, 7);
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(ox + 10, oy + 4, 2, 2);
}

function drawFurnace(ctx, ox, oy, lit = false) {
  noiseFill(ctx, ox, oy, ['#7d7d7d', '#888888', '#737373', '#6b6b6b'], lit ? 332 : 331);
  ctx.strokeStyle = '#4f4f4f';
  ctx.strokeRect(ox + 0.5, oy + 0.5, 15, 15);
  ctx.fillStyle = '#3f3f3f';
  ctx.fillRect(ox + 3, oy + 9, 10, 5);
  ctx.fillStyle = '#8f8f8f';
  ctx.fillRect(ox + 3, oy + 3, 10, 5);
  ctx.fillStyle = '#5c5c5c';
  ctx.fillRect(ox + 4, oy + 4, 8, 3);
  if (lit) {
    ctx.fillStyle = '#f08c2e';
    ctx.fillRect(ox + 5, oy + 11, 6, 2);
    ctx.fillStyle = '#ffd36b';
    ctx.fillRect(ox + 6, oy + 11, 3, 1);
  }
}

function drawFurnaceSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#7d7d7d', '#888888', '#737373', '#6b6b6b'], 333);
  for (let y = 4; y < 16; y += 4) {
    ctx.fillStyle = 'rgba(70,70,70,0.6)';
    ctx.fillRect(ox, oy + y, 16, 1);
  }
  ctx.fillStyle = '#5a5a5a';
  ctx.fillRect(ox + 5, oy + 7, 6, 2);
  ctx.fillRect(ox + 7, oy + 5, 2, 6);
}

function drawTntSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#bb3d32', '#a9342a', '#c94a3e', '#9c2e25'], 341);
  ctx.fillStyle = '#e8e0cf';
  ctx.fillRect(ox, oy + 5, 16, 6);
  ctx.fillStyle = '#2f2a26';
  const letters = [
    ['###.#.#.###', '.#.##.#..#.', '.#.#.#.#.#.', '.#.#.#.###.', '.#.##.#..#.'],
  ];
  // tiny "TNT" lettering
  ctx.fillRect(ox + 3, oy + 6, 3, 1);
  ctx.fillRect(ox + 4, oy + 7, 1, 3);
  ctx.fillRect(ox + 7, oy + 6, 1, 4);
  ctx.fillRect(ox + 8, oy + 7, 1, 1);
  ctx.fillRect(ox + 9, oy + 6, 1, 4);
  ctx.fillRect(ox + 11, oy + 6, 3, 1);
  ctx.fillRect(ox + 12, oy + 7, 1, 3);
  ctx.fillStyle = '#6e211a';
  ctx.fillRect(ox, oy + 1, 16, 1);
  ctx.fillRect(ox, oy + 14, 16, 1);
  void letters;
}

function drawTntTop(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#bb3d32', '#a9342a', '#c94a3e', '#9c2e25'], 342);
  ctx.strokeStyle = '#6e211a';
  ctx.strokeRect(ox + 2.5, oy + 2.5, 11, 11);
  ctx.fillStyle = '#e8e0cf';
  ctx.fillRect(ox + 7, oy + 7, 2, 2);
  ctx.fillStyle = '#2f2a26';
  ctx.fillRect(ox + 7, oy + 4, 1, 4);
}

function drawGlowstone(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#d7a544', '#f0c05a', '#b9862f', '#ffe08a', '#a37427'], 351);
  const rnd = rand(352);
  for (let i = 0; i < 18; i++) {
    put(ctx, ox + ((rnd() * 16) | 0), oy + ((rnd() * 16) | 0), rnd() > 0.5 ? '#fff4c2' : '#8f641f');
  }
}

function drawPumpkinSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#d17c27', '#dd8a32', '#c56e1f', '#e59a43', '#b8621a'], 361);
  for (let x = 2; x < 16; x += 4) {
    ctx.fillStyle = 'rgba(120, 64, 14, 0.5)';
    ctx.fillRect(ox + x, oy, 1, 16);
  }
  ctx.fillStyle = '#4b7a2a';
  ctx.fillRect(ox + 7, oy, 2, 2);
}

function drawPumpkinTop(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, ['#d17c27', '#dd8a32', '#c56e1f', '#e59a43'], 362);
  ctx.fillStyle = '#4b7a2a';
  ctx.fillRect(ox + 7, oy + 6, 2, 4);
  ctx.fillStyle = '#6b4a28';
  ctx.fillRect(ox + 6, oy + 5, 4, 2);
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = 'rgba(120, 64, 14, 0.45)';
    ctx.strokeRect(ox + 2.5 + i * 3, oy + 2.5, 3, 12);
  }
}

function drawMelon(ctx, ox, oy, top = false) {
  noiseFill(ctx, ox, oy, ['#5f9a36', '#6eab41', '#4f872c', '#7cba4c'], top ? 372 : 371);
  if (top) {
    ctx.fillStyle = '#3f6b24';
    ctx.fillRect(ox + 7, oy + 7, 2, 2);
    return;
  }
  for (let x = 1; x < 16; x += 4) {
    ctx.fillStyle = 'rgba(38, 74, 22, 0.6)';
    ctx.fillRect(ox + x, oy, 1, 16);
  }
}

function drawCactus(ctx, ox, oy, top = false) {
  noiseFill(ctx, ox, oy, ['#4b8a3a', '#559a43', '#417a31', '#63ad50'], top ? 382 : 381);
  ctx.fillStyle = '#2f5f24';
  ctx.fillRect(ox, oy, 1, 16);
  ctx.fillRect(ox + 15, oy, 1, 16);
  for (let y = 1; y < 16; y += 3) {
    put(ctx, ox + 3 + ((y * 5) % 10), oy + y, '#d6e8b0');
    put(ctx, ox + 12 - ((y * 3) % 9), oy + y + 1, '#d6e8b0');
  }
  if (top) {
    ctx.fillStyle = '#2f5f24';
    ctx.fillRect(ox + 3, oy + 3, 10, 10);
    ctx.fillStyle = '#6bb356';
    ctx.fillRect(ox + 5, oy + 5, 6, 6);
  }
}

function drawOre(ctx, ox, oy, color, light, seed) {
  drawStone(ctx, ox, oy);
  const rnd = rand(seed);
  for (let i = 0; i < 5; i++) {
    const cx = 2 + ((rnd() * 12) | 0);
    const cy = 2 + ((rnd() * 12) | 0);
    ctx.fillStyle = color;
    ctx.fillRect(ox + cx, oy + cy, 2, 2);
    put(ctx, ox + cx, oy + cy, light);
  }
}

function drawSnowSide(ctx, ox, oy) {
  noiseFill(ctx, ox, oy, PALETTES.dirt, 391);
  const rnd = rand(392);
  for (let x = 0; x < 16; x++) {
    const depth = 3 + ((rnd() * 3) | 0);
    for (let y = 0; y < depth; y++) put(ctx, ox + x, oy + y, rnd() > 0.4 ? '#f0f8fc' : '#d9eaf4');
    put(ctx, ox + x, oy + depth, '#b9d1e0');
  }
}

function drawFlowerColored(ctx, ox, oy, petal, center, seed) {
  ctx.clearRect(ox, oy, 16, 16);
  const rnd = rand(seed);
  for (let y = 9; y < 16; y++) put(ctx, ox + 8, oy + y, '#3f7a2b');
  put(ctx, ox + 7, oy + 12, '#4d8a32');
  put(ctx, ox + 9, oy + 14, '#4d8a32');
  ctx.fillStyle = petal;
  ctx.fillRect(ox + 6, oy + 4, 4, 4);
  ctx.fillRect(ox + 5, oy + 6, 2, 2);
  ctx.fillRect(ox + 9, oy + 6, 2, 2);
  ctx.fillStyle = center;
  ctx.fillRect(ox + 7, oy + 5, 2, 2);
  for (let i = 0; i < 5; i++) put(ctx, ox + 6 + ((rnd() * 4) | 0), oy + 4 + ((rnd() * 4) | 0), '#ffffff', 0.35);
}

function drawAnchorSide(ctx, ox, oy, charged) {
  noiseFill(ctx, ox, oy, ['#1e1430', '#261a3c', '#170f26', '#2e2048'], charged ? 461 : 451);
  ctx.fillStyle = charged ? '#ff5ce1' : '#b08a4a';
  ctx.fillRect(ox, oy + 3, 16, 2);
  ctx.fillRect(ox, oy + 11, 16, 2);
  ctx.fillStyle = charged ? '#ffd1fa' : '#d9b36a';
  for (let x = 1; x < 16; x += 4) ctx.fillRect(ox + x, oy + 3, 2, 1);
  ctx.fillStyle = charged ? '#ff8df0' : '#7a5b3a';
  ctx.fillRect(ox + 7, oy + 6, 2, 4);
  if (charged) {
    ctx.fillStyle = 'rgba(255, 110, 235, 0.35)';
    ctx.fillRect(ox, oy, 16, 16);
  }
}

function drawAnchorTop(ctx, ox, oy, charged) {
  noiseFill(ctx, ox, oy, ['#1e1430', '#261a3c', '#170f26', '#2e2048'], charged ? 471 : 452);
  ctx.strokeStyle = charged ? '#ff5ce1' : '#8d6c3d';
  ctx.lineWidth = 1;
  ctx.strokeRect(ox + 1.5, oy + 1.5, 13, 13);
  ctx.fillStyle = charged ? '#ffd1fa' : '#4b3a63';
  ctx.fillRect(ox + 6, oy + 6, 4, 4);
  if (charged) {
    ctx.fillStyle = '#fff0c2';
    ctx.fillRect(ox + 7, oy + 7, 2, 2);
    ctx.fillStyle = 'rgba(255, 110, 235, 0.4)';
    ctx.fillRect(ox, oy, 16, 16);
  }
}

function drawEndCrystal(ctx, ox, oy) {
  ctx.clearRect(ox, oy, 16, 16);
  ctx.fillStyle = 'rgba(190, 240, 255, 0.22)';
  ctx.fillRect(ox + 2, oy + 2, 12, 12);
  ctx.strokeStyle = 'rgba(220, 250, 255, 0.85)';
  ctx.strokeRect(ox + 2.5, oy + 2.5, 11, 11);
  ctx.fillStyle = '#ff5cdd';
  ctx.fillRect(ox + 5, oy + 5, 6, 6);
  ctx.fillStyle = '#ffb8f5';
  ctx.fillRect(ox + 6, oy + 6, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(ox + 3, oy + 3, 1, 1);
  ctx.fillRect(ox + 12, oy + 11, 1, 1);
}

function drawTotem(ctx, ox, oy) {
  ctx.clearRect(ox, oy, 16, 16);
  ctx.fillStyle = '#e8b93c';
  ctx.fillRect(ox + 5, oy + 2, 6, 4);
  ctx.fillRect(ox + 4, oy + 6, 8, 5);
  ctx.fillRect(ox + 5, oy + 11, 2, 3);
  ctx.fillRect(ox + 9, oy + 11, 2, 3);
  ctx.fillStyle = '#fff0a0';
  ctx.fillRect(ox + 6, oy + 3, 1, 1);
  ctx.fillRect(ox + 9, oy + 3, 1, 1);
  ctx.fillStyle = '#4b7a2a';
  ctx.fillRect(ox + 7, oy + 7, 2, 2);
  ctx.fillStyle = '#b38321';
  ctx.fillRect(ox + 4, oy + 6, 1, 5);
  ctx.fillRect(ox + 11, oy + 6, 1, 5);
  ctx.fillRect(ox + 6, oy + 13, 1, 1);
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
  drawSandstoneSide,
  drawSandstoneTop,
  (ctx, ox, oy) => drawStoneBricks(ctx, ox, oy, false),
  (ctx, ox, oy) => drawStoneBricks(ctx, ox, oy, true),
  drawBirchSide,
  drawBirchTop,
  (ctx, ox, oy) => drawLeavesColored(ctx, ox, oy, ['#4f8f3a', '#64a84a', '#7ab85a', '#3f7a2f'], 261),
  drawSpruceSide,
  drawSpruceTop,
  (ctx, ox, oy) => drawLeavesColored(ctx, ox, oy, ['#1f4a33', '#285a3d', '#173d2a', '#356b4a'], 281),
  drawIce,
  drawClay,
  drawTerracotta,
  drawBookshelf,
  drawCraftingTop,
  drawCraftingSide,
  (ctx, ox, oy) => drawFurnace(ctx, ox, oy, true),
  drawFurnaceSide,
  drawTntSide,
  drawTntTop,
  drawGlowstone,
  drawPumpkinSide,
  drawPumpkinTop,
  (ctx, ox, oy) => drawMelon(ctx, ox, oy, false),
  (ctx, ox, oy) => drawMelon(ctx, ox, oy, true),
  (ctx, ox, oy) => drawCactus(ctx, ox, oy, false),
  (ctx, ox, oy) => drawCactus(ctx, ox, oy, true),
  (ctx, ox, oy) => drawOre(ctx, ox, oy, '#c48a5a', '#e2b07e', 411),
  (ctx, ox, oy) => drawOre(ctx, ox, oy, '#e3c33b', '#fff08a', 421),
  (ctx, ox, oy) => drawOre(ctx, ox, oy, '#3fc7d4', '#a8f2f7', 431),
  (ctx, ox, oy) => drawFlowerColored(ctx, ox, oy, '#4f8fe8', '#f7e36b', 441),
  drawSnowSide,
  (ctx, ox, oy) => drawAnchorSide(ctx, ox, oy, false),
  (ctx, ox, oy) => drawAnchorTop(ctx, ox, oy, false),
  (ctx, ox, oy) => drawAnchorSide(ctx, ox, oy, true),
  (ctx, ox, oy) => drawAnchorTop(ctx, ox, oy, true),
  drawEndCrystal,
  drawTotem,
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
