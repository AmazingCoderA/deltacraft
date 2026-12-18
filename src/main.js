import * as THREE from 'three';
import './style.css';
import { World, SIZE, HEIGHT, B, BLOCKS, ITEMS, defOf, tileOf, HOTBAR_DEFAULT, INVENTORY_ITEMS, makeMaterials } from './world.js';
import { makeAtlas, tileDataURL, TILES } from './textures.js';
import { Net } from './net.js';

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

// gradient sky dome with a warm glow around the sun
const skyDome = new THREE.Mesh(
  new THREE.SphereGeometry(150, 24, 12),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3f8fd8) },
      horizonColor: { value: new THREE.Color(0xa9dcff) },
      sunDir: { value: new THREE.Vector3(0.3, 0.8, 0.2) },
      glowColor: { value: new THREE.Color(0xfff0b8) },
      glowStrength: { value: 0.55 },
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: [
      'varying vec3 vDir;',
      'uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 sunDir; uniform vec3 glowColor; uniform float glowStrength;',
      'void main(){',
      '  float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);',
      '  vec3 col = mix(horizonColor, topColor, smoothstep(0.48, 0.95, h));',
      '  float sd = max(dot(normalize(vDir), normalize(sunDir)), 0.0);',
      '  col += glowColor * (pow(sd, 64.0) * glowStrength + pow(sd, 6.0) * glowStrength * 0.22);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}',
    ].join('\n'),
  }),
);
skyDome.frustumCulled = false;
skyDome.renderOrder = -10;
scene.add(skyDome);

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
  kb: new THREE.Vector3(),
};
if (saved?.pos && Array.isArray(saved.pos)) {
  const [x, y, z] = saved.pos;
  if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z) && x > 1 && x < SIZE - 1 && z > 1 && z < SIZE - 1 && y > 0 && y < 50) {
    player.pos.set(x, y, z);
  }
}
if (saved?.fly) player.fly = true;

