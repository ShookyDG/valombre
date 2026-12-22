// Données du jeu, partagées par le serveur et les écrans.
// Effets : [opération, valeur, répétitions]. hi / lo = bonus de jour / de nuit. x = carte à usage unique par combat.
// a = illustration : [fond, [motif, x, y, taille, rotation], ...] (voir art.js)
export const HEROES = {
  alienor: { n: 'Aliénor', r: 'Archère', d: 'Marque sa proie, puis frappe fort.', hp: 68, col: '#3f8a5a', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','viser','doublet'] },
  baudouin: { n: 'Baudouin', r: 'Chevalier', d: 'Encaisse et protège la compagnie.', hp: 76, col: '#2f56a8', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','umbo','rempart'] },
  melisende: { n: 'Mélisende', r: 'Alchimiste', d: 'Touche tous les ennemis à la fois.', hp: 74, col: '#c8372d', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','fiole','creuset'] },
  odon: { n: 'Frère Odon', r: 'Moine herboriste', d: 'Soigne, empoisonne et affaiblit.', hp: 76, col: '#8a5a2b', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','cigue','tisane'] },
  perrin: { n: 'Perrin', r: 'Ménestrel', d: 'Fait piocher et galvanise les autres.', hp: 70, col: '#8a4fa3', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','couplet','aubade'] },
  brune: { n: 'Brune', r: 'Forgeronne', d: 'Gagne en force et cogne dur.', hp: 78, col: '#d0742c', deck: ['frappe','frappe','frappe','frappe','garde','garde','garde','garde','marteau','affuter'] },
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
  sousbois: { h: 'alienor', n: 'Pas de renarde', c: 1, fx: [['blk', 7]], hi: [['draw', 1]], a: ['foret', ['H.alienor', 50, 36, .5, 0]] },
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
};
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
  loup: { n: 'Loup maigre', art: 'wolf', hue: 215, sat: 12, hp: 24, p: [[['atk', 7]], [['blk', 6], ['atk', 4]]] },
  corneille: { n: 'Corneille bavarde', art: 'crow', hue: 260, sat: 20, hp: 19, p: [[['atk', 5]], [['weak', 1], ['atk', 3]]] },
  brigand: { n: 'Coupe-jarret', art: 'hood', hue: 95, sat: 30, hp: 17, p: [[['atk', 3, 2]], [['atk', 7]]] },
  sanglier: { n: 'Sanglier ferré', art: 'boar', hue: 22, sat: 42, hp: 21, thorns: 1, p: [[['atk', 6]], [['str', 1], ['blk', 4]]] },
  araignee: { n: 'Tisseuse des saules', art: 'spider', hue: 285, sat: 32, hp: 36, p: [[['atk', 11]], [['atk', 4, 2], ['weak', 1]]] },
  noye: { n: 'Moine des tourbes', art: 'hood', hue: 165, sat: 35, hp: 40, p: [[['vase', 1], ['atk', 6]], [['atk', 13]]] },
  osseux: { n: 'Soldat sans sépulture', art: 'skel', hue: 45, sat: 35, hp: 38, p: [[['atk', 3, 3]], [['blk', 10]], [['atk', 12]]] },
  ogre: { n: 'Ogre du bac', art: 'ogre', hue: 80, sat: 28, hp: 42, p: [[['blk', 9], ['atk', 6]], [['str', 2]], [['atk', 9]]] },
  armure: { n: 'Armure vide', art: 'knight', hue: 210, sat: 14, hp: 50, p: [[['weak', 2], ['atk', 7]], [['atk', 15]]] },
  nuee: { n: 'Nuée de suie', art: 'crow', hue: 10, sat: 45, hp: 46, p: [[['atk', 4, 4]], [['str', 2], ['blk', 8]]] },
  meute: { n: 'Limier de braise', art: 'wolf', hue: 14, sat: 68, hp: 58, p: [[['atk', 17]], [['vase', 2]], [['atk', 6, 2]]] },
  bourreau: { n: 'Geôlier', art: 'ogre', hue: 350, sat: 38, hp: 60, p: [[['blk', 14], ['atk', 8]], [['atk', 18]]] },
  // Champions
  capitaine: { n: 'Capitaine félon', art: 'knight', hue: 4, sat: 50, elite: 1, hp: 62, p: [[['atk', 6, 2]], [['atk', 14]], [['blk', 10], ['str', 2]]] },
  laie: { n: 'Laie centenaire', art: 'boar', hue: 340, sat: 30, elite: 1, hp: 58, p: [[['weak', 2], ['atk', 7]], [['vase', 1], ['atk', 9]], [['atk', 5, 3]]] },
  reine: { n: 'Mère des toiles', art: 'spider', hue: 0, sat: 52, elite: 1, hp: 108, p: [[['atk', 17]], [['heal', 12], ['atk', 7]], [['atk', 7, 2]]] },
  marechal: { n: 'Maréchal d’os', art: 'skel', hue: 190, sat: 38, elite: 1, hp: 104, p: [[['vase', 2], ['blk', 12]], [['atk', 6, 3]], [['atk', 18]]] },
  veuve: { n: 'Chevalier de ronces', art: 'knight', hue: 130, sat: 36, elite: 1, hp: 150, thorns: 3, p: [[['atk', 12]], [['atk', 7, 3]], [['str', 3], ['blk', 14]]] },
  // Boss : q = attaques sous la moitié des PV
  boss1: { n: 'Le Veneur aux grands bois', art: 'stag', hue: 28, sat: 40, boss: 1, hp: 128, say: 'Le Veneur jette son cor : la chasse est ouverte !', p: [[['blk', 10], ['atk', 8]], [['atk', 14]], [['atk', 5, 2], ['weak', 1]]], q: [[['atk', 7, 2]], [['atk', 19]], [['str', 2], ['blk', 8]]] },
  boss2: { n: 'La Cloche engloutie', art: 'bell', hue: 42, sat: 55, boss: 1, hp: 215, say: 'Elle sonne minuit en plein midi !', p: [[['atk', 15]], [['vase', 1], ['atk', 10]], [['blk', 16], ['str', 1]]], q: [[['tide', 1], ['atk', 7, 2]], [['atk', 21]], [['weak', 2], ['blk', 12]]] },
  boss3: { n: 'La Vouivre de Valombre', art: 'dragon', hue: 150, sat: 42, boss: 1, hp: 280, say: 'L’escarboucle de son front s’embrase !', p: [[['atk', 6, 3]], [['vase', 2], ['atk', 10]], [['atk', 21]], [['str', 2], ['blk', 18]]], q: [[['atk', 5, 5]], [['heal', 15], ['weak', 2]], [['atk', 24]]] },
};
export const ZONES = [
  { n: 'Le Bois aux corneilles', foes: ['loup', 'corneille', 'brigand', 'sanglier'], elites: ['capitaine', 'laie'], boss: 'boss1' },
  { n: 'Le Marais des cloches', foes: ['araignee', 'noye', 'osseux', 'ogre'], elites: ['reine', 'marechal'], boss: 'boss2' },
  { n: 'La Citadelle de cendre', foes: ['armure', 'nuee', 'meute', 'bourreau'], elites: ['veuve', 'marechal'], boss: 'boss3' },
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
  { n: 'Un coffre sous les racines', d: 'Quelque chose gratte à l’intérieur.', o: [{ t: 'L’ouvrir : une relique, −12 PV', relic: 1, hp: -12 }, { t: 'Ramasser les pièces autour : +35 écus', gold: 35 }, { t: 'Passer son chemin' }] },
  { n: 'L’auberge sans aubergiste', d: 'La soupe est encore chaude.', o: [{ t: 'Manger : +18 PV', hp: 18 }, { t: 'Vider la cave : +6 PV maximum', max: 6 }, { t: 'Emporter l’argenterie : +40 écus', gold: 40 }] },
  { n: 'Le vieux maître d’armes', d: 'Il ne parle qu’à coups de bâton.', o: [{ t: 'S’entraîner : améliore une carte au hasard', up: 1 }, { t: 'Désapprendre : retire un Estoc', rm: 'frappe' }, { t: 'Désapprendre : retire un Lever l’écu', rm: 'garde' }] },
  { n: 'La voix du puits', d: 'Elle connaît votre nom et propose un marché.', o: [{ t: 'Accepter : −8 PV max, une relique', max: -8, relic: 1 }, { t: 'Négocier : −6 PV, 2 améliorations', hp: -6, up: 2 }, { t: 'Boire l’eau : +10 PV', hp: 10 }] },
];
const T = {
  dmg: (n, x) => `Inflige ${n}${x > 1 ? ` × ${x}` : ''}`, dmgAll: (n, x) => `Inflige ${n}${x > 1 ? ` × ${x}` : ''} à tous`,
  dmgBlk: () => 'Inflige autant que votre garde', blk: n => `+${n} garde`, blkAlly: n => `+${n} garde à un compagnon`, blkAll: n => `+${n} garde à toute la compagnie`,
  healAlly: n => `Soigne ${n} PV à un compagnon`, healAll: n => `Soigne ${n} PV à toute la compagnie`, draw: n => `Pioche ${n}`, oxy: n => `+${n} ardeur`,
  str: n => `+${n} force`, strAll: n => `+${n} force à toute la compagnie`, thorns: n => `+${n} riposte`, mark: n => `Marqué ${n}`, markAll: n => `Marqué ${n} à tous`,
  brine: n => `Poison ${n}`, brineAll: n => `Poison ${n} à tous`, brineX: n => `Poison × ${n}`, weak: n => `Affaibli ${n}`, weakAll: n => `Affaibli ${n} à tous`,
  drawAlly: n => `Un compagnon pioche ${n}`, oxyAlly: n => `+${n} ardeur à un compagnon`, pw_song: n => `Chaque tour : +${n} garde à toute la compagnie`,
  hurt: n => `Perdez ${n} PV`, tide: () => 'Change le jour en nuit, ou l’inverse', pw_str: n => `Chaque tour : +${n} force`, pw_blk: n => `Chaque tour : +${n} garde`,
  pw_zap: n => `Chaque tour : ${n} dégâts à tous`, pw_brine: n => `Chaque tour : poison ${n} à tous`,
};
export const fxText = fx => fx.map(([o, n, x]) => T[o](n, x)).join('. ');
// Amélioration : règle unique, appliquée au premier effet.
const BIG = { dmg: 3, dmgAll: 3, blk: 3, blkAlly: 4, blkAll: 3, healAlly: 3, healAll: 3, brine: 3, brineAll: 2, pw_zap: 2, pw_blk: 2 };
export function card(k, u) {
  const d = CARDS[k]; if (!u || d.junk) return d;
  const fx = d.fx.map(f => [...f]); let c = d.c;
  if (['dmgBlk', 'tide', 'brineX'].includes(fx[0][0])) { if (c > 0) c--; else fx[1][1]++; }
  else fx[0][1] += fx[0][2] > 1 ? 2 : BIG[fx[0][0]] || 1;
  return { ...d, n: d.n + ' +', c, fx };
}
const E1 = ['dmg', 'mark', 'brine', 'weak', 'dmgBlk', 'brineX'], A1 = ['blkAlly', 'healAlly', 'drawAlly', 'oxyAlly'];
export function target(d) {
  const all = [...d.fx, ...(d.hi || []), ...(d.lo || [])].map(f => f[0]);
  return all.some(o => E1.includes(o)) ? 'foe' : all.some(o => A1.includes(o)) ? 'ally' : null;
}
