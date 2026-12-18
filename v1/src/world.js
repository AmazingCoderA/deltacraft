import * as THREE from 'three';
import { TILES, tileUV } from './textures.js';

export const SIZE = 80;
export const HEIGHT = 44;
export const CHUNK = 16;
export const SEA = 12;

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
  TALLGRASS: 30,
  FLOWER_RED: 31,
  FLOWER_YELLOW: 32,
};

export const BLOCKS = {
  [B.GRASS]: { name: 'Grass Block', tiles: [TILES.grass_top, TILES.grass_side, TILES.dirt], opaque: true, solid: true },
  [B.DIRT]: { name: 'Dirt', tiles: [TILES.dirt, TILES.dirt, TILES.dirt], opaque: true, solid: true },
  [B.STONE]: { name: 'Stone', tiles: [TILES.stone, TILES.stone, TILES.stone], opaque: true, solid: true },
  [B.COBBLE]: { name: 'Cobblestone', tiles: [TILES.cobble, TILES.cobble, TILES.cobble], opaque: true, solid: true },
  [B.SAND]: { name: 'Sand', tiles: [TILES.sand, TILES.sand, TILES.sand], opaque: true, solid: true },
  [B.LOG]: { name: 'Oak Log', tiles: [TILES.log_top, TILES.log_side, TILES.log_top], opaque: true, solid: true },
  [B.LEAVES]: { name: 'Oak Leaves', tiles: [TILES.leaves, TILES.leaves, TILES.leaves], opaque: false, solid: true },
  [B.PLANKS]: { name: 'Oak Planks', tiles: [TILES.planks, TILES.planks, TILES.planks], opaque: true, solid: true },
  [B.GLASS]: { name: 'Glass', tiles: [TILES.glass, TILES.glass, TILES.glass], opaque: false, transparent: true, solid: true },
  [B.WATER]: { name: 'Water', tiles: [TILES.water, TILES.water, TILES.water], opaque: false, transparent: true, solid: false, liquid: true },
  [B.BRICK]: { name: 'Bricks', tiles: [TILES.brick, TILES.brick, TILES.brick], opaque: true, solid: true },
  [B.COAL]: { name: 'Coal Ore', tiles: [TILES.coal, TILES.coal, TILES.coal], opaque: true, solid: true },
  [B.BEDROCK]: { name: 'Bedrock', tiles: [TILES.bedrock, TILES.bedrock, TILES.bedrock], opaque: true, solid: true },
  [B.GRAVEL]: { name: 'Gravel', tiles: [TILES.gravel, TILES.gravel, TILES.gravel], opaque: true, solid: true },
  [B.SNOW]: { name: 'Snow', tiles: [TILES.snow, TILES.snow, TILES.snow], opaque: true, solid: true },
  [B.OBSIDIAN]: { name: 'Obsidian', tiles: [TILES.obsidian, TILES.obsidian, TILES.obsidian], opaque: true, solid: true },
  [B.MOSSY]: { name: 'Mossy Cobblestone', tiles: [TILES.mossy, TILES.mossy, TILES.mossy], opaque: true, solid: true },
  [B.TALLGRASS]: { name: 'Tall Grass', tiles: [TILES.tallgrass, TILES.tallgrass, TILES.tallgrass], plant: true, solid: false },
  [B.FLOWER_RED]: { name: 'Poppy', tiles: [TILES.flower_red, TILES.flower_red, TILES.flower_red], plant: true, solid: false },
  [B.FLOWER_YELLOW]: { name: 'Dandelion', tiles: [TILES.flower_yellow, TILES.flower_yellow, TILES.flower_yellow], plant: true, solid: false },
};

export const HOTBAR = [
  B.GRASS,
  B.DIRT,
  B.STONE,
  B.COBBLE,
  B.SAND,
  B.LOG,
  B.PLANKS,
  B.GLASS,
  B.BRICK,
];

const FACES = [
  {
    n: [1, 0, 0],
    u: [0, 0, -1],
    v: [0, 1, 0],
    verts: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 0.82,
    kind: 'side',
  },
  {
    n: [-1, 0, 0],
    u: [0, 0, 1],
    v: [0, 1, 0],
    verts: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 0.68,
    kind: 'side',
  },
  {
    n: [0, 1, 0],
    u: [1, 0, 0],
    v: [0, 0, -1],
    verts: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 1,
    kind: 'top',
  },
  {
    n: [0, -1, 0],
    u: [1, 0, 0],
    v: [0, 0, 1],
    verts: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 0.55,
    kind: 'bottom',
  },
  {
    n: [0, 0, 1],
    u: [1, 0, 0],
    v: [0, 1, 0],
    verts: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 0.76,
    kind: 'side',
  },
  {
    n: [0, 0, -1],
    u: [-1, 0, 0],
    v: [0, 1, 0],
    verts: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]],
    uv: [[0, 0], [1, 0], [1, 1], [0, 1]],
    shade: 0.72,
    kind: 'side',
  },
];

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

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