let selected = Number.isInteger(saved?.selected) ? clamp(saved.selected, 0, HOTBAR_DEFAULT.length - 1) : 0;
let hotbarBlocks = saved?.version >= 3 && Array.isArray(saved?.hotbar) && saved.hotbar.length === HOTBAR_DEFAULT.length
  ? saved.hotbar.map((id, i) => (defOf(id) ? id : HOTBAR_DEFAULT[i]))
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
let shake = 0;
let totemCooldown = 0;
let netTimer = 0;
let lastNetState = 0;
const net = new Net();
const remotePlayers = new Map();
const crystals = new Map();
const tnts = new Map();
const explosionFx = [];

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
      const len = Math.floor(this.ctx.sampleRate * 1.0);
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
  explosion() {
    this.noise(0.65, 0.3, 90, 0.35);
    this.noise(0.3, 0.16, 320, 0.3);
    this.tone(58, 0.5, 'sawtooth', 0.11, 24);
  }
  crystal() {
    this.tone(880, 0.16, 'sine', 0.045, 1500);
    this.tone(1320, 0.22, 'triangle', 0.035, 500);
    this.noise(0.35, 0.1, 250, 0.35);
  }
  crystalPlace() { this.tone(660, 0.12, 'sine', 0.03, 1100); this.tone(990, 0.18, 'triangle', 0.025, 1320, 0.05); }
  charge() { this.tone(280, 0.14, 'sine', 0.035, 760); this.tone(420, 0.12, 'square', 0.012, 920, 0.06); }
  hurt() { this.tone(180, 0.13, 'square', 0.04, 70); this.noise(0.08, 0.06, 520, 0.8); }
  totem() {
    this.tone(520, 0.3, 'sine', 0.05, 900);
    this.tone(780, 0.45, 'triangle', 0.045, 1400, 0.08);
  }
  ignite() { this.noise(0.2, 0.07, 1400, 0.9); this.tone(240, 0.12, 'sine', 0.02, 640); }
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
      version: 3,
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
    const def = defOf(id);
    if (!def) return;
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.type = 'button';
    slot.dataset.index = String(index);
    slot.title = def.name;
    slot.innerHTML = `<span class="num">${index + 1}</span>`;
    const img = document.createElement('img');
    img.src = tileDataURL(atlas.canvas, tileOf(id), 64);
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
  const def = defOf(hotbarBlocks[selected]);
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
  INVENTORY_ITEMS.forEach((id) => {
    const def = defOf(id);
    if (!def) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'inv-item';
    button.title = def.name;
    button.innerHTML = `<img src="${tileDataURL(atlas.canvas, tileOf(id), 64)}" alt=""><span>${def.name}</span>`;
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

function clearWorldEntities() {
  for (const id of [...crystals.keys()]) removeCrystal(id);
  for (const id of [...tnts.keys()]) removeTnt(id);
}

function createWorld(nextSeed, edits = null) {
  clearWorldEntities();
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
  const sx = shake > 0.001 ? (Math.random() - 0.5) * shake * 0.55 : 0;
  const sy = shake > 0.001 ? (Math.random() - 0.5) * shake * 0.55 : 0;
  camera.position.set(player.pos.x + sx, player.pos.y + 1.62 + sy, player.pos.z);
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
    return { x, y, z, type, normal: n.clone(), distance: hit.distance };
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
  if (!playing || paused || inventoryOpen) return;
  const crystalHit = pickCrystal();
  const blockHit = pickBlock();
  if (crystalHit && (!blockHit || crystalHit.distance < blockHit.distance)) {
    explodeCrystal(crystalHit.crystal.id, true);
    return;
  }
  const playerHit = pickRemotePlayer();
  if (playerHit && (!blockHit || playerHit.distance < blockHit.distance - 0.15)) {
    attackRemote(playerHit.remote);
    return;
  }
  if (!blockHit || blockHit.type === B.BEDROCK) return;
  if (blockHit.type === B.TNT) {
    igniteTntAt(blockHit.x, blockHit.y, blockHit.z, 2.0, 5);
    return;
  }
  if (blockHit.type === B.RESPAWN_ANCHOR_CHARGED) {
    detonateAnchor(blockHit.x, blockHit.y, blockHit.z);
    return;
  }
  const brokenType = blockHit.type;
  setBlockPhysics(blockHit.x, blockHit.y, blockHit.z, B.AIR);
  spawnParticles(blockHit.x, blockHit.y, blockHit.z, brokenType);
  sound.breakBlock();
  player.xp += 0.055;
  updateHearts();
  scheduleSave();
}

function placeBlock() {
  if (!playing || paused || inventoryOpen) return;
  const hit = pickBlock();
  if (!hit) return;
  const held = hotbarBlocks[selected];

  // Respawn Anchor: right-click with Glowstone to charge, right-click charged to detonate.
  if (hit.type === B.RESPAWN_ANCHOR && held === B.GLOWSTONE) {
    setBlockPhysics(hit.x, hit.y, hit.z, B.RESPAWN_ANCHOR_CHARGED);
    sound.charge();
    spawnParticles(hit.x, hit.y, hit.z, B.GLOWSTONE, 8);
    return;
  }
  if (hit.type === B.RESPAWN_ANCHOR_CHARGED) {
    detonateAnchor(hit.x, hit.y, hit.z);
    return;
  }

  // End Crystal item: only on top of obsidian or bedrock.
  if (held === B.END_CRYSTAL) {
    if (hit.normal.y !== 1 || (hit.type !== B.OBSIDIAN && hit.type !== B.BEDROCK)) {
      showToast('End Crystals need obsidian or bedrock.');
      return;
    }
    const ty = hit.y + 1;
    if (ty >= HEIGHT || world.getBlock(hit.x, ty, hit.z) !== B.AIR) return;
    addCrystal(uid(), hit.x, hit.y, hit.z, net.id, true);
    sound.crystalPlace();
    return;
  }
  if (held === B.TOTEM) {
    showToast('Totem of Undying is passive — keep it in your hotbar.');
    return;
  }

  const x = hit.x + hit.normal.x;
  const y = hit.y + hit.normal.y;
  const z = hit.z + hit.normal.z;
  if (x < 0 || z < 0 || x >= SIZE || z >= SIZE || y < 1 || y >= HEIGHT) return;
  const existing = world.getBlock(x, y, z);
  const replaceable = existing === B.AIR || existing === B.WATER || BLOCKS[existing]?.plant;
  if (!replaceable) return;
  if (intersectsPlayer(x, y, z)) return;
  if (!BLOCKS[held] || BLOCKS[held].plant) return;
  setBlockPhysics(x, y, z, held);
  sound.placeBlock();
  scheduleSave();
}

function spawnParticles(x, y, z, type, count = 10) {
  const color = PARTICLE_COLORS[type] || 0x888888;
  for (let i = 0; i < count; i++) {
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

const flashEl = $('flash');
const hurtEl = $('hurt-tint');
let flashLevel = 0;
let hurtLevel = 0;

// ---------------------------------------------------------------- deltacraft: blocks, crystals, TNT, networking
const uid = () => Math.random().toString(36).slice(2, 10);
const isBlastResistant = (type) => type === B.BEDROCK || type === B.OBSIDIAN || type === B.WATER
  || type === B.RESPAWN_ANCHOR || type === B.RESPAWN_ANCHOR_CHARGED;

function rebuildColumns(cols) {
  const chunks = new Set();
  for (const key of cols) {
    const [x, z] = key.split(',').map(Number);
    const cx = Math.floor(x / 16);
    const cz = Math.floor(z / 16);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= SIZE / 16 || nz >= SIZE / 16) continue;
        chunks.add(`${nx},${nz}`);
      }
    }
  }
  for (const key of chunks) {
    const [cx, cz] = key.split(',').map(Number);
    world.buildChunk(scene, materials, cx, cz);
  }
}

function applyEditList(edits) {
  if (!Array.isArray(edits) || !edits.length) return;
  const cols = new Set();
  for (const e of edits) {
    if (!Array.isArray(e) || e.length !== 4) continue;
    const [x, y, z, type] = e;
    if (![x, y, z, type].every(Number.isFinite)) continue;
    if (world.setBlock(x, y, z, type, true)) cols.add(`${x},${z}`);
  }
  if (cols.size) rebuildColumns(cols);
  scheduleSave();
}

function setBlockPhysics(x, y, z, type, broadcast = true) {
  const changed = world.setBlock(x, y, z, type);
  if (!changed) return [];
  const settled = world.settleColumn(x, z, Math.max(1, y));
  const edits = [[x, y, z, type], ...settled];
  rebuildColumns(new Set([`${x},${z}`]));
  scheduleSave();
  if (broadcast && net.connected) net.send({ type: 'editBatch', edits });
  if (settled.length) spawnBlockDust(settled);
  return edits;
}

function spawnBlockDust(changes) {
  for (const [x, y, z, type] of changes) {
    if (type === B.AIR) continue;
    spawnParticles(x, y, z, type, 4);
  }
}

function damagePlayer(amount, opts = {}) {
  if (!(amount > 0) || player.health <= 0) return;
  if (totemCooldown <= 0 && hotbarBlocks.includes(B.TOTEM) && player.health - amount <= 0) {
    totemCooldown = 30;
    player.health = 12;
    lastDamage = performance.now();
    sound.totem();
    hurtLevel = 0.75;
    flashLevel = Math.max(flashLevel, 0.35);
    spawnParticles(Math.floor(player.pos.x), Math.floor(player.pos.y + 1), Math.floor(player.pos.z), B.GLOWSTONE, 18);
    showToast('Totem of Undying popped!');
    updateHearts();
    return;
  }
  player.health = Math.max(0, player.health - amount);
  lastDamage = performance.now();
  hurtLevel = 1;
  sound.hurt();
  updateHearts();
  if (player.health <= 0) respawn();
}

function applyExplosionDamage(x, y, z, power, radius) {
  const px = player.pos.x;
  const py = player.pos.y + 0.9;
  const pz = player.pos.z;
  const dx = px - x;
  const dy = py - y;
  const dz = pz - z;
  const dist = Math.hypot(dx, dy, dz);
  if (dist > radius + 0.6) return;
  const f = clamp(1 - dist / radius, 0, 1);
  if (f <= 0.01) return;
  const dmg = Math.max(1, Math.round(f * power * 2.3));
  const len = Math.hypot(dx, dy, dz) || 1;
  const kb = f * power * 1.05;
  player.kb.x += (dx / len) * kb;
  player.kb.z += (dz / len) * kb;
  player.vel.y += 2.4 + f * power * 0.65;
  player.fallFrom = null;
  damagePlayer(dmg);
}

function addExplosionFx(x, y, z, radius) {
  const material = new THREE.SpriteMaterial({
    map: glow,
    color: 0xffb347,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(x, y, z);
  sprite.scale.setScalar(1.5);
  scene.add(sprite);
  explosionFx.push({ sprite, material, life: 0.5, max: 0.5, radius });
  const colors = [0xffd27a, 0xff8a3d, 0x777777, 0x333333, 0xfff0c0];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
    const mesh = new THREE.Mesh(particleGeo, m);
    mesh.position.set(x + (Math.random() - 0.5) * 1.5, y + (Math.random() - 0.5) * 1.5, z + (Math.random() - 0.5) * 1.5);
    mesh.scale.setScalar(1 + Math.random() * 3.5);
    scene.add(mesh);
    particles.push({
      mesh, material: m,
      vx: (Math.random() - 0.5) * radius * 2.4,
      vy: 1 + Math.random() * radius * 1.4,
      vz: (Math.random() - 0.5) * radius * 2.4,
      life: 0.7 + Math.random() * 0.8,
    });
  }
}

function flashExplosion(power) {
  flashLevel = Math.max(flashLevel, clamp(0.45 + power * 0.07, 0, 0.95));
  shake = Math.max(shake, 0.35 + power * 0.08);
  sound.explosion();
}

// ---------- crystals ----------
function makeCrystalEntity(id, bx, by, bz, owner) {
  const x = bx + 0.5;
  const y = by + 1.3;
  const z = bz + 0.5;
  const group = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), new THREE.MeshBasicMaterial({ color: 0xff4fd8 }));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), new THREE.MeshBasicMaterial({ color: 0xc9f6ff, transparent: true, opacity: 0.16, depthWrite: false }));
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.86, 0.86, 0.86)), new THREE.LineBasicMaterial({ color: 0xe2fcff, transparent: true, opacity: 0.9 }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff6be6, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(2.5);
  group.add(core, glass, edges, halo);
  group.position.set(x, y, z);
  scene.add(group);
  const beamGeom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const beam = new THREE.Line(beamGeom, new THREE.LineBasicMaterial({ color: 0xffa6f2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  beam.frustumCulled = false;
  scene.add(beam);
  const crystal = { id: String(id), bx, by, bz, x, y, z, owner, group, core, glass, edges, halo, beam, phase: Math.random() * 6, healAcc: 0 };
  crystals.set(crystal.id, crystal);
  return crystal;
}

function addCrystal(id, bx, by, bz, owner = 0, broadcast = true) {
  if (crystals.has(String(id))) return;
  makeCrystalEntity(id, bx, by, bz, owner);
  if (broadcast && net.connected) net.send({ type: 'crystalAdd', id: String(id), bx, by, bz });
}

function removeCrystal(id) {
  const key = String(id);
  const c = crystals.get(key);
  if (!c) return;
  scene.remove(c.group);
  scene.remove(c.beam);
  c.group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
      else obj.material.dispose();
    }
  });
  c.beam.geometry.dispose();
  c.beam.material.dispose();
  crystals.delete(key);
}

