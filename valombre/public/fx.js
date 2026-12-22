// Animations de combat, jouées à partir des événements envoyés par le serveur.
import { HEROES, CARDS, card, fxText } from './data.js';
import { cardArt, ico } from './art.js';
import { sfx } from './music.js';
import { cardSound, FOE_SOUND } from './sfx.js';
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const make = (cls, html, ms, to = document.body) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; to.append(e); setTimeout(() => e.remove(), ms); return e; };
const flash = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
export const banner = t => { sfx(t === 'Victoire' ? 'win' : 'lose'); return make('ban', `<span>${t}</span>`, 1500); };
const SLASH = () => `<svg viewBox="0 0 120 120" style="transform:rotate(${Math.random() * 80 - 40}deg)"><path d="M8 96Q50 66 112 18" fill="none" stroke="#2a1a12" stroke-width="13" stroke-linecap="round"/><path d="M8 96Q50 66 112 18" fill="none" stroke="#fff3c9" stroke-width="7" stroke-linecap="round"/></svg>`;
const ICON = { blk: 'shield', par: 'shield', heal: 'plus', poison: 'drop', brine: 'drop', mark: 'target', weak: 'swirl', rage: 'burst', buff: 'flame' };
// Le coup prend le son de l'arme : celle de la carte jouée, ou celle du monstre qui attaque.
let weapon = 'blunt', last = '', lastAt = 0;
const KIND = { par: 'parry', blk: 'guard', heal: 'heal', poison: 'acid', brine: 'acid', mark: 'curse', weak: 'curse', die: 'die', buff: 'heal' };
function sound(app, e) {
  if (e.k === 'card') { weapon = cardSound(e.c, CARDS[e.c].a); return sfx('card'); }
  if (e.k === 'atk') { const el = app.querySelector(`[data-foe="${e.id}"]`); weapon = FOE_SOUND[el && el.dataset.art] || 'blunt'; return; }
  let k = e.k === 'hit' ? weapon : e.k === 'rage' ? (e.t === 'Enragé !' ? 'roar' : 'buff') : KIND[e.k]; if (!k) return;
  const now = performance.now(); if (k === last && now - lastAt < 90) return; last = k; lastAt = now; // pas d'empilement sur les attaques de zone
  sfx(k); if (e.k === 'hit' && e.side === 'p') sfx('hurt');
}
function one(app, e, quiet) {
  sound(app, e);
  if (e.k === 'card' && quiet) return;
  if (e.k === 'turn') { document.body.className = e.tide === 'hi' ? 'hi' : ''; return; }
  if (e.k === 'card') {
    document.querySelectorAll('.show').forEach(x => x.remove()); const d = card(e.c, e.u), box = make('show', '', 1250), p = document.createElement('p'); p.textContent = e.name; box.append(p);
    box.insertAdjacentHTML('beforeend', `<div class="card${e.u ? ' up' : ''}" style="--k:${d.h ? HEROES[d.h].col : '#a98d55'}"><span class="co">${d.c}</span>${cardArt(e.c)}<span class="in"><b>${d.n}</b><span>${fxText(d.fx)}.</span></span></div>`); return;
  }
  const el = e.side && app.querySelector(e.side === 'f' ? `[data-foe="${e.id}"]` : `[data-ally="${e.id}"]`); if (!el) return;
  if (e.k === 'atk') return flash(el, 'lunge', 500);
  if (e.k === 'die') { el.classList.add('die'); return; }
  if (e.k === 'hit') { flash(el, 'shake', 380); flash(el, 'hit', 90); make('fx slash', SLASH(), 380, el); if (e.side === 'p' && +e.t.slice(1) >= 12) flash(app, 'shake', 380); }
  else if (ICON[e.k]) { const f = make('fx pop', ico(ICON[e.k]), 750, el); f.firstChild.style.cssText = 'width:100%;height:100%'; if (e.k === 'rage') flash(el, 'rage', 700); }
  if (e.t) make('fl ' + e.k, e.t, 1100, el).style.marginLeft = Math.random() * 40 - 20 + 'px';
  if (e.h != null) { const b = el.querySelector('.bar b'), h = el.querySelector('.hp'); if (h) { const max = parseInt(h.parentNode.textContent.split('/')[1]); h.textContent = e.h; b.style.width = e.h / max * 100 + '%'; } }
}
// Temps après chaque événement ; le tout reste sous 5 secondes.
const T = { atk: 270, hit: 190, par: 170, die: 420, foes: 350, turn: 300, card: 480, rage: 420, poison: 300, heal: 130, blk: 130 };
export async function play(app, ev, strict, quiet) {
  const tot = ev.reduce((a, e) => a + (T[e.k === 'card' && quiet ? '' : e.k] || 60), 0), q = Math.min(1, (strict ? 5000 : 2200) / (tot || 1));
  for (const e of ev) { one(app, e, quiet); await sleep((T[e.k === 'card' && quiet ? '' : e.k] || 60) * q); }
  if (strict) await sleep(350);
}
