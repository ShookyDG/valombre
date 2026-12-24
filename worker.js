import { DurableObject } from 'cloudflare:workers';
import { newGame, MAX, VERSION, join, act, view } from './engine.js';

export default {
  async fetch(req, env) {
    const m = /^\/ws\/([A-Z2-9]{4})$/.exec(new URL(req.url).pathname);
    if (!m) return env.ASSETS.fetch(req);
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket attendu', { status: 426 });
    return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
  },
};

// Une salle = un objet durable. L'état est enregistré après chaque action.
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => { this.G = await ctx.storage.get('G') || null; if (this.G && this.G.v !== VERSION) this.G = null; }); // une partie d'une ancienne version ne peut pas reprendre
  }
  async fetch(req) {
    const u = new URL(req.url), id = (u.searchParams.get('id') || '').slice(0, 40), code = u.pathname.slice(-4);
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server); server.serializeAttachment({ id });
    if (!this.G && u.searchParams.get('new') === '1') this.G = newGame(code);
    if (!this.G) { server.send(JSON.stringify({ err: 'Cette partie n’existe pas ou plus.', fatal: 1 })); server.close(4004, 'absente'); }
    else { const p = this.who(server); if (p) p.on = true; await this.sync(); }
    return new Response(null, { status: 101, webSocket: client });
  }
  who(ws) { const { id } = ws.deserializeAttachment() || {}; return id && this.G ? this.G.players.find(p => p.id === id) : null; }
  async webSocketMessage(ws, raw) {
    if (!this.G || typeof raw !== 'string' || raw.length > 500) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return ws.send('{"pong":1}');
    if (m.t === 'join') {
      const { id } = ws.deserializeAttachment() || {};
      if (!id || !join(this.G, id, m.name)) return ws.send(JSON.stringify({ err: this.G.phase !== 'lobby' ? 'La partie a déjà commencé.' : this.G.players.length >= MAX ? `La compagnie est complète (${MAX}).` : 'Entrez un nom.' }));
      this.G.ev = [];
    } else act(this.G, this.who(ws), m);
    await this.sync();
  }
  async webSocketClose(ws) { await this.gone(ws); }
  async webSocketError(ws) { await this.gone(ws); }
  async gone(ws) {
    const p = this.who(ws); if (!p) return;
    p.on = this.ctx.getWebSockets().some(w => w !== ws && w.readyState === 1 && this.who(w) === p);
    this.G.ev = []; await this.sync();
  }
  async sync() {
    await this.ctx.storage.put('G', this.G);
    await this.ctx.storage.setAlarm(Date.now() + 7 * 864e5);
    for (const w of this.ctx.getWebSockets()) try { w.send(JSON.stringify(view(this.G, this.who(w)))); } catch {}
  }
  async alarm() { // salle oubliée depuis 7 jours
    for (const w of this.ctx.getWebSockets()) try { w.close(1000, 'fin'); } catch {}
    this.G = null; await this.ctx.storage.deleteAll();
  }
}
