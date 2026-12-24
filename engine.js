// Règles du jeu, sans réseau : tout passe par act(G, joueur, message).
import { HEROES, CARDS, RELICS, FOES, ZONES, EVENTS, ELEM, DIFF, DECK_MIN, DECK_MAX, card, target } from '../public/data.js';
import { makeItem, stat, price, resale } from '../public/loot.js';
const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)];
const shuf = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STEPS = 6, SCALE = [.55, .8, 1, 1.17, 1.27, 1.38], MOB = [1, 1.05, 1.15, 1.25, 1.4, 1.55]; // dégâts ennemis selon le nombre de joueurs
const ZHP = [1, 1.4, 1.9], ZDMG = [1, 1.17, 1.38]; // montée en puissance de contrée en contrée
const HPS = [.72, 1, 1.3, 1.5, 1.6, 1.7], CROWD = [1, 1, 1, 1.2, 1.45, 1.75]; // PV des groupes : jamais plus de 5 ennemis à l’écran
export const MAX = 6, VERSION = 3, BAG = 8;
// Ennemis « hors du commun » : plus coriaces, meilleur butin
const AFX = { fer: { armor: 2 }, vent: {}, rage: { str: 2 }, ronces: { thorns: 2 }, colosse: {} };
let E = null; // élément de la carte en train d'être jouée
export const newGame = code => ({ v: VERSION, code, phase: 'lobby', zones: 3, diff: 1, zone: 0, step: 0, tide: 'hi', turn: 0, uid: 1, players: [], foes: [], opts: [], log: [], ev: [], evn: 0 });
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
  p = { id, n: G.uid++, name, hero: free, aff: HEROES[free].e, on: true };
  G.players.push(p); return p;
}
function start(G) {
  G.phase = 'route'; G.zone = 0; G.step = 0; G.log = [];
  for (const p of G.players) {
    const h = HEROES[p.hero], kit = ELEM[p.aff].kit, base = [...h.deck]; base.splice(base.indexOf('frappe'), 1, kit[0]); base.splice(base.indexOf('garde'), 1, kit[1]);
    Object.assign(p, { hp: h.hp, max: h.hp, gold: 30, relics: [], deck: base.map(k => mk(G, k)), stash: [], bag: [], eq: {}, hand: [], draw: [], disc: [], oxy: 0, blk: 0, st: {}, done: false });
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
  if (k === 'shop') { G.phase = 'shop'; for (const p of G.players) p.offer = { cards: offer(p, 5, [55, 35, 10]).map(c => ({ ...c, cost: [0, 25, 45, 80][CARDS[c.k].r] + R(11) })), items: [0, 1].map(() => { const it = makeItem(G.uid++, [35, 45, 17, 3], G.zone); return { it, cost: price(it) }; }), relic: newRelic(p), rcost: 90, up: 50 }; }
}
// Trois sources : les cartes du héros, celles de son élément, puis toutes les autres. w = poids des raretés 1, 2, 3
function offer(p, n, w = [72, 24, 4]) {
  const all = Object.keys(CARDS).filter(k => !CARDS[k].s && !CARDS[k].junk && k !== 'frappe' && k !== 'garde' && (!CARDS[k].h || CARDS[k].h === p.hero)), out = [];
  for (let t = 0; out.length < n && t < 300; t++) {
    let x = Math.random() * (w[0] + w[1] + w[2]), q = 1; while ((x -= w[q - 1]) > 0 && q < 3) q++;
    const z = Math.random(), l = all.filter(k => CARDS[k].r === q && (z < .42 ? CARDS[k].h : z < .78 ? CARDS[k].e === p.aff : !CARDS[k].h)); if (!l.length) continue;
    const k = pick(l); if (!out.some(c => c.k === k)) out.push({ k, u: Math.random() < .08 ? 1 : 0 });
  }
  return out;
}
const learn = (G, p, k, u) => (p.deck.length < DECK_MAX ? p.deck : p.stash).push(mk(G, k, u));
function equip(G, p, it) {
  const o = p.eq[it.s]; p.bag = p.bag.filter(b => b !== it); if (o) p.bag.push(o);
  p.eq[it.s] = it; p.max += (it.st.pv || 0) - (o ? o.st.pv || 0 : 0); p.hp = Math.min(p.hp, p.max);
}
function drop(G, p, w) {
  const it = makeItem(G.uid++, w, G.zone); p.bag.push(it); say(G, `${p.name} trouve : ${it.n}`);
  if (!p.eq[it.s]) equip(G, p, it); else if (p.bag.length > BAG) { const v = [...p.bag].sort((a, b) => a.r - b.r)[0]; p.bag = p.bag.filter(b => b !== v); p.gold += resale(v); }
  return it;
}
const newRelic = p => { const l = Object.keys(RELICS).filter(k => !p.relics.includes(k)); return l.length ? pick(l) : null; };
function giveRelic(G, p, k) { if (!k) return; p.relics.push(k); if (RELICS[k].max) { p.max += RELICS[k].max; p.hp += RELICS[k].max; } say(G, `${p.name} trouve : ${RELICS[k].n}`); }

function fight(G, k) {
  const Z = ZONES[G.zone], n = G.players.length; let l;
  if (k === 'boss') l = [Z.boss]; else if (k === 'elite') l = [pick(Z.elites)];
  else { const c = Math.min(5, Math.max(1, Math.round(n * 1.4) + (G.step === 0 ? -1 : R(2)))); l = Array.from({ length: c }, () => pick(Z.foes)); }
  const D = DIFF[G.diff];
  G.foes = l.map(f => {
    const d = FOES[f], big = d.boss || d.elite, m = big ? 1 + .9 * (n - 1) : CROWD[n - 1], x = !d.boss && Math.random() < (d.elite ? D.x / 2 : D.x) ? pick(Object.keys(AFX)) : null, hp = Math.round(d.hp * HPS[n - 1] * D.hp * ZHP[G.zone] * (x === 'colosse' ? 1.4 : 1) * m * (.95 + Math.random() * .1));
    return { i: G.uid++, f, hp, max: hp, blk: 0, st: { thorns: d.thorns || 0, armor: d.armor || 0 }, e: d.e, x, s: R(d.p.length), rage: false };
  });
  for (const f of G.foes) if (f.x) for (const [k, v] of Object.entries(AFX[f.x])) add(f, k, v);
  G.luck = 1 + .5 * G.foes.filter(f => f.x).length;
  G.phase = 'combat'; G.turn = 0; G.tide = 'lo';
  for (const p of G.players) { if (p.hp <= 0) p.hp = 1; Object.assign(p, { st: {}, blk: 0, hand: [], disc: [], draw: shuf(p.deck.map(c => ({ ...c }))) }); }
  say(G, k === 'boss' ? `${FOES[l[0]].n} se dresse devant vous !` : 'Des ombres approchent…');
  turn(G);
}
function turn(G) {
  G.turn++; G.tide = G.tide === 'hi' ? 'lo' : 'hi'; G.ev.push({ k: 'turn', tide: G.tide });
  if (G.turn >= 10) { if (G.turn === 10) say(G, 'Le combat s’éternise : les ennemis s’acharnent !'); G.foes.forEach(f => { if (f.hp > 0) { add(f, 'str', G.turn >= 20 ? 5 : 2); ev(G, 'f', f, '+ force', 'rage'); } }); }
  G.foes.forEach(f => plan(G, f));
  live(G).forEach(p => { p.blk = stat(p, 'gar'); p.st.dodge = 0; p.cnt = 0; p.el = {}; p.shuf = false; if (p.st.armor) p.st.armor--; });
  for (const p of live(G)) {
    p.done = false; p.oxy = 3; drawN(G, p, 5 + (p.st.swift || 0) + (p.st.pw_draw || 0) + (G.turn === 1 ? stat(p, 'vit') : 0)); p.st.swift = 0;
    for (const r of p.relics) { const d = RELICS[r]; if (G.turn === 1 && d.start) run(G, p, d.start); if (d[G.tide]) run(G, p, d[G.tide]); }
    if (p.st.pw_str) run(G, p, [['str', p.st.pw_str]]); if (p.st.pw_blk) run(G, p, [['blk', p.st.pw_blk]]);
    if (p.st.pw_armor) run(G, p, [['armor', p.st.pw_armor]]); if (p.st.pw_regen) run(G, p, [['healAll', p.st.pw_regen]]); if (p.st.pw_burn) run(G, p, [['burnAll', p.st.pw_burn]]);
    if (p.st.pw_song) run(G, p, [['blkAll', p.st.pw_song]]);
    if (p.st.pw_zap) run(G, p, [['zap', p.st.pw_zap]]); if (p.st.pw_brine) run(G, p, [['brineAll', p.st.pw_brine]]);
  }
  over(G);
}
function plan(G, f) {
  if (f.x === 'vent') f.st.dodge = 1;
  if (f.rage && FOES[f.f].shift) f.e = pick(Object.keys(ELEM).filter(e => e !== f.e));
  const d = FOES[f.f], l = f.rage && d.q ? d.q : d.p; f.plan = l[f.s % l.length].map(([o, n, x = 1]) => o === 'atk' ? [o, Math.max(1, Math.round(n * SCALE[G.players.length - 1] * DIFF[G.diff].dmg * ZDMG[G.zone] * (d.boss || d.elite ? 1 : MOB[G.players.length - 1]))), x] : [o, n, x]); f.s++;
  f.tgt = d.boss || d.elite ? 'all' : (pick(live(G)) || {}).n;
}
// Un seul mélange de la défausse par tour : pas de boucle infinie.
function drawN(G, p, n) {
  while (n-- > 0 && p.hand.length < 10) { if (!p.draw.length && !p.shuf) { p.draw = shuf(p.disc); p.disc = []; p.shuf = true; } if (!p.draw.length) break; p.hand.push(p.draw.pop()); }
}
export const amount = (base, a, b) => Math.max(0, Math.floor((base + (a.st.str || 0) + (b ? b.st.mark || 0 : 0)) * (a.st.weak ? .75 : 1)));
function hitFoe(G, p, f, n, raw) {
  if (f.hp <= 0) return; let tag = '';
  if (!raw) {
    if (f.st.dodge > 0) { f.st.dodge--; ev(G, 'f', f, 'Esquive', 'dodge'); return; }
    n = amount(n + stat(p, 'atk') + (E ? stat(p, E) : 0), p, f);
    if (E && ELEM[f.e].weak === E) { n = Math.floor(n * 1.5); tag = ' !'; } else if (E && E === f.e) n = Math.floor(n * .75);
    if (Math.random() * 100 < stat(p, 'crit')) { n = Math.floor(n * 1.5); tag = ' !!'; }
    n = Math.max(n ? 1 : 0, n - (f.st.armor || 0));
  }
  const b = Math.min(f.blk, n); f.blk -= b; f.hp -= n - b; ev(G, 'f', f, n - b ? '−' + (n - b) + tag : 'Paré', n - b ? 'hit' : 'par'); if (E && !raw) G.ev.at(-1).e = E;
  if (!raw && f.st.thorns) lose(G, p, f.st.thorns); if (f.hp <= 0) dead(G, f, 'est vaincu.'); else rage(G, f);
}
function dead(G, f, t) { f.hp = 0; ev(G, 'f', f, '', 'die'); say(G, `${FOES[f.f].n} ${t}`); }
// Attaque d'un monstre : esquive, puis résistance, puis garde.
function struck(G, p, n) {
  if (p.hp <= 0) return true;
  const rush = G.turn >= 10; // acharnement : l'esquive ne suffit plus
  if (!rush && p.st.dodge > 0) { p.st.dodge--; ev(G, 'p', p, 'Esquive', 'dodge'); return true; }
  if (!rush && Math.random() * 100 < stat(p, 'esq')) { ev(G, 'p', p, 'Esquive', 'dodge'); return true; }
  lose(G, p, Math.max(1, n - (p.st.armor || 0) - stat(p, 'res')));
}
function rage(G, f) { const d = FOES[f.f]; if (d.q && !f.rage && f.hp <= f.max / 2) { f.rage = true; f.s = 0; say(G, d.say); ev(G, 'f', f, 'Enragé !', 'rage'); } }
function lose(G, p, n) { if (p.hp <= 0) return; const b = Math.min(p.blk, n); p.blk -= b; p.hp = Math.max(0, p.hp - (n - b)); ev(G, 'p', p, n - b ? '−' + (n - b) : 'Paré', n - b ? 'hit' : 'par'); if (!p.hp) { p.done = true; p.hand = []; say(G, `${p.name} est hors de combat.`); } }
const heal = (G, p, n) => { if (p.hp > 0) { p.hp = Math.min(p.max, p.hp + n); ev(G, 'p', p, '+' + n, 'heal'); } };
const add = (o, k, n) => { o.st[k] = (o.st[k] || 0) + n; };
const reset = o => { o.st.weak = 0; o.st.burn = 0; };
function run(G, p, fx, f, a) {
  const bo = E ? stat(p, E) : 0;
  const foes = () => G.foes.filter(f => f.hp > 0);
  for (const [o, n, x = 1] of fx) switch (o) {
    case 'dmg': for (let i = 0; i < x; i++) if (f && p.hp > 0) hitFoe(G, p, f, n); break;
    case 'dmgAll': for (let i = 0; i < x; i++) for (const f of foes()) if (p.hp > 0) hitFoe(G, p, f, n); break;
    case 'zap': foes().forEach(f => hitFoe(G, p, f, n, true)); break;
    case 'dmgBlk': hitFoe(G, p, f, p.blk); break;
    case 'blk': p.blk += n + bo; ev(G, 'p', p, '+' + (n + bo), 'blk'); break;
    case 'blkAlly': a.blk += n + bo; ev(G, 'p', a, '+' + (n + bo), 'blk'); break;
    case 'blkAll': live(G).forEach(a => { a.blk += n + bo; ev(G, 'p', a, '+' + (n + bo), 'blk'); }); break;
    case 'healAlly': heal(G, a, n + bo); break;
    case 'heal': heal(G, p, n + bo); break;
    case 'healAll': live(G).forEach(a => heal(G, a, n + bo)); break;
    case 'draw': drawN(G, p, n); break;
    case 'drawAlly': drawN(G, a, n); ev(G, 'p', a, '', 'buff'); break;
    case 'oxyAlly': a.oxy += n; ev(G, 'p', a, '', 'buff'); break;
    case 'oxy': p.oxy += n; break;
    case 'ignite': hitFoe(G, p, f, (f.st.burn || 0) * n); break;
    case 'quake': { const q = Math.floor(p.blk / 2); foes().forEach(f => { if (p.hp > 0) hitFoe(G, p, f, q); }); break; }
    case 'flurry': hitFoe(G, p, f, n * (p.cnt || 1)); break;
    case 'cleanse': reset(a); ev(G, 'p', a, '', 'heal'); break;
    case 'cleanseAll': live(G).forEach(reset); break;
    case 'regen': case 'armor': case 'dodge': add(p, o, n); ev(G, 'p', p, '', o); break;
    case 'regenAlly': case 'armorAlly': case 'dodgeAlly': case 'strAlly': add(a, o.slice(0, -4), n); ev(G, 'p', a, '', o.slice(0, -4)); break;
    case 'regenAll': case 'armorAll': case 'dodgeAll': case 'strAll': live(G).forEach(a => { add(a, o.slice(0, -3), n); ev(G, 'p', a, '', o.slice(0, -3)); }); break;
    case 'mark': case 'brine': case 'burn': case 'weak': add(f, o, n); ev(G, 'f', f, '', o); break;
    case 'markAll': case 'brineAll': case 'burnAll': case 'weakAll': foes().forEach(f => { add(f, o.slice(0, -3), n); ev(G, 'f', f, '', o.slice(0, -3)); }); break;
    case 'brineX': f.st.brine = (f.st.brine || 0) * n; break;
    case 'hurt': if (p.hp <= 0) break; p.hp = Math.max(1, p.hp - n); ev(G, 'p', p, '−' + n, 'hit'); break;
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
    p.gold += g; p.st = {}; p.blk = 0; p.hand = []; p.done = false; p.offer = { gold: g, cards: offer(p, boss ? 4 : 3, boss ? [0, 60, 40] : elite ? [30, 55, 15] : undefined), re: 15 };
    if (boss || elite || Math.random() < .4 * (G.luck || 1)) p.offer.loot = drop(G, p, boss ? [0, 0, 65, 35] : elite ? [0, 60, 32, 8] : [58, 32, 9, 1]);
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
    if (f.st.burn) { const n = f.st.burn; f.hp -= n; if (f.hp < 0) f.hp = 0; ev(G, 'f', f, '−' + n, 'burn'); f.st.burn = Math.max(0, n - 2); if (!f.hp) { dead(G, f, 'part en fumée.'); continue; } rage(G, f); }
    if (f.st.brine) { const n = f.st.brine; f.hp = Math.max(0, f.hp - n); ev(G, 'f', f, '−' + n, 'poison'); f.st.brine = Math.floor(n / 2); if (!f.hp) { dead(G, f, 'succombe au poison.'); continue; } rage(G, f); }
    let ts = f.tgt === 'all' ? live(G) : live(G).filter(p => p.n === f.tgt); if (!ts.length) ts = live(G).slice(0, 1);
    if (f.plan.some(i => i[0] === 'atk')) ev(G, 'f', f, '', 'atk');
    for (const [o, n, x = 1] of f.plan) {
      if (o === 'atk') for (const p of ts) for (let i = 0; i < x; i++) { if (p.hp <= 0 || f.hp <= 0) break; if (!struck(G, p, amount(n, f)) && p.st.thorns) hitFoe(G, p, f, p.st.thorns, true); }
      if (o === 'blk') { f.blk += n; ev(G, 'f', f, '+' + n, 'blk'); } if (o === 'str') { add(f, 'str', n); ev(G, 'f', f, '+' + n + ' force', 'rage'); } if (o === 'heal' && f.hp > 0 && G.turn < 10) { f.hp = Math.min(f.max, f.hp + n); ev(G, 'f', f, '+' + n, 'heal'); }
      if (o === 'weak') ts.forEach(p => { p.st.weak = Math.min(4, (p.st.weak || 0) + n + 1); }); if (o === 'vase') ts.forEach(p => { for (let i = 0; i < n; i++) p.disc.push(mk(G, 'vase')); });
      if (o === 'burn') ts.forEach(p => { add(p, 'burn', n); ev(G, 'p', p, '', 'burn'); }); if (o === 'armor' || o === 'dodge') { add(f, o, n); if (o === 'armor') f.st.armor = Math.min(4, f.st.armor); ev(G, 'f', f, '', o); }
      if (o === 'tide') G.tide = G.tide === 'hi' ? 'lo' : 'hi';
    }
    if (f.st.weak) f.st.weak--; if (f.st.mark) f.st.mark = Math.floor(f.st.mark / 2);
  }
  for (const p of live(G)) {
    if (p.st.weak) p.st.weak--;
    if (p.st.burn) { const n = p.st.burn--; p.hp = Math.max(0, p.hp - n); ev(G, 'p', p, '−' + n, 'burn'); if (!p.hp) { p.done = true; p.hand = []; say(G, `${p.name} est hors de combat.`); continue; } }
    if (p.st.regen) heal(G, p, p.st.regen--);
  }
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
    case 'hero': if (p && G.phase === 'lobby' && Object.hasOwn(HEROES, m.h) && !G.players.some(q => q.hero === m.h)) { p.hero = m.h; p.aff = HEROES[m.h].e; } break;
    case 'aff': if (p && G.phase === 'lobby' && Object.hasOwn(ELEM, m.e)) p.aff = m.e; break;
    case 'diff': if (G.phase === 'lobby' && [0, 1, 2].includes(m.n)) G.diff = m.n; break;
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
      say(G, `${p.name} : ${d.n}`); G.ev.push({ k: 'card', name: p.name, c: c.k, u: c.u }); E = d.e || null; p.cnt = (p.cnt || 0) + 1; run(G, p, d.fx, f, a); if (d[td]) run(G, p, d[td], f, a);
      if (E && p.hp > 0) { // Résonance : deux cartes du même élément dans le tour
        const e = E; E = null; p.el[e] = (p.el[e] || 0) + 1;
        if (p.el[e] === 2) { G.ev.push({ k: 'reso', e }); run(G, p, { feu: [['burnAll', 2]], eau: [['healAll', 2]], terre: [['blkAll', 3]], air: [['draw', 1]] }[e]); }
      }
      E = null;
      if (!d.x) p.disc.push(c); advance(G); break;
    }
    case 'end': if (p && G.phase === 'combat' && !p.done) { p.done = true; advance(G); } break;
    case 'undo': if (p && G.phase === 'combat' && p.done && p.hp > 0) p.done = false; break;
    case 'take': if (p && G.phase === 'reward' && !p.done) { const o = p.offer.cards[m.x]; if (o) learn(G, p, o.k, o.u); p.done = true; advance(G); } break;
    case 'reroll': if (p && G.phase === 'reward' && !p.done && p.gold >= p.offer.re) { p.gold -= p.offer.re; p.offer.re *= 2; p.offer.cards = offer(p, p.offer.cards.length, G.node === 'boss' ? [0, 60, 40] : G.node === 'elite' ? [30, 55, 15] : undefined); } break;
    case 'move': { // deck <-> réserve, hors combat
      if (!p || !p.stash || ['combat', 'lobby', 'win', 'lose'].includes(G.phase)) break; const q = p.stash.find(c => c.i === m.c);
      if (c0 && p.deck.length > DECK_MIN) { p.deck.splice(p.deck.indexOf(c0), 1); p.stash.push(c0); } else if (q && p.deck.length < DECK_MAX) { p.stash.splice(p.stash.indexOf(q), 1); p.deck.push(q); } break;
    }
    case 'equip': case 'sell': {
      if (!p || !p.bag || ['combat', 'lobby', 'win', 'lose'].includes(G.phase)) break; const it = p.bag.find(b => b.i === m.i); if (!it) break;
      if (m.t === 'equip') equip(G, p, it); else { p.bag = p.bag.filter(b => b !== it); p.gold += resale(it); } break;
    }
    case 'rest': if (p && G.phase === 'camp' && !p.done) { p.hp = Math.min(p.max, p.hp + Math.ceil(p.max * .35)); p.done = true; advance(G); } break;
    case 'up': if (p && G.phase === 'camp' && !p.done && c0 && !c0.u) { c0.u = 1; p.done = true; advance(G); } break;
    case 'event': {
      const o = p && G.phase === 'epave' && !p.done && EVENTS[G.event].o[m.x]; if (!o) break;
      if (o.max) { p.max += o.max; p.hp = Math.min(p.max, p.hp + Math.max(0, o.max)); } if (o.hp) p.hp = Math.max(1, Math.min(p.max, p.hp + o.hp)); if (o.gold) p.gold += o.gold;
      if (o.relic) giveRelic(G, p, newRelic(p));
      for (let i = 0; i < (o.up || 0); i++) { const l = p.deck.filter(c => !c.u); if (l.length) { const c = pick(l); c.u = 1; say(G, `${p.name} améliore : ${CARDS[c.k].n}`); } }
      if (o.card) { const c = offer(p, 1, [0, 80, 20])[0]; if (c) { learn(G, p, c.k, c.u); say(G, `${p.name} apprend : ${CARDS[c.k].n}`); } }
      if (o.loot) drop(G, p, [0, 70, 25, 5]);
      p.done = true; advance(G); break;
    }
    case 'buy': {
      if (!p || G.phase !== 'shop' || p.done) break; const s = p.offer;
      if (m.w === 'card' && s.cards[m.x] && p.gold >= s.cards[m.x].cost) { const o = s.cards.splice(m.x, 1)[0]; p.gold -= o.cost; learn(G, p, o.k, o.u); }
      if (m.w === 'item' && s.items[m.x] && p.gold >= s.items[m.x].cost && p.bag.length < BAG) { const o = s.items.splice(m.x, 1)[0]; p.gold -= o.cost; if (p.eq[o.it.s]) p.bag.push(o.it); else equip(G, p, o.it); }
      if (m.w === 'relic' && s.relic && p.gold >= s.rcost) { p.gold -= s.rcost; giveRelic(G, p, s.relic); s.relic = null; }
      if (m.w === 'up' && s.up && p.gold >= s.up && c0 && !c0.u) { p.gold -= s.up; s.up = 0; c0.u = 1; }
      break;
    }
    case 'done': if (p && G.phase === 'shop' && !p.done) { p.done = true; advance(G); } break;
  }
  if (G.ev.length) G.evn++; if (G.ev.length > 160) G.ev.length = 160;
}
// Ce que voit chaque écran : jamais les identifiants secrets ni la main des autres.
export function view(G, me) {
  const pub = p => ({ n: p.n, name: p.name, hero: p.hero, aff: p.aff, eq: p.eq || {}, on: p.on, hp: p.hp, max: p.max, blk: p.blk, st: p.st, oxy: p.oxy, done: p.done, vote: p.vote, gold: p.gold, relics: p.relics, hand: p.hand ? p.hand.length : 0 });
  const { code, phase, zones, diff, zone, step, tide, turn, opts, event, ev, evn, node } = G;
  return { code, phase, zones, diff, zone, step, steps: STEPS, tide, turn, opts, event, ev, evn, node, log: G.log.slice(-6), foes: G.foes, players: G.players.map(pub),
    me: me ? { ...pub(me), hand: me.hand || [], deck: me.deck || [], stash: me.stash || [], bag: me.bag || [], el: me.el || {}, cnt: me.cnt || 0, draw: (me.draw || []).length, disc: (me.disc || []).length, offer: me.offer } : null };
}
