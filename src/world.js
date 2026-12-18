import * as THREE from 'three';
import { TILES, tileUV } from './textures.js';

const MINI = typeof __MINI__ !== 'undefined' && __MINI__;

export const SIZE = MINI ? 64 : 128;
export const HEIGHT = MINI ? 44 : 56;
export const CHUNK = 16;
export const SEA = MINI ? 12 : 16;

export const B = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  COBBLE: 4,
  SAND: 5,
  LOG: 6,
  LEAVES: 7,
  PLANKS: 8,
  GLASS: 9,
  WATER: 10,
  BRICK: 11,
  COAL: 12,
  BEDROCK: 13,
  GRAVEL: 14,
  SNOW: 15,
  OBSIDIAN: 16,
  MOSSY: 17,
  SANDSTONE: 18,
  STONE_BRICKS: 19,
  MOSSY_BRICKS: 20,
  BIRCH_LOG: 21,
  BIRCH_LEAVES: 22,
  SPRUCE_LOG: 23,
  SPRUCE_LEAVES: 24,
  ICE: 25,
  CLAY: 26,
  TERRACOTTA: 27,
  BOOKSHELF: 28,
  CRAFTING_TABLE: 29,
  FURNACE: 30,
  TNT: 31,
  GLOWSTONE: 32,
  PUMPKIN: 33,
  MELON: 34,
  CACTUS: 35,
  IRON_ORE: 36,
  GOLD_ORE: 37,
  DIAMOND_ORE: 38,
  SNOW_GRASS: 39,
  RESPAWN_ANCHOR: 40,
  RESPAWN_ANCHOR_CHARGED: 41,
  TALLGRASS: 90,
  FLOWER_RED: 91,
  FLOWER_YELLOW: 92,
  FLOWER_BLUE: 93,
  END_CRYSTAL: 100,
  TOTEM: 101,
};

const T = TILES;

