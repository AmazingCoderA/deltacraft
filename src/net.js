// Multiplayer transport: WebSocket relay (server/server.mjs) or BroadcastChannel
// between tabs of the same browser. The rest of the game only sees events.
export class Net {
  constructor() {
    this.handlers = new Map();
    this.mode = 'off';
    this.connected = false;
    this.id = 0;
    this.room = '';
    this.name = '';
    this.seed = '';
    this.ws = null;
    this.bc = null;
    this.localReady = false;
    this.localTimer = null;
    this.manualClose = false;
  }

  on(type, fn) {
    if (!this.handlers.has(type)) this.handlers.set(type, []);
    this.handlers.get(type).push(fn);
  }

  emit(type, data) {
    const list = this.handlers.get(type);
    if (list) for (const fn of list) fn(data);
  }

  disconnect(silent = true) {
    this.manualClose = true;
    if (this.localTimer) clearTimeout(this.localTimer);
    this.localTimer = null;
    if (this.ws) {
      try { this.ws.close(); } catch { /* noop */ }
    }
    if (this.bc) {
      try { this.bc.postMessage({ type: 'leave', from: this.id }); this.bc.close(); } catch { /* noop */ }
    }
    const was = this.connected;
    this.mode = 'off';
    this.connected = false;
    this.ws = null;
    this.bc = null;
    this.id = 0;
    this.localReady = false;
    this.seed = '';
    if (was && !silent) this.emit('disconnected', { reason: 'left' });
  }

  connectWS(url, room, name, seed) {
    this.disconnect(true);
    this.manualClose = false;
    this.mode = 'ws';
    this.room = room;
    this.name = name;
    this.seed = seed;
    let ws;
    try {
      ws = new WebSocket(url);
    } catch {
      this.mode = 'off';
      this.emit('error', { message: 'Invalid WebSocket URL' });
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', room, name, seed }));
    };
    ws.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      if (!msg || !msg.type) return;
      if (msg.type === 'welcome') {
        this.id = msg.id;
        this.seed = msg.seed;
        this.connected = true;
        this.emit('welcome', msg);
        return;
      }
      this.emit(msg.type, msg);
    };
    ws.onerror = () => {
      if (!this.connected) this.emit('error', { message: 'Could not connect to server' });
    };
    ws.onclose = () => {
      const was = this.connected;
      this.connected = false;
      this.ws = null;
      if (!this.manualClose) this.emit('disconnected', { reason: was ? 'closed' : 'failed' });
      this.mode = 'off';
    };
  }

  connectLocal(room, name, seed) {
    this.disconnect(true);
    if (typeof BroadcastChannel === 'undefined') {
      this.emit('error', { message: 'BroadcastChannel is not supported here' });
      return;
    }
    this.manualClose = false;
    this.mode = 'local';
    this.room = room;
    this.name = name;
    this.seed = seed;
    this.id = Math.floor(Math.random() * 1e9) + 1;
    this.localReady = false;
    try {
      this.bc = new BroadcastChannel('deltacraft-room-' + room);
    } catch {
      this.mode = 'off';
      this.emit('error', { message: 'Could not open local room' });
      return;
    }
    this.bc.onmessage = (event) => {
      const msg = event.data;
      if (!msg || msg.from === this.id) return;
      this._localMessage(msg);
    };
    this.bc.postMessage({ type: 'joinReq', from: this.id, name });
    this.localTimer = setTimeout(() => {
      if (this.localReady) return;
      this.localReady = true;
      this.connected = true;
      this.emit('welcome', { id: this.id, room, seed: this.seed, players: [], edits: [], crystals: [] });
    }, 450);
  }

  _localMessage(msg) {
    if (msg.type === 'joinReq') {
      if (this.localReady) this.bc.postMessage({ type: 'roomInfo', from: this.id, seed: this.seed });
      return;
    }
    if (msg.type === 'roomInfo' && !this.localReady) {
      if (this.localTimer) clearTimeout(this.localTimer);
      this.localReady = true;
      this.seed = msg.seed;
      this.connected = true;
      this.emit('welcome', { id: this.id, room: this.room, seed: this.seed, players: [], edits: [], crystals: [] });
      return;
    }
    if (msg.type === 'leave') {
      this.emit('peerLeave', { id: msg.from });
      return;
    }
    if (!this.localReady) return;
    this.emit(msg.type, msg);
  }

  send(msg) {
    if (!this.connected) return;
    const payload = { ...msg, from: this.id };
    if (this.mode === 'ws') {
      if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(payload));
    } else if (this.mode === 'local' && this.bc) {
      try { this.bc.postMessage(payload); } catch { /* noop */ }
    }
  }
}
