import * as THREE from 'three';
import './style.css';
import { World, SIZE, HEIGHT, B, BLOCKS, HOTBAR_DEFAULT, PLACEABLE, makeMaterials } from './world.js';
import { makeAtlas, tileDataURL, TILES } from './textures.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const MINI = typeof __MINI__ !== 'undefined' && __MINI__;
if (MINI) document.body.classList.add('mini');

const SAVE_KEY = 'deltacraft:v1';
const isTouch = matchMedia('(pointer: coarse)').matches || (('ontouchstart' in window) && innerWidth < 900);
if (isTouch) document.body.classList.add('touch');

const app = $('game');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
app.appendChild(renderer.domElement);
const canvas = renderer.domElement;

const scene = new THREE.Scene();
const skyDay = new THREE.Color(0x7ec8f2);
const skyNight = new THREE.Color(0x0a1424);
const skyDusk = new THREE.Color(0xf2a15a);
const sky = new THREE.Color(0x7ec8f2);
scene.background = sky;
const FOG_NEAR = MINI ? 28 : 40;
const FOG_FAR = MINI ? 92 : 112;
scene.fog = new THREE.Fog(sky.clone(), FOG_NEAR, FOG_FAR);

const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, MINI ? 220 : 280);
camera.rotation.order = 'YXZ';

const atlas = makeAtlas();
const materials = makeMaterials(atlas.texture);

const saved = loadSave();
let seed = saved?.seed || randomSeed();
let world = new World(seed);
if (saved?.edits) world.applyEdits(saved.edits);
world.buildAll(scene, materials);

const spawn = world.spawnPoint();
const player = {
  pos: spawn.clone(),
  vel: new THREE.Vector3(),
  yaw: saved?.yaw ?? 0.7,
  pitch: saved?.pitch ?? -0.08,
  onGround: false,
  fly: false,
  health: 20,
  xp: Number.isFinite(saved?.xp) ? saved.xp : 0,
  fallFrom: null,
  inWater: false,
};
if (saved?.pos && Array.isArray(saved.pos)) {
  const [x, y, z] = saved.pos;
  if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && x > 1 && x < SIZE - 1 && z > 1 && z < SIZE - 1 && y > 0 && y < 50) {
    player.pos.set(x, y, z);
  }
}
if (saved?.fly) player.fly = true;

let selected = Number.isInteger(saved?.selected) ? clamp(saved.selected, 0, HOTBAR_DEFAULT.length - 1) : 0;
let hotbarBlocks = Array.isArray(saved?.hotbar) && saved.hotbar.length === HOTBAR_DEFAULT.length
  ? saved.hotbar.map((id, i) => (BLOCKS[id] ? id : HOTBAR_DEFAULT[i]))
  : [...HOTBAR_DEFAULT];
let time = Number.isFinite(saved?.time) ? saved.time : 0.42;
let playing = false;
let paused = false;
let inventoryOpen = false;
let helpFrom = 'menu';
let starting = false;
let touchJump = false;
let lastSave = 0;
let lastDamage = 0;
let stepTimer = 0;
let toastTimer = 0;
let fpsFrames = 0;
let fpsTime = 0;
let hudTimer = 0;

const keys = new Set();
const touchMove = { x: 0, y: 0 };
let jumpQueued = false;

camera.position.copy(player.pos).add(new THREE.Vector3(0, 1.62, 0));
camera.rotation.y = player.yaw;
camera.rotation.x = player.pitch;

// ---------------------------------------------------------------- sky, sun, clouds
const glow = makeGlowTexture();
const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xfff3b0, transparent: true, depthWrite: false, fog: false }));
sun.scale.setScalar(26);
scene.add(sun);
const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xd8ecff, transparent: true, depthWrite: false, fog: false }));
moon.scale.setScalar(17);
scene.add(moon);

const starGeo = new THREE.BufferGeometry();
{
  const positions = [];
  for (let i = 0; i < 380; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 0.95);
    const r = 180;
    positions.push(Math.sin(phi) * Math.cos(theta) * r, Math.cos(phi) * r, Math.sin(phi) * Math.sin(theta) * r);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
}
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.65, transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
scene.add(stars);