function pickCrystal() {
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  let best = null;
  for (const c of crystals.values()) {
    const sphere = new THREE.Sphere(new THREE.Vector3(c.x, c.y, c.z), 0.8);
    const hit = raycaster.ray.intersectSphere(sphere, new THREE.Vector3());
    if (!hit) continue;
    const distance = hit.distanceTo(raycaster.ray.origin);
    if (distance > 6) continue;
    if (!best || distance < best.distance) best = { crystal: c, distance };
  }
  return best;
}

function explodeCrystal(id, broadcast = true) {
  const c = crystals.get(String(id));
  if (!c) return;
  const { x, y, z } = c;
  removeCrystal(id);
  sound.crystal();
  explodeAt(x, y, z, { power: 7, radius: 6.5, source: 'crystal', crystalId: String(id), broadcast });
}

// ---------- TNT ----------
function addTnt(id, x, y, z, owner, fuse, power, broadcast = true) {
  const key = String(id);
  if (tnts.has(key)) return;
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ color: 0xc93a2f }));
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.94), new THREE.MeshBasicMaterial({ color: 0xf2ead8 }));
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), new THREE.MeshBasicMaterial({ color: 0x2f2a26 }));
  cap.position.y = 0.48;
  group.add(body, band, cap);
  group.position.set(x, y, z);
  scene.add(group);
  tnts.set(key, { id: key, x, y, z, owner, fuse, power, group, body, flash: 0, tick: 0 });
  if (broadcast && net.connected) net.send({ type: 'tntAdd', id: key, x, y, z, fuse, power });
}

