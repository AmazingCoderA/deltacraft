// DeltaCraft multiplayer relay: rooms, player state, block edits, crystals.
// Run with: npm run server   (default port 8787, override with PORT=...)
import http from 'node:http';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 8787);
const rooms = new Map();
let nextId = 1;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' });
  res.end('DeltaCraft multiplayer server is running. Connect over WebSocket.\n');
});

const wss = new WebSocketServer({ server });

function send(ws, message) {
  if (ws.readyState === 1) ws.send(JSON.stringify(message));
}

function broadcast(room, message, exceptId = null) {
  for (const player of room.players.values()) {
    if (player.id !== exceptId) send(player.ws, message);
  }
}

function leave(ws) {
  const meta = ws.meta;
  if (!meta || !meta.room) return;
  const room = rooms.get(meta.room);
  if (!room) return;
  room.players.delete(meta.id);
  broadcast(room, { type: 'peerLeave', id: meta.id });
  if (room.players.size === 0) {
    room.emptyAt = Date.now();
  }
}

function keyOf(x, y, z) {
  return `${x},${y},${z}`;
}

function storeEdits(room, edits) {
  if (!Array.isArray(edits)) return;
  for (const e of edits) {
    if (!Array.isArray(e) || e.length !== 4) continue;
    const [x, y, z, type] = e.map(Number);
    if ([x, y, z, type].some((n) => !Number.isFinite(n))) continue;
    room.edits.set(keyOf(x, y, z), type);
  }
}

wss.on('connection', (ws) => {
  ws.meta = { id: nextId++, room: null, name: 'Player' };

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg.type !== 'string') return;

    if (msg.type === 'join') {
      const roomId = String(msg.room || 'lobby').trim().slice(0, 32) || 'lobby';
      const name = String(msg.name || 'Player').trim().slice(0, 20) || 'Player';
      let room = rooms.get(roomId);
      if (!room) {
        room = {
          seed: String(msg.seed || 'deltacraft').slice(0, 32),
          players: new Map(),
          edits: new Map(),
          crystals: new Map(),
        };
        rooms.set(roomId, room);
      }
      room.emptyAt = 0;
      ws.meta.room = roomId;
      ws.meta.name = name;
      const id = ws.meta.id;
      room.players.set(id, { id, name, ws, state: null });
      const players = [...room.players.values()]
        .filter((p) => p.id !== id)
        .map((p) => ({ id: p.id, name: p.name, state: p.state }));
      const edits = [...room.edits.entries()].map(([key, type]) => {
        const [x, y, z] = key.split(',').map(Number);
        return [x, y, z, type];
      });
      send(ws, {
        type: 'welcome',
        id,
        room: roomId,
        seed: room.seed,
        players,
        edits,
        crystals: [...room.crystals.values()],
      });
      broadcast(room, { type: 'peerJoin', id, name }, id);
      return;
    }

    const meta = ws.meta;
    if (!meta.room) return;
    const room = rooms.get(meta.room);
    if (!room) return;
    const id = meta.id;

    switch (msg.type) {
      case 'state': {
        const p = room.players.get(id);
        if (p) p.state = msg.state;
        broadcast(room, { type: 'state', from: id, state: msg.state }, id);
        break;
      }
      case 'edit': {
        const { x, y, z, block } = msg;
        if (![x, y, z, block].every(Number.isFinite)) return;
        room.edits.set(keyOf(x, y, z), block);
        broadcast(room, { type: 'edit', from: id, x, y, z, block }, id);
        break;
      }
      case 'editBatch': {
        storeEdits(room, msg.edits);
        broadcast(room, { type: 'editBatch', from: id, edits: msg.edits }, id);
        break;
      }
      case 'explosion': {
        storeEdits(room, msg.edits);
        if (msg.crystalId != null) room.crystals.delete(String(msg.crystalId));
        broadcast(room, { ...msg, from: id }, id);
        break;
      }
      case 'crystalAdd': {
        if (msg.id == null) return;
        const c = { id: String(msg.id), bx: msg.bx, by: msg.by, bz: msg.bz, owner: id };
        if (![c.bx, c.by, c.bz].every(Number.isFinite)) return;
        room.crystals.set(c.id, c);
        broadcast(room, { type: 'crystalAdd', from: id, ...c }, id);
        break;
      }
      case 'tntAdd': {
        broadcast(room, { ...msg, from: id }, id);
        break;
      }
      case 'hit': {
        broadcast(room, { ...msg, from: id }, id);
        break;
      }
      case 'respawn': {
        broadcast(room, { ...msg, from: id }, id);
        break;
      }
      default:
        break;
    }
  });

  ws.on('close', () => leave(ws));
  ws.on('error', () => leave(ws));
});

setInterval(() => {
  const now = Date.now();
  for (const [id, room] of rooms) {
    if (room.players.size === 0 && room.emptyAt && now - room.emptyAt > 60 * 60 * 1000) rooms.delete(id);
  }
}, 10 * 60 * 1000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`DeltaCraft server listening on ws://0.0.0.0:${PORT}`);
});