const clouds = new THREE.Group();
{
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.68, depthWrite: false });
  for (let i = 0; i < 20; i++) {
    const cloud = new THREE.Group();
    const parts = 3 + Math.floor(Math.random() * 3);
    for (let j = 0; j < parts; j++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), cloudMat);
      box.scale.set(5 + Math.random() * 8, 1.5 + Math.random() * 1.4, 4 + Math.random() * 6);
      box.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 9);
      cloud.add(box);
    }
    cloud.position.set((Math.random() - 0.5) * (SIZE + 80), 33 + Math.random() * 8, (Math.random() - 0.5) * (SIZE + 60));
    cloud.userData.speed = 0.35 + Math.random() * 0.5;
    clouds.add(cloud);
  }
}
scene.add(clouds);

// ---------------------------------------------------------------- highlight + particles
const highlight = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006)),
  new THREE.LineBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.7 }),
);
highlight.visible = false;
scene.add(highlight);

const particles = [];
const particleGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
const PARTICLE_COLORS = {
  [B.GRASS]: 0x67a94a,
  [B.DIRT]: 0x845b38,
  [B.STONE]: 0x888888,
  [B.COBBLE]: 0x8c8c8c,
  [B.SAND]: 0xe4d796,
  [B.LOG]: 0x744f2e,
  [B.LEAVES]: 0x3d8330,
  [B.PLANKS]: 0xb08552,
  [B.GLASS]: 0xcdeff5,
  [B.BRICK]: 0x9c4434,
  [B.COAL]: 0x2a2a2a,
  [B.SNOW]: 0xf0f8ff,
  [B.GRAVEL]: 0x8a827b,
  [B.MOSSY]: 0x4f7a3a,
};

// ---------------------------------------------------------------- sound
class SoundBox {
  constructor() {
    this.ctx = null;
    this.enabled = saved?.sound !== false;
    this.noiseBuffer = null;
  }
  ensure() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      const len = Math.floor(this.ctx.sampleRate * 0.2);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, duration, type = 'square', volume = 0.025, endFreq = null, delay = 0) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }
  noise(duration, volume, frequency, q = 0.7) {
    if (!this.enabled) return;
    this.ensure();
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    filter.Q.value = q;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter).connect(gain).connect(this.ctx.destination);
    source.start(t);
    source.stop(t + duration);
  }
  breakBlock() { this.noise(0.12, 0.125, 520, 0.5); this.tone(90, 0.07, 'square', 0.02, 60); }
  placeBlock() { this.tone(170, 0.06, 'square', 0.025, 120); this.tone(80, 0.09, 'sine', 0.04, 60); }
  step() { this.noise(0.035, 0.02, 260, 0.6); }
  jump() { this.tone(210, 0.08, 'sine', 0.02, 380); }
  click() { this.tone(600, 0.03, 'square', 0.012); }
}
const sound = new SoundBox();

// ---------------------------------------------------------------- save / load
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return null;
    return raw;
  } catch {
    return null;
  }
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      seed,
      edits: world.exportEdits(),
      pos: [player.pos.x, player.pos.y, player.pos.z],
      yaw: player.yaw,
      pitch: player.pitch,
      selected,
      hotbar: hotbarBlocks,
      time,
      fly: player.fly,
      xp: player.xp,
      sound: sound.enabled,
    }));
    lastSave = performance.now();
  } catch {
    // localStorage can be full or blocked; the game still works
  }
}

function randomSeed() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < 8; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

// ---------------------------------------------------------------- UI
const menu = $('menu');
const pauseScreen = $('pause');
const helpScreen = $('help');
const hud = $('hud');
const touch = $('touch');
const seedInput = $('seed-input');
const seedHud = $('seed-hud');
const pauseSeed = $('pause-seed');
const hotbar = $('hotbar');
const blockName = $('block-name');
const toast = $('toast');
const waterTint = $('water-tint');

seedInput.value = seed;
$('logo-cube').style.backgroundImage = `url(${tileDataURL(atlas.canvas, TILES.grass_top, 128)})`;
seedHud.textContent = `seed ${seed} · ${SIZE}×${SIZE}`;
pauseSeed.textContent = `Seed: ${seed} · ${SIZE}×${SIZE} · edits are saved locally`;

