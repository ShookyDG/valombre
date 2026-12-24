// Bruitages originaux, synthétisés à la volée : chaque son reçoit (contexte, sortie, instant).
let noiseBuf, noiseRate;
const env = (c, t, d, v, a = .004) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); return g; };
function noise(c, o, t, d, v, type, f1, f2, q = 1, a) { // souffle filtré
  if (!noiseBuf || noiseRate !== c.sampleRate) { noiseRate = c.sampleRate; noiseBuf = c.createBuffer(1, noiseRate, noiseRate); const x = noiseBuf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = env(c, t, d, v, a); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d); s.connect(f).connect(g).connect(o); s.start(t, Math.random() * .8); s.stop(t + d + .03);
}
function tone(c, o, t, d, v, type, f1, f2 = f1, a) { // note, glissée ou non
  const s = c.createOscillator(), g = env(c, t, d, v, a); s.type = type; s.frequency.setValueAtTime(f1, t); s.frequency.exponentialRampToValueAtTime(f2, t + d); s.connect(g).connect(o); s.start(t); s.stop(t + d + .03);
}
const metal = (c, o, t, d, v, f) => [1, 1.51, 2.27, 3.42, 4.6].forEach((m, i) => tone(c, o, t, d / (1 + i * .35), v / (1 + i * .5), 'sine', f * m));
const r = (a, b) => a + Math.random() * (b - a);
export const SOUNDS = {
  blade: (c, o, t) => { noise(c, o, t, .16, .55, 'bandpass', 1400, 6500, 1.4, .03); metal(c, o, t + .08, .32, .2, r(820, 980)); noise(c, o, t + .08, .09, .5, 'lowpass', 1800, 300); },
  arrow: (c, o, t) => { tone(c, o, t, .09, .35, 'triangle', 210, 120); noise(c, o, t + .02, .16, .4, 'bandpass', 5200, 1700, 3, .02); tone(c, o, t + .16, .1, .7, 'sine', 190, 75); noise(c, o, t + .16, .05, .5, 'lowpass', 2400, 500); },
  blunt: (c, o, t) => { tone(c, o, t, .26, 1, 'sine', r(130, 155), 42); noise(c, o, t, .12, .8, 'lowpass', 1300, 180); },
  fire: (c, o, t) => { noise(c, o, t, .55, .75, 'lowpass', 500, 2600, .7, .09); noise(c, o, t + .05, .5, .3, 'bandpass', 900, 350, 1, .05); for (let i = 0; i < 5; i++) noise(c, o, t + r(.1, .5), .03, .35, 'highpass', 3000, 5000); },
  blast: (c, o, t) => { tone(c, o, t, .6, 1, 'sine', 110, 28); noise(c, o, t, .7, 1, 'lowpass', 3500, 120); },
  acid: (c, o, t) => { for (let i = 0; i < 4; i++) { const f = r(260, 420); tone(c, o, t + i * .06, .09, .4, 'sine', f, f * 1.9); } noise(c, o, t + .1, .35, .2, 'highpass', 3500, 6000, 1, .05); },
  bite: (c, o, t) => { tone(c, o, t, .24, .4, 'sawtooth', r(105, 130), 62, .03); noise(c, o, t + .16, .05, .9, 'bandpass', 1900, 900, 2); noise(c, o, t + .21, .09, .7, 'lowpass', 900, 200); },
  caw: (c, o, t) => { tone(c, o, t, .2, .28, 'sawtooth', r(720, 820), 480, .02); noise(c, o, t, .2, .4, 'bandpass', 1700, 1100, 4, .02); noise(c, o, t + .16, .09, .6, 'bandpass', 3500, 1200, 1); },
  toll: (c, o, t) => { [1, 2, 2.4, 3, 4.2].forEach((m, i) => tone(c, o, t, 1.3 / (1 + i * .4), .5 / (1 + i * .5), 'sine', 147 * m)); noise(c, o, t, .05, .5, 'lowpass', 2500, 500); },
  anvil: (c, o, t) => { metal(c, o, t, .5, .36, r(1080, 1220)); tone(c, o, t, .14, .8, 'sine', 170, 60); noise(c, o, t, .04, .6, 'highpass', 2500, 5000); },
  lute: (c, o, t) => [294, 370, 440].forEach((f, i) => { tone(c, o, t + i * .035, .5, .3, 'triangle', f, f, .003); tone(c, o, t + i * .035, .22, .12, 'sawtooth', f * 2, f * 2, .003); }),
  water: (c, o, t) => { noise(c, o, t, .5, .6, 'lowpass', 400, 1800, 1, .12); for (let i = 0; i < 3; i++) { const f = r(400, 700); tone(c, o, t + .1 + i * .08, .1, .2, 'sine', f, f * 1.6); } },
  wind: (c, o, t) => { noise(c, o, t, .38, .55, 'bandpass', 500, 2600, 3, .1); noise(c, o, t + .1, .3, .3, 'bandpass', 2400, 700, 4, .08); },
  rock: (c, o, t) => { tone(c, o, t, .3, 1, 'sine', 95, 34); for (let i = 0; i < 5; i++) noise(c, o, t + i * .05, .08, .6 - i * .08, 'lowpass', r(500, 1100), 160); },
  loot: (c, o, t) => [784, 988, 1175, 1568].forEach((f, i) => tone(c, o, t + i * .06, .35, .18, 'triangle', f, f, .005)),
  hurt: (c, o, t) => { tone(c, o, t, .16, .7, 'sine', 170, 60); noise(c, o, t, .08, .5, 'lowpass', 1500, 300); },
  parry: (c, o, t) => { metal(c, o, t, .3, .28, r(560, 640)); noise(c, o, t, .05, .5, 'highpass', 2500, 5000); },
  guard: (c, o, t) => { tone(c, o, t, .14, .55, 'triangle', 160, 95); metal(c, o, t + .02, .2, .1, 430); },
  heal: (c, o, t) => [523, 659, 784].forEach((f, i) => tone(c, o, t + i * .07, .32, .22, 'sine', f, f, .02)),
  buff: (c, o, t) => { tone(c, o, t, .4, .22, 'sawtooth', 98, 147, .06); tone(c, o, t, .4, .2, 'triangle', 196, 294, .06); },
  curse: (c, o, t) => { tone(c, o, t, .35, .3, 'triangle', 330, 165, .02); tone(c, o, t, .35, .25, 'triangle', 349, 170, .02); },
  roar: (c, o, t) => { tone(c, o, t, .8, .5, 'sawtooth', 95, 48, .1); noise(c, o, t, .8, .6, 'bandpass', 500, 220, 1.5, .1); },
  die: (c, o, t) => { tone(c, o, t, .5, .4, 'sawtooth', 190, 45); tone(c, o, t + .32, .25, .9, 'sine', 95, 36); noise(c, o, t + .32, .18, .5, 'lowpass', 900, 150); },
  card: (c, o, t) => noise(c, o, t, .09, .3, 'bandpass', 1800, 4200, 1.2, .015),
  win: (c, o, t) => [[392, 0], [392, .14], [392, .28], [523, .42], [659, .42], [784, .42]].forEach(([f, d]) => { tone(c, o, t + d, d === .42 ? 1 : .15, .16, 'sawtooth', f, f, .02); tone(c, o, t + d, d === .42 ? 1 : .15, .2, 'triangle', f, f, .02); }),
  lose: (c, o, t) => [220, 208, 175, 147].forEach((f, i) => tone(c, o, t + i * .28, i === 3 ? 1.1 : .32, .35, 'triangle', f, f, .03)),
};
// Son d'une carte d'après son illustration, d'un monstre d'après sa famille.
const BY = { sword: 'blade', knife: 'blade', sickle: 'blade', arrow: 'arrow', bow: 'arrow', target: 'arrow', eye: 'arrow', flame: 'fire', flask: 'fire', tower: 'fire', burst: 'blast', barrel: 'blast', star: 'blast', herb: 'acid', water: 'water', wave: 'water', frost: 'water', smoke: 'wind', wind: 'wind', swirl: 'wind', bolt: 'blast', rock: 'rock', lute: 'lute', crown: 'lute', hammer: 'anvil', anvil: 'anvil', shoe: 'anvil', mushroom: 'acid', pot: 'acid' };
const OWN = { acide: 'acid', instable: 'blast', umbo: 'blunt', fournaise: 'fire', viser: 'arrow' };
export const cardSound = (k, art) => OWN[k] || BY[art[1][0]] || 'blunt';
export const FOE_SOUND = { wolf: 'bite', boar: 'blunt', crow: 'caw', hood: 'blade', skel: 'blade', spider: 'bite', ogre: 'blunt', knight: 'blade', stag: 'blunt', bell: 'toll', dragon: 'fire', wisp: 'fire', golem: 'rock' };