export const BLOCKS = {
  [B.GRASS]: { name: 'Grass Block', tiles: [T.grass_top, T.grass_side, T.dirt], opaque: true, solid: true },
  [B.DIRT]: { name: 'Dirt', tiles: [T.dirt, T.dirt, T.dirt], opaque: true, solid: true },
  [B.STONE]: { name: 'Stone', tiles: [T.stone, T.stone, T.stone], opaque: true, solid: true },
  [B.COBBLE]: { name: 'Cobblestone', tiles: [T.cobble, T.cobble, T.cobble], opaque: true, solid: true },
  [B.MOSSY]: { name: 'Mossy Cobblestone', tiles: [T.mossy, T.mossy, T.mossy], opaque: true, solid: true },
  [B.STONE_BRICKS]: { name: 'Stone Bricks', tiles: [T.stone_bricks, T.stone_bricks, T.stone_bricks], opaque: true, solid: true },
  [B.MOSSY_BRICKS]: { name: 'Mossy Stone Bricks', tiles: [T.mossy_bricks, T.mossy_bricks, T.mossy_bricks], opaque: true, solid: true },
  [B.SAND]: { name: 'Sand', tiles: [T.sand, T.sand, T.sand], opaque: true, solid: true },
  [B.SANDSTONE]: { name: 'Sandstone', tiles: [T.sandstone_top, T.sandstone_side, T.sandstone_top], opaque: true, solid: true },
  [B.GRAVEL]: { name: 'Gravel', tiles: [T.gravel, T.gravel, T.gravel], opaque: true, solid: true },
  [B.CLAY]: { name: 'Clay', tiles: [T.clay, T.clay, T.clay], opaque: true, solid: true },
  [B.SNOW]: { name: 'Snow Block', tiles: [T.snow, T.snow, T.snow], opaque: true, solid: true },
  [B.SNOW_GRASS]: { name: 'Snowy Grass', tiles: [T.snow, T.snow_side, T.dirt], opaque: true, solid: true },
  [B.ICE]: { name: 'Ice', tiles: [T.ice, T.ice, T.ice], opaque: true, solid: true },
  [B.LOG]: { name: 'Oak Log', tiles: [T.log_top, T.log_side, T.log_top], opaque: true, solid: true },
  [B.BIRCH_LOG]: { name: 'Birch Log', tiles: [T.birch_log_top, T.birch_log_side, T.birch_log_top], opaque: true, solid: true },
  [B.SPRUCE_LOG]: { name: 'Spruce Log', tiles: [T.spruce_log_top, T.spruce_log_side, T.spruce_log_top], opaque: true, solid: true },
  [B.PLANKS]: { name: 'Oak Planks', tiles: [T.planks, T.planks, T.planks], opaque: true, solid: true },
  [B.LEAVES]: { name: 'Oak Leaves', tiles: [T.leaves, T.leaves, T.leaves], opaque: false, solid: true },
  [B.BIRCH_LEAVES]: { name: 'Birch Leaves', tiles: [T.birch_leaves, T.birch_leaves, T.birch_leaves], opaque: false, solid: true },
  [B.SPRUCE_LEAVES]: { name: 'Spruce Leaves', tiles: [T.spruce_leaves, T.spruce_leaves, T.spruce_leaves], opaque: false, solid: true },
  [B.GLASS]: { name: 'Glass', tiles: [T.glass, T.glass, T.glass], opaque: false, transparent: true, solid: true },
  [B.BRICK]: { name: 'Bricks', tiles: [T.brick, T.brick, T.brick], opaque: true, solid: true },
  [B.TERRACOTTA]: { name: 'Terracotta', tiles: [T.terracotta, T.terracotta, T.terracotta], opaque: true, solid: true },
  [B.BOOKSHELF]: { name: 'Bookshelf', tiles: [T.planks, T.bookshelf, T.planks], opaque: true, solid: true },
  [B.CRAFTING_TABLE]: { name: 'Crafting Table', tiles: [T.crafting_top, T.crafting_side, T.planks], opaque: true, solid: true },
  [B.FURNACE]: { name: 'Furnace', tiles: [T.furnace_side, T.furnace_front, T.furnace_side], opaque: true, solid: true },
  [B.TNT]: { name: 'TNT', tiles: [T.tnt_top, T.tnt_side, T.tnt_top], opaque: true, solid: true },
  [B.GLOWSTONE]: { name: 'Glowstone', tiles: [T.glowstone, T.glowstone, T.glowstone], opaque: true, solid: true },
  [B.PUMPKIN]: { name: 'Pumpkin', tiles: [T.pumpkin_top, T.pumpkin_side, T.pumpkin_top], opaque: true, solid: true },
  [B.MELON]: { name: 'Melon', tiles: [T.melon_top, T.melon_side, T.melon_top], opaque: true, solid: true },
  [B.CACTUS]: { name: 'Cactus', tiles: [T.cactus_top, T.cactus_side, T.cactus_top], opaque: true, solid: true },
  [B.COAL]: { name: 'Coal Ore', tiles: [T.coal, T.coal, T.coal], opaque: true, solid: true },
  [B.IRON_ORE]: { name: 'Iron Ore', tiles: [T.iron_ore, T.iron_ore, T.iron_ore], opaque: true, solid: true },
  [B.GOLD_ORE]: { name: 'Gold Ore', tiles: [T.gold_ore, T.gold_ore, T.gold_ore], opaque: true, solid: true },
  [B.DIAMOND_ORE]: { name: 'Diamond Ore', tiles: [T.diamond_ore, T.diamond_ore, T.diamond_ore], opaque: true, solid: true },
  [B.OBSIDIAN]: { name: 'Obsidian', tiles: [T.obsidian, T.obsidian, T.obsidian], opaque: true, solid: true },
  [B.RESPAWN_ANCHOR]: { name: 'Respawn Anchor', tiles: [T.anchor_top, T.anchor_side, T.obsidian], opaque: true, solid: true },
  [B.RESPAWN_ANCHOR_CHARGED]: { name: 'Charged Respawn Anchor', tiles: [T.anchor_top_charged, T.anchor_side_charged, T.obsidian], opaque: true, solid: true },
  [B.WATER]: { name: 'Water', tiles: [T.water, T.water, T.water], opaque: false, transparent: true, solid: false, liquid: true, water: true },
  [B.BEDROCK]: { name: 'Bedrock', tiles: [T.bedrock, T.bedrock, T.bedrock], opaque: true, solid: true },
  [B.TALLGRASS]: { name: 'Tall Grass', tiles: [T.tallgrass, T.tallgrass, T.tallgrass], plant: true, solid: false },
  [B.FLOWER_RED]: { name: 'Poppy', tiles: [T.flower_red, T.flower_red, T.flower_red], plant: true, solid: false },
  [B.FLOWER_YELLOW]: { name: 'Dandelion', tiles: [T.flower_yellow, T.flower_yellow, T.flower_yellow], plant: true, solid: false },
  [B.FLOWER_BLUE]: { name: 'Cornflower', tiles: [T.flower_blue, T.flower_blue, T.flower_blue], plant: true, solid: false },
};

export const ITEMS = {
  [B.END_CRYSTAL]: { name: 'End Crystal', tile: T.end_crystal },
  [B.TOTEM]: { name: 'Totem of Undying', tile: T.totem },
};

export function defOf(id) {
  return BLOCKS[id] || ITEMS[id] || null;
}

export function tileOf(id) {
  if (BLOCKS[id]) return BLOCKS[id].tiles[0];
  return ITEMS[id]?.tile ?? T.stone;
}