function buildHotbar() {
  hotbar.replaceChildren();
  hotbarBlocks.forEach((id, index) => {
    const def = BLOCKS[id];
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.type = 'button';
    slot.dataset.index = String(index);
    slot.title = def.name;
    slot.innerHTML = `<span class="num">${index + 1}</span>`;
    const img = document.createElement('img');
    img.src = tileDataURL(atlas.canvas, def.tiles[0], 64);
    img.alt = def.name;
    slot.appendChild(img);
    slot.addEventListener('click', (event) => {
      event.stopPropagation();
      setSelected(index);
    });
    hotbar.appendChild(slot);
  });
  updateHotbar();
}
buildHotbar();

function updateHotbar() {
  [...hotbar.children].forEach((slot, index) => {
    slot.classList.toggle('selected', index === selected);
  });
  const def = BLOCKS[hotbarBlocks[selected]];
  blockName.textContent = def ? def.name : '';
}

function setSelected(index) {
  selected = (index + hotbarBlocks.length) % hotbarBlocks.length;
  updateHotbar();
  sound.click();
  scheduleSave();
}

// ---------------------------------------------------------------- inventory
const inventory = $('inventory');
const inventoryGrid = $('inventory-grid');

function buildInventory() {
  inventoryGrid.replaceChildren();
  PLACEABLE.forEach((id) => {
    const def = BLOCKS[id];
    if (!def) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inv-item';
    button.title = def.name;
    button.innerHTML = `<img src="${tileDataURL(atlas.canvas, def.tiles[0], 64)}" alt=""><span>${def.name}</span>`;
    button.addEventListener('click', () => {
      hotbarBlocks[selected] = id;
      buildHotbar();
      closeInventory();
      scheduleSave();
      showToast(`${def.name} → slot ${selected + 1}`);
    });
    inventoryGrid.appendChild(button);
  });
}

function openInventory() {
  if (MINI || !playing || paused || inventoryOpen) return;
  inventoryOpen = true;
  const slot = $('inv-slot');
  if (slot) slot.textContent = String(selected + 1);
  inventory.classList.remove('hidden');
  if (document.pointerLockElement === canvas) document.exitPointerLock?.();
}

function closeInventory() {
  if (!inventoryOpen) return;
  inventoryOpen = false;
  inventory.classList.add('hidden');
  if (playing && !paused) requestLock();
}

if (!MINI) buildInventory();
$('inventory-close').addEventListener('click', closeInventory);

function showToast(text, ms = 2200) {
  toast.textContent = text;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), ms);
}

function showScreen(element) {
  menu.classList.toggle('hidden', element !== menu);
  pauseScreen.classList.toggle('hidden', element !== pauseScreen);
  helpScreen.classList.toggle('hidden', element !== helpScreen);
}

function updateHearts() {
  const hearts = $('hearts');
  hearts.replaceChildren();
  for (let i = 0; i < 10; i++) {
    const heart = document.createElement('span');
    heart.className = 'heart' + (i * 2 >= player.health ? ' empty' : '');
    heart.textContent = '♥';
    hearts.appendChild(heart);
  }
  const level = Math.floor(player.xp);
  $('xpfill').style.width = `${Math.floor((player.xp % 1) * 100)}%`;
  $('xplevel').textContent = String(level);
}
updateHearts();

function updateSeedLabels() {
  seedHud.textContent = `seed ${seed} · ${SIZE}×${SIZE}`;
  pauseSeed.textContent = `Seed: ${seed} · ${SIZE}×${SIZE} · edits are saved locally`;
  $('pause-seed').textContent = pauseSeed.textContent;
}

// ---------------------------------------------------------------- world lifecycle
function disposeWorld(target) {
  for (const mesh of target.meshes) {
    scene.remove(mesh);
    mesh.geometry.dispose();
  }
  target.meshes = [];
  target.chunkMeshes.clear();
}

