# Contrôles

Depuis la racine : `npm test`. Le script Python vérifie les onze pages, les `h1`, les `alt` et les
fichiers locaux. `tests/links.mjs` vérifie aussi les `srcset` et la même liste de bières entre la
carte et le formulaire. `tests/tasting.test.mjs` vérifie le calcul du premier vendredi.

Contrôle navigateur facultatif, Chrome installé :

```sh
python3 -m http.server 8000
python3 tests/browser_checks.py
```

`BASE_URL` permet de viser un autre serveur. Les captures vont dans `output/browser-qa`. Elles ne
remplacent pas une relecture visuelle.

Lighthouse mobile est lancé en CI sur l’accueil, la carte et le contact. Objectif : 90 ou plus dans
les quatre catégories.
