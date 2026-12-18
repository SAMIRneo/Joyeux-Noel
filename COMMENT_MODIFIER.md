# Comment modifier le site (sans être développeur)

## 1. Changer le code secret et les textes d'accueil

Ouvre `src/config.js`. Tu peux changer :

- `secretCode` (`'1103'` par défaut) et `codeHint` l'indice affiché sous les cases ;
- `welcome`, `welcomeSub`, `name`, `from`, `recapSub`, `flowerNote` ;
- `reasons` : la liste « Why I love you » ;
- `finalQuestion` : la dernière question.

Ensuite, ouvre `src/data/stops.json` avec un éditeur de texte. Pour chaque mois, remplace :

```
"text": "TEXTE_A_ECRIRE_PAR_ILANE"
```

par ta phrase, entre guillemets. Fais la même chose dans `src/data/final.json` pour la lettre, le cadeau et la dernière question.

Les textes que tu n'as pas encore écrits n'apparaissent pas sur le site publié. En développement seulement, un tiret pointillé « Ici, ton texte… » te rappelle où écrire.

## 2. Ajouter une photo

1. Mets le fichier dans le dossier du bon mois, par exemple `photos/2026-03-mars/IMG_1448.jpeg`.
2. Dans `src/data/stops.json`, ajoute une ligne dans la liste `photos` du mois :

```json
{ "file": "IMG_1448.jpeg", "alt": "Description neutre de la photo", "focus": "50% 45%" }
```

`alt` = description simple (pas d'interprétation). `focus` = la partie de la photo à garder visible. `zoom` (ex. `1.2`) = recadrage serré. Pour une photo prise en miroir, ajoute `"flipX": true`. Pour deux photos qui vont ensemble, donne-leur le même `"pair"`.

Si tu as déjà une photo avec un autre nom (par exemple `octobre 2026.jpeg` qui est en fait le dessin d'octobre 2025), ajoute un alias sur la bonne entrée, sans renommer l'original :

```json
{ "file": "IMG_0486.jpeg", "aliases": ["octobre 2026.jpeg"], "alt": "…" }
```

Le script ne fait **aucune correspondance approximative** par nom de mois : seul un alias déclaré explicitement est accepté. Cela évite de classer une photo dans le mauvais mois.

**Ne mets jamais une photo marquée ✗** dans `photos/` si tu prévois de publier le site : le dossier est ignoré par Git, mais le script ne lit que les fichiers listés dans `stops.json` (ou leurs alias).

## 3. Relancer le site

Dans le dossier du projet :

```bash
npm run dev
```

Puis rafraîchis la page. Quand tu ajoutes des photos, relance `npm run dev` (ou `npm run images`) : les versions optimisées sont générées au démarrage.

## 4. Publier

```bash
npm run build
```

Dépose le dossier `dist/` sur Netlify (glisser-déposer), Vercel ou GitHub Pages. Rien d'autre n'est à envoyer : le dossier `photos/`, le prompt et les fichiers source ne doivent pas être publiés.

## 5. Le son

Si tu as un morceau dont tu as les droits, dépose-le ici :

```
public/audio/ambiance.mp3
```

Le site l'utilisera automatiquement à la place de l'ambiance générée. Sinon, l'ambiance est créée par le navigateur, très discrètement, après le bouton « Commencer ».
