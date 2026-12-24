# Le Serment de Valombre

Jeu de cartes médiéval et coopératif de 1 à 6 joueurs : un grand écran affiche le combat, chaque téléphone sert de main.

## Mettre en ligne

1. Déposez tout le contenu de ce dossier à la racine d'un dépôt GitHub, en gardant `src`, `public` et `test`.
2. Sur Cloudflare, ouvrez **Workers & Pages** et importez ce dépôt comme **Worker**, pas comme site Pages.
3. Gardez le nom `valombre` (identique à `wrangler.jsonc`), laissez la commande de build vide, commande de déploiement : `npx wrangler deploy`.
4. Ouvrez l'adresse en `.workers.dev`. Chaque modification poussée sur GitHub redéploie le jeu.

## Modifier le jeu

- `public/data.js` : héros, cartes, reliques, monstres, rencontres
- `public/loot.js` : équipement (objets, raretés, statistiques)
- `public/art.js` : illustrations (motifs, fonds, portraits, bestiaire)
- `public/fx.js` : animations de combat
- `public/musique.mp3` : musique d'ambiance (« Epic Battle », NewPhilodendron68), à remplacer par un fichier du même nom pour en changer
- `public/music.js` : lecture et réglages du son
- `public/sfx.js` : bruitages (générés par le code)
- `src/engine.js` : règles et équilibre (`SCALE`, `HPS`, `ZHP`, `ZDMG` ; niveaux de difficulté dans `data.js`)
- `src/worker.js` : salles et connexions
- `npm test` : simule des parties pour vérifier l'équilibre
- `npm install` puis `npm run dev` : jouer en local

`public/qr.js` est la bibliothèque qrcode-generator (licence MIT).
