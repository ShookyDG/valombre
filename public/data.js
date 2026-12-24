// Données du jeu, partagées par le serveur et les écrans.
// Effets : [opération, valeur, répétitions]. hi / lo = bonus de jour / de nuit. x = carte à usage unique par combat.
// a = illustration : [fond, [motif, x, y, taille, rotation], ...] (voir art.js)
// Chaque élément craint le suivant : l'air attise le feu, l'eau éteint le feu, la terre boit l'eau, l'air use la terre.
export const ELEM = {
  feu: { n: 'Feu', ic: 'flame', col: '#d9502b', weak: 'eau', d: 'Dégâts, brûlure et attaques de zone', kit: ['etincelle', 'brandon'], reso: 'brûlure 2 à tous les ennemis' },
  eau: { n: 'Eau', ic: 'water', col: '#2f7fc0', weak: 'terre', d: 'Soins, régénération et bonus', kit: ['rosee', 'givre'], reso: 'soigne 2 PV à la compagnie' },
  terre: { n: 'Terre', ic: 'rock', col: '#8d6b3c', weak: 'air', d: 'Garde et résistance', kit: ['galet', 'glaise'], reso: '+3 garde à la compagnie' },
  air: { n: 'Air', ic: 'wind', col: '#5fa79e', weak: 'feu', d: 'Pioche, vitesse et esquive', kit: ['brise', 'bourrasque'], reso: 'pioche 1 carte' },
};
export const DIFF = [
  { n: 'Écuyer', d: 'Pour découvrir', hp: 1, dmg: .95, x: 0 },
  { n: 'Chevalier', d: 'Le jeu normal', hp: 1.15, dmg: 1.06, x: .2 },
  { n: 'Légende', d: 'Sans pitié', hp: 1.3, dmg: 1.18, x: .35 },
];
export const DECK_MIN = 10, DECK_MAX = 20;
export const HEROES = {
  alienor: { n: 'Aliénor', e: 'air', r: 'Archère', d: 'Marque sa proie, puis frappe fort.', hp: 78, col: '#3f8a5a', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','viser','doublet'] },
  baudouin: { n: 'Baudouin', e: 'terre', r: 'Chevalier', d: 'Encaisse et protège la compagnie.', hp: 72, col: '#2f56a8', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','umbo','rempart'] },
  melisende: { n: 'Mélisende', e: 'feu', r: 'Alchimiste', d: 'Touche tous les ennemis à la fois.', hp: 74, col: '#c8372d', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','fiole','creuset'] },
  odon: { n: 'Frère Odon', e: 'eau', r: 'Moine herboriste', d: 'Soigne, empoisonne et affaiblit.', hp: 76, col: '#8a5a2b', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','cigue','tisane'] },
  perrin: { n: 'Perrin', e: 'air', r: 'Ménestrel', d: 'Fait piocher et galvanise les autres.', hp: 78, col: '#8a4fa3', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','couplet','aubade'] },
  brune: { n: 'Brune', e: 'feu', r: 'Forgeronne', d: 'Gagne en force et cogne dur.', hp: 78, col: '#d0742c', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','marteau','affuter'] },
};
export const CARDS = {
  frappe: { n: 'Estoc', c: 1, fx: [['dmg', 6]], a: ['gueules', ['sword', 50, 30, 1.05, 50]] },
  garde: { n: 'Lever l’écu', c: 1, fx: [['blk', 5]], a: ['azur', ['shield', 50, 30, 1.05, 0]] },
  vase: { n: 'Boue', c: 1, x: 1, junk: 1, fx: [], a: ['plaine', ['boot', 48, 36, 1, -12], ['drop', 74, 22, .4, 0]] },
  // Aliénor
  viser: { h: 'alienor', n: 'Viser le cœur', c: 1, s: 1, fx: [['dmg', 4], ['mark', 3]], a: ['foret', ['target', 66, 30, .9, 0], ['arrow', 36, 32, .9, 90]] },
  doublet: { h: 'alienor', n: 'Double trait', c: 1, s: 1, fx: [['dmg', 3, 2]], hi: [['draw', 1]], a: ['sinople', ['arrow', 50, 22, 1.1, 80], ['arrow', 50, 40, 1.1, 100]] },
  pluie: { h: 'alienor', n: 'Pluie de flèches', c: 2, fx: [['dmg', 4, 4]], a: ['plaine', ['arrow', 22, 20, .8, 200], ['arrow', 42, 32, .8, 200], ['arrow', 62, 18, .8, 200], ['arrow', 80, 34, .8, 200]] },
  carreau: { h: 'alienor', n: 'Grand arc d’if', c: 2, fx: [['dmg', 14]], lo: [['mark', 4]], a: ['nuit', ['bow', 50, 32, 1.15, 0], ['arrow', 52, 32, 1, 90]] },
  affut: { h: 'alienor', n: 'À l’affût', c: 1, fx: [['dmg', 8]], hi: [['dmg', 6]], a: ['foret', ['eye', 50, 30, 1.1, 0]] },
  leurre: { h: 'alienor', n: 'Leurre', c: 0, fx: [['mark', 3]], lo: [['draw', 1]], a: ['foret', ['feather', 38, 32, .9, -20], ['bell', 66, 30, .7, 10]] },
  battue: { h: 'alienor', n: 'Sonner la battue', c: 1, fx: [['markAll', 3], ['blk', 5]], a: ['sinople', ['horn', 50, 32, 1.1, 0]] },
  loup: { h: 'alienor', n: 'Sang du loup', c: 1, x: 1, fx: [['str', 2]], a: ['nuit', ['moon', 76, 18, .55, 0], ['wolfhead', 44, 34, 1.05, 0]] },
  coutelas: { h: 'alienor', n: 'Coutelas', c: 1, fx: [['dmg', 7], ['draw', 1]], a: ['gueules', ['knife', 50, 30, 1.05, 40]] },
  traque: { h: 'alienor', n: 'La longue traque', c: 2, x: 1, fx: [['pw_str', 1]], a: ['foret', ['boot', 32, 38, .7, 0], ['moon', 72, 22, .8, 0]] },
  baliste: { h: 'alienor', n: 'Trait de baliste', c: 3, fx: [['dmg', 26]], lo: [['oxy', 1]], a: ['mur', ['bow', 40, 32, 1.1, 0], ['arrow', 54, 32, 1.4, 90]] },
  sousbois: { h: 'alienor', n: 'Pas de renarde', c: 1, fx: [['blk', 5], ['dodge', 1]], hi: [['draw', 1]], a: ['foret', ['H.alienor', 50, 36, .5, 0]] },
  // Baudouin
  umbo: { h: 'baudouin', n: 'Coup d’écu', c: 1, s: 1, fx: [['dmg', 5], ['blk', 5]], a: ['gueules', ['burst', 64, 28, 1, 0], ['shield', 44, 32, 1, -14]] },
  rempart: { h: 'baudouin', n: 'Derrière moi !', c: 1, s: 1, fx: [['blkAlly', 9]], a: ['plaine', ['H.baudouin', 40, 36, .5, 0], ['shield', 68, 36, .8, 8]] },
  masse: { h: 'baudouin', n: 'Tout le poids', c: 2, fx: [['dmgBlk', 1]], lo: [['blk', 6]], a: ['mur', ['mace', 52, 32, 1.15, 35]] },
  tortue: { h: 'baudouin', n: 'Mur de pavois', c: 2, fx: [['blkAll', 8]], hi: [['draw', 1]], a: ['plaine', ['shield', 24, 34, .85, 0], ['shield', 76, 34, .85, 0], ['shield', 50, 32, 1, 0]] },
  riposte: { h: 'baudouin', n: 'Garde haute', c: 1, fx: [['blk', 6], ['thorns', 2]], a: ['azur', ['sword', 40, 32, 1, 25], ['sword', 60, 32, 1, -25]] },
  haubert: { h: 'baudouin', n: 'Haubert', c: 1, fx: [['blk', 9]], lo: [['blk', 4]], a: ['azur', ['mail', 50, 32, 1.05, 0]] },
  charge: { h: 'baudouin', n: 'Charge', c: 2, fx: [['dmg', 12], ['weak', 2]], a: ['plaine', ['helm', 34, 32, 1, -10], ['burst', 72, 30, .9, 0]] },
  serment: { h: 'baudouin', n: 'Le Serment', c: 2, x: 1, fx: [['pw_blk', 5]], a: ['or', ['sword', 50, 34, 1.1, 180], ['candle', 20, 36, .8, 0], ['candle', 80, 36, .8, 0]] },
  fleau: { h: 'baudouin', n: 'Fléau d’armes', c: 1, fx: [['dmgAll', 6]], lo: [['blk', 5]], a: ['gueules', ['chain', 40, 30, 1, 40], ['spike', 70, 38, .75, 0]] },
  cri: { h: 'baudouin', n: 'Cri de guerre', c: 0, x: 1, fx: [['oxy', 2]], a: ['feu', ['banner', 50, 32, 1.05, 0]] },
  pointes: { h: 'baudouin', n: 'Armure à pointes', c: 1, x: 1, fx: [['thorns', 4]], a: ['mur', ['spike', 50, 32, 1.1, 0]] },
  releve: { h: 'baudouin', n: 'Main tendue', c: 1, fx: [['blkAlly', 7], ['healAlly', 3]], a: ['or', ['heart', 50, 24, .8, 0], ['gauntlet', 50, 44, .85, 0]] },
  // Mélisende
  fiole: { h: 'melisende', n: 'Fiole ardente', c: 1, s: 1, fx: [['dmgAll', 7]], lo: [['blk', 4]], a: ['feu', ['flask', 50, 32, 1.05, 25]] },
  creuset: { h: 'melisende', n: 'Creuset', c: 0, s: 1, fx: [['draw', 1]], hi: [['oxy', 1]], a: ['mur', ['flame', 50, 48, .8, 0], ['pot', 50, 28, .95, 0]] },
  brasier: { h: 'melisende', n: 'Grand brasier', c: 2, fx: [['dmgAll', 13]], hi: [['dmgAll', 4]], a: ['feu', ['flame', 26, 38, .9, 0], ['flame', 74, 38, .9, 0], ['flame', 50, 32, 1.3, 0]] },
  chapelet: { h: 'melisende', n: 'Chapelet de pétards', c: 2, fx: [['dmgAll', 4, 3]], a: ['nuit', ['burst', 24, 24, .75, 0], ['burst', 52, 38, .9, 20], ['burst', 80, 22, .7, 40]] },
  acide: { h: 'melisende', n: 'Eau-forte', c: 1, fx: [['dmg', 11], ['weak', 1]], a: ['sinople', ['flask', 38, 28, .9, 60], ['drop', 68, 38, .7, 0]] },
  athanor: { h: 'melisende', n: 'Athanor', c: 2, x: 1, fx: [['pw_zap', 4]], a: ['mur', ['tower', 50, 32, 1, 0], ['flame', 50, 42, .5, 0]] },
  fumee: { h: 'melisende', n: 'Écran de fumée', c: 1, fx: [['blk', 8], ['weakAll', 1]], a: ['nuit', ['smoke', 50, 32, 1.2, 0]] },
  instable: { h: 'melisende', n: 'Mélange instable', c: 1, fx: [['dmg', 19], ['hurt', 3]], a: ['feu', ['burst', 50, 32, 1.35, 10], ['flask', 50, 34, .75, -15]] },
  elixir: { h: 'melisende', n: 'Élixir d’or', c: 1, x: 1, fx: [['oxy', 2], ['draw', 1]], a: ['or', ['flask', 50, 32, 1.05, 0], ['star', 22, 20, .5, 0], ['star', 80, 24, .5, 0]] },
  grimoire: { h: 'melisende', n: 'Grimoire', c: 1, fx: [['draw', 3]], a: ['gueules', ['book', 50, 32, 1.15, 0]] },
  comete: { h: 'melisende', n: 'Mauvaise étoile', c: 1, fx: [['markAll', 2]], lo: [['dmgAll', 5]], a: ['nuit', ['star', 62, 26, 1, 15], ['arrow', 30, 42, .5, 60]] },
  gants: { h: 'melisende', n: 'Gants de cuir', c: 1, fx: [['blk', 7]], lo: [['blk', 4]], a: ['azur', ['gauntlet', 36, 32, .95, -12], ['gauntlet', 66, 32, .95, 12]] },
  // Odon
  cigue: { h: 'odon', n: 'Ciguë', c: 1, s: 1, fx: [['brine', 7]], a: ['sinople', ['herb', 50, 32, 1.1, 0]] },
  tisane: { h: 'odon', n: 'Tisane de sauge', c: 1, s: 1, x: 1, fx: [['healAlly', 6]], a: ['or', ['bowl', 50, 36, 1.05, 0]] },
  champignons: { h: 'odon', n: 'Ronde de champignons', c: 2, fx: [['brineAll', 6]], hi: [['weakAll', 1]], a: ['foret', ['mushroom', 24, 40, .7, -8], ['mushroom', 76, 40, .7, 8], ['mushroom', 50, 34, 1, 0]] },
  bourdon: { h: 'odon', n: 'Bourdon de pèlerin', c: 1, fx: [['dmg', 8]], lo: [['brine', 4]], a: ['plaine', ['staff', 50, 32, 1.1, 25]] },
  cantique: { h: 'odon', n: 'Cantique', c: 1, x: 1, fx: [['strAll', 1]], a: ['or', ['candle', 26, 34, .9, 0], ['book', 54, 34, .9, 0], ['candle', 82, 34, .9, 0]] },
  infuser: { h: 'odon', n: 'Laisser infuser', c: 1, x: 1, fx: [['brineX', 2]], a: ['nuit', ['pot', 50, 36, 1, 0], ['drop', 34, 14, .4, 0], ['drop', 62, 12, .45, 0]] },
  bure: { h: 'odon', n: 'Robe de bure', c: 1, fx: [['blk', 7], ['brine', 2]], a: ['mur', ['H.odon', 50, 36, .5, 0]] },
  banquet: { h: 'odon', n: 'Table du prieuré', c: 2, x: 1, fx: [['healAll', 5]], lo: [['blkAll', 5]], a: ['gueules', ['bread', 28, 38, .8, 0], ['bowl', 56, 38, .8, 0], ['candle', 82, 32, .8, 0]] },
  serpe: { h: 'odon', n: 'Serpe', c: 0, fx: [['dmg', 4]], hi: [['brine', 2]], a: ['sinople', ['sickle', 50, 32, 1.1, 0]] },
  encens: { h: 'odon', n: 'Encens lourd', c: 1, fx: [['weakAll', 1], ['blk', 5]], a: ['azur', ['smoke', 50, 22, .9, 0], ['bowl', 50, 46, .7, 0]] },
  jardin: { h: 'odon', n: 'Jardin défendu', c: 2, x: 1, fx: [['pw_brine', 3]], a: ['foret', ['herb', 28, 34, .8, -10], ['skull', 52, 38, .7, 0], ['herb', 76, 34, .8, 10]] },
  pain: { h: 'odon', n: 'Rompre le pain', c: 1, fx: [['blkAlly', 6], ['draw', 1]], a: ['or', ['bread', 50, 34, 1.1, 0]] },
  // Perrin
  couplet: { h: 'perrin', n: 'Couplet moqueur', c: 1, s: 1, fx: [['dmg', 7], ['weak', 1]], a: ['gueules', ['lute', 50, 32, 1.05, 35]] },
  aubade: { h: 'perrin', n: 'Aubade', c: 0, s: 1, fx: [['drawAlly', 1]], hi: [['draw', 1]], a: ['plaine', ['sun', 74, 22, .6, 0], ['lute', 40, 34, .95, 20]] },
  ballade: { h: 'perrin', n: 'Ballade du soir', c: 1, fx: [['drawAlly', 2]], lo: [['blkAlly', 5]], a: ['nuit', ['moon', 76, 20, .6, 0], ['H.perrin', 40, 36, .5, 0]] },
  marche: { h: 'perrin', n: 'Marche de guerre', c: 2, x: 1, fx: [['strAll', 1], ['blkAll', 4]], a: ['plaine', ['banner', 28, 32, .9, 0], ['drum', 66, 36, .9, 0]] },
  tambour: { h: 'perrin', n: 'Roulement de tambour', c: 1, fx: [['dmgAll', 6]], hi: [['markAll', 1]], a: ['feu', ['drum', 50, 34, 1.1, 0]] },
  berceuse: { h: 'perrin', n: 'Berceuse', c: 2, fx: [['weakAll', 2]], lo: [['healAll', 2]], a: ['nuit', ['moon', 34, 30, 1, 0], ['star', 70, 22, .4, 0], ['star', 82, 40, .3, 10]] },
  entrain: { h: 'perrin', n: 'Rythme endiablé', c: 1, x: 1, fx: [['oxyAlly', 2]], a: ['feu', ['lute', 38, 32, .9, 15], ['flame', 72, 36, .8, 0]] },
  grimace: { h: 'perrin', n: 'Grimace', c: 0, fx: [['weak', 1]], hi: [['draw', 1]], a: ['azur', ['mask', 50, 32, 1.1, 0]] },
  jonglerie: { h: 'perrin', n: 'Jonglerie', c: 1, fx: [['dmg', 3, 3]], a: ['or', ['knife', 24, 36, .75, -30], ['knife', 50, 24, .75, 0], ['knife', 76, 36, .75, 30]] },
  pirouette: { h: 'perrin', n: 'Pirouette', c: 1, fx: [['blk', 7]], hi: [['draw', 1]], a: ['sinople', ['boot', 36, 32, .85, -35], ['mask', 68, 30, .7, 15]] },
  geste: { h: 'perrin', n: 'Chanson de geste', c: 2, x: 1, fx: [['pw_song', 2]], a: ['or', ['book', 34, 34, .85, 0], ['lute', 70, 32, .85, 15]] },
  satire: { h: 'perrin', n: 'Satire', c: 1, fx: [['dmg', 8], ['mark', 2]], a: ['gueules', ['crown', 40, 32, .9, -15], ['feather', 70, 30, .9, 20]] },
  // Brune
  marteau: { h: 'brune', n: 'Coup de marteau', c: 1, s: 1, fx: [['dmg', 9], ['hurt', 1]], a: ['gueules', ['hammer', 50, 32, 1.1, 35]] },
  affuter: { h: 'brune', n: 'Affûter', c: 0, s: 1, x: 1, fx: [['str', 1]], a: ['mur', ['sword', 44, 30, .95, 60], ['burst', 74, 40, .45, 0]] },
  enclume: { h: 'brune', n: 'Lâcher d’enclume', c: 2, fx: [['dmg', 15]], hi: [['blk', 5]], a: ['azur', ['anvil', 50, 32, 1.15, -12]] },
  trempe: { h: 'brune', n: 'Acier trempé', c: 1, fx: [['blk', 8]], lo: [['thorns', 1]], a: ['azur', ['shield', 40, 32, .95, 0], ['drop', 74, 30, .6, 0]] },
  fournaise: { h: 'brune', n: 'Ouvrir la fournaise', c: 2, fx: [['dmgAll', 10]], lo: [['dmgAll', 4]], a: ['mur', ['flame', 50, 34, 1.2, 0]] },
  ferrouge: { h: 'brune', n: 'Fer rouge', c: 1, fx: [['dmg', 6], ['brine', 3]], a: ['feu', ['shoe', 50, 32, 1.05, 0]] },
  soufflet: { h: 'brune', n: 'Coup de soufflet', c: 0, x: 1, fx: [['oxy', 2], ['hurt', 2]], a: ['mur', ['flame', 34, 36, .9, 0], ['smoke', 70, 26, .7, 0]] },
  fercheval: { h: 'brune', n: 'Porte-bonheur', c: 1, fx: [['blkAlly', 5], ['drawAlly', 1]], a: ['or', ['shoe', 50, 32, 1.05, 180]] },
  rajuster: { h: 'brune', n: 'Rajuster l’armure', c: 1, fx: [['blkAlly', 10]], a: ['mur', ['mail', 40, 32, .9, 0], ['hammer', 74, 32, .75, 20]] },
  martelage: { h: 'brune', n: 'Martelage', c: 1, fx: [['dmg', 2, 4]], a: ['feu', ['anvil', 50, 44, .85, 0], ['hammer', 60, 20, .8, 50]] },
  cuir: { h: 'brune', n: 'Tablier de cuir', c: 1, fx: [['blk', 6], ['thorns', 1]], a: ['sinople', ['H.brune', 50, 36, .5, 0]] },
  chefdoeuvre: { h: 'brune', n: 'Chef-d’œuvre', c: 3, x: 1, fx: [['str', 4]], a: ['or', ['sword', 50, 32, 1.15, 0], ['star', 22, 22, .5, 0], ['star', 78, 22, .5, 0]] },
  // Communes à tous
  eclipse: { n: 'Éclipse', c: 0, x: 1, fx: [['tide', 1], ['draw', 1]], a: ['nuit', ['sun', 44, 32, 1.1, 0], ['moon', 58, 32, .95, 0]] },
  palissade: { n: 'Palissade', c: 0, fx: [['blk', 4]], a: ['plaine', ['fence', 50, 36, 1.1, 0]] },
  lanterne: { n: 'Lanterne', c: 1, fx: [['draw', 2]], hi: [['blk', 4]], a: ['nuit', ['lantern', 50, 32, 1.1, 0]] },
  poix: { n: 'Poix bouillante', c: 1, fx: [['dmgAll', 4], ['weakAll', 1]], a: ['mur', ['pot', 40, 24, .9, 50], ['drop', 72, 40, .7, 0]] },
  banniere: { n: 'Bannière commune', c: 1, fx: [['blkAll', 5]], a: ['plaine', ['banner', 50, 32, 1.1, 0]] },
  tonneau: { n: 'Tonneau de poudre', c: 2, x: 1, fx: [['dmgAll', 18]], a: ['feu', ['barrel', 50, 34, 1.05, 0], ['burst', 66, 14, .5, 0]] },
  bandage: { n: 'Linge propre', c: 1, x: 1, fx: [['healAlly', 7]], a: ['azur', ['heart', 50, 32, 1.1, 0]] },
  dague: { n: 'Dague cachée', c: 1, fx: [['dmg', 7]], lo: [['dmg', 5]], a: ['nuit', ['moon', 76, 20, .55, 0], ['knife', 44, 34, 1, 40]] },
  // Feu
  etincelle: { e: 'feu', n: 'Étincelle', c: 0, fx: [['dmg', 4]], hi: [['burn', 1]], a: ['nuit', ['burst', 50, 32, .8, 0]] },
  brandon: { e: 'feu', n: 'Brandon', c: 1, fx: [['dmg', 5], ['burn', 3]], a: ['feu', ['mace', 50, 40, .8, 20], ['flame', 62, 20, .7, 10]] },
  globe: { e: 'feu', n: 'Globe de feu', c: 2, fx: [['dmgAll', 9], ['burnAll', 2]], a: ['nuit', ['sun', 50, 32, 1, 0], ['flame', 50, 30, .7, 0]] },
  cendres: { e: 'feu', n: 'Pluie de cendres', c: 1, fx: [['burnAll', 3]], lo: [['draw', 1]], a: ['mur', ['smoke', 50, 20, .9, 0], ['flame', 30, 46, .45, 0], ['flame', 52, 48, .45, 0], ['flame', 74, 46, .45, 0]] },
  langue: { e: 'feu', n: 'Langue de flamme', c: 1, fx: [['dmg', 9]], hi: [['burn', 3]], a: ['gueules', ['flame', 50, 32, 1.2, 60]] },
  attiser: { e: 'feu', r: 2, n: 'Attiser', c: 1, fx: [['ignite', 3]], a: ['feu', ['wind', 32, 32, .9, 0], ['flame', 70, 32, 1, 0]] },
  sangbrulant: { e: 'feu', r: 2, n: 'Sang brûlant', c: 1, x: 1, fx: [['str', 2], ['hurt', 3]], a: ['feu', ['heart', 50, 34, 1, 0], ['flame', 50, 14, .6, 0]] },
  buche: { e: 'feu', r: 2, n: 'Feu couvant', c: 2, x: 1, fx: [['pw_burn', 2]], a: ['foret', ['flame', 50, 30, .95, 0], ['fence', 50, 56, .6, 0]] },
  phenix: { e: 'feu', r: 3, n: 'Plume ardente', c: 2, x: 1, fx: [['dmgAll', 14], ['healAll', 4]], a: ['or', ['flame', 50, 34, 1.2, 0], ['feather', 50, 30, 1, 0]] },
  braises: { e: 'feu', r: 3, n: 'Ciel de braises', c: 3, fx: [['dmgAll', 7, 3]], a: ['nuit', ['flame', 24, 22, .7, 200], ['flame', 52, 34, .9, 200], ['flame', 80, 20, .7, 200]] },
  // Eau
  rosee: { e: 'eau', n: 'Rosée', c: 0, fx: [['regen', 2]], a: ['foret', ['water', 38, 30, .7, 0], ['water', 64, 36, .9, 0]] },
  source: { e: 'eau', n: 'Source claire', c: 1, fx: [['regenAlly', 4]], a: ['onde', ['bowl', 50, 38, .9, 0], ['water', 50, 14, .6, 0]] },
  lamefond: { e: 'eau', n: 'Lame de fond', c: 2, fx: [['dmgAll', 9], ['weakAll', 1]], a: ['onde', ['wave', 50, 32, 1.25, 0]] },
  purifier: { e: 'eau', n: 'Eau lustrale', c: 1, fx: [['healAlly', 5], ['cleanse', 1]], hi: [['draw', 1]], a: ['azur', ['water', 50, 30, 1, 0], ['star', 76, 20, .4, 0]] },
  givre: { e: 'eau', n: 'Givre', c: 1, fx: [['dmg', 6], ['weak', 1]], a: ['onde', ['frost', 50, 32, 1.1, 0]] },
  porteur: { e: 'eau', n: 'Courant porteur', c: 1, x: 1, fx: [['strAlly', 2]], a: ['onde', ['wave', 40, 42, .8, 0], ['fist', 62, 24, .8, 0]] },
  pluiedouce: { e: 'eau', r: 2, n: 'Pluie douce', c: 2, fx: [['regenAll', 3]], a: ['azur', ['smoke', 50, 18, .9, 0], ['water', 30, 46, .4, 0], ['water', 50, 50, .4, 0], ['water', 70, 46, .4, 0]] },
  bapteme: { e: 'eau', r: 2, n: 'Eau du serment', c: 1, x: 1, fx: [['strAll', 1], ['regenAll', 1]], a: ['or', ['sword', 36, 32, .9, 0], ['water', 66, 32, .9, 0]] },
  fontaine: { e: 'eau', r: 3, n: 'Fontaine sacrée', c: 2, x: 1, fx: [['pw_regen', 2]], a: ['or', ['tower', 50, 34, .8, 0], ['water', 24, 32, .6, -20], ['water', 76, 32, .6, 20]] },
  deluge: { e: 'eau', r: 3, n: 'Déluge', c: 3, x: 1, fx: [['healAll', 10], ['cleanseAll', 1], ['dmgAll', 10]], a: ['onde', ['wave', 28, 38, .9, 0], ['wave', 72, 38, .9, 0], ['smoke', 50, 14, .8, 0]] },
  // Terre
  galet: { e: 'terre', n: 'Jet de pierre', c: 0, fx: [['dmg', 3], ['blk', 3]], a: ['plaine', ['rock', 50, 32, .85, 15]] },
  peau: { e: 'terre', n: 'Peau de pierre', c: 1, fx: [['armor', 2]], lo: [['blk', 4]], a: ['roche', ['mail', 50, 32, 1, 0]] },
  glaise: { e: 'terre', n: 'Rempart de glaise', c: 1, fx: [['blkAlly', 7], ['armorAlly', 1]], a: ['plaine', ['rock', 28, 38, .8, 0], ['rock', 72, 38, .8, 0], ['shield', 50, 30, .9, 0]] },
  muraille: { e: 'terre', n: 'Muraille', c: 2, fx: [['blk', 16]], a: ['roche', ['tower', 26, 34, .8, 0], ['tower', 50, 34, .95, 0], ['tower', 74, 34, .8, 0]] },
  eboulis: { e: 'terre', n: 'Éboulis', c: 2, fx: [['dmgAll', 7], ['blk', 7]], a: ['roche', ['rock', 28, 20, .7, 20], ['rock', 72, 22, .7, -20], ['rock', 50, 40, 1, 0]] },
  racines: { e: 'terre', n: 'Racines', c: 1, fx: [['weak', 1], ['blk', 7]], a: ['foret', ['herb', 50, 32, 1.1, 180]] },
  seisme: { e: 'terre', r: 2, n: 'Séisme', c: 2, fx: [['quake', 1]], a: ['feu', ['rock', 50, 32, 1.2, 0], ['burst', 80, 20, .4, 0], ['burst', 20, 20, .4, 0]] },
  bastion: { e: 'terre', r: 2, n: 'Bastion', c: 2, fx: [['blkAll', 6], ['armorAll', 1]], a: ['plaine', ['tower', 50, 30, 1.1, 0], ['shield', 24, 40, .6, 0], ['shield', 76, 40, .6, 0]] },
  montagne: { e: 'terre', r: 3, n: 'Cœur de montagne', c: 3, x: 1, fx: [['pw_armor', 2], ['blk', 10]], a: ['roche', ['rock', 50, 32, 1.25, 0], ['heart', 50, 32, .5, 0]] },
  geant: { e: 'terre', r: 3, n: 'Poing du géant', c: 3, fx: [['dmg', 22], ['blk', 15]], a: ['roche', ['fist', 50, 32, 1.25, 0]] },
  // Air
  brise: { e: 'air', n: 'Brise', c: 0, fx: [['draw', 1], ['swift', 1]], a: ['ciel', ['wind', 50, 32, 1, 0]] },
  pasdevent: { e: 'air', n: 'Pas de vent', c: 1, fx: [['dodge', 1]], lo: [['draw', 1]], a: ['ciel', ['boot', 56, 34, .9, 0], ['wing', 30, 28, .7, 0]] },
  bourrasque: { e: 'air', n: 'Bourrasque', c: 1, fx: [['dmg', 3, 2], ['draw', 1]], a: ['ciel', ['wind', 36, 24, .8, 0], ['wind', 62, 42, .9, 0]] },
  rafale: { e: 'air', n: 'Rafale de coups', c: 1, fx: [['flurry', 4]], a: ['ciel', ['fist', 26, 40, .6, 0], ['fist', 50, 30, .75, 0], ['fist', 76, 22, .9, 0]] },
  ailes: { e: 'air', n: 'Ailes prêtées', c: 1, fx: [['dodgeAlly', 1]], hi: [['drawAlly', 1]], a: ['ciel', ['wing', 34, 32, 1, 0], ['wing', 66, 32, 1, 0]] },
  tourbillon: { e: 'air', n: 'Tourbillon', c: 2, fx: [['dmgAll', 5, 2]], a: ['ciel', ['swirl', 50, 32, 1.25, 0]] },
  celerite: { e: 'air', r: 2, n: 'Célérité', c: 1, fx: [['draw', 2], ['swift', 2]], a: ['azur', ['boot', 58, 34, .8, 0], ['boot', 40, 34, .8, 0], ['wind', 22, 24, .5, 0]] },
  zephyr: { e: 'air', r: 2, n: 'Zéphyr', c: 2, x: 1, fx: [['dodgeAll', 1]], a: ['plaine', ['wind', 50, 28, 1.2, 0], ['feather', 78, 40, .5, 30]] },
  oeil: { e: 'air', r: 3, n: 'Œil du cyclone', c: 2, x: 1, fx: [['pw_draw', 1]], a: ['nuit', ['swirl', 50, 32, 1.3, 0], ['eye', 50, 32, .5, 0]] },
  foudre: { e: 'air', r: 3, n: 'Coup de foudre', c: 2, fx: [['dmg', 11, 2]], a: ['nuit', ['smoke', 50, 14, .9, 0], ['bolt', 50, 40, .9, 0]] },
};
// Élément et rareté des cartes de héros (r absent = commune, 2 = rare, 3 = légendaire)
const EL = { eclipse: 0, lanterne: 0, palissade: 'terre', poix: 'feu', banniere: 'terre', tonneau: 'feu', bandage: 'eau', dague: 'air', trempe: 'eau', enclume: 'terre', marteau: 'terre', cuir: 'terre', rajuster: 'terre', affuter: 'terre', fercheval: 'terre', loup: 0, fumee: 'air', gants: 'terre', acide: 'eau', elixir: 'eau', grimoire: 0, serpe: 'air', cri: 0, serment: 0 };
const RARE = 'loup traque serment pointes cri athanor elixir comete cantique infuser jardin banquet marche entrain geste satire soufflet martelage riposte brasier eclipse'.split(' '), LEG = 'baliste masse tonneau chefdoeuvre'.split(' ');
for (const [k, d] of Object.entries(CARDS)) {
  if (!d.e && !d.junk && k !== 'frappe' && k !== 'garde') { const e = k in EL ? EL[k] : d.h && HEROES[d.h].e; if (e) d.e = e; }
  d.r ??= LEG.includes(k) ? 3 : RARE.includes(k) ? 2 : 1;
}
export const RELICS = {
  coeur: { n: 'Cœur de chêne', ic: 'heart', d: '+10 PV maximum', max: 10 },
  carte: { n: 'Livre d’heures', ic: 'book', d: 'Début de combat : pioche 2 cartes', start: [['draw', 2]] },
  braise: { n: 'Braise éternelle', ic: 'flame', d: 'Début de combat : +1 ardeur', start: [['oxy', 1]] },
  ecusson: { n: 'Écu du grand-père', ic: 'shield', d: 'Début de combat : 8 de garde', start: [['blk', 8]] },
  croc: { n: 'Tête de loup', ic: 'wolfhead', d: 'Début de combat : +1 force', start: [['str', 1]] },
  ronce: { n: 'Étoile de fer', ic: 'spike', d: 'Début de combat : 2 riposte', start: [['thorns', 2]] },
  aube: { n: 'Médaille de l’aube', ic: 'sun', d: 'Chaque jour : 4 de garde', hi: [['blk', 4]] },
  corbeau: { n: 'Plume de minuit', ic: 'feather', d: 'Chaque nuit : 4 dégâts à tous les ennemis', lo: [['dmgAll', 4]] },
  miche: { n: 'Miche inépuisable', ic: 'bread', d: 'Fin de combat : soigne 5 PV', win: 5 },
  aconit: { n: 'Bouquet d’aconit', ic: 'herb', d: 'Début de combat : 3 poison à tous', start: [['brineAll', 3]] },
  bourse: { n: 'Bourse du péager', ic: 'purse', d: '+10 écus après chaque combat', gold: 10 },
  lampe: { n: 'Lanterne du guetteur', ic: 'lantern', d: 'Chaque jour : pioche 1 carte', hi: [['draw', 1]] },
};
// Intentions : atk dégâts,coups · blk · str · weak · vase (cartes Boue) · heal · tide (jour/nuit)
export const FOES = {
  loup: { n: 'Loup maigre', e: 'terre', art: 'wolf', hue: 215, sat: 12, hp: 24, p: [[['atk', 7]], [['blk', 6], ['atk', 4]]] },
  corneille: { n: 'Corneille bavarde', e: 'air', art: 'crow', hue: 260, sat: 20, hp: 19, p: [[['atk', 5]], [['weak', 1], ['atk', 3]]] },
  brigand: { n: 'Coupe-jarret', e: 'eau', art: 'hood', hue: 95, sat: 30, hp: 17, p: [[['atk', 3, 2]], [['atk', 7]]] },
  sanglier: { n: 'Sanglier ferré', e: 'terre', art: 'boar', hue: 22, sat: 42, hp: 21, thorns: 1, p: [[['atk', 6]], [['str', 1], ['blk', 4]]] },
  araignee: { n: 'Tisseuse des saules', e: 'air', art: 'spider', hue: 285, sat: 32, hp: 36, p: [[['atk', 11]], [['atk', 4, 2], ['weak', 1]]] },
  noye: { n: 'Moine des tourbes', e: 'eau', art: 'hood', hue: 165, sat: 35, hp: 40, p: [[['vase', 1], ['atk', 6]], [['atk', 13]]] },
  osseux: { n: 'Soldat sans sépulture', e: 'terre', art: 'skel', hue: 45, sat: 35, hp: 38, p: [[['atk', 3, 3]], [['blk', 10]], [['atk', 12]]] },
  ogre: { n: 'Ogre du bac', e: 'eau', art: 'ogre', hue: 80, sat: 28, hp: 42, p: [[['blk', 9], ['atk', 6]], [['str', 2]], [['atk', 9]]] },
  armure: { n: 'Armure vide', e: 'terre', art: 'knight', hue: 210, sat: 14, hp: 50, p: [[['weak', 2], ['atk', 7]], [['atk', 15]]] },
  nuee: { n: 'Nuée de suie', e: 'feu', art: 'crow', hue: 10, sat: 45, hp: 46, p: [[['atk', 4, 4]], [['str', 2], ['blk', 8]]] },
  meute: { n: 'Limier de braise', e: 'feu', art: 'wolf', hue: 14, sat: 68, hp: 58, p: [[['atk', 17]], [['vase', 2]], [['atk', 6, 2], ['burn', 2]]] },
  bourreau: { n: 'Geôlier', e: 'feu', art: 'ogre', hue: 350, sat: 38, hp: 60, p: [[['blk', 14], ['atk', 8]], [['atk', 18]]] },
  follet: { n: 'Feu follet', e: 'feu', art: 'wisp', hue: 24, sat: 88, hp: 18, p: [[['burn', 3]], [['atk', 5], ['burn', 1]]] },
  gargouille: { n: 'Gargouille moussue', e: 'terre', art: 'golem', hue: 95, sat: 16, hp: 40, armor: 2, p: [[['atk', 9]], [['armor', 1], ['atk', 5]]] },
  ondine: { n: 'Flammerole noyée', e: 'eau', art: 'wisp', hue: 200, sat: 70, hp: 32, p: [[['heal', 8], ['weak', 1]], [['atk', 10]]] },
  sylphe: { n: 'Souffle des créneaux', e: 'air', art: 'wisp', hue: 165, sat: 30, hp: 42, p: [[['dodge', 2], ['atk', 7]], [['atk', 5, 3]]] },
  // Champions
  colosse: { n: 'Colosse de scories', e: 'feu', art: 'golem', hue: 14, sat: 48, elite: 1, hp: 155, armor: 2, p: [[['burn', 3], ['atk', 8]], [['atk', 19]], [['armor', 1], ['blk', 14]]] },
  capitaine: { n: 'Capitaine félon', e: 'feu', art: 'knight', hue: 4, sat: 50, elite: 1, hp: 62, p: [[['atk', 6, 2]], [['atk', 14]], [['blk', 10], ['str', 2]]] },
  laie: { n: 'Laie centenaire', e: 'terre', art: 'boar', hue: 340, sat: 30, elite: 1, hp: 58, p: [[['weak', 2], ['atk', 7]], [['vase', 1], ['atk', 9]], [['atk', 5, 3]]] },
  reine: { n: 'Mère des toiles', e: 'air', art: 'spider', hue: 0, sat: 52, elite: 1, hp: 108, p: [[['atk', 17]], [['heal', 12], ['atk', 7]], [['atk', 7, 2]]] },
  marechal: { n: 'Maréchal d’os', e: 'eau', art: 'skel', hue: 190, sat: 38, elite: 1, hp: 104, p: [[['vase', 2], ['blk', 12]], [['atk', 6, 3]], [['atk', 18]]] },
  veuve: { n: 'Chevalier de ronces', e: 'terre', art: 'knight', hue: 130, sat: 36, elite: 1, hp: 150, thorns: 3, p: [[['atk', 12]], [['atk', 7, 3]], [['str', 3], ['blk', 14]]] },
  // Boss : q = attaques sous la moitié des PV
  boss1: { n: 'Le Veneur aux grands bois', e: 'terre', art: 'stag', hue: 28, sat: 40, boss: 1, hp: 135, say: 'Le Veneur jette son cor : la chasse est ouverte !', p: [[['blk', 10], ['atk', 8]], [['atk', 14]], [['atk', 5, 2], ['weak', 1]]], q: [[['atk', 7, 2]], [['atk', 19]], [['str', 2], ['blk', 8]]] },
  boss2: { n: 'La Cloche engloutie', e: 'eau', art: 'bell', hue: 42, sat: 55, boss: 1, hp: 215, say: 'Elle sonne minuit en plein midi !', p: [[['atk', 15]], [['vase', 1], ['atk', 10]], [['blk', 16], ['str', 1]]], q: [[['tide', 1], ['atk', 7, 2]], [['atk', 21]], [['weak', 2], ['blk', 12]]] },
  boss3: { shift: 1, n: 'La Vouivre de Valombre', e: 'air', art: 'dragon', hue: 150, sat: 42, boss: 1, hp: 280, say: 'L’escarboucle de son front s’embrase !', p: [[['atk', 6, 3]], [['vase', 2], ['atk', 10]], [['atk', 21]], [['str', 2], ['blk', 18]]], q: [[['atk', 5, 5]], [['heal', 15], ['burn', 3]], [['atk', 24]]] },
};
export const ZONES = [
  { n: 'Le Bois aux corneilles', foes: ['loup', 'corneille', 'brigand', 'sanglier', 'follet'], elites: ['capitaine', 'laie'], boss: 'boss1' },
  { n: 'Le Marais des cloches', foes: ['araignee', 'noye', 'osseux', 'ogre', 'gargouille', 'ondine'], elites: ['reine', 'marechal'], boss: 'boss2' },
  { n: 'La Citadelle de cendre', foes: ['armure', 'nuee', 'meute', 'bourreau', 'sylphe'], elites: ['veuve', 'colosse'], boss: 'boss3' },
];
export const NODES = {
  combat: { n: 'Combat', ic: 'sword', d: 'Carte et écus' },
  elite: { n: 'Champion', ic: 'skull', d: 'Difficile, donne une relique' },
  camp: { n: 'Feu de camp', ic: 'flame', d: 'Se soigner ou améliorer une carte' },
  epave: { n: 'Rencontre', ic: 'tower', d: 'Un choix à faire, parfois risqué' },
  shop: { n: 'Colporteur', ic: 'purse', d: 'Dépenser ses écus' },
  boss: { n: 'Boss', ic: 'crown', d: 'Le maître des lieux' },
};
export const EVENTS = [
  { n: 'Un coffre sous les racines', d: 'Quelque chose gratte à l’intérieur.', o: [{ t: 'L’ouvrir : une relique et un équipement rare, −14 PV', relic: 1, loot: 1, hp: -14 }, { t: 'Ramasser les pièces autour : +35 écus', gold: 35 }, { t: 'Passer son chemin' }] },
  { n: 'L’auberge sans aubergiste', d: 'La soupe est encore chaude.', o: [{ t: 'Manger : +18 PV', hp: 18 }, { t: 'Vider la cave : +6 PV maximum', max: 6 }, { t: 'Emporter l’argenterie : +40 écus', gold: 40 }] },
  { n: 'Le vieux maître d’armes', d: 'Il ne parle qu’à coups de bâton.', o: [{ t: 'S’entraîner : améliore une carte au hasard', up: 1 }, { t: 'Le convaincre : apprend une carte rare', card: 1 }, { t: 'Le voler : un équipement rare, −10 PV', loot: 1, hp: -10 }] },
  { n: 'La voix du puits', d: 'Elle connaît votre nom et propose un marché.', o: [{ t: 'Accepter : −8 PV max, une relique', max: -8, relic: 1 }, { t: 'Négocier : −6 PV, 2 améliorations', hp: -6, up: 2 }, { t: 'Boire l’eau : +10 PV', hp: 10 }] },
];
const T = {
  dmg: (n, x) => `Inflige ${n}${x > 1 ? ` × ${x}` : ''}`, dmgAll: (n, x) => `Inflige ${n}${x > 1 ? ` × ${x}` : ''} à tous`,
  dmgBlk: () => 'Inflige autant que votre garde', blk: n => `+${n} garde`, blkAlly: n => `+${n} garde à un compagnon`, blkAll: n => `+${n} garde à toute la compagnie`,
  healAlly: n => `Soigne ${n} PV à un compagnon`, healAll: n => `Soigne ${n} PV à toute la compagnie`, draw: n => `Pioche ${n}`, oxy: n => `+${n} ardeur`,
  str: n => `+${n} force`, strAll: n => `+${n} force à toute la compagnie`, thorns: n => `+${n} riposte`, mark: n => `Marqué ${n}`, markAll: n => `Marqué ${n} à tous`,
  brine: n => `Poison ${n}`, brineAll: n => `Poison ${n} à tous`, brineX: n => `Poison × ${n}`, weak: n => `Affaibli ${n}`, weakAll: n => `Affaibli ${n} à tous`,
  drawAlly: n => `Un compagnon pioche ${n}`, oxyAlly: n => `+${n} ardeur à un compagnon`, pw_song: n => `Chaque tour : +${n} garde à toute la compagnie`,
  heal: n => `Soigne ${n} PV`, burn: n => `Brûlure ${n}`, burnAll: n => `Brûlure ${n} à tous`, ignite: n => `Inflige ${n} fois la brûlure de la cible`,
  regen: n => `Régénération ${n}`, regenAlly: n => `Régénération ${n} à un compagnon`, regenAll: n => `Régénération ${n} à la compagnie`, strAlly: n => `+${n} force à un compagnon`,
  cleanse: () => 'Retire affaibli et brûlure', cleanseAll: () => 'Retire affaibli et brûlure à la compagnie', armor: n => `Résistance ${n}`, armorAlly: n => `Résistance ${n} à un compagnon`, armorAll: n => `Résistance ${n} à la compagnie`,
  quake: () => 'Inflige la moitié de votre garde à tous', dodge: n => `Esquive ${n}`, dodgeAlly: n => `Esquive ${n} à un compagnon`, dodgeAll: n => `Esquive ${n} à la compagnie`, swift: n => `Prochain tour : pioche ${n} de plus`,
  flurry: n => `Inflige ${n} par carte jouée ce tour`, pw_burn: n => `Chaque tour : brûlure ${n} à tous`, pw_regen: n => `Chaque tour : soigne ${n} PV à la compagnie`, pw_armor: n => `Chaque tour : résistance ${n}`, pw_draw: n => `Chaque tour : pioche ${n} de plus`,
  hurt: n => `Perdez ${n} PV`, tide: () => 'Change le jour en nuit, ou l’inverse', pw_str: n => `Chaque tour : +${n} force`, pw_blk: n => `Chaque tour : +${n} garde`,
  pw_zap: n => `Chaque tour : ${n} dégâts à tous`, pw_brine: n => `Chaque tour : poison ${n} à tous`,
};
// b(op) : bonus de l'équipement et de la force, pour afficher la vraie valeur.
export const fxText = (fx, b = () => 0) => fx.map(([o, n, x]) => T[o](n + b(o), x)).join('. ');
// Amélioration : règle unique, appliquée au premier effet.
const BIG = { dmg: 3, dmgAll: 3, blk: 3, blkAlly: 4, blkAll: 3, healAlly: 3, healAll: 3, brine: 3, brineAll: 2, pw_zap: 2, pw_blk: 2, heal: 3, regen: 1, regenAlly: 2 };
export function card(k, u) {
  const d = CARDS[k]; if (!u || d.junk) return d;
  const fx = d.fx.map(f => [...f]); let c = d.c;
  if (['dmgBlk', 'tide', 'brineX', 'quake', 'dodge', 'dodgeAlly', 'dodgeAll'].includes(fx[0][0])) { if (c > 0) c--; else fx[1][1]++; }
  else fx[0][1] += fx[0][2] > 1 ? 2 : BIG[fx[0][0]] || 1;
  return { ...d, n: d.n + ' +', c, fx };
}
const E1 = ['dmg', 'mark', 'brine', 'weak', 'dmgBlk', 'brineX', 'burn', 'ignite', 'flurry'], A1 = ['regenAlly', 'strAlly', 'cleanse', 'armorAlly', 'dodgeAlly', 'blkAlly', 'healAlly', 'drawAlly', 'oxyAlly'];
export function target(d) {
  const all = [...d.fx, ...(d.hi || []), ...(d.lo || [])].map(f => f[0]);
  return all.some(o => E1.includes(o)) ? 'foe' : all.some(o => A1.includes(o)) ? 'ally' : null;
}