function createWorld(nextSeed, edits = null) {
  disposeWorld(world);
  seed = String(nextSeed || randomSeed()).slice(0, 32) || randomSeed();
  world = new World(seed);
  if (edits) world.applyEdits(edits);
  world.buildAll(scene, materials);
  player.pos.copy(world.spawnPoint());
  player.vel.set(0, 0, 0);
  player.fly = false;
  player.health = 20;
  player.xp = 0;
  player.fallFrom = null;
  player.onGround = false;
  player.yaw = 0.7;
  player.pitch = -0.08;
  time = 0.42;
  seedInput.value = seed;
  updateSeedLabels();
  updateHearts();
  syncCamera();
  save();
}

function regenerateFromInput() {
  const requested = seedInput.value.trim() || randomSeed();
  if (requested === seed) {
    // Keep current world and its edits.
    startGame();
    return;
  }
  createWorld(requested);
  startGame();
}

// ---------------------------------------------------------------- game state
function syncCamera() {
  camera.position.set(player.pos.x, player.pos.y + 1.62, player.pos.z);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
}

function requestLock() {
  if (isTouch) return;
  starting = true;
  const result = canvas.requestPointerLock?.();
  if (result && typeof result.catch === 'function') result.catch(() => {});
  setTimeout(() => { starting = false; }, 450);
}

function startGame() {
  sound.ensure();
  playing = true;
  paused = false;
  inventoryOpen = false;
  inventory.classList.add('hidden');
  showScreen(null);
  hud.classList.remove('hidden');
  if (isTouch) {
    touch.classList.remove('hidden');
  } else {
    requestLock();
  }
  syncCamera();
}

function pauseGame() {
  if (!playing || paused) return;
  playing = false;
  paused = true;
  if (inventoryOpen) {
    inventoryOpen = false;
    inventory.classList.add('hidden');
  }
  touchJump = false;
  touch.classList.add('hidden');
  showScreen(pauseScreen);
  updateSeedLabels();
  if (document.pointerLockElement === canvas) document.exitPointerLock?.();
}

function resumeGame() {
  if (!paused) return;
  playing = true;
  paused = false;
  showScreen(null);
  hud.classList.remove('hidden');
  if (isTouch) touch.classList.remove('hidden');
  else requestLock();
  syncCamera();
}

function requestStart() {
  if (seedInput.value.trim() !== seed) createWorld(seedInput.value.trim() || randomSeed());
  startGame();
}

// ---------------------------------------------------------------- input
canvas.addEventListener('click', () => {
  sound.ensure();
  if (!playing) return;
  if (!isTouch && document.pointerLockElement !== canvas) requestLock();
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

document.addEventListener('pointerlockchange', () => {
  if (isTouch || starting) return;
  if (playing && !inventoryOpen && document.pointerLockElement !== canvas) pauseGame();
});

document.addEventListener('mousemove', (event) => {
  if (!playing || paused || document.pointerLockElement !== canvas) return;
  player.yaw -= event.movementX * 0.0022;
  player.pitch -= event.movementY * 0.0022;
  player.pitch = clamp(player.pitch, -1.55, 1.55);
  syncCamera();
});

document.addEventListener('mousedown', (event) => {
  if (!playing || paused || inventoryOpen) return;
  if (event.button === 0) breakBlock();
  else if (event.button === 2) placeBlock();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Escape') {
    if (inventoryOpen) {
      closeInventory();
      return;
    }
    if (!helpScreen.classList.contains('hidden')) {
      closeHelp();
      return;
    }
    if (paused) resumeGame();
    else if (playing) pauseGame();
    return;
  }
  if (!playing || paused) return;
  if (event.code === 'KeyE' && !MINI) {
    event.preventDefault();
    if (inventoryOpen) closeInventory();
    else openInventory();
    return;
  }
  if (inventoryOpen) return;
  keys.add(event.code);
  if (event.code === 'KeyF') {
    player.fly = !player.fly;
    player.vel.y = 0;
    showToast(player.fly ? 'Flying — Space / Shift for altitude' : 'Walking');
  }
  if (event.code === 'Space') {
    event.preventDefault();
    jumpQueued = true;
  }
  if (event.code.startsWith('Digit')) {
    const n = Number(event.code.slice(5));
    if (n >= 1 && n <= hotbarBlocks.length) setSelected(n - 1);
  }
});

window.addEventListener('keyup', (event) => {
  keys.delete(event.code);
});

window.addEventListener('wheel', (event) => {
  if (!playing || paused) return;
  event.preventDefault();
  setSelected(selected + (event.deltaY > 0 ? 1 : -1));
}, { passive: false });

window.addEventListener('blur', () => {
  keys.clear();
  touchMove.x = touchMove.y = 0;
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) pauseGame();
});