function smooth(t) {
  return t * t * (3 - 2 * t);
}

function hash2(x, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(seed, 1442695041);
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

function keyOf(x, y, z) {
  return `${x},${y},${z}`;
}

export class World {
  constructor(seed = 'deltacraft') {
    this.seed = String(seed);
    this.seedHash = hashString(this.seed);
    this.rng = mulberry32(this.seedHash);
    this.data = new Uint8Array(SIZE * SIZE * HEIGHT);
    this.edits = new Map();
    this.chunkMeshes = new Map();
    this.meshes = [];
    this.generate();
  }

  index(x, y, z) {
    return (y * SIZE + z) * SIZE + x;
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
    const broad = fbm(x * 0.037, z * 0.037, this.seedHash, 4);
    const detail = fbm(x * 0.12 + 17, z * 0.12 + 31, this.seedHash + 77, 2);
    const ridge = Math.max(0, fbm(x * 0.018 + 9, z * 0.018 + 4, this.seedHash + 311, 3) - 0.52);
    const height = 9 + broad * 13 + ridge * 24 + (detail - 0.5) * 3;
    return clamp(Math.floor(height), 4, HEIGHT - 9);
  }

  generate() {
    const rng = this.rng;
    for (let x = 0; x < SIZE; x++) {
      for (let z = 0; z < SIZE; z++) {
        const h = this.heightAt(x, z);
        const beach = h <= SEA + 2;
        const snow = h > 27;
        for (let y = 0; y < h; y++) {
          let type = B.STONE;
          if (y === 0) type = B.BEDROCK;
          else if (y < h - 3) {
            type = B.STONE;
            if (rng() < 0.012) type = B.COAL;
          } else if (y < h - 1) {
            type = beach ? B.SAND : B.DIRT;
          } else {
            type = snow ? B.SNOW : beach ? B.SAND : B.GRASS;
          }
          this.data[this.index(x, y, z)] = type;
        }
        if (h - 1 < SEA) {
          for (let y = h; y < SEA; y++) this.data[this.index(x, y, z)] = B.WATER;
        }
      }
    }

    this.placeTrees(rng);
    this.placePlants(rng);
    this.placeRuin(rng);
    const spot = this.spawnPoint();
    this.clearSpawn(spot);
    this.spawn = spot.clone();
  }

  clearSpawn(spot) {
    const cx = Math.floor(spot.x);
    const cz = Math.floor(spot.z);
    const top = Math.floor(spot.y) - 1;
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -6; dx <= 6; dx++) {
        for (let y = top + 1; y < Math.min(HEIGHT, top + 12); y++) {
          if (this.getBlock(cx + dx, y, cz + dz) !== B.AIR) {
            this.setBlock(cx + dx, y, cz + dz, B.AIR, false);
          }
        }
      }
    }
  }

  placeTrees(rng) {
    const attempts = 190;
    for (let i = 0; i < attempts; i++) {
      const x = 3 + Math.floor(rng() * (SIZE - 6));
      const z = 3 + Math.floor(rng() * (SIZE - 6));
      const h = this.heightAt(x, z);
      if (h <= SEA + 1 || h > 27) continue;
      if (this.getBlock(x, h - 1, z) !== B.GRASS) continue;
      let clear = true;
      for (let dz = -2; dz <= 2 && clear; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (this.getBlock(x + dx, h, z + dz) === B.LOG) {
            clear = false;
            break;
          }
        }
      }
      if (!clear) continue;
      const trunk = 4 + Math.floor(rng() * 3);
      for (let y = 0; y < trunk; y++) this.setBlock(x, h + y, z, B.LOG, false);
      const top = h + trunk;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            const dist = Math.abs(dx) + Math.abs(dz) + Math.abs(dy) * 0.8;
            if (dist > 3.4 || (dx === 0 && dz === 0 && dy < 2)) continue;
            if (rng() < 0.12) continue;
            const bx = x + dx;
            const by = top + dy - 1;
            const bz = z + dz;
            if (this.getBlock(bx, by, bz) === B.AIR) this.setBlock(bx, by, bz, B.LEAVES, false);
          }
        }
      }
    }
  }

  placePlants(rng) {
    for (let x = 1; x < SIZE - 1; x++) {
      for (let z = 1; z < SIZE - 1; z++) {
        const h = this.heightAt(x, z);
        if (this.getBlock(x, h - 1, z) !== B.GRASS) continue;
        if (this.getBlock(x, h, z) !== B.AIR) continue;
        const roll = rng();
        if (roll < 0.075) this.setBlock(x, h, z, B.TALLGRASS, false);
        else if (roll < 0.095) this.setBlock(x, h, z, B.FLOWER_RED, false);
        else if (roll < 0.115) this.setBlock(x, h, z, B.FLOWER_YELLOW, false);
      }
    }
  }

  placeRuin(rng) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const x = 10 + Math.floor(rng() * (SIZE - 20));
      const z = 10 + Math.floor(rng() * (SIZE - 20));
      const h = this.heightAt(x, z);
      if (h <= SEA + 2 || h > 25) continue;
      let flat = true;
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(this.heightAt(x + dx, z + dz) - h) > 1) flat = false;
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
              if (rng() < 0.16) continue;
              this.setBlock(x + dx, h + y, z + dz, rng() < 0.2 ? B.MOSSY : B.COBBLE, false);
            }
          }
        }
      }
      // a broken plank roof
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (rng() < 0.15) continue;
          this.setBlock(x + dx, h + 3, z + dz, B.PLANKS, false);
        }
      }
      // door gap
      this.setBlock(x, h, z + 3, B.AIR, false);
      this.setBlock(x, h + 1, z + 3, B.AIR, false);
      return;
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

  spawnPoint() {
    if (this.spawn) return this.spawn.clone();
    const cx = SIZE / 2;
    const cz = SIZE / 2;
    const natural = new Set([B.GRASS, B.SAND, B.SNOW, B.DIRT]);
    let fallback = null;
    for (let r = 0; r < 34; r++) {
      for (let i = 0; i < 48; i++) {
        const angle = (i / 48) * Math.PI * 2;
        const x = Math.floor(cx + Math.cos(angle) * r);
        const z = Math.floor(cz + Math.sin(angle) * r);
        for (let y = HEIGHT - 2; y > SEA + 1; y--) {
          const block = this.getBlock(x, y, z);
          if (!natural.has(block)) continue;
          if (this.getBlock(x, y + 1, z) !== B.AIR || this.getBlock(x, y + 2, z) !== B.AIR) continue;
          let flat = true;
          for (let dx = -3; dx <= 3 && flat; dx++) {
            for (let dz = -3; dz <= 3; dz++) {
              if (Math.abs(this.heightAt(x + dx, z + dz) - y) > 2) {
                flat = false;
                break;
              }
            }
          }
          if (!flat) continue;
          let clear = true;
          for (let dx = -4; dx <= 4 && clear; dx++) {
            for (let dz = -4; dz <= 4; dz++) {
              for (let dy = 1; dy <= 7; dy++) {
                const near = this.getBlock(x + dx, y + dy, z + dz);
                if (near === B.LOG || near === B.LEAVES) {
                  clear = false;
                  break;
                }
              }
            }
          }
          for (let dx = -2; dx <= 2 && clear; dx++) {
            for (let dz = -2; dz <= 2; dz++) {
              if (BLOCKS[this.getBlock(x + dx, y + 1, z + dz)]?.plant) clear = false;
            }
          }
          if (!fallback) fallback = new THREE.Vector3(x + 0.5, y + 1.01, z + 0.5);
          if (clear) return new THREE.Vector3(x + 0.5, y + 1.01, z + 0.5);
        }
      }
    }
    return fallback || new THREE.Vector3(cx, SEA + 4, cz);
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
          const target = block.transparent ? transparent : opaque;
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

    let side1 = false;
    let side2 = false;
    if (face.n[1] === 0) {
      const uOffset = uv[0] === 0 ? -1 : 1;
      const vOffset = uv[1] === 0 ? -1 : 1;
      side1 = world.isOpaque(bx + face.u[0] * uOffset, by + face.u[1] * uOffset, bz + face.u[2] * uOffset);
      side2 = world.isOpaque(bx + face.v[0] * vOffset, by + face.v[1] * vOffset, bz + face.v[2] * vOffset);
    } else {
      const uOffset = uv[0] === 0 ? -1 : 1;
      const vOffset = uv[1] === 0 ? -1 : 1;
      side1 = world.isOpaque(bx + face.u[0] * uOffset, by + face.u[1] * uOffset, bz + face.u[2] * uOffset);
      side2 = world.isOpaque(bx + face.v[0] * vOffset, by + face.v[1] * vOffset, bz + face.v[2] * vOffset);
    }
    const corner = side1 && side2
      ? true
      : world.isOpaque(
          bx + face.u[0] * (uv[0] === 0 ? -1 : 1) + face.v[0] * (uv[1] === 0 ? -1 : 1),
          by + face.u[1] * (uv[0] === 0 ? -1 : 1) + face.v[1] * (uv[1] === 0 ? -1 : 1),
          bz + face.u[2] * (uv[0] === 0 ? -1 : 1) + face.v[2] * (uv[1] === 0 ? -1 : 1),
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
  };
}
