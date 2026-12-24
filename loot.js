// Équipement : objets tirés au sort, partagés par le serveur et les écrans.
export const SLOTS = { arme: 'Arme', armure: 'Armure', bijou: 'Bijou' };
export const RAR = [{ n: 'Commun', c: '#c9c2b0' }, { n: 'Rare', c: '#5fa8e8' }, { n: 'Épique', c: '#c07be8' }, { n: 'Légendaire', c: '#f0a32e' }];
// lo-hi : valeur de base, qui grandit de zone en zone. s = fin du nom de l'objet
export const STATS = {
  pv: { n: 'PV maximum', lo: 5, hi: 9, s: 'du colosse' }, atk: { n: 'puissance', lo: 1, hi: 1, s: 'du bourreau' }, res: { n: 'résistance', lo: 1, hi: 1, s: 'du rempart' },
  gar: { n: 'garde par tour', lo: 1, hi: 3, s: 'du guet' }, esq: { n: 'esquive', lo: 3, hi: 6, p: 1, s: 'du chat' }, crit: { n: 'critique', lo: 5, hi: 9, p: 1, s: 'du faucon' }, vit: { n: 'vitesse', lo: 1, hi: 1, s: 'du messager' },
  feu: { n: 'pouvoir de feu', lo: 1, hi: 2, s: 'de braise' }, eau: { n: 'pouvoir d’eau', lo: 1, hi: 2, s: 'des sources' }, terre: { n: 'pouvoir de terre', lo: 1, hi: 2, s: 'de granit' }, air: { n: 'pouvoir d’air', lo: 1, hi: 2, s: 'des vents' },
};
const BASE = {
  arme: { l: [['Épée', 'sword'], ['Dague', 'knife'], ['Masse', 'mace'], ['Arc', 'bow'], ['Bâton', 'staff'], ['Marteau', 'hammer']], s: ['atk', 'crit', 'feu', 'eau', 'terre', 'air'] },
  armure: { l: [['Haubert', 'mail'], ['Écu', 'shield'], ['Heaume', 'helm'], ['Bottes', 'boot'], ['Gants', 'gauntlet']], s: ['pv', 'res', 'gar', 'esq', 'terre', 'eau'] },
  bijou: { l: [['Anneau', 'ring'], ['Médaille', 'sun'], ['Talisman', 'feather'], ['Couronne', 'crown']], s: ['feu', 'eau', 'terre', 'air', 'vit', 'crit', 'esq', 'pv'] },
};
const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)];
export function makeItem(i, w, zone) { // w : poids des raretés
  let x = Math.random() * w.reduce((a, b) => a + b), r = 0; while ((x -= w[r]) > 0 && r < 3) r++;
  const s = pick(Object.keys(BASE)), b = BASE[s], [n, m] = pick(b.l), pool = [...b.s], st = {}; let first;
  for (let j = 0; j <= r; j++) { const k = pool.splice(R(pool.length), 1)[0], d = STATS[k]; first ??= k; st[k] = Math.max(1, Math.round((d.lo + Math.random() * (d.hi - d.lo)) * (1 + zone * .45 + r * .1))); }
  return { i, s, m, r, st, n: `${n} ${STATS[first].s}` };
}
const CAP = { esq: 40, crit: 60 };
export const stat = (p, k) => { let n = 0; if (p.eq) for (const it of Object.values(p.eq)) if (it) n += it.st[k] || 0; return CAP[k] ? Math.min(CAP[k], n) : n; };
export const statText = st => Object.entries(st).map(([k, v]) => `+${v}${STATS[k].p ? ' %' : ''} ${STATS[k].n}`);
export const price = it => [40, 70, 115, 180][it.r];
export const resale = it => [10, 18, 30, 50][it.r];