function removeTnt(id) {
  const key = String(id);
  const t = tnts.get(key);
  if (!t) return;
  scene.remove(t.group);
  t.group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  tnts.delete(key);
}

function igniteTntAt(bx, by, bz, fuse = 2.0, power = 5) {
  const id = uid();
  const removed = world.setBlock(bx, by, bz, B.AIR);
  const settled = world.settleColumn(bx, bz, by);
  const edits = removed ? [[bx, by, bz, B.AIR]] : [];
  edits.push(...settled);
  if (removed) {
    rebuildColumns(new Set([`${bx},${bz}`]));
    if (net.connected) net.send({ type: 'editBatch', edits });
  }
  addTnt(id, bx + 0.5, by + 0.5, bz + 0.5, net.id, fuse, power, true);
  sound.ignite();
  scheduleSave();
}

function explodeAt(x, y, z, opts = {}) {
  const power = opts.power ?? 5;
  const radius = opts.radius ?? 4.5;
  const broadcast = opts.broadcast !== false;
  const edits = [];
  const cols = new Set();
  const chainTnt = [];
  const chainCrystal = [];
  const extra = Array.isArray(opts.extraEdits) ? opts.extraEdits : [];

  const minX = Math.max(0, Math.floor(x - radius));
  const maxX = Math.min(SIZE - 1, Math.floor(x + radius));
  const minY = Math.max(1, Math.floor(y - radius));
  const maxY = Math.min(HEIGHT - 1, Math.floor(y + radius));
  const minZ = Math.max(0, Math.floor(z - radius));
  const maxZ = Math.min(SIZE - 1, Math.floor(z + radius));

  for (let by = minY; by <= maxY; by++) {
    for (let bz = minZ; bz <= maxZ; bz++) {
      for (let bx = minX; bx <= maxX; bx++) {
        const dx = bx + 0.5 - x;
        const dy = by + 0.5 - y;
        const dz = bz + 0.5 - z;
        if (dx * dx + dy * dy + dz * dz > radius * radius) continue;
        const type = world.getBlock(bx, by, bz);
        if (!type || type === B.WATER) continue;
        if (isBlastResistant(type)) continue;
        if (type === B.TNT) {
          chainTnt.push([bx, by, bz]);
          continue;
        }
        if (world.setBlock(bx, by, bz, B.AIR, true)) {
          edits.push([bx, by, bz, B.AIR]);
          cols.add(`${bx},${bz}`);
        }
      }
    }
  }
  for (const [bx, by, bz] of chainTnt) {
    world.setBlock(bx, by, bz, B.AIR, true);
    edits.push([bx, by, bz, B.AIR]);
    cols.add(`${bx},${bz}`);
  }
  for (const key of cols) {
    const [cx, cz] = key.split(',').map(Number);
    const settled = world.settleColumn(cx, cz, 1);
    for (const e of settled) edits.push(e);
  }
  if (extra.length) {
    for (const [ex, ey, ez, etype] of extra) {
      if (world.setBlock(ex, ey, ez, etype, true)) {
        edits.push([ex, ey, ez, etype]);
        cols.add(`${ex},${ez}`);
      }
    }
  }
  if (cols.size) rebuildColumns(cols);

  for (const c of [...crystals.values()]) {
    if (Math.hypot(c.x - x, c.y - y, c.z - z) <= radius && c.id !== opts.crystalId) chainCrystal.push(c.id);
  }

  addExplosionFx(x, y, z, radius);
  flashExplosion(power);
  applyExplosionDamage(x, y, z, power, radius);

  if (broadcast && net.connected) {
    const msg = { type: 'explosion', x, y, z, power, radius, edits, source: opts.source || 'tnt' };
    if (opts.crystalId) msg.crystalId = opts.crystalId;
    if (opts.tntId) msg.tntId = opts.tntId;
    net.send(msg);
  }
  scheduleSave();

  // chain reactions (each one broadcasts its own explosion)
  for (const id of chainCrystal) explodeCrystal(id, broadcast);
  for (const [bx, by, bz] of chainTnt) igniteTntAt(bx, by, bz, 0.55, 5);
  for (const t of [...tnts.values()]) {
    if (t.tick === 0 && Math.hypot(t.x - x, t.y - y, t.z - z) <= radius && t.id !== opts.tntId) {
      t.fuse = Math.min(t.fuse, 0.55);
      t.tick = 1;
    }
  }
}