export const HOTBAR_DEFAULT = [
  B.OBSIDIAN,
  B.END_CRYSTAL,
  B.RESPAWN_ANCHOR,
  B.GLOWSTONE,
  B.TNT,
  B.TOTEM,
  B.STONE,
  B.PLANKS,
  B.BRICK,
];

export const PLACEABLE = [
  B.GRASS, B.DIRT, B.STONE, B.COBBLE, B.MOSSY, B.STONE_BRICKS, B.MOSSY_BRICKS,
  B.SAND, B.SANDSTONE, B.GRAVEL, B.CLAY, B.SNOW, B.SNOW_GRASS, B.ICE,
  B.LOG, B.BIRCH_LOG, B.SPRUCE_LOG, B.PLANKS, B.LEAVES, B.BIRCH_LEAVES, B.SPRUCE_LEAVES,
  B.GLASS, B.BRICK, B.TERRACOTTA, B.BOOKSHELF, B.CRAFTING_TABLE, B.FURNACE, B.TNT,
  B.GLOWSTONE, B.PUMPKIN, B.MELON, B.CACTUS,
  B.COAL, B.IRON_ORE, B.GOLD_ORE, B.DIAMOND_ORE, B.OBSIDIAN,
  B.RESPAWN_ANCHOR,
];

export const INVENTORY_ITEMS = [...PLACEABLE, B.END_CRYSTAL, B.TOTEM];

const FACES = [
  { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], verts: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 0.82, kind: 'side' },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], verts: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 0.68, kind: 'side' },
  { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], verts: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 1, kind: 'top' },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], verts: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 0.55, kind: 'bottom' },
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], verts: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 0.76, kind: 'side' },
  { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], verts: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], uv: [[0, 0], [1, 0], [1, 1], [0, 1]], shade: 0.72, kind: 'side' },
];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function hashString(value) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t) => t * t * (3 - 2 * t);

function hash2(x, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x, z, seed) {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const tx = smooth(x - x0);
  const tz = smooth(z - z0);
  const a = hash2(x0, z0, seed);
  const b = hash2(x0 + 1, z0, seed);
  const c = hash2(x0, z0 + 1, seed);
  const d = hash2(x0 + 1, z0 + 1, seed);
  const top = a + (b - a) * tx;
  const bottom = c + (d - c) * tx;
  return top + (bottom - top) * tz;
}

function fbm(x, z, seed, octaves = 4) {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * frequency, z * frequency, seed + i * 1013) * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / norm;
}

function valueNoise3(x, y, z, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const tz = smooth(z - z0);
  const c000 = hash3(x0, y0, z0, seed);
  const c100 = hash3(x0 + 1, y0, z0, seed);
  const c010 = hash3(x0, y0 + 1, z0, seed);
  const c110 = hash3(x0 + 1, y0 + 1, z0, seed);
  const c001 = hash3(x0, y0, z0 + 1, seed);
  const c101 = hash3(x0 + 1, y0, z0 + 1, seed);
  const c011 = hash3(x0, y0 + 1, z0 + 1, seed);
  const c111 = hash3(x0 + 1, y0 + 1, z0 + 1, seed);
  const x00 = c000 + (c100 - c000) * tx;
  const x10 = c010 + (c110 - c010) * tx;
  const x01 = c001 + (c101 - c001) * tx;
  const x11 = c011 + (c111 - c011) * tx;
  const y0v = x00 + (x10 - x00) * ty;
  const y1v = x01 + (x11 - x01) * ty;
  return y0v + (y1v - y0v) * tz;
}

function keyOf(x, y, z) {
  return `${x},${y},${z}`;
}

const BIOME_NAMES = ['plains', 'forest', 'desert', 'snowy', 'mountains'];

export class World {
  constructor(seed = 'deltacraft') {
    this.seed = String(seed);
    this.seedHash = hashString(this.seed);
    this.rng = mulberry32(this.seedHash);
    this.data = new Uint8Array(SIZE * SIZE * HEIGHT);
    this.heights = new Uint8Array(SIZE * SIZE);
    this.biomes = new Uint8Array(SIZE * SIZE);
    this.edits = new Map();
    this.chunkMeshes = new Map();
    this.meshes = [];
    this.spawn = null;
    this.generate();
  }

  index(x, y, z) {
    return (y * SIZE + z) * SIZE + x;
  }

  colIndex(x, z) {
    return z * SIZE + x;
  }

  getBlock(x, y, z) {
    if (y < 0) return B.BEDROCK;
    if (y >= HEIGHT || x < 0 || z < 0 || x >= SIZE || z >= SIZE) return B.AIR;
    return this.data[this.index(x, y, z)];
  }