// touch look
let lookId = null;
let lookX = 0;
let lookY = 0;
canvas.addEventListener('touchstart', (event) => {
  if (!playing || paused) return;
  const t = event.changedTouches[0];
  lookId = t.identifier;
  lookX = t.clientX;
  lookY = t.clientY;
  sound.ensure();
}, { passive: true });
canvas.addEventListener('touchmove', (event) => {
  if (!playing || paused) return;
  for (const t of event.changedTouches) {
    if (t.identifier !== lookId) continue;
    player.yaw -= (t.clientX - lookX) * 0.006;
    player.pitch -= (t.clientY - lookY) * 0.006;
    player.pitch = clamp(player.pitch, -1.55, 1.55);
    lookX = t.clientX;
    lookY = t.clientY;
    syncCamera();
  }
  event.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', (event) => {
  for (const t of event.changedTouches) if (t.identifier === lookId) lookId = null;
}, { passive: true });

// joystick
const joystick = $('joystick');
const stick = $('stick');
let joyId = null;
function joyUpdate(t) {
  const rect = joystick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = t.clientX - cx;
  let dy = t.clientY - cy;
  const max = rect.width * 0.34;
  const len = Math.hypot(dx, dy) || 1;
  if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
  stick.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  touchMove.x = dx / max;
  touchMove.y = dy / max;
}
joystick.addEventListener('pointerdown', (event) => {
  joyId = event.pointerId;
  joystick.setPointerCapture(event.pointerId);
  joyUpdate(event);
});
joystick.addEventListener('pointermove', (event) => {
  if (event.pointerId === joyId) joyUpdate(event);
});
const joyEnd = (event) => {
  if (event.pointerId !== joyId) return;
  joyId = null;
  touchMove.x = touchMove.y = 0;
  stick.style.transform = 'translate(-50%, -50%)';
};
joystick.addEventListener('pointerup', joyEnd);
joystick.addEventListener('pointercancel', joyEnd);

$('jump-btn').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  touchJump = true;
  jumpQueued = true;
});
const jumpEnd = (event) => {
  event.preventDefault();
  touchJump = false;
};
$('jump-btn').addEventListener('pointerup', jumpEnd);
$('jump-btn').addEventListener('pointercancel', jumpEnd);
$('jump-btn').addEventListener('pointerleave', () => { touchJump = false; });
$('touch-pause').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  pauseGame();
});
$('inv-btn').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  openInventory();
});
$('break-btn').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  breakBlock();
});
$('place-btn').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  placeBlock();
});

// ---------------------------------------------------------------- block interactions
const raycaster = new THREE.Raycaster();
raycaster.far = 6;

function pickBlock() {
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  const hits = raycaster.intersectObjects(world.meshes, false);
  for (const hit of hits) {
    if (!hit.face) continue;
    if (hit.object.material === materials.plants) continue;
    const n = hit.face.normal;
    const p = hit.point.clone().addScaledVector(n, -0.5);
    const x = Math.floor(p.x);
    const y = Math.floor(p.y);
    const z = Math.floor(p.z);
    const type = world.getBlock(x, y, z);
    if (!type || type === B.WATER || BLOCKS[type]?.plant) continue;
    return { x, y, z, type, normal: n.clone() };
  }
  return null;
}

function intersectsPlayer(x, y, z) {
  const minX = player.pos.x - 0.3;
  const maxX = player.pos.x + 0.3;
  const minZ = player.pos.z - 0.3;
  const maxZ = player.pos.z + 0.3;
  return x + 1 > minX && x < maxX && z + 1 > minZ && z < maxZ && y + 1 > player.pos.y && y < player.pos.y + 1.8;
}

