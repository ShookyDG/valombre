// Règles du jeu, sans réseau : tout passe par act(G, joueur, message).
import { HEROES, CARDS, RELICS, FOES, ZONES, EVENTS, card, target } from '../public/data.js';
const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STEPS = 6, SCALE = [.68, .74, .88, .98, 1.12, 1.18], MOB = [1, 1, 1, 1, 1.15, 1.3]; // dégâts ennemis selon le nombre de joueurs
const HPS = [.85, .9, .95, 1, 1, 1], CROWD = [1, 1, 1, 1.2, 1.45, 1.75]; // PV des groupes : jamais plus de 5 ennemis à l’écran
export const MAX = 6;
export const newGame = code => ({ code, phase: 'lobby', zones: 3, zone: 0, step: 0, tide: 'hi', turn: 0, uid: 1, players: [], foes: [], opts: [], log: [], ev: [], evn: 0 });
const mk = (G, k, u = 0) => ({ k, u, i: G.uid++ });
const live = G => G.players.filter(p => p.hp > 0);
const say = (G, t) => { G.log.push(t); if (G.log.length > 30) G.log.shift(); };
// Chaque événement devient une animation à l’écran. h = PV restants.
const ev = (G, side, o, t, k) => G.ev.push({ side, id: side === 'f' ? o.i : o.n, t, k, h: o.hp });
const clean = s => String(s || '').replace(/[^\p{L}\p{N} .'’-]/gu, '').trim().slice(0, 14);

export function join(G, id, name) {
  let p = G.players.find(p => p.id === id);
  if (p) return p;
  if (G.phase !== 'lobby') return null;
  if (G.players.length >= MAX) return null;
  name = clean(name); if (!name) return null;
  const free = Object.keys(HEROES).find(h => !G.players.some(p => p.hero === h));
  p = { id, n: G.uid++, name, hero: free, on: true };
  G.players.push(p); return p;
}
function start(G) {
  G.phase = 'route'; G.zone = 0; G.step = 0; G.log = [];
  for (const p of G.players) {
    const h = HEROES[p.hero];
    Object.assign(p, { hp: h.hp, max: h.hp, gold: 30, relics: [], deck: h.deck.map(k => mk(G, k)), hand: [], draw: [], disc: [], oxy: 0, blk: 0, st: {}, done: false });
  }
  say(G, 'La compagnie prête serment et prend la route.'); route(G);
}
function route(G) {
  G.phase = 'route'; G.foes = []; G.players.forEach(p => { p.vote = null; p.done = false; p.offer = null; });
  if (G.step === 0) G.opts = ['combat'];
  else if (G.step === STEPS) G.opts = ['boss'];
  else if (G.step === STEPS - 1) G.opts = ['camp', 'shop'];
  else {
    const o = ['combat', 'epave']; if (G.step >= 2) o.push('elite', 'camp', 'shop');
    G.opts = ['combat', ...shuf(o.filter(x => x !== 'combat'))].slice(0, G.step >= 2 ? 3 : 2);
  }
}
function enter(G, k) {
  G.node = k; G.players.forEach(p => { p.done = false; p.vote = null; });
  if (k === 'combat' || k === 'elite' || k === 'boss') return fight(G, k);
  if (k === 'epave') { G.event = R(EVENTS.length); G.phase = 'epave'; }
  if (k === 'camp') G.phase = 'camp';
  if (k === 'shop') { G.phase = 'shop'; for (const p of G.players) p.offer = { cards: offer(p, 4).map(c => ({ ...c, cost: 25 + R(16) })), relic: newRelic(p), rcost: 75, rm: 40 }; }
}
function offer(p, n) {
  const own = Object.keys(CARDS).filter(k => CARDS[k].h === p.hero && !CARDS[k].s), com = Object.keys(CARDS).filter(k => !CARDS[k].h && !CARDS[k].junk && k !== 'frappe' && k !== 'garde'), out = [];
  while (out.length < n) { const k = pick(Math.random() < .75 ? own : com); if (!out.some(c => c.k === k)) out.push({ k, u: Math.random() < .12 ? 1 : 0 }); }
  return out;
}
const newRelic = p => { const l = Object.keys(RELICS).filter(k => !p.relics.includes(k)); return l.length ? pick(l) : null; };
function giveRelic(G, p, k) { if (!k) return; p.relics.push(k); if (RELICS[k].max) { p.max += RELICS[k].max; p.hp += RELICS[k].max; } say(G, `${p.name} trouve : ${RELICS[k].n}`); }

function fight(G, k) {
  const Z = ZONES[G.zone], n = G.players.length; let l;
  if (k === 'boss') l = [Z.boss]; else if (k === 'elite') l = [pick(Z.elites)];
  else { const c = Math.min(5, Math.max(1, Math.round(n * 1.4) + (G.step === 0 ? -1 : R(2)))); l = Array.from({ length: c }, () => pick(Z.foes)); }
  G.foes = l.map(f => {
    const d = FOES[f], big = d.boss || d.elite, m = big ? 1 + .9 * (n - 1) : CROWD[n - 1], hp = Math.round(d.hp * HPS[n - 1] * m * (.95 + Math.random() * .1));
    return { i: G.uid++, f, hp, max: hp, blk: 0, st: { thorns: d.thorns || 0 }, s: R(d.p.length), rage: false };
  });
  G.phase = 'combat'; G.turn = 0; G.tide = 'lo';
  for (const p of G.players) { if (p.hp <= 0) p.hp = 1; Object.assign(p, { st: {}, blk: 0, hand: [], disc: [], draw: shuf(p.deck.map(c => ({ ...c }))) }); }
  say(G, k === 'boss' ? `${FOES[l[0]].n} se dresse devant vous !` : 'Des ombres approchent…');
  turn(G);
}
function turn(G) {
  G.turn++; G.tide = G.tide === 'hi' ? 'lo' : 'hi'; G.ev.push({ k: 'turn', tide: G.tide });
  G.foes.forEach(f => plan(G, f));
  live(G).forEach(p => { p.blk = 0; });
  for (const p of live(G)) {
    p.done = false; p.oxy = 3; drawN(G, p, 5);
    for (const r of p.relics) { const d = RELICS[r]; if (G.turn === 1 && d.start) run(G, p, d.start); if (d[G.tide]) run(G, p, d[G.tide]); }
    if (p.st.pw_str) run(G, p, [['str', p.st.pw_str]]); if (p.st.pw_blk) run(G, p, [['blk', p.st.pw_blk]]);
    if (p.st.pw_song) run(G, p, [['blkAll', p.st.pw_song]]);
    if (p.st.pw_zap) run(G, p, [['zap', p.st.pw_zap]]); if (p.st.pw_brine) run(G, p, [['brineAll', p.st.pw_brine]]);
  }
  over(G);
}
function plan(G, f) {
  const d = FOES[f.f], l = f.rage && d.q ? d.q : d.p; f.plan = l[f.s % l.length].map(([o, n, x = 1]) => o === 'atk' ? [o, Math.max(1, Math.round(n * SCALE[G.players.length - 1] * (d.boss || d.elite ? 1 : MOB[G.players.length - 1]))), x] : [o, n, x]); f.s++;
  f.tgt = d.boss || d.elite ? 'all' : (pick(live(G)) || {}).n;
}
function drawN(G, p, n) {
  while (n-- > 0 && p.hand.length < 10) { if (!p.draw.length) { p.draw = shuf(p.disc); p.disc = []; } if (!p.draw.length) break; p.hand.push(p.draw.pop()); }
}
export const amount = (base, a, b) => Math.max(0, Math.floor((base + (a.st.str || 0) + (b ? b.st.mark || 0 : 0)) * (a.st.weak ? .75 : 1)));
function hitFoe(G, p, f, n, raw) {
  if (f.hp <= 0) return; if (!raw) n = amount(n, p, f);
  const b = Math.min(f.blk, n); f.blk -= b; f.hp -= n - b; ev(G, 'f', f, n - b ? '−' + (n - b) : 'Paré', n - b ? 'hit' : 'par');
  if (!raw && f.st.thorns) lose(G, p, f.st.thorns); if (f.hp <= 0) { f.hp = 0; ev(G, 'f', f, '', 'die'); say(G, `${FOES[f.f].n} est vaincu.`); } else rage(G, f);
}
function rage(G, f) { const d = FOES[f.f]; if (d.q && !f.rage && f.hp <= f.max / 2) { f.rage = true; f.s = 0; say(G, d.say); ev(G, 'f', f, 'Enragé !', 'rage'); } }
function lose(G, p, n) { if (p.hp <= 0) return; const b = Math.min(p.blk, n); p.blk -= b; p.hp = Math.max(0, p.hp - (n - b)); ev(G, 'p', p, n - b ? '−' + (n - b) : 'Paré', n - b ? 'hit' : 'par'); if (!p.hp) { p.done = true; p.hand = []; say(G, `${p.name} est hors de combat.`); } }
const heal = (G, p, n) => { if (p.hp > 0) { p.hp = Math.min(p.max, p.hp + n); ev(G, 'p', p, '+' + n, 'heal'); } };
const add = (o, k, n) => { o.st[k] = (o.st[k] || 0) + n; };
function run(G, p, fx, f, a) {
  const foes = () => G.foes.filter(f => f.hp > 0);
  for (const [o, n, x = 1] of fx) switch (o) {
    case 'dmg': for (let i = 0; i < x; i++) if (f && p.hp > 0) hitFoe(G, p, f, n); break;
    case 'dmgAll': for (let i = 0; i < x; i++) for (const f of foes()) if (p.hp > 0) hitFoe(G, p, f, n); break;
    case 'zap': foes().forEach(f => hitFoe(G, p, f, n, true)); break;
    case 'dmgBlk': hitFoe(G, p, f, p.blk); break;
    case 'blk': p.blk += n; ev(G, 'p', p, '+' + n, 'blk'); break;
    case 'blkAlly': a.blk += n; ev(G, 'p', a, '+' + n, 'blk'); break;
    case 'blkAll': live(G).forEach(a => { a.blk += n; ev(G, 'p', a, '+' + n, 'blk'); }); break;
    case 'healAlly': heal(G, a, n); break;
    case 'healAll': live(G).forEach(a => heal(G, a, n)); break;
    case 'draw': drawN(G, p, n); break;
    case 'drawAlly': drawN(G, a, n); ev(G, 'p', a, '', 'buff'); break;
    case 'oxyAlly': a.oxy += n; ev(G, 'p', a, '', 'buff'); break;
    case 'oxy': p.oxy += n; break;
    case 'strAll': live(G).forEach(a => add(a, 'str', n)); break;
    case 'mark': case 'brine': case 'weak': add(f, o, n); ev(G, 'f', f, '', o); break;
    case 'markAll': case 'brineAll': case 'weakAll': foes().forEach(f => { add(f, o.slice(0, -3), n); ev(G, 'f', f, '', o.slice(0, -3)); }); break;
    case 'brineX': f.st.brine = (f.st.brine || 0) * n; break;
    case 'hurt': p.hp = Math.max(1, p.hp - n); ev(G, 'p', p, '−' + n, 'hit'); break;
    case 'tide': G.tide = G.tide === 'hi' ? 'lo' : 'hi'; say(G, 'Le ciel bascule !'); break;
    default: add(p, o, n); // str, thorns, pouvoirs
  }
}
function over(G) {
  if (!live(G).length) { G.phase = 'lose'; say(G, 'Le Serment est rompu.'); return true; }
  if (G.foes.some(f => f.hp > 0)) return false;
  const boss = G.node === 'boss', elite = G.node === 'elite'; G.foes = [];
  for (const p of G.players) {
    if (p.hp <= 0) p.hp = Math.ceil(p.max * .3);
    if (boss) p.hp = Math.min(p.max, p.hp + Math.ceil(p.max * .6));
    let g = (boss ? 60 : elite ? 35 : 15) + R(8);
    for (const r of p.relics) { const d = RELICS[r]; if (d.win) p.hp = Math.min(p.max, p.hp + d.win); if (d.gold) g += d.gold; }
    p.gold += g; p.st = {}; p.blk = 0; p.hand = []; p.done = false; p.offer = { gold: g, cards: offer(p, 3) };
    if (boss || elite) { const k = newRelic(p); giveRelic(G, p, k); p.offer.relic = k; }
  }
  if (boss && G.zone + 1 >= G.zones) { G.phase = 'win'; say(G, 'La Vouivre est tombée. Valombre respire.'); } else G.phase = 'reward';
  return true;
}
function foesAct(G) {
  G.ev.push({ k: 'foes' });
  for (const p of live(G)) { p.disc.push(...p.hand); p.hand = []; }
  for (const f of G.foes) {
    if (f.hp <= 0) continue;
    f.blk = 0;
    if (f.st.brine) { const n = f.st.brine; f.hp = Math.max(0, f.hp - n); ev(G, 'f', f, '−' + n, 'poison'); f.st.brine = Math.floor(n / 2); if (!f.hp) { ev(G, 'f', f, '', 'die'); say(G, `${FOES[f.f].n} succombe au poison.`); continue; } rage(G, f); }
    let ts = f.tgt === 'all' ? live(G) : live(G).filter(p => p.n === f.tgt); if (!ts.length) ts = live(G).slice(0, 1);
    if (f.plan.some(i => i[0] === 'atk')) ev(G, 'f', f, '', 'atk');
    for (const [o, n, x = 1] of f.plan) {
      if (o === 'atk') for (const p of ts) for (let i = 0; i < x; i++) { if (p.hp <= 0 || f.hp <= 0) break; lose(G, p, amount(n, f)); if (p.st.thorns) hitFoe(G, p, f, p.st.thorns, true); }
      if (o === 'blk') { f.blk += n; ev(G, 'f', f, '+' + n, 'blk'); } if (o === 'str') { add(f, 'str', n); ev(G, 'f', f, '+' + n + ' force', 'rage'); } if (o === 'heal' && f.hp > 0) { f.hp = Math.min(f.max, f.hp + n); ev(G, 'f', f, '+' + n, 'heal'); }
      if (o === 'weak') ts.forEach(p => add(p, 'weak', n + 1)); if (o === 'vase') ts.forEach(p => { for (let i = 0; i < n; i++) p.disc.push(mk(G, 'vase')); });
      if (o === 'tide') G.tide = G.tide === 'hi' ? 'lo' : 'hi';
    }
    if (f.st.weak) f.st.weak--; if (f.st.mark) f.st.mark = Math.floor(f.st.mark / 2);
  }
  G.players.forEach(p => { if (p.st.weak) p.st.weak--; });
  if (!over(G)) turn(G);
}
function next(G) { G.step++; if (G.step > STEPS) { G.step = 0; G.zone++; } route(G); }
function advance(G) {
  if (G.phase === 'combat') { if (!over(G) && live(G).every(p => p.done)) foesAct(G); return; }
  if (!G.players.length || !G.players.every(p => p.done)) return;
  if (G.phase === 'route') { const v = G.players.map(p => p.vote).filter(x => x); enter(G, v.length ? pick(v.filter(k => v.filter(z => z === k).length === Math.max(...v.map(q => v.filter(z => z === q).length)))) : G.opts[0]); }
  else if (['reward', 'camp', 'epave', 'shop'].includes(G.phase)) next(G);
}
export function act(G, p, m) {
  G.ev = []; const c0 = p && Array.isArray(p.deck) ? p.deck.find(c => c.i === m.c) : null;
  switch (m.t) {
    case 'hero': if (p && G.phase === 'lobby' && Object.hasOwn(HEROES, m.h) && !G.players.some(q => q.hero === m.h)) p.hero = m.h; break;
    case 'zones': if (G.phase === 'lobby' && [1, 2, 3].includes(m.n)) G.zones = m.n; break;
    case 'start': if (G.phase === 'lobby' && G.players.length) start(G); break;
    case 'again': if (G.phase === 'win' || G.phase === 'lose') { G.phase = 'lobby'; G.foes = []; } break;
    case 'leave': if (p && G.phase === 'lobby') G.players = G.players.filter(q => q !== p); break;
    case 'skip': { const q = G.players.find(q => q.n === m.n); if (q && !q.on && !q.done) { q.done = true; advance(G); } break; }
    case 'vote': if (p && G.phase === 'route' && G.opts.includes(m.k)) { p.vote = m.k; p.done = true; advance(G); } break;
    case 'play': {
      if (!p || G.phase !== 'combat' || p.done || p.hp <= 0) break;
      const x = p.hand.findIndex(c => c.i === m.c); if (x < 0) break;
      const c = p.hand[x], d = card(c.k, c.u), t = target(d); if (d.c > p.oxy) break;
      const f = t === 'foe' ? G.foes.find(f => f.i === m.to && f.hp > 0) : null, a = t === 'ally' ? live(G).find(q => q.n === m.to) : null;
      if ((t === 'foe' && !f) || (t === 'ally' && !a)) break;
      p.oxy -= d.c; p.hand.splice(x, 1); const td = G.tide;
      say(G, `${p.name} : ${d.n}`); G.ev.push({ k: 'card', name: p.name, c: c.k, u: c.u }); run(G, p, d.fx, f, a); if (d[td]) run(G, p, d[td], f, a);
      if (!d.x) p.disc.push(c); advance(G); break;
    }
    case 'end': if (p && G.phase === 'combat' && !p.done) { p.done = true; advance(G); } break;
    case 'undo': if (p && G.phase === 'combat' && p.done && p.hp > 0) p.done = false; break;
    case 'take': if (p && G.phase === 'reward' && !p.done) { const o = p.offer.cards[m.x]; if (o) p.deck.push(mk(G, o.k, o.u)); p.done = true; advance(G); } break;
    case 'rest': if (p && G.phase === 'camp' && !p.done) { p.hp = Math.min(p.max, p.hp + Math.ceil(p.max * .35)); p.done = true; advance(G); } break;
    case 'up': if (p && G.phase === 'camp' && !p.done && c0 && !c0.u) { c0.u = 1; p.done = true; advance(G); } break;
    case 'event': {
      const o = p && G.phase === 'epave' && !p.done && EVENTS[G.event].o[m.x]; if (!o) break;
      if (o.max) { p.max += o.max; p.hp = Math.min(p.max, p.hp + Math.max(0, o.max)); } if (o.hp) p.hp = Math.max(1, Math.min(p.max, p.hp + o.hp)); if (o.gold) p.gold += o.gold;
      if (o.relic) giveRelic(G, p, newRelic(p));
      for (let i = 0; i < (o.up || 0); i++) { const l = p.deck.filter(c => !c.u); if (l.length) { const c = pick(l); c.u = 1; say(G, `${p.name} améliore : ${CARDS[c.k].n}`); } }
      if (o.rm) { const x = p.deck.findIndex(c => c.k === o.rm); if (x >= 0) p.deck.splice(x, 1); }
      p.done = true; advance(G); break;
    }
    case 'buy': {
      if (!p || G.phase !== 'shop' || p.done) break; const s = p.offer;
      if (m.w === 'card' && s.cards[m.x] && p.gold >= s.cards[m.x].cost) { const o = s.cards.splice(m.x, 1)[0]; p.gold -= o.cost; p.deck.push(mk(G, o.k, o.u)); }
      if (m.w === 'relic' && s.relic && p.gold >= s.rcost) { p.gold -= s.rcost; giveRelic(G, p, s.relic); s.relic = null; }
      if (m.w === 'rm' && s.rm && p.gold >= s.rm && c0 && p.deck.length > 5) { p.gold -= s.rm; s.rm = 0; p.deck.splice(p.deck.indexOf(c0), 1); }
      break;
    }
    case 'done': if (p && G.phase === 'shop' && !p.done) { p.done = true; advance(G); } break;
  }
  if (G.ev.length) G.evn++; if (G.ev.length > 160) G.ev.length = 160;
}
// Ce que voit chaque écran : jamais les identifiants secrets ni la main des autres.
export function view(G, me) {
  const pub = p => ({ n: p.n, name: p.name, hero: p.hero, on: p.on, hp: p.hp, max: p.max, blk: p.blk, st: p.st, oxy: p.oxy, done: p.done, vote: p.vote, gold: p.gold, relics: p.relics, hand: p.hand ? p.hand.length : 0 });
  const { code, phase, zones, zone, step, tide, turn, opts, event, ev, evn, node } = G;
  return { code, phase, zones, zone, step, steps: STEPS, tide, turn, opts, event, ev, evn, node, log: G.log.slice(-6), foes: G.foes, players: G.players.map(pub),
    me: me ? { ...pub(me), hand: me.hand || [], deck: me.deck || [], draw: (me.draw || []).length, disc: (me.disc || []).length, offer: me.offer } : null };
}