  setBlock(x, y, z, type, record = true) {
    if (x < 0 || z < 0 || x >= SIZE || z >= SIZE || y < 0 || y >= HEIGHT) return false;
    const i = this.index(x, y, z);
    if (this.data[i] === type) return false;
    this.data[i] = type;
    if (record) this.edits.set(keyOf(x, y, z), type);
    return true;
  }

  isOpaque(x, y, z) {
    const block = BLOCKS[this.getBlock(x, y, z)];
    return !!(block && block.opaque);
  }

  isSolid(x, y, z) {
    if (x < 0 || z < 0 || x >= SIZE || z >= SIZE || y < 0) return true;
    const block = BLOCKS[this.getBlock(x, y, z)];
    return !!(block && block.solid && !block.plant);
  }

  isWater(x, y, z) {
    return this.getBlock(x, y, z) === B.WATER;
  }

  heightAt(x, z) {
    const cx = clamp(x, 0, SIZE - 1);
    const cz = clamp(z, 0, SIZE - 1);
    return this.heights[this.colIndex(cx, cz)] || SEA;
  }

  biomeAt(x, z) {
    const cx = clamp(x, 0, SIZE - 1);
    const cz = clamp(z, 0, SIZE - 1);
    return BIOME_NAMES[this.biomes[this.colIndex(cx, cz)]] || 'plains';
  }

  generate() {
    const rng = this.rng;
    for (let z = 0; z < SIZE; z++) {
      for (let x = 0; x < SIZE; x++) {
        const broad = fbm(x * 0.026, z * 0.026, this.seedHash, 4);
        const ridge = Math.max(0, fbm(x * 0.017 + 9.3, z * 0.017 + 4.1, this.seedHash + 311, 3) - 0.5);
        const detail = fbm(x * 0.12 + 17, z * 0.12 + 31, this.seedHash + 77, 2);
        const temp = fbm(x * 0.011 + 3.1, z * 0.011 + 8.7, this.seedHash + 501, 3);
        const humid = fbm(x * 0.014 + 21.3, z * 0.014 + 4.9, this.seedHash + 733, 3);

        let h = SEA - 4 + broad * 13 + ridge * 26 + (detail - 0.5) * 3;
        let biome = 0;
        if (h > SEA + 15 || (ridge > 0.3 && temp < 0.5)) biome = 4;
        else if (temp < 0.34) biome = 3;
        else if (temp > 0.63 && humid < 0.48) biome = 2;
        else if (humid > 0.57) biome = 1;
        if (biome === 2) h = SEA - 2 + broad * 7 + ridge * 5;
        if (biome === 3) h = h * 0.9 + SEA * 0.1;
        h = clamp(Math.floor(h), SEA - 6, HEIGHT - (MINI ? 9 : 12));

        this.heights[this.colIndex(x, z)] = h;
        this.biomes[this.colIndex(x, z)] = biome;
        const col = this.colIndex(x, z);
        const beach = h <= SEA + 2;
        const top = h - 1;

        for (let y = 0; y < h; y++) {
          let type = B.STONE;
          if (y === 0) type = B.BEDROCK;
          else if (y > top - 4) {
            if (biome === 2) {
              if (y === top) type = B.SAND;
              else if (y > top - 4) type = B.SAND;
              else type = B.SANDSTONE;
            } else if (biome === 3 || biome === 4) {
              if (y === top) type = biome === 4 && h > SEA + 18 ? B.SNOW : B.SNOW_GRASS;
              else type = y > top - 3 ? B.DIRT : B.STONE;
            } else if (beach) {
              type = B.SAND;
            } else {
              type = y === top ? B.GRASS : B.DIRT;
            }
          } else if (y < top - 3) {
            const depth = top - y;
            const r = rng();
            if (depth > 22 && r < 0.0022) type = B.DIAMOND_ORE;
            else if (depth > 13 && r < 0.006) type = B.GOLD_ORE;
            else if (depth > 7 && r < 0.016) type = B.IRON_ORE;
            else if (r < 0.03) type = B.COAL;
          }
          this.data[this.index(x, y, z)] = type;
        }

        // caves: two 3-D noise fields carved below the surface
        if (!beach && h > SEA + 2) {
          for (let y = 4; y < Math.min(top - 2, h - 3); y++) {
            const n = valueNoise3(x * 0.085, y * 0.11, z * 0.085, this.seedHash + 901);
            const m = valueNoise3(x * 0.05 + 11, y * 0.07 + 3, z * 0.05 + 7, this.seedHash + 977);
            if (Math.abs(n - 0.5) < 0.075 && m > 0.46) {
              this.data[this.index(x, y, z)] = B.AIR;
            }
          }
        }

        if (h - 1 < SEA) {
          const icy = (biome === 3 || (biome === 4 && temp < 0.42)) && !MINI;
          for (let y = h; y < SEA; y++) {
            this.data[this.index(x, y, z)] = y === SEA - 1 && icy ? B.ICE : B.WATER;
          }
        }
        void col;
      }
    }

    this.placeTrees(rng);
    this.placePlants(rng);
    this.placeFeatures(rng);
    this.placeRuins(rng);
    const spot = this.findSpawn();
    this.clearSpawn(spot);
    this.spawn = spot.clone();
  }