function breakBlock() {
  if (!playing || paused) return;
  const hit = pickBlock();
  if (!hit || hit.type === B.BEDROCK) return;
  world.setBlock(hit.x, hit.y, hit.z, B.AIR);
  world.rebuildAround(scene, materials, hit.x, hit.z);
  spawnParticles(hit.x, hit.y, hit.z, hit.type);
  sound.breakBlock();
  player.xp += 0.055;
  updateHearts();
  scheduleSave();
  if (hit.y <= 0) showToast('Bedrock holds the world together.');
}

function placeBlock() {
  if (!playing || paused) return;
  const hit = pickBlock();
  if (!hit) return;
  const x = hit.x + hit.normal.x;
  const y = hit.y + hit.normal.y;
  const z = hit.z + hit.normal.z;
  if (x < 0 || z < 0 || x >= SIZE || z >= SIZE || y < 1 || y >= HEIGHT) return;
  const existing = world.getBlock(x, y, z);
  const replaceable = existing === B.AIR || existing === B.WATER || BLOCKS[existing]?.plant;
  if (!replaceable) return;
  if (intersectsPlayer(x, y, z)) return;
  const type = hotbarBlocks[selected];
  world.setBlock(x, y, z, type);
  world.rebuildAround(scene, materials, x, z);
  sound.placeBlock();
  scheduleSave();
}

function spawnParticles(x, y, z, type) {
  const color = PARTICLE_COLORS[type] || 0x888888;
  for (let i = 0; i < 10; i++) {
    const material = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(particleGeo, material);
    mesh.position.set(x + 0.2 + Math.random() * 0.6, y + 0.2 + Math.random() * 0.6, z + 0.2 + Math.random() * 0.6);
    mesh.scale.setScalar(0.8 + Math.random() * 1.4);
    scene.add(mesh);
    particles.push({
      mesh,
      material,
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3,
      vz: (Math.random() - 0.5) * 3,
      life: 0.8 + Math.random() * 0.3,
    });
  }
}

// ---------------------------------------------------------------- player update
function collides(pos) {
  if (pos.x < 0.31 || pos.x > SIZE - 0.31 || pos.z < 0.31 || pos.z > SIZE - 0.31) return true;
  const minX = Math.floor(pos.x - 0.3);
  const maxX = Math.floor(pos.x + 0.3);
  const minY = Math.floor(pos.y + 0.01);
  const maxY = Math.floor(pos.y + 1.79);
  const minZ = Math.floor(pos.z - 0.3);
  const maxZ = Math.floor(pos.z + 0.3);
  for (let y = minY; y <= maxY; y++) {
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        if (world.isSolid(x, y, z)) return true;
      }
    }
  }
  return false;
}

function inWaterAt(pos) {
  return world.isWater(Math.floor(pos.x), Math.floor(pos.y + 0.9), Math.floor(pos.z));
}

