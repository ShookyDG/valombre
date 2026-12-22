import { SOUNDS } from './sfx.js';
// Musique d'ambiance et bruitages : réglages gardés sur chaque appareil. Le son passe par Web Audio,
// seul moyen de régler le volume sur iPhone et iPad, et de boucler sans coupure.
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let ctx, gain, loading, def = true, choice = get('val-musique'), vol = Number(get('val-volume') ?? 40);
if (!(vol >= 0 && vol <= 100)) vol = 40;
let fxGain, fxChoice = get('val-bruitages'), fxVol = Number(get('val-bruitages-volume') ?? 70);
if (!(fxVol >= 0 && fxVol <= 100)) fxVol = 70;
const fxOn = () => fxChoice === null ? def : fxChoice === '1', any = () => on() || fxOn();
const on = () => choice === null ? def : choice === '1';
const level = (v = vol) => (v / 100) ** 1.6; // l'oreille perçoit le volume de façon non linéaire
const NOTE = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 24V7L26 4V21"/><circle cx="8.500" cy="24" r="3.500" fill="currentColor"/><circle cx="22.500" cy="21" r="3.500" fill="currentColor"/><path class="off" d="M4 4L28 29"/></svg>';
export const musicButton = () => `<button class="mb${any() ? '' : ' muted'}" data-music aria-label="Réglages du son">${NOTE}</button>`;

async function start() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C || !any()) return;
  if (!ctx) { ctx = new C(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    const cp = ctx.createDynamicsCompressor(); fxGain = ctx.createGain(); fxGain.gain.value = 0; fxGain.connect(cp); cp.connect(ctx.destination); }
  ctx.resume(); apply();
  if (!on()) return;
  if (!loading) loading = (async () => {
    const r = await fetch('/musique.mp3'); if (!r.ok) throw Error('musique');
    const data = await r.arrayBuffer(), buf = await new Promise((ok, ko) => ctx.decodeAudioData(data, ok, ko));
    const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = .03; s.loopEnd = buf.duration - .05; s.connect(gain); s.start();
  })().catch(() => { loading = null; });
  await loading; apply();
}
function apply() {
  if (ctx) { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(on() ? level() : 0, ctx.currentTime, .12); fxGain.gain.setTargetAtTime(fxOn() ? level(fxVol) : 0, ctx.currentTime, .03); if (!any()) setTimeout(() => { if (!any()) ctx.suspend(); }, 600); }
  document.querySelectorAll('[data-music]').forEach(b => b.classList.toggle('muted', !any()));
}
// Allumée par défaut sur l'écran qui ouvre la partie, éteinte sur les téléphones qui la rejoignent.
export function musicDefault(v) { def = v; if (ctx) { if (any()) start(); else apply(); } }
export function sfx(k) { if (SOUNDS[k] && ctx && ctx.state === 'running' && fxOn() && fxVol) SOUNDS[k](ctx, fxGain, ctx.currentTime + .005); }
export const musicWaiting = () => any() && (!ctx || ctx.state !== 'running');

const dlg = document.querySelector('#mus');
export function openMusic() {
  const line = (k, t, v) => `<h2>${t}</h2><button class="b" id="${k}t"></button><label for="${k}v">Volume <b id="${k}p"></b></label><input type="range" id="${k}v" min="0" max="100" step="5" value="${v}">`;
  dlg.innerHTML = `<div class="col">${line('m', 'Musique', vol)}${line('f', 'Bruitages', fxVol)}<button class="b g" id="mx">Fermer</button></div>`;
  const $ = i => dlg.querySelector('#' + i);
  const show = () => { $('mt').textContent = on() ? 'Couper la musique' : 'Activer la musique'; $('ft').textContent = fxOn() ? 'Couper les bruitages' : 'Activer les bruitages'; $('mp').textContent = vol + ' %'; $('fp').textContent = fxVol + ' %'; $('mv').disabled = !on(); $('fv').disabled = !fxOn(); };
  const go = () => { if (any()) start(); else apply(); apply(); show(); };
  $('mt').onclick = () => { choice = on() ? '0' : '1'; put('val-musique', choice); go(); };
  $('ft').onclick = () => { fxChoice = fxOn() ? '0' : '1'; put('val-bruitages', fxChoice); go(); setTimeout(() => sfx('blade'), 150); };
  $('mv').oninput = () => { vol = +$('mv').value; put('val-volume', vol); apply(); show(); };
  $('fv').oninput = () => { fxVol = +$('fv').value; put('val-bruitages-volume', fxVol); apply(); show(); };
  $('fv').onchange = () => sfx('blade'); // aperçu
  $('mx').onclick = () => dlg.close(); show(); dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
// Les navigateurs n'autorisent le son qu'après un premier geste.
for (const e of ['click', 'keydown']) document.addEventListener(e, () => { if (any() && (!ctx || ctx.state !== 'running')) start(); });
document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else if (any()) ctx.resume(); } });
export const _state = () => ({ on: on(), fx: fxOn(), fxGain: fxGain && fxGain.gain.value, vol, ctx: ctx && ctx.state, gain: gain && gain.gain.value, t: ctx && ctx.currentTime });