  treeAt(x, z, h, kind, rng) {
    if (x < 3 || z < 3 || x >= SIZE - 3 || z >= SIZE - 3) return;
    if (h <= SEA + 1 || h >= HEIGHT - 9) return;
    const topBlock = this.getBlock(x, h - 1, z);
    if (topBlock !== B.GRASS && topBlock !== B.SNOW_GRASS && topBlock !== B.DIRT) return;
    for (let dy = 1; dy <= 3; dy++) if (this.getBlock(x, h + dy, z) !== B.AIR) return;
    let trunk = 4 + Math.floor(rng() * 3);
    let log = B.LOG;
    let leaf = B.LEAVES;
    if (kind === 'birch') { log = B.BIRCH_LOG; leaf = B.BIRCH_LEAVES; trunk = 4 + Math.floor(rng() * 2); }
    if (kind === 'spruce') { log = B.SPRUCE_LOG; leaf = B.SPRUCE_LEAVES; trunk = 5 + Math.floor(rng() * 3); }
    for (let y = 0; y < trunk; y++) this.setBlock(x, h + y, z, log, false);
    if (topBlock === B.SNOW_GRASS) this.setBlock(x, h - 1, z, B.SNOW_GRASS, false);
    const top = h + trunk;
    if (kind === 'spruce') {
      for (let dy = -3; dy <= 1; dy++) {
        const radius = Math.max(0, 2 - Math.floor((dy + 3) * 0.7));
        for (let dz = -radius; dz <= radius; dz++) {
          for (let dx = -radius; dx <= radius; dx++) {
            if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue;
            if (rng() < 0.14) continue;
            const bx = x + dx, by = top + dy - 1, bz = z + dz;
            if (this.getBlock(bx, by, bz) === B.AIR) this.setBlock(bx, by, bz, leaf, false);
          }
        }
      }
    } else {
      const r = kind === 'birch' ? 2 : 2;
      for (let dy = -2; dy <= 1; dy++) {
        for (let dz = -r; dz <= r; dz++) {
          for (let dx = -r; dx <= r; dx++) {
            const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy) * 0.9;
            if (dist > (kind === 'birch' ? 3.4 : 3.7)) continue;
            if (dx === 0 && dz === 0 && dy < 1) continue;
            if (rng() < 0.12) continue;
            const bx = x + dx, by = top + dy - 1, bz = z + dz;
            if (this.getBlock(bx, by, bz) === B.AIR) this.setBlock(bx, by, bz, leaf, false);
          }
        }
      }
    }
  }

  placeTrees(rng) {
    const attempts = MINI ? 150 : 420;
    for (let i = 0; i < attempts; i++) {
      const x = 3 + Math.floor(rng() * (SIZE - 6));
      const z = 3 + Math.floor(rng() * (SIZE - 6));
      const h = this.heightAt(x, z);
      const biome = this.biomeAt(x, z);
      if (h <= SEA + 1) continue;
      const roll = rng();
      if (biome === 'desert') {
        if (roll < 0.22) {
          const height = 1 + Math.floor(rng() * 3);
          let ok = true;
          for (let y = 0; y < height; y++) if (this.getBlock(x, h + y, z) !== B.AIR) ok = false;
          if (!ok) continue;
          for (let y = 0; y < height; y++) this.setBlock(x, h + y, z, B.CACTUS, false);
        }
        continue;
      }
      const density = biome === 'forest' ? 0.62 : biome === 'snowy' ? 0.36 : biome === 'mountains' ? 0.22 : 0.16;
      if (roll > density) continue;
      let kind = 'oak';
      if (biome === 'snowy' || biome === 'mountains') kind = roll < density * 0.75 ? 'spruce' : 'oak';
      else if (biome === 'forest' && rng() < 0.34) kind = 'birch';
      else if (rng() < 0.12) kind = 'birch';
      this.treeAt(x, z, h, kind, rng);
    }
  }

  placePlants(rng) {
    for (let x = 1; x < SIZE - 1; x++) {
      for (let z = 1; z < SIZE - 1; z++) {
        const h = this.heightAt(x, z);
        const biome = this.biomeAt(x, z);
        const ground = this.getBlock(x, h - 1, z);
        if (ground !== B.GRASS && ground !== B.SNOW_GRASS) continue;
        if (this.getBlock(x, h, z) !== B.AIR) continue;
        const roll = rng();
        if (biome === 'desert') continue;
        const grassChance = biome === 'plains' ? 0.1 : biome === 'forest' ? 0.07 : 0.035;
        const flowerChance = biome === 'plains' ? 0.035 : biome === 'forest' ? 0.015 : 0.008;
        if (roll < grassChance) this.setBlock(x, h, z, B.TALLGRASS, false);
        else if (roll < grassChance + flowerChance) {
          const f = rng();
          const flower = f < 0.42 ? B.FLOWER_RED : f < 0.78 ? B.FLOWER_YELLOW : B.FLOWER_BLUE;
          this.setBlock(x, h, z, flower, false);
        } else if (roll < grassChance + flowerChance + 0.004 && biome !== 'snowy') {
          this.setBlock(x, h, z, rng() < 0.55 ? B.PUMPKIN : B.MELON, false);
        }
      }
    }
  }

  placeFeatures(rng) {
    // clay patches along water edges
    for (let i = 0; i < (MINI ? 25 : 70); i++) {
      const x = 4 + Math.floor(rng() * (SIZE - 8));
      const z = 4 + Math.floor(rng() * (SIZE - 8));
      const h = this.heightAt(x, z);
      if (h > SEA - 1 && h <= SEA + 1 && this.getBlock(x, h - 1, z) === B.SAND) {
        if (rng() < 0.5) this.setBlock(x, h - 1, z, B.CLAY, false);
      }
    }
  }

  placeRuins(rng) {
    const tries = MINI ? 24 : 60;
    let placed = 0;
    for (let attempt = 0; attempt < tries && placed < (MINI ? 1 : 2); attempt++) {
      const x = 12 + Math.floor(rng() * (SIZE - 24));
      const z = 12 + Math.floor(rng() * (SIZE - 24));
      const h = this.heightAt(x, z);
      const biome = this.biomeAt(x, z);
      if (h <= SEA + 2 || h > HEIGHT - 12 || biome === 'desert') continue;
      let flat = true;
      for (let dz = -4; dz <= 4 && flat; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (Math.abs(this.heightAt(x + dx, z + dz) - h) > 1) { flat = false; break; }
        }
      }
      if (!flat) continue;
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          const edge = Math.abs(dx) === 3 || Math.abs(dz) === 3;
          this.setBlock(x + dx, h - 1, z + dz, edge ? B.MOSSY : B.COBBLE, false);
          if (edge) {
            const wall = 2 + (Math.abs(dx) === 3 && Math.abs(dz) === 3 ? 1 : 0);
            for (let y = 0; y < wall; y++) {
              if (rng() < 0.18) continue;
              const block = rng() < 0.28 ? B.MOSSY_BRICKS : rng() < 0.5 ? B.STONE_BRICKS : B.COBBLE;
              this.setBlock(x + dx, h + y, z + dz, block, false);
            }
          }
        }
      }
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (rng() < 0.16) continue;
          this.setBlock(x + dx, h + 3, z + dz, rng() < 0.25 ? B.BOOKSHELF : B.PLANKS, false);
        }
      }
      this.setBlock(x, h, z + 3, B.AIR, false);
      this.setBlock(x, h + 1, z + 3, B.AIR, false);
      this.setBlock(x - 1, h, z + 2, B.CRAFTING_TABLE, false);
      this.setBlock(x + 1, h, z + 2, B.FURNACE, false);
      this.setBlock(x - 1, h + 3, z - 1, B.GLOWSTONE, false);
      placed++;
    }
  }

  findSpawn() {
    const cx = SIZE / 2;
    const cz = SIZE / 2;
    const natural = new Set([B.GRASS, B.SAND, B.SNOW_GRASS, B.DIRT]);
    let fallback = null;
    for (let r = 0; r < Math.floor(SIZE * 0.45); r++) {
      for (let i = 0; i < 56; i++) {
        const angle = (i / 56) * Math.PI * 2;
        const x = Math.floor(cx + Math.cos(angle) * r);
        const z = Math.floor(cz + Math.sin(angle) * r);
        if (x < 8 || z < 8 || x >= SIZE - 8 || z >= SIZE - 8) continue;
        for (let y = HEIGHT - 3; y > SEA + 2; y--) {
          const block = this.getBlock(x, y, z);
          if (!natural.has(block)) continue;
          if (this.getBlock(x, y + 1, z) !== B.AIR || this.getBlock(x, y + 2, z) !== B.AIR) continue;
          let flat = true;
          for (let dx = -4; dx <= 4 && flat; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
              if (Math.abs(this.heightAt(x + dx, z + dz) - y) > 2) { flat = false; break; }
            }
          }
          if (!flat) continue;
          let clear = true;
          for (let dx = -4; dx <= 4 && clear; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
              for (let dy = 1; dy <= 7; dy++) {
                const near = this.getBlock(x + dx, y + dy, z + dz);
                if (near === B.LOG || near === B.LEAVES || near === B.BIRCH_LOG || near === B.SPRUCE_LOG || near === B.BIRCH_LEAVES || near === B.SPRUCE_LEAVES) {
                  clear = false;
                  break;
                }
              }
            }
          }
          for (let dx = -2; dx <= 2 && clear; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              const above = this.getBlock(x + dx, y + 1, z + dz);
              if (BLOCKS[above]?.plant || above === B.CACTUS || above === B.PUMPKIN || above === B.MELON) clear = false;
            }
          }
          const point = new THREE.Vector3(x + 0.5, y + 1.01, z + 0.5);
          if (!fallback) fallback = point;
          if (clear) return point;
        }
      }
    }
    return fallback || new THREE.Vector3(cx + 0.5, SEA + 4, cz + 0.5);
  }

  clearSpawn(spot) {
    const cx = Math.floor(spot.x);
    const cz = Math.floor(spot.z);
    const top = Math.floor(spot.y) - 1;
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        for (let y = top + 1; y < Math.min(HEIGHT, top + 10); y++) {
          const b = this.getBlock(cx + dx, y, cz + dz);
          if (b !== B.AIR && b !== B.WATER) this.setBlock(cx + dx, y, cz + dz, B.AIR, false);
        }
      }
    }
  }

  applyEdits(edits = {}) {
    for (const [key, type] of Object.entries(edits)) {
      const [x, y, z] = key.split(',').map(Number);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) {
        this.setBlock(x, y, z, type, false);
        this.edits.set(key, type);
      }
    }
  }

  exportEdits() {
    return Object.fromEntries(this.edits);
  }

  /** Gravity for sand and gravel: returns a list of [x, y, z, type] edits. */
  settleColumn(x, z, fromY = 1) {
    const changes = [];
    const falls = new Set([B.SAND, B.GRAVEL]);
    const passable = (b) => b === B.AIR || b === B.WATER || !!BLOCKS[b]?.plant;
    for (let y = Math.max(1, fromY); y < HEIGHT; y++) {
      const b = this.getBlock(x, y, z);
      if (!falls.has(b)) continue;
      let ny = y;
      while (ny > 1 && passable(this.getBlock(x, ny - 1, z))) ny--;
      if (ny === y) continue;
      this.setBlock(x, y, z, B.AIR);
      this.setBlock(x, ny, z, b);
      changes.push([x, y, z, B.AIR], [x, ny, z, b]);
    }
    return changes;
  }

  spawnPoint() {
    return (this.spawn || new THREE.Vector3(SIZE / 2 + 0.5, SEA + 4, SIZE / 2 + 0.5)).clone();
  }

  buildAll(scene, materials) {
    for (const mesh of this.meshes) {
      scene.remove(mesh);
      mesh.geometry.dispose();
    }
    this.meshes = [];
    this.chunkMeshes.clear();
    for (let cx = 0; cx < SIZE / CHUNK; cx++) {
      for (let cz = 0; cz < SIZE / CHUNK; cz++) {
        this.buildChunk(scene, materials, cx, cz);
      }
    }
  }

  rebuildAround(scene, materials, x, z) {
    const cx = Math.floor(x / CHUNK);
    const cz = Math.floor(z / CHUNK);
    const seen = new Set();
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= SIZE / CHUNK || nz >= SIZE / CHUNK) continue;
        const key = `${nx},${nz}`;
        if (!seen.has(key)) {
          seen.add(key);
          this.buildChunk(scene, materials, nx, nz);
        }
      }
    }
  }

  buildChunk(scene, materials, cx, cz) {
    const key = `${cx},${cz}`;
    const old = this.chunkMeshes.get(key);
    if (old) {
      for (const mesh of old) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      this.chunkMeshes.delete(key);
      this.meshes = this.meshes.filter((mesh) => !old.includes(mesh));
    }

    const opaque = makeArrays();
    const transparent = makeArrays();
    const water = makeArrays();
    const plants = makeArrays();
    const x0 = cx * CHUNK;
    const z0 = cz * CHUNK;
    const x1 = Math.min(SIZE, x0 + CHUNK);
    const z1 = Math.min(SIZE, z0 + CHUNK);

    for (let y = 0; y < HEIGHT; y++) {
      for (let z = z0; z < z1; z++) {
        for (let x = x0; x < x1; x++) {
          const type = this.getBlock(x, y, z);
          if (!type) continue;
          const block = BLOCKS[type];
          if (!block) continue;
          if (block.plant) {
            pushPlant(plants, x, y, z, block.tiles[0]);
            continue;
          }
          const target = block.water ? water : block.transparent ? transparent : opaque;
          for (const face of FACES) {
            const nx = x + face.n[0];
            const ny = y + face.n[1];
            const nz = z + face.n[2];
            const neighbour = this.getBlock(nx, ny, nz);
            if (!canSee(type, neighbour)) continue;
            const tile = face.kind === 'top' ? block.tiles[0] : face.kind === 'bottom' ? block.tiles[2] : block.tiles[1];
            pushFace(target, this, x, y, z, face, tile);
          }
        }
      }
    }

    const meshes = [];
    if (opaque.indices.length) meshes.push(buildMesh(opaque, materials.opaque));
    if (transparent.indices.length) meshes.push(buildMesh(transparent, materials.transparent));
    if (water.indices.length) meshes.push(buildMesh(water, materials.water));
    if (plants.indices.length) meshes.push(buildMesh(plants, materials.plants));
    for (const mesh of meshes) scene.add(mesh);
    this.chunkMeshes.set(key, meshes);
    this.meshes.push(...meshes);
  }
}