function updatePlayer(dt) {
  const forward = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) - touchMove.y;
  const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + touchMove.x;
  const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const water = inWaterAt(player.pos);
  const speed = player.fly ? 10 : water ? 2.4 : sprint ? 6.4 : 4.2;
  const len = Math.hypot(forward, strafe);
  if (len > 0.01) {
    const nx = forward / Math.max(1, len);
    const ns = strafe / Math.max(1, len);
    const dx = (-Math.sin(player.yaw) * nx + Math.cos(player.yaw) * ns) * speed * dt;
    const dz = (-Math.cos(player.yaw) * nx - Math.sin(player.yaw) * ns) * speed * dt;
    player.pos.x += dx;
    if (collides(player.pos)) player.pos.x -= dx;
    player.pos.z += dz;
    if (collides(player.pos)) player.pos.z -= dz;
    if (!player.fly && !water) {
      stepTimer -= dt;
      if (stepTimer <= 0 && player.onGround) { sound.step(); stepTimer = sprint ? 0.28 : 0.38; }
    }
  }

  if (player.fly) {
    let vy = 0;
    if (keys.has('Space')) vy += 7.5;
    if (keys.has('ShiftLeft') || keys.has('ShiftRight')) vy -= 7.5;
    player.vel.y = 0;
    player.pos.y += vy * dt;
    if (collides(player.pos)) player.pos.y -= vy * dt;
  } else {
    const gravity = water ? 9 : 27;
    player.vel.y -= gravity * dt;
    if (water) player.vel.y = Math.max(player.vel.y, -3);
    if (jumpQueued || keys.has('Space') || touchJump) {
      if (water) player.vel.y = 3.5;
      else if (player.onGround) { player.vel.y = 7.3; sound.jump(); }
    }
    player.pos.y += player.vel.y * dt;
    if (collides(player.pos)) {
      player.pos.y -= player.vel.y * dt;
      if (player.vel.y < 0) {
        player.onGround = true;
        if (player.fallFrom !== null && player.fallFrom - player.pos.y > 3.4) {
          const damage = Math.floor(player.fallFrom - player.pos.y - 2.5);
          if (damage > 0) {
            player.health = Math.max(0, player.health - damage);
            updateHearts();
            showToast(`Fall damage: ${damage}`);
            lastDamage = performance.now();
            if (player.health <= 0) respawn();
          }
        }
        player.fallFrom = null;
      }
      player.vel.y = 0;
    } else {
      player.onGround = false;
      if (player.vel.y < 0 && player.fallFrom === null) player.fallFrom = player.pos.y;
    }
  }
  jumpQueued = false;

  if (!player.onGround && player.fallFrom !== null && !water) {
    // keep the highest point reached while falling
    player.fallFrom = Math.max(player.fallFrom, player.pos.y);
  }

  if (playing && performance.now() - lastDamage > 9000 && player.health < 20) {
    player.health = Math.min(20, player.health + dt * 0.6);
  }

  if (player.pos.y < -10) respawn();
  syncCamera();
  const headWater = world.isWater(Math.floor(player.pos.x), Math.floor(player.pos.y + 1.6), Math.floor(player.pos.z));
  waterTint.style.opacity = headWater ? '1' : '0';
  player.inWater = water;
}

function respawn() {
  player.pos.copy(world.spawnPoint());
  player.vel.set(0, 0, 0);
  player.health = 20;
  player.fallFrom = null;
  player.onGround = false;
  syncCamera();
  updateHearts();
  showToast('Respawned at the surface.');
}

// ---------------------------------------------------------------- sky + particles
function updateSky(dt) {
  time = (time + dt / 900) % 1;
  const angle = time * Math.PI * 2 - Math.PI / 2;
  const sunY = Math.sin(angle);
  const daylight = clamp((sunY + 0.18) / 0.55, 0, 1);
  sky.copy(skyNight).lerp(skyDay, daylight);
  const dusk = Math.max(0, 1 - Math.abs(sunY) * 6) * 0.28;
  sky.lerp(skyDusk, dusk);
  scene.background.copy(sky);
  scene.fog.color.copy(sky);
  const tint = 0.42 + daylight * 0.62;
  materials.opaque.color.setScalar(tint);
  materials.plants.color.setScalar(tint);
  materials.transparent.color.setScalar(tint);
  stars.material.opacity = (1 - daylight) * 0.9;
  sun.material.opacity = clamp(daylight * 1.4, 0, 1);
  moon.material.opacity = (1 - daylight) * 0.85;
  const sunDir = new THREE.Vector3(Math.cos(angle), sunY, 0.3).normalize();
  sun.position.copy(camera.position).addScaledVector(sunDir, 170);
  moon.position.copy(camera.position).addScaledVector(sunDir, -170);
  sun.visible = sun.material.opacity > 0.01;
  moon.visible = moon.material.opacity > 0.01;
}

function updateClouds(dt) {
  for (const cloud of clouds.children) {
    cloud.position.x += cloud.userData.speed * dt;
    if (cloud.position.x > SIZE / 2 + 60) cloud.position.x = -SIZE / 2 - 60;
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.vy -= 16 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += dt * 5;
    p.mesh.rotation.y += dt * 4;
    p.mesh.scale.multiplyScalar(1 - dt * 0.7);
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.material.dispose();
      particles.splice(i, 1);
    }
  }
}

function updateHighlight() {
  if (!playing || paused || inventoryOpen) { highlight.visible = false; blockName.classList.remove('show'); return; }
  const hit = pickBlock();
  if (!hit) { highlight.visible = false; blockName.classList.remove('show'); return; }
  highlight.visible = true;
  highlight.position.set(hit.x + 0.5, hit.y + 0.5, hit.z + 0.5);
  const def = BLOCKS[hit.type];
  blockName.textContent = def ? def.name : '';
  blockName.classList.add('show');
}