function detonateAnchor(x, y, z) {
  const removed = world.setBlock(x, y, z, B.AIR, true);
  explodeAt(x + 0.5, y + 0.5, z + 0.5, {
    power: 7,
    radius: 6.5,
    source: 'anchor',
    extraEdits: removed ? [[x, y, z, B.AIR]] : [],
  });
}

function applyRemoteExplosion(msg) {
  if (msg.crystalId) removeCrystal(msg.crystalId);
  if (msg.tntId) removeTnt(msg.tntId);
  applyEditList(msg.edits);
  const x = Number(msg.x), y = Number(msg.y), z = Number(msg.z);
  const power = Number(msg.power) || 5;
  const radius = Number(msg.radius) || 4.5;
  addExplosionFx(x, y, z, radius);
  flashExplosion(power);
  applyExplosionDamage(x, y, z, power, radius);
}

// ---------- remote players ----------
const remoteGeo = {
  head: new THREE.BoxGeometry(0.5, 0.5, 0.5),
  body: new THREE.BoxGeometry(0.6, 0.72, 0.32),
  arm: new THREE.BoxGeometry(0.18, 0.7, 0.22),
  leg: new THREE.BoxGeometry(0.22, 0.7, 0.24),
};
const remotePalette = [0x3f8cff, 0xff6b6b, 0x55d68a, 0xf0c24b, 0xb07cff, 0x3fd0d4, 0xff8a3d];

function makeNameTexture(name, health) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = 'rgba(8, 14, 20, 0.72)';
  ctx.beginPath();
  ctx.roundRect?.(8, 10, 240, 44, 10);
  if (!ctx.roundRect) ctx.rect(8, 10, 240, 44);
  ctx.fill();
  ctx.font = 'bold 22px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name.slice(0, 14), 128, 25);
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#ff8a8a';
  ctx.fillText('♥'.repeat(Math.max(0, Math.min(10, Math.round(health / 2)))), 128, 44);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ensureRemote(id, name = 'Player', state = null) {
  if (id === net.id) return null;
  let rp = remotePlayers.get(id);
  if (!rp) {
    const group = new THREE.Group();
    const color = remotePalette[id % remotePalette.length];
    const bodyMat = new THREE.MeshBasicMaterial({ color });
    const skinMat = new THREE.MeshBasicMaterial({ color: 0xe2b48c });
    const legMat = new THREE.MeshBasicMaterial({ color: 0x2e4058 });
    const head = new THREE.Mesh(remoteGeo.head, skinMat);
    head.position.y = 1.46;
    const body = new THREE.Mesh(remoteGeo.body, bodyMat);
    body.position.y = 0.92;
    const armL = new THREE.Mesh(remoteGeo.arm, bodyMat);
    armL.position.set(-0.4, 0.93, 0);
    const armR = new THREE.Mesh(remoteGeo.arm, bodyMat);
    armR.position.set(0.4, 0.93, 0);
    const legL = new THREE.Mesh(remoteGeo.leg, legMat);
    legL.position.set(-0.16, 0.35, 0);
    const legR = new THREE.Mesh(remoteGeo.leg, legMat);
    legR.position.set(0.16, 0.35, 0);
    const tagTex = makeNameTexture(name, 20);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthWrite: false, fog: false }));
    tag.scale.set(2.3, 0.58, 1);
    tag.position.y = 2.25;
    group.add(head, body, armL, armR, legL, legR, tag);
    scene.add(group);
    rp = {
      id, name, group, head, body, armL, armR, legL, legR, tag, tagTex,
      x: state?.x ?? world.spawnPoint().x, y: state?.y ?? world.spawnPoint().y, z: state?.z ?? world.spawnPoint().z,
      tx: state?.x ?? world.spawnPoint().x, ty: state?.y ?? world.spawnPoint().y, tz: state?.z ?? world.spawnPoint().z,
      yaw: state?.yaw ?? 0, health: state?.health ?? 20, walk: 0,
    };
    group.position.set(rp.x, rp.y, rp.z);
    remotePlayers.set(id, rp);
  }
  if (name && name !== rp.name) {
    rp.name = name;
    updateRemoteTag(rp);
  }
  return rp;
}

function updateRemoteTag(rp) {
  const old = rp.tagTex;
  rp.tagTex = makeNameTexture(rp.name, rp.health);
  rp.tag.material.map = rp.tagTex;
  rp.tag.material.needsUpdate = true;
  if (old) old.dispose();
}

function removeRemote(id) {
  const rp = remotePlayers.get(id);
  if (!rp) return;
  scene.remove(rp.group);
  rp.tagTex.dispose();
  rp.tag.material.dispose();
  remotePlayers.delete(id);
}