function makeArrays() {
  return { positions: [], normals: [], uvs: [], colors: [], indices: [] };
}

function canSee(blockType, neighbour) {
  if (neighbour === B.AIR) return true;
  const def = BLOCKS[neighbour];
  if (!def) return true;
  if (def.plant) return true;
  if (!def.opaque) return neighbour !== blockType;
  return false;
}

function pushFace(arrays, world, x, y, z, face, tile) {
  const [u0, v0, u1, v1] = tileUV(tile);
  const base = arrays.positions.length / 3;
  const bx = x + face.n[0];
  const by = y + face.n[1];
  const bz = z + face.n[2];

  for (let i = 0; i < 4; i++) {
    const vert = face.verts[i];
    const uv = face.uv[i];
    arrays.positions.push(x + vert[0], y + vert[1], z + vert[2]);
    arrays.normals.push(face.n[0], face.n[1], face.n[2]);
    arrays.uvs.push(u0 + (u1 - u0) * uv[0], v0 + (v1 - v0) * uv[1]);

    const uOff = uv[0] === 0 ? -1 : 1;
    const vOff = uv[1] === 0 ? -1 : 1;
    const side1 = world.isOpaque(bx + face.u[0] * uOff, by + face.u[1] * uOff, bz + face.u[2] * uOff);
    const side2 = world.isOpaque(bx + face.v[0] * vOff, by + face.v[1] * vOff, bz + face.v[2] * vOff);
    const corner = side1 && side2
      ? true
      : world.isOpaque(
          bx + face.u[0] * uOff + face.v[0] * vOff,
          by + face.u[1] * uOff + face.v[1] * vOff,
          bz + face.u[2] * uOff + face.v[2] * vOff,
        );
    const occlusion = side1 && side2 ? 3 : Number(side1) + Number(side2) + Number(corner);
    const shade = face.shade * (1 - occlusion * 0.13);
    arrays.colors.push(shade, shade, shade);
  }
  arrays.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

function pushPlant(arrays, x, y, z, tile) {
  const [u0, v0, u1, v1] = tileUV(tile);
  const variants = [
    [[0.15, 0, 0.15], [0.85, 0, 0.85]],
    [[0.85, 0, 0.15], [0.15, 0, 0.85]],
  ];
  variants.forEach((diag) => {
    const [a, b] = diag;
    const base = arrays.positions.length / 3;
    const corners = [
      [x + a[0], y, z + a[2]],
      [x + b[0], y, z + b[2]],
      [x + b[0], y + 1, z + b[2]],
      [x + a[0], y + 1, z + a[2]],
    ];
    for (let i = 0; i < 4; i++) {
      arrays.positions.push(corners[i][0], corners[i][1], corners[i][2]);
      arrays.normals.push(0, 1, 0);
      const uv = [[0, 0], [1, 0], [1, 1], [0, 1]][i];
      arrays.uvs.push(u0 + (u1 - u0) * uv[0], v0 + (v1 - v0) * uv[1]);
      arrays.colors.push(1, 1, 1);
    }
    arrays.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
}

function buildMesh(arrays, material) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(arrays.positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(arrays.normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(arrays.uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(arrays.colors, 3));
  geometry.setIndex(arrays.indices);
  geometry.computeBoundingSphere();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = true;
  return mesh;
}

export function makeMaterials(texture) {
  return {
    opaque: new THREE.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: 0.4 }),
    plants: new THREE.MeshBasicMaterial({
      map: texture,
      vertexColors: true,
      side: THREE.DoubleSide,
      alphaTest: 0.35,
    }),
    transparent: new THREE.MeshBasicMaterial({
      map: texture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      opacity: 0.94,
    }),
    water: new THREE.MeshBasicMaterial({
      color: 0x2f79bd,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
}