// ---------------------------------------------------------------- menu / buttons
$('play-btn').addEventListener('click', () => {
  sound.ensure();
  requestStart();
});
$('resume-btn').addEventListener('click', resumeGame);
$('new-btn').addEventListener('click', () => {
  const next = randomSeed();
  seedInput.value = next;
  createWorld(next);
  showToast('New world generated.');
});
$('pause-new-btn').addEventListener('click', () => {
  const next = randomSeed();
  seedInput.value = next;
  createWorld(next);
  paused = false;
  playing = true;
  showScreen(null);
  hud.classList.remove('hidden');
  if (isTouch) touch.classList.remove('hidden');
  else requestLock();
  showToast('New world generated.');
});
$('dice-btn').addEventListener('click', () => { seedInput.value = randomSeed(); });
$('seed-input').addEventListener('keydown', (event) => { if (event.key === 'Enter') requestStart(); });

function toggleSound() {
  sound.enabled = !sound.enabled;
  sound.ensure();
  const text = `Sound: ${sound.enabled ? 'on' : 'off'}`;
  $('sound-btn').textContent = text;
  $('pause-sound-btn').textContent = text;
  scheduleSave();
}
$('sound-btn').addEventListener('click', toggleSound);
$('pause-sound-btn').addEventListener('click', toggleSound);
$('sound-btn').textContent = `Sound: ${sound.enabled ? 'on' : 'off'}`;
$('pause-sound-btn').textContent = `Sound: ${sound.enabled ? 'on' : 'off'}`;

function openHelp(from) {
  helpFrom = from;
  if (from === 'menu') menu.classList.add('hidden');
  else pauseScreen.classList.add('hidden');
  helpScreen.classList.remove('hidden');
}
function closeHelp() {
  helpScreen.classList.add('hidden');
  if (helpFrom === 'menu') menu.classList.remove('hidden');
  else pauseScreen.classList.remove('hidden');
}
$('help-btn').addEventListener('click', () => openHelp('menu'));
$('pause-help-btn').addEventListener('click', () => openHelp('pause'));
$('help-close').addEventListener('click', closeHelp);

function scheduleSave() {
  if (performance.now() - lastSave > 500) save();
  else {
    clearTimeout(scheduleSave.timer);
    scheduleSave.timer = setTimeout(save, 600);
  }
}
window.addEventListener('beforeunload', save);
setInterval(() => { if (playing) save(); }, 8000);

// ---------------------------------------------------------------- HUD
let lastHud = 0;
function updateHud(dt) {
  fpsFrames++;
  fpsTime += dt;
  hudTimer += dt;
  if (hudTimer > 0.25) {
    $('coords').textContent = `${Math.floor(player.pos.x)} ${Math.floor(player.pos.y)} ${Math.floor(player.pos.z)}`;
    if (fpsTime > 0.5) {
      $('fps').textContent = `${Math.round(fpsFrames / fpsTime)} fps`;
      fpsFrames = 0;
      fpsTime = 0;
    }
    hudTimer = 0;
  }
}

// ---------------------------------------------------------------- resize + loop
function onResize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
}
window.addEventListener('resize', onResize);

let last = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (playing && !paused && !inventoryOpen) updatePlayer(dt);
  updateSky(dt);
  updateClouds(dt);
  updateParticles(dt);
  updateHighlight();
  updateHud(dt);
  if (now - lastSave > 15000 && playing) save();
  renderer.render(scene, camera);
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.24, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// start with the menu visible; the world renders behind it
showScreen(menu);
updateSeedLabels();
updateHearts();
syncCamera();
requestAnimationFrame(animate);

// A small dev/modding surface: useful for tinkering from the console, and for
// automated smoke tests. It does not add any network dependency.
window.deltacraft = {
  get world() { return world; },
  player,
  camera,
  atlasCanvas: atlas.canvas,
  breakBlock,
  placeBlock,
  createWorld,
  startGame,
  pauseGame,
  resumeGame,
  save,
};
