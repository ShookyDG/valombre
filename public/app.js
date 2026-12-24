import { HEROES, RELICS, FOES, ZONES, NODES, EVENTS, ELEM, DIFF, DECK_MIN, DECK_MAX, CARDS, card, target, fxText } from './data.js';
import { SLOTS, RAR, stat, statText, resale } from './loot.js';
import qrcode from './qr.js';
import { foeArt, heroArt, cardArt, ico } from './art.js';
import { play as playFx, sleep, banner } from './fx.js';
import { musicButton, musicDefault, musicWaiting, openMusic } from './music.js';
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const q = new URLSearchParams(location.search), mem = {};
const store = { get: k => { try { return localStorage.getItem(k); } catch { return mem[k]; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { mem[k] = v; } } };
let id = store.get('val-id'); if (!id) { id = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); store.set('val-id', id); }
let code = (q.get('s') || '').toUpperCase(), tv = q.has('tv'), ws, S = null, sel = null, seen = -1, dead = false, wait = 500, first = true;
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); else toast('Reconnexion en cours…'); };
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2400); }

function connect(create) {
  const k = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${code}?${tv ? '' : 'id=' + id}${create ? '&new=1' : ''}`;
  ws = new WebSocket(k);
  ws.onmessage = e => {
    const m = JSON.parse(e.data); if (m.pong) return;
    if (m.err) { toast(m.err); if (m.fatal) { dead = true; code = ''; history.replaceState(null, '', '/'); home(); } return; }
    wait = 500; queue.push(m); pump();
  };
  ws.onclose = () => { if (!dead) { setTimeout(() => connect(false), wait); wait = Math.min(8000, wait * 2); } };
}
setInterval(() => { if (ws && ws.readyState === 1) ws.send('{"t":"ping"}'); }, 25000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && tv && S) lock(); });
const lock = () => navigator.wakeLock?.request('screen').catch(() => {});

// Les états arrivent en file. Un tour ennemi ou une fin de combat se joue sur l'ancien décor, puis le nouvel état s'affiche.
const queue = []; let busy = false; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
async function pump() {
  if (busy || !queue.length) return; const m = queue.shift(), fresh = S && !first && m.evn !== seen; first = false; seen = m.evn;
  const over = S && S.phase === 'combat' && m.phase !== 'combat';
  if (fresh && !calm && !document.hidden && queue.length < 4 && S.phase === 'combat' && (over || m.ev.some(e => e.k === 'foes'))) {
    busy = true; sel = null; app.style.pointerEvents = 'none';
    try { await playFx(app, m.ev, true, !tv); if (over) { banner(m.phase === 'lose' ? 'Défaite' : 'Victoire'); await sleep(1100); } } finally { busy = false; app.style.pointerEvents = ''; }
    S = m; render(); pump();
  } else { S = m; render(); if (fresh && !calm && !document.hidden) playFx(app, m.ev, false, !tv); pump(); }
}
function open(c, asTv, create) { code = c; tv = asTv; dead = false; musicDefault(asTv || create); if (asTv && !create) setTimeout(() => { if (musicWaiting()) toast('Touchez l’écran pour lancer le son.'); }, 1200); first = true; S = null; queue.length = 0; known = new Set(); history.replaceState(null, '', `/?s=${c}${asTv ? '&tv' : ''}`); if (tv) lock(); app.className = 'mid'; app.innerHTML = '<p>Connexion…</p>'; connect(create); }
function home() {
  document.body.className = 'hi'; app.className = 'mid phone';
  app.innerHTML = `${musicButton()}<h1>Le Serment de Valombre</h1><div class="row nw" style="gap:0">${Object.keys(HEROES).map(heroArt).join('')}</div><p>Une compagnie, trois contrées, un boss au bout de chacune. De 1 à 6 joueurs, tous dans le même camp.</p>
  <div class="col"><button class="b" data-h="tv">Ouvrir le grand écran</button><button class="b g" data-h="me">Jouer sur cet appareil</button></div>
  <form class="col"><label for="cd">Ou rejoindre une partie</label><div class="row" style="flex-wrap:nowrap"><input id="cd" maxlength="4" placeholder="Code" autocapitalize="characters" autocomplete="off"><button class="b">Rejoindre</button></div></form>`;
  app.querySelectorAll('[data-h]').forEach(b => b.onclick = () => open(newCode(), b.dataset.h === 'tv', true));
  app.querySelector('form').onsubmit = e => { e.preventDefault(); const c = $('#cd').value.trim().toUpperCase(); if (/^[A-Z2-9]{4}$/.test(c)) open(c, false, false); else toast('Le code comporte 4 caractères.'); };
}

/* ---------- Morceaux communs ---------- */
const IC = { str: 'fist', weak: 'swirl', thorns: 'spike', mark: 'target', brine: 'drop', pw_str: 'fist', pw_blk: 'shield', pw_zap: 'flame', pw_brine: 'herb', pw_song: 'lute', burn: 'flame', regen: 'heart', armor: 'mail', dodge: 'wing', swift: 'feather', pw_burn: 'flame', pw_regen: 'water', pw_armor: 'mail', pw_draw: 'swirl' };
const AFX = { fer: 'de fer', vent: 'des vents', rage: 'de rage', ronces: 'de ronces', colosse: 'colossal' };
let old = {}, known = new Set(), was = new Set();
const st = o => `<div class="st">${o.blk ? `<span>${ico('shield')} ${o.blk}</span>` : ''}${Object.entries(o.st || {}).filter(e => e[1]).map(([k, v]) => `<span>${ico(IC[k])} ${v}${k.startsWith('pw') ? '/tour' : ''}</span>`).join('')}</div>`;
// La barre part de l'ancienne valeur puis glisse vers la nouvelle.
const bar = (o, k) => { const w = o.hp / o.max * 100, a = old[k] ?? w; old[k] = w; return `<div class="bar"><b style="width:${a}%" data-w="${w}"></b></div>`; };
const calc = (n, f) => Math.floor((n + (f.st.str || 0)) * (f.st.weak ? .75 : 1));
const intent = f => f.plan.map(([o, n, x]) => ({ atk: () => `${ico('sword')}${calc(n, f)}${x > 1 ? '×' + x : ''}`, blk: () => ico('shield'), str: () => ico('fist'), weak: () => ico('swirl'), vase: () => ico('boot'), heal: () => ico('heart'), tide: () => ico('moon'), burn: () => `${ico('flame')}${n}`, armor: () => ico('mail'), dodge: () => ico('wing') })[o]()).join(' ');
const foe = f => {
  const all = f.tgt === 'all', atk = f.plan.some(i => i[0] === 'atk'), me = S.me && atk && (all || f.tgt === S.me.n), who = S.players.find(p => p.n === f.tgt), nw = !was.has(f.i);
  return `<button class="foe${f.hp ? '' : ' die'}${nw ? ' come' : ''}" data-foe="${f.i}" data-art="${FOES[f.f].art}" data-e="${f.e}" ${f.hp && !tv ? '' : 'tabindex="-1"'}><span class="int${me ? ' me' : ''}">${intent(f)}</span>${S.players.length > 1 ? `<small style="display:block">→ ${all ? 'tous' : esc(who ? who.name : '?')}</small>` : ''}${foeArt(FOES[f.f], f.rage)}<span class="nm"><span>${FOES[f.f].n}${f.x ? ` <em>${AFX[f.x]}</em>` : ''}</span></span><span class="wk">${ico(ELEM[f.e].ic)}craint ${ico(ELEM[ELEM[f.e].weak].ic)}</span>${bar(f, 'f' + f.i)}<small><span class="hp">${f.hp}</span> / ${f.max}</small>${st(f)}</button>`;
};
const foes = () => { const l = S.foes.filter(f => f.hp || (old['f' + f.i] || 0) > 0), h = l.map(foe).join(''); was = new Set(S.foes.map(f => f.i)); return `<div class="foes">${h}</div>`; };
const mate = p => `<button class="mate${p.on ? '' : ' off'}${p.hp ? '' : ' ko'}" data-ally="${p.n}" style="border-left:6px solid ${HEROES[p.hero].col}">${tv ? heroArt(p.hero) : ''}<div><div class="nm">${S.phase !== 'lobby' && p.done ? '✓ ' : ''}${esc(p.name)}</div>${bar(p, 'p' + p.n)}<small><span class="hp">${p.hp}</span> / ${p.max} PV</small>${S.phase === 'combat' ? st(p) : tv ? `<div class="st">${Object.values(p.eq).map(it => `<span style="color:${RAR[it.r].c}">${ico(it.m)}</span>`).join('')}</div>` : ''}</div></button>`;
const tide = () => `<span class="tide">${ico(S.tide === 'hi' ? 'sun' : 'moon')} ${S.tide === 'hi' ? 'Jour' : 'Nuit'}</span>`;
const map = () => `<div class="map" aria-label="Étape ${S.step + 1} sur ${S.steps + 1}">${Array.from({ length: S.steps }, (_, i) => `<i class="${i < S.step ? 'x' : i === S.step ? 'on' : ''}"></i>`).join('')}${ico('crown')}</div>`;
// Valeur réelle d'une carte : force, puissance et pouvoir élémentaire de l'équipement compris.
const bonus = d => { const m = S && S.me; if (!m || !m.eq) return; const el = d.e ? stat(m, d.e) : 0, atk = el + stat(m, 'atk') + (S.phase === 'combat' ? m.st.str || 0 : 0); return o => ['dmg', 'dmgAll'].includes(o) ? atk : ['blk', 'blkAlly', 'blkAll', 'heal', 'healAlly', 'healAll'].includes(o) ? el : 0; };
const cardEl = (c, o = {}) => {
  const d = card(c.k, c.u), b = bonus(d), bon = (k, i, l) => d[k] ? `<span class="td${S && S.phase === 'combat' && S.tide === k ? ' on' : ''}">${ico(i)} ${l} : ${fxText(d[k], b)}</span>` : '';
  const reso = S && S.phase === 'combat' && S.me && d.e && S.me.el[d.e] === 1 && o.at && o.at.startsWith('data-c');
  return `<button class="card r${d.r}${c.u ? ' up' : ''}${reso ? ' reso' : ''}${o.cls || ''}" ${o.at || ''} style="--k:${d.e ? ELEM[d.e].col : '#a98d55'};${o.st || ''}"><span class="co">${d.c}</span>${d.e ? `<span class="el">${ico(ELEM[d.e].ic)}</span>` : ''}${cardArt(c.k)}<span class="in"><b>${d.n}</b><span>${d.junk ? 'Encombre la main.' : fxText(d.fx, b) + '.'}${d.x ? ' <i>Usage unique.</i>' : ''}</span>${bon('hi', 'sun', 'Jour')}${bon('lo', 'moon', 'Nuit')}${d.r > 1 ? `<small class="ra">${d.r === 3 ? 'Légendaire' : 'Rare'}</small>` : ''}</span></button>`;
};
const itemEl = (it, extra = '') => `<div class="item" style="--k:${RAR[it.r].c}"><span class="ib">${ico(it.m)}</span><div><b>${it.n}</b><small style="color:var(--k)">${RAR[it.r].n} · ${SLOTS[it.s]}</small><div>${statText(it.st).join(', ')}</div></div>${extra}</div>`;
const missing = () => S.players.filter(p => !p.done && !p.on && (S.phase !== 'combat' || p.hp > 0)).map(p => `<button class="b g" data-a='{"t":"skip","n":${p.n}}'>${esc(p.name)} est déconnecté : ne pas attendre</button>`).join('');
const waitFor = () => { const l = S.players.filter(p => !p.done); return l.length ? 'On attend : ' + l.map(p => esc(p.name)).join(', ') : ''; };

/* ---------- Grand écran ---------- */
function tvView() {
  app.className = 'tv'; const Z = ZONES[S.zone], P = S.phase; let h;
  if (P === 'lobby') {
    app.className = 'tv mid';
    h = `${musicButton()}<h1>Le Serment de Valombre</h1><div class="row c" style="gap:32px"><div class="col" style="width:auto;align-items:center"><div id="qr"></div><div class="disp" style="font-size:3rem;letter-spacing:.12em">${S.code}</div><small>Scannez, ou entrez ce code sur ${esc(location.host)}</small></div>
    <div class="col" style="width:min(${S.players.length > 3 ? 680 : 460}px,90vw)"><h2>La compagnie ${S.players.length}/6</h2><div class="${S.players.length > 3 ? 'two' : 'col'}">${S.players.map(p => `<div class="opt">${heroArt(p.hero)}<div><b>${esc(p.name)}</b><small>${HEROES[p.hero].n} · ${ELEM[p.aff].n}</small></div>${ico(ELEM[p.aff].ic, 'aff')}</div>`).join('') || '<p>En attente des joueurs…</p>'}</div>${lobbyOpts()}</div></div>`;
  } else if (P === 'win' || P === 'lose') { app.className = 'tv mid'; h = endView(); }
  else {
    const mid = P === 'combat' ? foes() : `<div class="mid" style="flex:1;display:flex;flex-direction:column"><h2>${title()}</h2><p>${sub()}</p>${P === 'route' ? `<div class="row c">${S.opts.map(k => `<div class="vote">${ico(NODES[k].ic)}<b>${NODES[k].n}</b><br><small>${NODES[k].d}</small><div>${S.players.filter(p => p.vote === k).map(p => esc(p.name)).join(', ') || '&nbsp;'}</div></div>`).join('')}</div>` : ''}<p>${waitFor()}</p></div>`;
    h = `<div class="row" style="justify-content:space-between"><h2>${Z.n}</h2>${map()}<div class="row nw">${P === 'combat' ? `<span>Tour ${S.turn} ${tide()}</span>` : `<span class="disp">${S.code}</span>`}${musicButton()}</div></div>${mid}<div class="log">${S.log.slice(-3).map(l => `<div>${esc(l)}</div>`).join('')}</div><div class="crew n${S.players.length}">${S.players.map(mate).join('')}</div>${missing()}`;
  }
  app.innerHTML = h;
  if (P === 'lobby') { const u = `${location.origin}/?s=${S.code}`; const r = qrcode(0, 'M'); r.addData(u); r.make(); $('#qr').innerHTML = r.createSvgTag({ cellSize: 6, margin: 6, scalable: true }); }
}
const lobbyOpts = () => `<div class="row c">${DIFF.map((d, n) => `<button class="b g${S.diff === n ? ' on' : ''}" title="${d.d}" data-a='{"t":"diff","n":${n}}'>${d.n}</button>`).join('')}</div><div class="row c">${[[1, 'Courte'], [2, 'Moyenne'], [3, 'Complète']].map(([n, t]) => `<button class="b g${S.zones === n ? ' on' : ''}" data-a='{"t":"zones","n":${n}}'>${t}</button>`).join('')}</div><button class="b" data-a='{"t":"start"}' ${S.players.length ? '' : 'disabled'}>Prêter serment</button>`;
const title = () => ({ route: 'Quel chemin ?', reward: 'Combat gagné', camp: 'Le feu de camp', epave: EVENTS[S.event || 0].n, shop: 'Le colporteur' })[S.phase];
const sub = () => ({ route: 'Votez sur vos téléphones. En cas d’égalité, le sort décide.', reward: tv ? 'Chacun choisit une carte et range son butin.' : 'Choisissez une carte pour votre deck.', camp: 'Se reposer ou s’entraîner.', epave: EVENTS[S.event || 0].d, shop: 'Chacun dépense ses écus.' })[S.phase];
const endView = () => `${musicButton()}<h1>${S.phase === 'win' ? 'Valombre est sauvée' : 'Le Serment est rompu'}</h1><p>${S.phase === 'win' ? 'Les cloches sonnent pour vous.' : `La route s’arrête : ${ZONES[S.zone].n}, étape ${S.step + 1}.`}</p><button class="b" data-a='{"t":"again"}'>Nouvelle partie</button>`;

/* ---------- Téléphone ---------- */
function phoneView() {
  app.className = 'phone'; const m = S.me, P = S.phase; let h = '';
  if (!m) {
    app.className = 'phone mid';
    app.innerHTML = `${musicButton()}<h1>Le Serment de Valombre</h1><p>Partie <b>${S.code}</b></p>${P === 'lobby' ? `<form class="col"><input id="nm" maxlength="14" placeholder="Votre nom" aria-label="Votre nom" value="${esc(store.get('val-nom') || '')}"><button class="b">Rejoindre la compagnie</button></form>` : '<p>La partie a déjà commencé.</p><button class="b g" id="hm">Accueil</button>'}`;
    if (P === 'lobby') app.querySelector('form').onsubmit = e => { e.preventDefault(); const n = $('#nm').value.trim(); store.set('val-nom', n); send({ t: 'join', name: n }); }; else $('#hm').onclick = () => location.assign('/');
    return;
  }
  if (P === 'lobby') h = `<div class="row sb nw"><h2>Choisissez votre héros</h2>${musicButton()}</div><small>Partie ${S.code}. Compagnie : ${S.players.map(p => esc(p.name)).join(', ')}</small><div class="two">${Object.entries(HEROES).map(([k, d]) => { const o = S.players.find(p => p.hero === k), no = o && o.n !== m.n; return `<button class="opt hc${m.hero === k ? ' on' : ''}" ${no ? 'disabled' : ''} data-a='{"t":"hero","h":"${k}"}'>${heroArt(k)}<span><b>${d.n}</b><small>${no ? 'Pris par ' + esc(o.name) : d.r + ', ' + d.hp + ' PV'}</small></span></button>`; }).join('')}</div><p>${HEROES[m.hero].d}</p><h2>Votre élément</h2><div class="two">${Object.entries(ELEM).map(([k, d]) => `<button class="opt${m.aff === k ? ' on' : ''}" data-a='{"t":"aff","e":"${k}"}'>${ico(d.ic)}<span><b>${d.n}</b><small>${d.d}</small></span></button>`).join('')}</div><h2>La partie</h2>${lobbyOpts()}`;
  else if (P === 'win' || P === 'lose') { app.className = 'phone mid'; h = endView(); }
  else {
    const head = `<div class="row hd"><b>${ZONES[S.zone].n}</b><button class="b g" style="padding:6px 12px;min-height:40px" data-deck>Sac${m.bag.length ? ` (${m.bag.length})` : ''} · ${m.gold} écus</button>${musicButton()}</div>`;
    if (P === 'combat') h = combat(m, head);
    else if (m.done) h = `${head}<div class="mid" style="flex:1;display:flex;flex-direction:column"><h2>C’est noté</h2><p>${waitFor()}</p>${missing()}</div>`;
    else h = `${head}${P === 'route' ? map() : ''}<h2>${title()}</h2><p>${sub()}</p>${{ route: vRoute, reward: vReward, camp: vCamp, epave: vEvent, shop: vShop }[P](m)}`;
    if (P !== 'combat') h += `<div class="crew n${S.players.length}" style="margin-top:auto">${S.players.map(mate).join('')}</div>`;
  }
  app.innerHTML = h;
}
function combat(m, head) {
  if (sel && !m.hand.some(c => c.i === sel)) sel = null;
  const s = m.hand.find(c => c.i === sel), t = s && target(card(s.k, s.u));
  const foot = !m.hp ? '<b>Hors de combat. Vous reviendrez si la compagnie gagne.</b>' : m.done ? `<button class="b g" data-a='{"t":"undo"}'>Tour fini. Annuler ?</button>` : s && t !== 'foe' && !(t === 'ally' && S.players.length > 1) ? `<button class="b" data-play>Jouer ${card(s.k, s.u).n}</button>` : s ? `<b>${t === 'foe' ? 'Touchez un ennemi' : 'Touchez un compagnon'}</b>` : `<button class="b" data-a='{"t":"end"}'>Finir mon tour</button>`;
  return `${head}${foes()}<div class="crew n${S.players.length}">${S.players.map(mate).join('')}</div><div class="row" style="justify-content:space-between">${tide()}<small>Pioche ${m.draw} · Défausse ${m.disc}</small></div><div class="hand">${m.hand.map((c, i) => cardEl(c, { st: known.has(c.i) ? '' : `animation-delay:${i * .06}s`, cls: (known.has(c.i) ? '' : ' deal') + (c.i === sel ? ' sel' : '') + (card(c.k, c.u).c > m.oxy || m.done ? ' no' : ''), at: `data-c="${c.i}"` })).join('')}</div>${m.done ? `<p>${waitFor()}</p>` + missing() : ''}<div class="foot"><span class="oxy" aria-label="Ardeur">${ico('flame')}${m.oxy}</span>${foot}</div>`;
}
const vRoute = () => S.opts.map(k => `<button class="opt" data-a='{"t":"vote","k":"${k}"}'>${ico(NODES[k].ic)}<span><b>${NODES[k].n}</b><small>${NODES[k].d}</small></span></button>`).join('');
const vReward = m => `<p>+${m.offer.gold} écus${m.offer.relic ? `. Relique : ${ico(RELICS[m.offer.relic].ic)} <b>${RELICS[m.offer.relic].n}</b>, ${RELICS[m.offer.relic].d}` : ''}</p>${m.offer.loot ? itemEl(m.offer.loot, `<button class="b g sm" data-deck="eq">Voir</button>`) : ''}<div class="hand">${m.offer.cards.map((c, i) => cardEl(c, { at: `data-a='{"t":"take","x":${i}}'` })).join('')}</div><div class="row nw"><button class="b g" style="flex:1" ${m.gold < m.offer.re ? 'disabled' : ''} data-a='{"t":"reroll"}'>Autres cartes, ${m.offer.re} écus</button><button class="b g" style="flex:1" data-a='{"t":"take","x":-1}'>Ne rien prendre</button></div>`;
const vCamp = m => `<button class="opt" data-a='{"t":"rest"}'>${ico('heart')}<span><b>Se reposer</b><small>+${Math.min(m.max - m.hp, Math.ceil(m.max * .35))} PV</small></span></button><b>Ou améliorer une carte</b><div class="hand">${m.deck.filter(c => !c.u).map(c => cardEl(c, { at: `data-up="${c.i}"` })).join('')}</div>`;
const vEvent = () => EVENTS[S.event].o.map((o, i) => `<button class="opt" data-a='{"t":"event","x":${i}}'>${o.t}</button>`).join('');
const vShop = m => `<p>Vous avez <b>${m.gold} écus</b>.</p><div class="hand">${m.offer.cards.map((c, i) => `<div class="col" style="gap:4px">${cardEl(c, { cls: c.cost > m.gold ? ' no' : '', at: `data-a='{"t":"buy","w":"card","x":${i}}' ${c.cost > m.gold ? 'disabled' : ''}` })}<b style="text-align:center">${c.cost} écus</b></div>`).join('')}</div>${m.offer.items.map((o, i) => itemEl(o.it, `<button class="b sm" ${o.cost > m.gold ? 'disabled' : ''} data-a='{"t":"buy","w":"item","x":${i}}'>${o.cost} écus</button>`)).join('')}${m.offer.relic ? `<button class="opt" ${m.gold < m.offer.rcost ? 'disabled' : ''} data-a='{"t":"buy","w":"relic"}'>${ico(RELICS[m.offer.relic].ic)}<span><b>${RELICS[m.offer.relic].n}, ${m.offer.rcost} écus</b><small>${RELICS[m.offer.relic].d}</small></span></button>` : ''}${m.offer.up ? `<button class="opt" ${m.gold < m.offer.up ? 'disabled' : ''} data-upg>${ico('hammer')}<span><b>Améliorer une carte, ${m.offer.up} écus</b><small>Au choix dans votre deck</small></span></button>` : ''}<button class="b" data-a='{"t":"done"}'>Repartir</button>`;

/* ---------- Sac : deck, équipement, aide ---------- */
let bag = null;
const byEl = l => [...l].sort((a, b) => (CARDS[a.k].e || 'z').localeCompare(CARDS[b.k].e || 'z') || CARDS[b.k].r - CARDS[a.k].r || a.k.localeCompare(b.k));
function drawBag() {
  const m = S.me, d = $('#dlg'), y = d.scrollTop, free = !['combat', 'win', 'lose'].includes(S.phase); let h;
  if (bag === 'deck') {
    const n = {}; m.deck.forEach(c => { const e = CARDS[c.k].e; if (e) n[e] = (n[e] || 0) + 1; });
    const list = (l, ok) => `<div class="hand">${byEl(l).map(c => cardEl(c, { at: free && ok ? `data-a='{"t":"move","c":${c.i}}'` : '' })).join('')}</div>`;
    h = `<div class="row sb"><b>Deck : ${m.deck.length} cartes sur ${DECK_MAX}</b><span class="st">${Object.entries(ELEM).map(([e, q]) => `<span>${ico(q.ic)} ${n[e] || 0}</span>`).join('')}</span></div><small>${free ? `Touchez une carte pour l’envoyer en réserve. Il faut garder au moins ${DECK_MIN} cartes${m.deck.length <= DECK_MIN ? ' : ajoutez-en une avant d’en retirer' : ''}.` : 'Le deck se modifie entre les combats.'}</small>${list(m.deck, m.deck.length > DECK_MIN)}<b>Réserve : ${m.stash.length}</b>${m.stash.length ? (free ? '<small>Touchez une carte pour l’ajouter au deck.</small>' : '') + list(m.stash, m.deck.length < DECK_MAX) : '<small>Vide. Les cartes retirées du deck attendent ici.</small>'}`;
  } else if (bag === 'eq') {
    const tot = {}; for (const it of Object.values(m.eq)) for (const k in it.st) tot[k] = stat(m, k);
    h = `${Object.entries(SLOTS).map(([k, n]) => m.eq[k] ? itemEl(m.eq[k]) : `<div class="item" style="--k:#5566a8"><span class="ib"></span><div><b>${n}</b><small>Emplacement vide</small></div></div>`).join('')}<p>${Object.keys(tot).length ? 'Total : ' + statText(tot).join(', ') : 'Les monstres laissent parfois tomber de l’équipement.'}</p><b>Dans le sac : ${m.bag.length} sur 8</b>${[...m.bag].sort((a, b) => b.r - a.r).map(it => itemEl(it, free ? `<div class="ac"><button class="b sm" data-a='{"t":"equip","i":${it.i}}'>Équiper</button><button class="b g sm" data-a='{"t":"sell","i":${it.i}}'>Vendre, ${resale(it)}</button></div>` : '')).join('') || '<small>Rien pour le moment.</small>'}${m.relics.length ? `<b>Reliques</b>${m.relics.map(r => `<div>${ico(RELICS[r].ic)} <b>${RELICS[r].n}</b> : ${RELICS[r].d}</div>`).join('')}` : ''}`;
  } else h = `<b>Éléments</b><div>Un monstre subit 50 % de dégâts en plus de l’élément qu’il craint, et 25 % de moins du sien.</div>${Object.values(ELEM).map(e => `<div>${ico(e.ic)} <b>${e.n}</b> craint ${ico(ELEM[e.weak].ic)} ${ELEM[e.weak].n.toLowerCase()}. Résonance : ${e.reso}.</div>`).join('')}<div><b>Résonance</b> : elle se déclenche à votre deuxième carte du même élément dans un tour.</div><b>Symboles</b>${HELP}`;
  d.innerHTML = `<div class="col"><div class="tabs">${[['deck', 'Deck'], ['eq', 'Équipement'], ['aide', 'Aide']].map(([k, n]) => `<button class="${bag === k ? 'on' : ''}" data-tab="${k}">${n}</button>`).join('')}</div>${h}<button class="b" data-x>Fermer</button></div>`; d.scrollTop = y;
}
function openBag(t) { bag = t; drawBag(); if (!$('#dlg').open) $('#dlg').showModal(); $('#dlg').scrollTop = 0; }
function dialog(h) { bag = null; const d = $('#dlg'); d.innerHTML = `<div class="col">${h}<button class="b g" data-x>Fermer</button></div>`; d.showModal(); }
function pickCard(t, f, l = S.me.deck) { dialog(`<h2>${t}</h2><div class="hand">${l.map(c => cardEl(c, { at: `data-p="${c.i}"` })).join('')}</div>`); $('#dlg').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { $('#dlg').close(); f(+b.dataset.p); }); }
$('#dlg').onclick = e => { const g = e.target.closest('button'); if (g && !g.disabled && g.dataset.tab) return openBag(g.dataset.tab); if (g && !g.disabled && bag && g.dataset.a) return send(JSON.parse(g.dataset.a)); if (e.target.closest('[data-x]') || e.target === $('#dlg')) $('#dlg').close(); };
const HELP = [['flame', 'Brûlure : dégâts à chaque tour, malgré la garde.'], ['heart', 'Régénération : soigne à la fin du tour, puis baisse de 1.'], ['mail', 'Résistance : réduit chaque coup reçu, baisse de 1 par tour.'], ['wing', 'Esquive : évite entièrement les prochains coups.'], ['feather', 'Vitesse : cartes en plus au prochain tour.'], ['target', 'Marqué : chaque coup fait autant de dégâts en plus, puis diminue de moitié.'], ['drop', 'Poison : dégâts à la fin du tour, puis diminue de moitié.'], ['swirl', 'Affaibli : dégâts réduits d’un quart.'], ['spike', 'Riposte : blesse qui frappe.'], ['shield', 'Garde : absorbe les coups jusqu’à votre prochain tour.'], ['fist', 'Force : dégâts en plus à chaque coup.'], ['boot', 'Boue : cartes inutiles ajoutées à votre deck pour ce combat.']].map(([i, t]) => `<div>${ico(i)} ${t}</div>`).join('');

app.onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if ('music' in d) return openMusic(); if (!S) return;
  if (d.a) return send(JSON.parse(d.a));
  if (d.up) { const c = S.me.deck.find(c => c.i === +d.up); dialog(`<h2>Améliorer ?</h2><div class="hand" style="grid-template-columns:1fr 1fr">${cardEl(c)}${cardEl({ ...c, u: 1 })}</div><button class="b" id="ok">Améliorer</button>`); $('#ok').onclick = () => { $('#dlg').close(); send({ t: 'up', c: c.i }); }; return; }
  if ('upg' in d) return pickCard('Améliorer quelle carte ?', c => send({ t: 'buy', w: 'up', c }), S.me.deck.filter(c => !c.u));
  if ('deck' in d) return openBag(d.deck || 'deck');
  if (tv || S.phase !== 'combat' || !S.me || S.me.done || !S.me.hp) return;
  if (d.c) { const c = S.me.hand.find(c => c.i === +d.c); if (card(c.k, c.u).c > S.me.oxy) return toast('Pas assez d’ardeur.'); sel = sel === c.i ? null : c.i; return render(); }
  const c = S.me.hand.find(c => c.i === sel), t = c && target(card(c.k, c.u));
  const play = to => {
    const from = app.querySelector('.card.sel'), dest = app.querySelector(t === 'foe' ? `[data-foe="${to}"]` : t === 'ally' ? `[data-ally="${to}"]` : '.foes');
    if (from && dest && !calm) { const a = from.getBoundingClientRect(), z = dest.getBoundingClientRect(), g = from.cloneNode(true); g.className = 'card'; g.style.cssText += `;position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;z-index:8;pointer-events:none`; document.body.append(g); g.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top + z.height / 2 - a.top - a.height / 2}px) rotate(14deg) scale(.3)`, opacity: .2 }], { duration: 300, easing: 'ease-in' }).onfinish = () => g.remove(); from.style.visibility = 'hidden'; }
    send({ t: 'play', c: sel, to }); sel = null;
  };
  if ('play' in d) play(t === 'ally' ? S.me.n : 0); else if (d.foe && t === 'foe') play(+d.foe); else if (d.ally && t === 'ally') play(+d.ally); else if (d.foe && !c) toast('Choisissez d’abord une carte.');
};
function render() {
  document.body.className = S.phase !== 'combat' || S.tide === 'hi' ? 'hi' : ''; const y = scrollY; tv ? tvView() : phoneView();
  known = new Set(S.me && S.phase === 'combat' ? S.me.hand.map(c => c.i) : []);
  requestAnimationFrame(() => requestAnimationFrame(() => app.querySelectorAll('[data-w]').forEach(b => { b.style.width = b.dataset.w + '%'; })));
  // Les animations de repos restent calées sur l'horloge, sans saut à chaque affichage.
  app.querySelectorAll('.beast g[class]').forEach((g, i) => { g.style.animationDelay = `-${(performance.now() / 1000 + i * .37) % 60}s`; });
  if (sel && S.me) { const c = S.me.hand.find(c => c.i === sel), t = c && target(card(c.k, c.u)); if (t === 'foe') app.querySelectorAll('.foe:not(.die)').forEach(e => { e.classList.add('aim'); const k = card(c.k, c.u).e; if (k && ELEM[e.dataset.e].weak === k) e.classList.add('soft'); else if (k && k === e.dataset.e) e.classList.add('hard'); }); if (t === 'ally') app.querySelectorAll('.mate').forEach(e => e.classList.add('aim')); }
  if (render.p === S.phase) scrollTo(0, y); else { scrollTo(0, 0); if ($('#dlg').open && (!bag || ['combat', 'win', 'lose', 'lobby'].includes(S.phase))) $('#dlg').close(); } render.p = S.phase; if (bag && $('#dlg').open && S.me) drawBag();
}
if (/^[A-Z2-9]{4}$/.test(code)) open(code, tv, false); else home();
$('#sky .sun').innerHTML = ico('sun'); $('#sky .moon').innerHTML = ico('moon'); document.querySelectorAll('#sky .ico').forEach(e => { e.style.cssText = 'width:100%;height:auto'; });
