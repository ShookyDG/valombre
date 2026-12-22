// Joue des parties entières avec des robots simples : détecte blocages et déséquilibres.
import { newGame, join, act, view } from '../src/engine.js';
import { HEROES, FOES, EVENTS, card, target } from '../public/data.js';
const N = +process.argv[2] || 150, hs = Object.keys(HEROES);
function bot(G, p) {
  const m = o => act(G, p, o);
  if (G.phase === 'route') return m({ t: 'vote', k: p.hp < p.max * .5 && G.opts.includes('camp') ? 'camp' : p.hp > p.max * .8 && G.opts.includes('elite') ? 'elite' : G.opts[0] });
  if (G.phase === 'reward') return m({ t: 'take', x: p.deck.length < 20 ? 0 : -1 });
  if (G.phase === 'camp') { const c = p.deck.find(c => !c.u && c.k !== 'garde' && c.k !== 'frappe'); return m(p.hp < p.max * .65 || !c ? { t: 'rest' } : { t: 'up', c: c.i }); }
  if (G.phase === 'epave') return m({ t: 'event', x: Math.floor(Math.random() * 3) });
  if (G.phase === 'shop') { for (let i = 0; i < 2; i++) m({ t: 'buy', w: 'relic' }); m({ t: 'buy', w: 'card', x: 0 }); return m({ t: 'done' }); }
  let inc = 0; for (const f of G.foes) if (f.hp > 0 && (f.tgt === 'all' || f.tgt === p.n)) for (const [o, n, x = 1] of f.plan) if (o === 'atk') inc += (n + (f.st.str || 0)) * x;
  const foes = G.foes.filter(f => f.hp > 0).sort((a, b) => a.hp - b.hp);
  const sc = c => { const d = card(c.k, c.u); if (d.c > p.oxy || d.junk) return -1; let s = 1; for (const [o, n, x = 1] of [...d.fx, ...(d[G.tide] || [])]) { if (o === 'dmg') s += (n + (p.st.str || 0)) * x; else if (o === 'dmgAll') s += n * x * foes.length; else if (o === 'dmgBlk') s += p.blk; else if (o.startsWith('blk')) s += Math.min(n, Math.max(0, inc - p.blk)) * 1.3; else if (o === 'draw' || o === 'oxy') s += 6 * n; else if (o.startsWith('pw')) s += 12; else if (o.startsWith('heal')) s += p.hp < p.max * .7 ? n : 0; else s += 3 * n; } return s / Math.max(.5, d.c); };
  const c = p.hand.map(c => [sc(c), c]).sort((a, b) => b[0] - a[0])[0];
  if (!c || c[0] <= 0) return m({ t: 'end' });
  const t = target(card(c[1].k, c[1].u)), al = G.players.filter(q => q.hp > 0).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
  const b = p.hand.length + p.oxy * 100; m({ t: 'play', c: c[1].i, to: t === 'foe' ? foes[0].i : t === 'ally' ? al.n : 0 });
  if (G.phase === 'combat' && !p.done && p.hand.includes(c[1])) throw Error('carte refusée ' + c[1].k);
}
const run = team => {
  const G = newGame('TEST'); team.forEach((h, i) => { join(G, 'j' + i, 'J' + i); }); G.players.forEach((p, i) => p.hero = team[i]); act(G, G.players[0], { t: 'start' });
  let n = 0, T = 0; while (G.phase !== 'win' && G.phase !== 'lose') { if (++n > 20000) throw Error('blocage ' + G.phase); const p = G.players.find(p => !p.done); if (!p) throw Error('personne à jouer ' + G.phase); bot(G, p); JSON.stringify(view(G, p)); for (const q of G.players) if (!(q.hp >= 0 && q.hp <= q.max)) throw Error('PV invalides'); T = Math.max(T, G.turn); }
  return { G, T };
};
const teams = [...hs.map(h => [h]), ['alienor', 'baudouin'], ['melisende', 'odon'], ['alienor', 'baudouin', 'melisende'], hs.slice(0, 4), hs.slice(2), hs.slice(0, 5), hs.slice(1), hs];
for (const t of teams) { let w = 0, z = [0, 0, 0], T = 0; for (let i = 0; i < N; i++) { const { G, T: q } = run(t); T = Math.max(T, q); if (G.phase === 'win') w++; else z[G.zone]++; } console.log(`${t.length}j ${t.map(x => x.slice(0, 4)).join('+')}`.padEnd(34), `victoires ${Math.round(w / N * 100)} %`, `défaites par zone ${z.join('/')}`, `combat le plus long ${T} tours`); }
