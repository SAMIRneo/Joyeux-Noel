# Joyeux Noël mon amour ♡

Petit site romantique **kawaii / Noël** pour Kalixta : un code secret, un bouquet, un album, des lettres, le récap des 15 mois (octobre 2025 → décembre 2026) et une dernière surprise. Toutes les photos du dossier `photos/` sont conservées et réutilisées.

## Démarrer

```bash
npm install
npm run dev
```

Ouvre l'adresse affichée par Vite (par défaut `http://localhost:5173`).

## Construire

```bash
npm run build
```

Le dossier `dist/` est prêt à être déposé sur Netlify, Vercel ou GitHub Pages.

## Le code secret

Par défaut : **1103** (le 11/03, le jour où tout a commencé). Il se change dans `src/config.js` :

```js
secretCode: '1103',
codeHint: 'Le jour où tout a commencé (jour / mois) 💕',
```

Le code est demandé une fois par session ; un mauvais code affiche le petit chien qui pleure et un bouton **Retry**.

## Personnaliser

- `src/config.js` — code, prénom, textes d'accueil, raisons « Why I love you », question finale.
- `src/data/stops.json` — les 15 mois, leurs textes, leurs photos et leurs petits quiz.
- `src/data/quiz.json` — les 4 quiz.
- `src/data/final.json` — la lettre, le cadeau et la dernière question.
- Vois `COMMENT_MODIFIER.md` pour les photos.

Les textes marqués `TEXTE_A_ECRIRE_PAR_ILANE` n'apparaissent pas sur le site publié (un simple tiret les rappelle en développement).

## Ce qui bouge

- Neige, cœurs, étoiles et pétales sur un canvas unique (`src/ui/effects.js`).
- Cinnamoroll en SVG animé : oreilles qui battent, clignement d'yeux, bonnet qui se balance, queue qui remue (`src/ui/cinnamoroll.js`).
- Transition douce entre les écrans, cartes qui rebondissent, bouquet qui épanouit, mois qui apparaissent au scroll, quiz, confettis finaux.
- Son discret généré par le navigateur, coupable à tout moment (`src/ui/audio.js`).
- Respect de `prefers-reduced-motion`.

## Structure

```
index.html          les 8 écrans
src/config.js       tout ce qui est personnalisable
src/data/           les 15 arrêts, les quiz, la finale
src/ui/             écrans, Cinnamoroll, effets, son, lightbox
src/scene/          ancien décor conservé (non utilisé par la nouvelle version)
public/img/         photos optimisées (600 / 1600 px), fonds, vignettes
public/fonts/       Nunito + Quicksand en local
scripts/            génération des WebP (liste blanche)
```

## Vie privée

- Les photos marquées ✗ ne sont jamais lues, copiées ou générées.
- Aucun appel réseau à l'exécution, aucun tracking, aucun CDN.
- Les métadonnées EXIF sont retirées des images publiées.
- Le dossier `photos/` et le prompt d'origine ne sont pas publiés.

Détails dans `CREDITS.md`.
