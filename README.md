# DeltaCraft

**A Minecraft-like voxel sandbox with CPvP training — as a website and as a Delta Chat mini app.**

[![Website](https://img.shields.io/badge/website-play-74c05a?style=flat-square)](https://amazingcodera.github.io/deltacraft/)
[![Delta Chat](https://img.shields.io/badge/Delta_Chat-.xdc-34d399?style=flat-square)](https://github.com/AmazingCoderA/deltacraft/releases/latest)
[![license](https://img.shields.io/github/license/AmazingCoderA/deltacraft?style=flat-square)](LICENSE)

![DeltaCraft CPvP](docs/screenshot.png)

## v3: CPvP update

- **Crystals:** End Crystals place on obsidian/bedrock, rotate and glow, heal you within 8 blocks with a visible beam, and explode when hit (radius 6.5, strong damage + knockback). Explosions chain nearby crystals.
- **TNT:** left-click a TNT block to ignite it (2 s fuse). Explosions carve craters, knock you back, hurt, flash and shake the camera, and chain other TNT/crystals. Obsidian, bedrock and anchors survive.
- **Respawn Anchor:** place it, right-click with Glowstone to charge it, then right-click the charged anchor to detonate it. Breaking a charged anchor also blows it up.
- **Totem of Undying:** keep one in the hotbar; lethal damage pops it, restores health to 12 and gives a 30 s cooldown.
- **Block physics:** sand and gravel fall when unsupported — by hand, by TNT or by crystal explosions.
- **Sprint:** hold `Shift` while moving on the ground for 6.8 blocks/s with an FOV kick and faster steps; in fly mode `Shift` descends.
- **Better visuals:** gradient sky dome with sun glow, day/night palette, additive crystal halos and beams, explosion sprites, flash/shake, hurt vignette, 3D avatars with name/health tags.
- **Multiplayer CPvP:** rooms over WebSocket or `BroadcastChannel` (two tabs, no server). Synced players, health, block edits, explosions, crystals, TNT, anchors and melee hits.

![Mini app](docs/mini.png)

## Two builds

| | **Website / PWA** | **Delta Chat mini app (.xdc)** |
| --- | --- | --- |
| World | **128 × 128**, 5 biomes, caves, ores, ruins | **64 × 64**, lighter generator |
| Blocks | **37 blocks + 2 items**, inventory (`E`) | fixed 9-slot CPvP hotbar |
| Multiplayer | WebSocket + local tabs | — (webxdc has no network) |
| Controls | mouse + keyboard, touch fallback | touch + keyboard |
| Build | `dist/index.html` | `dist-xdc/deltacraft-mini.xdc` |

- **Play:** https://amazingcodera.github.io/deltacraft/
- **Mini app:** download `deltacraft-mini.xdc` from [Releases](https://github.com/AmazingCoderA/deltacraft/releases/latest), send it to a Delta Chat chat and press **Start**.

## Controls

| Action | Desktop | Touch |
| --- | --- | --- |
| Move | `W A S D` | left joystick |
| Sprint | `Shift` while moving | — |
| Look | mouse (pointer lock) | drag |
| Jump / hold jump | `Space` (hold) | ▲ (hold) |
| Fly toggle | `F` | — |
| Break / hit crystal / attack player | left mouse | ⛏ |
| Place / charge anchor / detonate anchor | right mouse | ▣ |
| Hotbar | `1–9`, wheel | tap slot |
| Inventory (website) | `E` | ▦ |
| Pause | `Esc` | ☰ |

Hotbar defaults are CPvP-ready: Obsidian, End Crystal, Respawn Anchor, Glowstone, TNT, Totem of Undying, Stone, Oak Planks, Bricks. Everything else (spruce, birch, sandstone, ores, bookshelf, furnace, glowstone, pumpkin, melon, cactus, etc.) is in the `E` inventory.

## Multiplayer / CPvP training

The website has a **Multiplayer · CPvP** panel on the start screen.

**Local tabs (no server):** open the site in two tabs, set the same room code, click **Local tabs** in both. Works over `BroadcastChannel`; perfect for testing CPvP on one computer.

**WebSocket (LAN / internet):**

```bash
npm install
npm run server          # ws://0.0.0.0:8787 (PORT=... to change)
```

Put `ws://127.0.0.1:8787` (or `ws://<your-LAN-ip>:8787`) in the server field, the same room code and different nicknames, click **Connect** in both clients, then **Play**. The first player's seed becomes the room seed; the server keeps block edits and crystals for late joiners and relays state, explosions, TNT, hits and respawns.

For the HTTPS GitHub Pages site use a `wss://` endpoint (deploy `server/` behind TLS/Reverse Proxy, or on any Node host). The server trusts clients — it is a training relay, not an anti-cheat authority.

## Features

- Seeded 128×128 world: plains, forest, desert, snowy taiga, mountains; caves, coal/iron/gold/diamond ores, oak/birch/spruce trees, cacti, pumpkins, melons, flowers, tall grass, clay, mossy ruins with bookshelf/crafting table/furnace/glowstone.
- 37 placeable blocks, inventory, glass, water and ice.
- Health, fall damage, regeneration, XP bar, respawn, totem.
- TNT/crystal/anchor explosions with block destruction (blast-resistant obsidian, bedrock, anchors), knockback, hurt feedback, chain reactions and falling sand/gravel.
- Day/night cycle, moving clouds, sun/moon/stars, gradient sky, fog, water tint.
- Saves seed, edits, position, hotbar, settings and XP to `localStorage`.
- Touch controls in both builds; PWA installable website.
- All textures are generated procedurally at runtime; Three.js is bundled. No external requests, no Mojang assets.

## Development

```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm run server       # multiplayer relay on :8787
npm run build        # website → dist/index.html
npm run build:mini   # Delta Chat build → dist-mini/index.html
npm run build:all
npm run xdc          # → dist-xdc/deltacraft-mini.xdc
python scripts/make-icons.py
```

`vite.config.js` sets `__MINI__ = false`, `vite.config.mini.js` sets `__MINI__ = true`. The same `src/` code adjusts world size, hotbar, inventory and multiplayer UI at build time. `src/net.js` is the transport (WebSocket + BroadcastChannel); `server/server.mjs` is the relay.

## Project layout

```text
index.html               app shell + UI (menu, HUD, inventory, multiplayer)
src/main.js              player, input, CPvP, explosions, sky, saves, net handlers
src/world.js             blocks, biomes, caves, ores, trees, ruins, meshing, sand physics
src/textures.js          procedural pixel-art atlas
src/net.js               WebSocket / BroadcastChannel transport
src/style.css            UI, HUD, inventory, touch, multiplayer panel
server/server.mjs        multiplayer relay (rooms, edits, crystals)
mini/manifest.toml       webxdc manifest
scripts/build-xdc.mjs    .xdc packer
scripts/make-icons.py    icon generator
docs/                    built website for GitHub Pages + screenshots
v1/                      frozen first version (80×80, 9 blocks) + build
```

## v1

The first working version is preserved untouched in [`v1/`](v1/): 80×80 world, 9 hotbar blocks, no biomes/inventory/CPvP. Its build is in `v1/dist/index.html`.

## License

MIT. DeltaCraft is an original fan-made voxel sandbox; not affiliated with Mojang or Microsoft. No Minecraft assets are used.
