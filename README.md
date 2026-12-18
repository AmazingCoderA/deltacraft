# DeltaCraft

**A Minecraft-like voxel sandbox in a single HTML file — as a website and as a Delta Chat mini app.**

[![Website](https://img.shields.io/badge/website-play-74c05a?style=flat-square)](https://amazingcodera.github.io/deltacraft/)
[![Delta Chat](https://img.shields.io/badge/Delta_Chat-.xdc-34d399?style=flat-square)](https://github.com/AmazingCoderA/deltacraft/releases/latest)
[![license](https://img.shields.io/github/license/AmazingCoderA/deltacraft?style=flat-square)](LICENSE)

![DeltaCraft website](docs/screenshot.png)

## Two versions

| | **Website / PWA** | **Delta Chat mini app (.xdc)** |
| --- | --- | --- |
| World | **128 × 128**, biomes, caves, ores, ruins | **64 × 64**, lighter version of the same generator |
| Blocks | **37 blocks** + inventory (`E`) | fixed 9-slot hotbar |
| Controls | mouse + keyboard, touch fallback | touch controls + keyboard |
| Build | `dist/index.html` | `dist-xdc/deltacraft-mini.xdc` |

- **Play online:** https://amazingcodera.github.io/deltacraft/
- **Mini app:** download `deltacraft-mini.xdc` from [Releases](https://github.com/AmazingCoderA/deltacraft/releases/latest), send it to a Delta Chat chat and press **Start**.

The mini app is intentionally smaller: no inventory overlay, 64×64 world, 9 blocks. It still has biomes, trees, water, ruins, jumping and block editing.

![DeltaCraft mini app](docs/mini.png)

## Features

- **Voxel world** generated from a seed (type any seed on the start screen).
- **Biomes:** plains, forest, desert, snowy taiga, mountains; frozen water in cold biomes.
- **Terrain features:** caves, coal / iron / gold / diamond ores, oak / birch / spruce trees, cacti, pumpkins, melons, flowers, tall grass, clay; mossy cobblestone ruins with bookshelves, a crafting table, a furnace and glowstone.
- **37 placeable blocks** in the full version — open the inventory with `E` and click a block to put it into the selected hotbar slot.
- **Hold jump:** keep `Space` (or the touch jump button) pressed and the character keeps jumping automatically.
- **Mining and building:** left click breaks, right click places, wheel / `1–9` selects a hotbar slot.
- **Flight:** `F` toggles fly mode; `Space` / `Shift` go up and down.
- **Survival touches:** hearts, fall damage, respawn, slow regeneration, XP bar.
- **Living sky:** moving clouds, sun, moon, stars, day/night cycle, fog; water tint when submerged.
- **Saves:** world edits, position, hotbar, seed and settings are stored in `localStorage`; "New world" generates a fresh seed.
- **Touch controls:** virtual joystick, drag to look, jump/break/place/inventory buttons, touch pause.
- **Zero external requests:** Three.js and all assets are bundled; textures are generated procedurally at runtime (no Mojang assets).

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | `W A S D` | left joystick |
| Look | mouse (pointer lock) | drag on the world |
| Jump / hold jump | `Space` (hold) | ▲ button (hold) |
| Sprint | `Shift` | — |
| Fly toggle | `F` | — |
| Break block | left mouse | ⛏ |
| Place block | right mouse | ▣ |
| Hotbar | `1–9`, wheel | tap a slot |
| Inventory (website only) | `E` | ▦ |
| Pause | `Esc` | ☰ |

## Development

Requires Node.js 20+.

```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm run build        # website → dist/index.html (single file)
npm run build:mini   # Delta Chat build → dist-mini/index.html
npm run build:all
npm run xdc          # after build:mini → dist-xdc/deltacraft-mini.xdc
```

Icons are regenerated with `python scripts/make-icons.py` (Pillow).

### How the two builds share code

`vite.config.js` sets `__MINI__ = false`, `vite.config.mini.js` sets `__MINI__ = true`. The same `src/` code adjusts world size, fog, hotbar and inventory visibility at build time. Both builds are single-file HTML — no server is needed.

## Project layout

```text
index.html               app shell + UI
src/main.js              player, input, block interaction, UI, sky, saves
src/world.js             blocks, biomes, caves, trees, ruins, meshing
src/textures.js          procedural pixel-art texture atlas
src/style.css            menu, HUD, hotbar, inventory, touch controls
public/                  PWA icons + manifest
mini/manifest.toml       webxdc manifest
scripts/build-xdc.mjs    .xdc packer (ZIP + Deflate)
scripts/make-icons.py    icon generator
docs/                    built website for GitHub Pages + screenshots
v1/                      frozen first version (80×80, 9 blocks) with its build
```

## v1

The first working version is preserved untouched in [`v1/`](v1/): 80×80 world, 9 hotbar blocks, no biomes/inventory. Its single-file build is in `v1/dist/index.html`.

## License

MIT. DeltaCraft is an original fan-made voxel sandbox; it is not affiliated with Mojang or Microsoft. No Minecraft assets are used.
