# Auzem’Beers & Sons

Site de la brasserie d’Éric Auzémery, à Taller (40260), dans les Landes. Pages statiques en
français, publiées avec GitHub Pages à l’adresse
[https://auzeml.github.io/BEEEER/](https://auzeml.github.io/BEEEER/).

Le dépôt contient déjà les pages générées. GitHub Pages sert la racine de `main`. Aucune étape de
build n’est nécessaire pour cette publication-là.

## Voir le site en local

Depuis la racine du dépôt :

```sh
python3 -m http.server 8000
```

Puis ouvrir [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Le rappel d’âge s’affiche une fois par
session.

## Modifier, vérifier, construire

Node.js 20 ou plus récent.

```sh
npm ci
npm run render    # régénère les HTML à partir de src/
npm test          # pages, liens locaux, date de dégustation
npm run lint      # ESLint, Stylelint, html-validate, Prettier
npm run build     # vérifie le rendu, lance les contrôles, prépare dist/
```

`npm run build` échoue si les HTML à la racine ne correspondent plus aux sources. Après une
modification de `src/`, relancer `npm run render` et committer les fichiers générés.

Images : `npm run images` lit `images/sources/` et écrit les AVIF, WebP et JPEG dans `images/`.
Polices : `npm run fonts` copie Fraunces et Source Sans 3 (licence OFL) dans `fonts/`.

## Déployer

1. Fusionner sur `main`. Le site actuel est publié depuis la racine de cette branche (`main` / `/`).
2. Le workflow `.github/workflows/ci.yml` vérifie les pull requests, puis, sur `main`, publie aussi
   le dossier `dist/` avec GitHub Actions. Cette seconde voie ne s’active que si la source Pages du
   dépôt est réglée sur **GitHub Actions**. Tant que la source reste « branche `main` », c’est la
   racine qui est en ligne, et le job de déploiement Actions peut être ignoré ou échouer sans
   retirer le site.

Ne pas retirer le fichier `.nojekyll`.

## Mettre à jour le contenu

- Bières, notes, photos : `src/beers.json`, puis `npm run render`.
- Textes des pages : `src/content/`, puis `npm run render`.
- Prochaine dégustation : la règle est le premier vendredi du mois, 18 h–21 h, heure de Paris
  (`src/js/tasting.js`). Pour une date exceptionnelle, renseigner `TASTING_OVERRIDE` avec une chaîne
  ISO. Une date déjà passée est ignorée.
- Tarif publié : 3,50 € et 15 € les six ; tireuse 80 € le week-end. Les changer dans les sources
  seulement après confirmation.

## Outils

Prettier, ESLint, Stylelint, html-validate, un contrôle de liens locaux, et Lighthouse CI (mobile,
accueil, carte et contact) dans GitHub Actions.

## À fournir ou à faire relire

Les mentions légales (`mentions.html`) sont un brouillon. Il reste aussi des zones marquées « À
compléter » : téléphone, photos de Spicy Machine et de Whiti’k, accords mets, numéros de brassin en
cours, et la confirmation des lectures d’étiquettes. Aucun témoignage n’a été inventé : les avis
passent par Google.