function applyRemoteState(msg) {
  const st = msg.state;
  if (!st || !Number.isFinite(st.x) || !Number.isFinite(st.y) || !Number.isFinite(st.z)) return;
  const rp = ensureRemote(msg.from, st.name || 'Player', st);
  if (!rp) return;
  rp.tx = st.x; rp.ty = st.y; rp.tz = st.z;
  rp.yaw = Number(st.yaw) || 0;
  const hp = Number.isFinite(st.health) ? Math.max(0, Math.min(20, st.health)) : 20;
  if (Math.abs(hp - rp.health) >= 1) {
    rp.health = hp;
    updateRemoteTag(rp);
  }
}

function updateRemotes(dt) {
  for (const rp of remotePlayers.values()) {
    const k = 1 - Math.exp(-14 * dt);
    const beforeX = rp.x, beforeZ = rp.z;
    rp.x += (rp.tx - rp.x) * k;
    rp.y += (rp.ty - rp.y) * k;
    rp.z += (rp.tz - rp.z) * k;
    rp.group.position.set(rp.x, rp.y, rp.z);
    // shortest-angle yaw interpolation
    let diff = rp.yaw - rp.group.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    rp.group.rotation.y += diff * Math.min(1, dt * 12);
    const speed = Math.hypot(rp.x - beforeX, rp.z - beforeZ) / Math.max(dt, 0.001);
    rp.walk += dt * (4 + speed * 1.5);
    const swing = speed > 0.4 ? Math.sin(rp.walk) * 0.65 : 0;
    rp.legL.rotation.x = swing;
    rp.legR.rotation.x = -swing;
    rp.armL.rotation.x = -swing * 0.7;
    rp.armR.rotation.x = swing * 0.7;
  }
}

function pickRemotePlayer() {
  raycaster.setFromCamera({ x: 0, y: 0 }, camera);
  let best = null;
  for (const rp of remotePlayers.values()) {
    const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(rp.x, rp.y + 0.95, rp.z), new THREE.Vector3(0.85, 1.95, 0.85));
    const hit = raycaster.ray.intersectBox(box, new THREE.Vector3());
    if (!hit) continue;
    const distance = hit.distanceTo(raycaster.ray.origin);
    if (distance > 4.4) continue;
    if (!best || distance < best.distance) best = { remote: rp, distance };
  }
  return best;
}

function attackRemote(rp) {
  if (!net.connected) { showToast('Multiplayer is offline — connect to spar.'); return; }
  const dx = rp.x - player.pos.x;
  const dy = (rp.y + 1) - (player.pos.y + 1.4);
  const dz = rp.z - player.pos.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  const power = 6.8;
  net.send({ type: 'hit', target: rp.id, damage: 4, kx: (dx / len) * power, ky: 3.2, kz: (dz / len) * power });
  sound.placeBlock();
  player.xp += 0.03;
  updateHearts();
}

// ---------------------------------------------------------------- crystals/tnt/explosion ticking
function updateEntities(dt) {
  // crystals: rotate, bob, heal the local player and draw the healing beam
  for (const c of crystals.values()) {
    c.phase += dt * 1.8;
    c.core.rotation.y += dt * 1.6;
    c.core.rotation.x += dt * 0.8;
    c.glass.rotation.y -= dt * 0.6;
    c.edges.rotation.y = c.glass.rotation.y;
    c.group.position.y = c.y + Math.sin(c.phase) * 0.12;
    const dist = Math.hypot(player.pos.x - c.x, player.pos.y + 0.9 - c.y, player.pos.z - c.z);
    const inRange = dist < 8.5 && playing && player.health > 0;
    if (inRange) {
      c.healAcc += dt;
      if (c.healAcc > 0.5) {
        c.healAcc = 0;
        if (player.health < 20) {
          player.health = Math.min(20, player.health + 1.5);
          updateHearts();
        }
      }
      const target = new THREE.Vector3(player.pos.x, player.pos.y + 1.2, player.pos.z);
      const pos = c.beam.geometry.attributes.position;
      pos.setXYZ(0, c.x, c.group.position.y, c.z);
      pos.setXYZ(1, target.x, target.y, target.z);
      pos.needsUpdate = true;
      c.beam.material.opacity = 0.42 + Math.sin(c.phase * 4) * 0.15;
    } else {
      c.beam.material.opacity = 0;
    }
  }

  // primed TNT
  for (const t of [...tnts.values()]) {
    t.fuse -= dt;
    t.flash += dt;
    t.group.position.y = t.y + Math.sin(t.flash * 9) * 0.035;
    t.body.material.color.setHex(Math.sin(t.flash * 24) > 0 ? 0xffffff : 0xc93a2f);
    t.group.scale.setScalar(1 + Math.max(0, (2 - t.fuse) * 0.04));
    if (t.fuse <= 0) {
      const mine = !net.connected || t.owner === net.id;
      if (mine) {
        const { x, y, z, power, id } = t;
        removeTnt(id);
        explodeAt(x, y, z, { power, radius: power * 0.95, source: 'tnt', tntId: id });
      } else if (t.fuse < -8) {
        removeTnt(t.id);
      }
    }
  }

  // explosion sprites
  for (let i = explosionFx.length - 1; i >= 0; i--) {
    const fx = explosionFx[i];
    fx.life -= dt;
    const p = 1 - Math.max(0, fx.life) / fx.max;
    fx.sprite.scale.setScalar(1.5 + p * fx.radius * 2.7);
    fx.material.opacity = Math.max(0, (1 - p) * 0.95);
    fx.material.color.setHex(p < 0.35 ? 0xfff0c0 : p < 0.7 ? 0xffb347 : 0xff6a2a);
    if (fx.life <= 0) {
      scene.remove(fx.sprite);
      fx.material.dispose();
      explosionFx.splice(i, 1);
    }
  }
  updateRemotes(dt);
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyG' && playing && !paused) {
    // quick-crystal macro: place an End Crystal above the block you are looking at
    // (useful for CPvP practice; the normal hotbar flow still works)
  }
});

