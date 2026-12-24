// Joue des parties entières avec des robots simples : détecte blocages et déséquilibres.
// Usage : node test/sim.js [parties par équipe]
import { newGame, join, act, view } from '../src/engine.js';
import { HEROES, CARDS, ELEM, DIFF, DECK_MIN, card, target } from '../public/data.js';
import { stat } from '../public/loot.js';
const N = +process.argv[2] || 60, hs = Object.keys(HEROES);
const worth = it => it ? it.r * 3 + Object.values(it.st).reduce((a, b) => a + Math.min(b, 6), 0) : 0;
function tidy(G, p) { // équipe le meilleur objet, met les cartes de base en réserve
  for (const it of [...p.bag]) act(G, p, worth(it) > worth(p.eq[it.s]) ? { t: 'equip', i: it.i } : { t: 'sell', i: it.i });
  while (p.deck.length > DECK_MIN + 2) { const c = p.deck.find(c => !c.u && (c.k === 'frappe' || c.k === 'garde')); if (!c) break; act(G, p, { t: 'move', c: c.i }); }
}
function bot(G, p) {
  const m = o => act(G, p, o);
  if (G.phase !== 'combat') tidy(G, p);
  if (G.phase === 'route') return m({ t: 'vote', k: p.hp < p.max * .5 && G.opts.includes('camp') ? 'camp' : p.hp > p.max * .8 && G.opts.includes('elite') ? 'elite' : G.opts[0] });
  if (G.phase === 'reward') { const v = p.offer.cards.map((c, i) => [CARDS[c.k].r * 2 + (CARDS[c.k].e === p.aff ? 1 : 0), i]).sort((a, b) => b[0] - a[0]); return m({ t: 'take', x: p.deck.length < 18 ? v[0][1] : -1 }); }
  if (G.phase === 'camp') { const c = p.deck.find(c => !c.u && c.k !== 'garde' && c.k !== 'frappe'); return m(p.hp < p.max * .65 || !c ? { t: 'rest' } : { t: 'up', c: c.i }); }
  if (G.phase === 'epave') return m({ t: 'event', x: Math.floor(Math.random() * 3) });
  if (G.phase === 'shop') { m({ t: 'buy', w: 'relic' }); m({ t: 'buy', w: 'item', x: 0 }); const c = p.deck.find(c => !c.u); if (c) m({ t: 'buy', w: 'up', c: c.i }); m({ t: 'buy', w: 'card', x: 0 }); return m({ t: 'done' }); }
  let inc = 0; for (const f of G.foes) if (f.hp > 0 && (f.tgt === 'all' || f.tgt === p.n)) for (const [o, n, x = 1] of f.plan) if (o === 'atk') inc += (n + (f.st.str || 0)) * x;
  const foes = G.foes.filter(f => f.hp > 0).sort((a, b) => a.hp - b.hp), al = G.players.filter(q => q.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0], hurt = 1 - al.hp / al.max;
  const best = d => foes.find(f => d.e && ELEM[f.e].weak === d.e) || foes[0];
  const sc = c => {
    const d = card(c.k, c.u); if (d.c > p.oxy || d.junk) return -1; let s = 1; const f = best(d), k = d.e && ELEM[f.e].weak === d.e ? 1.5 : d.e === f.e ? .75 : 1, b = (p.st.str || 0) + stat(p, 'atk') + (d.e ? stat(p, d.e) : 0);
    for (const [o, n, x = 1] of [...d.fx, ...(d[G.tide] || [])]) {
      if (o === 'dmg') s += (n + b) * x * k; else if (o === 'dmgAll') s += (n + b) * x * foes.length * k; else if (o === 'dmgBlk') s += p.blk; else if (o === 'quake') s += p.blk / 2 * foes.length; else if (o === 'flurry') s += n * ((p.cnt || 0) + 1); else if (o === 'ignite') s += n * (f.st.burn || 0);
      else if (o === 'blkAll') s += n * G.players.length * .7; else if (o.startsWith('blk')) s += Math.min(n + b, Math.max(0, inc - p.blk)) * 1.3; else if (o === 'armor' || o === 'dodge') s += inc > p.blk ? 7 * n : 0;
      else if (o === 'burn' || o === 'brine') s += n * 1.8; else if (o === 'burnAll' || o === 'brineAll') s += n * 1.8 * foes.length; else if (o === 'draw' || o === 'oxy') s += 6 * n; else if (o.startsWith('pw')) s += 14; else if (o.startsWith('heal') || o.startsWith('regen')) s += hurt > .25 ? n * (o.endsWith('All') ? G.players.length : 1.3) : 0; else if (o === 'hurt') s -= n; else s += 3 * n;
    } return s / Math.max(.5, d.c);
  };
  const c = p.hand.map(c => [sc(c), c]).sort((a, b) => b[0] - a[0])[0]; if (!c || c[0] <= 0) return m({ t: 'end' });
  const d = card(c[1].k, c[1].u), t = target(d); m({ t: 'play', c: c[1].i, to: t === 'foe' ? best(d).i : t === 'ally' ? al.n : 0 });
  if (G.phase === 'combat' && !p.done && p.hand.includes(c[1])) throw Error('carte refusée ' + c[1].k);
}
const run = (team, diff) => {
  const G = newGame('TEST'); team.forEach((h, i) => { join(G, 'j' + i, 'J' + i); }); G.players.forEach((p, i) => { p.hero = team[i]; p.aff = HEROES[team[i]].e; }); G.diff = diff; act(G, G.players[0], { t: 'start' });
  let n = 0, T = 0; while (G.phase !== 'win' && G.phase !== 'lose') {
    if (++n > 30000) throw Error('blocage ' + JSON.stringify({ tour: G.turn, foes: G.foes, p: G.players.map(p => ({ hp: p.hp, blk: p.blk, st: p.st, oxy: p.oxy, done: p.done, hand: p.hand, deck: p.deck.map(c => c.k), eq: p.eq, relics: p.relics })), log: G.log.slice(-8) })); const p = G.players.find(p => !p.done); if (!p) throw Error('personne à jouer ' + G.phase); bot(G, p); JSON.stringify(view(G, p));
    for (const q of G.players) if (!(q.hp >= 0 && q.hp <= q.max) || !(q.gold >= 0) || q.deck.length < DECK_MIN || q.bag.length > 8) throw Error('état invalide ' + JSON.stringify([q.hp, q.max, q.gold, q.deck.length, q.bag.length])); T = Math.max(T, G.turn);
  } return { G, T };
};
const teams = [...hs.map(h => [h]), ['alienor', 'baudouin'], ['melisende', 'odon'], hs.slice(0, 4), hs.slice(2), hs.slice(0, 5), hs];
console.log('% de victoires des robots'.padEnd(36), DIFF.map(d => d.n.padEnd(22)).join(''));
for (const t of teams) console.log(`${t.length}j ${t.map(x => x.slice(0, 4)).join('+')}`.padEnd(36), DIFF.map((_, d) => { let w = 0, z = [0, 0, 0], T = 0; for (let i = 0; i < N; i++) { const { G, T: q } = run(t, d); T = Math.max(T, q); if (G.phase === 'win') w++; else z[G.zone]++; } return `${Math.round(w / N * 100)} % (${z.join('/')}) ${T}t`.padEnd(22); }).join(''));