// network state handling
net.on('welcome', (msg) => {
  clearWorldEntities();
  const editList = (msg.edits || []).map(([x, y, z, type]) => [x, y, z, type]);
  if (msg.seed !== seed) {
    createWorld(msg.seed);
    applyEditList(editList);
    world.buildAll(scene, materials);
  } else if (editList.length) {
    applyEditList(editList);
  }
  for (const p of msg.players || []) {
    if (p.state) ensureRemote(p.id, p.name, p.state);
    else ensureRemote(p.id, p.name, null);
  }
  for (const c of msg.crystals || []) addCrystal(c.id, c.bx, c.by, c.bz, c.owner, false);
  seedInput.value = seed;
  setMultiplayerUI(true);
  updateSeedLabels();
  save();
  showToast(`Connected to room "${msg.room}" as #${msg.id}`);
});
net.on('state', (msg) => applyRemoteState(msg));
net.on('peerJoin', (msg) => { ensureRemote(msg.id, msg.name, null); updateMpHud(); });
net.on('peerLeave', (msg) => { removeRemote(msg.id); updateMpHud(); });
net.on('edit', (msg) => applyEditList([[msg.x, msg.y, msg.z, msg.block]]));
net.on('editBatch', (msg) => applyEditList(msg.edits));
net.on('crystalAdd', (msg) => addCrystal(msg.id, msg.bx, msg.by, msg.bz, msg.from, false));
net.on('tntAdd', (msg) => addTnt(msg.id, msg.x, msg.y, msg.z, msg.from, msg.fuse, msg.power, false));
net.on('explosion', (msg) => applyRemoteExplosion(msg));
net.on('hit', (msg) => {
  if (msg.target !== net.id) return;
  player.kb.x += Number(msg.kx) || 0;
  player.kb.z += Number(msg.kz) || 0;
  player.vel.y += Number(msg.ky) || 3;
  damagePlayer(Number(msg.damage) || 4);
});
net.on('respawn', (msg) => {
  const rp = remotePlayers.get(msg.id);
  if (rp && Number.isFinite(msg.x)) {
    rp.x = rp.tx = msg.x; rp.y = rp.ty = msg.y; rp.z = rp.tz = msg.z;
    rp.health = 20;
    updateRemoteTag(rp);
  }
});
net.on('disconnected', (msg) => {
  for (const id of [...remotePlayers.keys()]) removeRemote(id);
  setMultiplayerUI(false);
  const why = msg.reason === 'failed' ? 'Server unreachable' : 'Disconnected';
  setMpStatus(why, 'bad');
  updateMpHud();
  showToast(why + ' — returning to single player.');
});
net.on('error', (msg) => {
  setMpStatus(msg.message || 'Connection error', 'bad');
  showToast(msg.message || 'Connection error');
});

function setMpStatus(text, tone = '') {
  const el = $('mp-status');
  if (!el) return;
  el.textContent = text;
  el.dataset.tone = tone;
}

function setMultiplayerUI(connected) {
  const on = !!connected && net.connected;
  if (!MINI) {
    $('mp-connect').disabled = on;
    $('mp-local').disabled = on;
    $('mp-disconnect').classList.toggle('hidden', !on);
    seedInput.disabled = on;
    $('dice-btn').disabled = on;
    $('new-btn').disabled = on;
    $('pause-new-btn').disabled = on;
    if (on) {
      $('mp-connect').classList.add('active');
      $('mp-local').classList.remove('active');
      setMpStatus(`online · ${net.room} · #${net.id}`, 'good');
    } else {
      $('mp-connect').classList.remove('active');
      $('mp-local').classList.remove('active');
      setMpStatus('offline');
    }
  }
  updateMpHud();
}

function updateMpHud() {
  const el = $('mp-hud');
  if (!el) return;
  const online = remotePlayers.size + (net.connected ? 1 : 0);
  if (net.connected) {
    el.classList.remove('hidden');
    el.textContent = `● ${net.room} · ${online} online`;
  } else {
    el.classList.add('hidden');
  }
}

function connectMultiplayer(kind) {
  if (MINI) return;
  const room = ($('mp-room').value.trim() || 'cpvp').slice(0, 32);
  const name = ($('mp-name').value.trim() || 'Player').slice(0, 20);
  const wantSeed = (seedInput.value.trim() || seed).slice(0, 32);
  setMpStatus('connecting…');
  if (kind === 'ws') {
    const url = $('mp-url').value.trim();
    if (!/^wss?:\/\//i.test(url)) { setMpStatus('URL must start with ws:// or wss://', 'bad'); return; }
    net.connectWS(url, room, name, wantSeed);
    $('mp-connect').classList.add('active');
  } else {
    net.connectLocal(room, name, wantSeed);
    $('mp-local').classList.add('active');
  }
}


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
  totemCooldown = Math.max(0, totemCooldown - dt);
  const forward = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) - touchMove.y;
  const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + touchMove.x;
  const shiftHeld = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const water = inWaterAt(player.pos);
  const len = Math.hypot(forward, strafe);
  const moving = len > 0.01;
  const sprinting = shiftHeld && moving && !player.fly && !water;
  const speed = player.fly ? 10 : water ? 2.4 : sprinting ? 6.8 : 4.2;
  if (moving) {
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
      if (stepTimer <= 0 && player.onGround) { sound.step(); stepTimer = sprinting ? 0.27 : 0.38; }
    }
  }

  // horizontal knockback from explosions / hits
  if (Math.abs(player.kb.x) + Math.abs(player.kb.z) > 0.002) {
    const kx = player.kb.x * dt;
    const kz = player.kb.z * dt;
    player.pos.x += kx;
    if (collides(player.pos)) player.pos.x -= kx;
    player.pos.z += kz;
    if (collides(player.pos)) player.pos.z -= kz;
    const decay = Math.exp(-6.5 * dt);
    player.kb.x *= decay;
    player.kb.z *= decay;
  } else {
    player.kb.x = 0;
    player.kb.z = 0;
  }

  const targetFov = (player.fly && moving) || sprinting ? 82 : 75;
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 9);
    camera.updateProjectionMatrix();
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
            showToast(`Fall damage: ${damage}`);
            damagePlayer(damage);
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
  player.kb.set(0, 0, 0);
  player.health = 20;
  player.fallFrom = null;
  player.onGround = false;
  syncCamera();
  updateHearts();
  if (net.connected) net.send({ type: 'respawn', x: player.pos.x, y: player.pos.y, z: player.pos.z });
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
  const sunDir = new THREE.Vector3(Math.cos(angle), sunY, 0.3).normalize();
  const zenith = new THREE.Color(0x06101f).lerp(new THREE.Color(0x3f8fd8), daylight);
  const horizon = skyNight.clone().lerp(skyDay, daylight).lerp(skyDusk, dusk);
  skyDome.position.copy(camera.position);
  skyDome.material.uniforms.topColor.value.copy(zenith);
  skyDome.material.uniforms.horizonColor.value.copy(horizon);
  skyDome.material.uniforms.sunDir.value.copy(sunDir);
  skyDome.material.uniforms.glowStrength.value = 0.25 + daylight * 0.75;
  skyDome.material.uniforms.glowColor.value.setHex(daylight > 0.35 ? 0xfff0b8 : 0xffb070);
  const tint = 0.42 + daylight * 0.62;
  materials.opaque.color.setScalar(tint);
  materials.plants.color.setScalar(tint);
  materials.transparent.color.setScalar(tint);
  stars.material.opacity = (1 - daylight) * 0.9;
  sun.material.opacity = clamp(daylight * 1.4, 0, 1);
  moon.material.opacity = (1 - daylight) * 0.85;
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
  if (net.connected) { showToast('Disconnect from multiplayer first.'); return; }
  const next = randomSeed();
  seedInput.value = next;
  createWorld(next);
  showToast('New world generated.');
});
$('pause-new-btn').addEventListener('click', () => {
  if (net.connected) { showToast('Disconnect from multiplayer first.'); return; }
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

if (!MINI) {
  $('mp-connect').addEventListener('click', () => connectMultiplayer('ws'));
  $('mp-local').addEventListener('click', () => connectMultiplayer('local'));
  $('mp-disconnect').addEventListener('click', () => {
    net.disconnect(false);
    setMpStatus('offline');
    showToast('Left the room.');
  });
}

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
  flashLevel = Math.max(0, flashLevel - dt * 2.8);
  hurtLevel = Math.max(0, hurtLevel - dt * 1.9);
  shake = Math.max(0, shake - dt * 2.4);
  if (flashEl) flashEl.style.opacity = (flashLevel * 0.62).toFixed(3);
  if (hurtEl) hurtEl.style.opacity = (hurtLevel * 0.8).toFixed(3);

  if (playing && !paused && !inventoryOpen) updatePlayer(dt);
  updateEntities(dt);
  if (net.connected && playing && !paused) {
    netTimer += dt;
    if (netTimer > 0.05) {
      netTimer = 0;
      net.send({
        type: 'state',
        state: {
          name: net.name,
          x: player.pos.x, y: player.pos.y, z: player.pos.z,
          yaw: player.yaw, pitch: player.pitch,
          health: player.health, held: hotbarBlocks[selected], onGround: player.onGround,
        },
      });
    }
  }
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
  explodeAt,
  addCrystal,
  explodeCrystal,
  igniteTntAt,
  detonateAnchor,
  setBlockPhysics,
  refreshWorld: () => world.buildAll(scene, materials),
  crystals,
  tnts,
  remotePlayers,
  net,
  audio: sound,
};
