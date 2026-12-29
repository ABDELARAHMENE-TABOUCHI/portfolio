# Circuit IA · Abdelrahmene Tabouchi

[Visiter le portfolio](https://abdelrahmene-tabouchi.vercel.app/) · [Télécharger le CV](public/CV.pdf) · [Vue mobile](screenshots/mobile.jpg)

Je suis étudiant en intelligence artificielle à Annaba. Ce portfolio réunit mes projets en traitement du langage, vision par ordinateur et optimisation. Dans le laboratoire, entraînez un pilote par algorithme génétique, puis tentez de battre son temps sur un tour.

[![Accueil du portfolio avec la monoplace orange](screenshots/accueil.jpg)](https://abdelrahmene-tabouchi.vercel.app/)

| Projets · NeuroMed AI | Laboratoire · Course IA |
| --- | --- |
| ![Présentation de NeuroMed AI](screenshots/projets.jpg) | ![Circuit interactif](screenshots/laboratoire.jpg) |

<details>
<summary>Compétences et aperçu mobile</summary>

![Compétences](screenshots/competences.jpg)

<img src="screenshots/mobile.jpg" width="320" alt="Accueil sur mobile">

</details>

Pour actualiser ces captures après installation des dépendances, lancez `node scripts/screenshots.mjs` avec Chrome installé.

## Architecture

Portfolio bilingue français et anglais sous Next.js, React et TypeScript. La monoplace est un modèle Three.js construit en code. Une version 2D prend le relais en l’absence de WebGL 2. La préférence de langue et l’affichage de l’introduction sont mémorisés dans le navigateur. Le site n’a besoin ni de base de données ni de clé d’API.

## Démarrage

Avec Node.js 22 ou 24 et npm, depuis ce dossier, exécutez les commandes suivantes.

```sh
npm ci
npm run dev
```

Ouvrez [la version de développement](http://localhost:3000).

## Contrôles et production

```sh
npm test
npm run check
npm run build
npm start
```

Les sept tests couvrent le trajet, la course, le classifieur SVM et les exemples de test du modèle de chiffres. Avec Chrome installé, lancez également `npm run portable` puis `npm run test:ui` pour tester le fichier autonome ou `npm run test:ui -- http://127.0.0.1:3217/` pour tester le serveur lancé à cette adresse. Le test utilise un flux caméra artificiel. L’application construit les positions dans le navigateur. Le calcul sur sept étapes est une démonstration simplifiée du voyageur de commerce. Son gain est mesuré sur le parcours de départ de la démo.

## Version hors ligne

`npm run portable` génère `dist/Circuit-IA.html`. Ce fichier autonome inclut les interactions, les styles, la police et le CV. Il peut être ouvert directement dans un navigateur récent. L’envoi d’un e-mail nécessite un client de messagerie configuré. Les liens vers GitHub et NeuroMed AI utilisent Internet.

## Publication

Le projet peut être déployé avec la configuration Next.js de Vercel, depuis le dossier contenant `package.json`. Si le domaine change, renseignez la variable `NEXT_PUBLIC_SITE_URL` avec l’adresse publique complète avant de reconstruire le site. Sinon, le site utilise le domaine de production fourni par Vercel, puis `http://localhost:3217` pour la prévisualisation locale.

Le partage du lien utilise `public/circuit-ia.png` au format 1200 × 630. Le CV en anglais est accessible publiquement à l’adresse `/CV.pdf` après déploiement. Vérifiez les coordonnées qu’il contient avant de le diffuser.

## Modifier le contenu

- `app/data.ts` regroupe les coordonnées, les sept projets et les compétences. Les textes traduits sont dans `app/language.tsx` et dans les composants avec la fonction `t`.
- `app/page.tsx` contient le parcours et le contact.
- `app/hero.tsx` et `app/car-art.js` gèrent la scène et les animations.
- `app/algorithm.mjs` et `app/lab.tsx` contiennent les démonstrations.
- `app/globals.css` contient les styles et le mode de réduction des animations.
- `public/CV.pdf` est le document à remplacer lors d’une mise à jour du CV.

## Version Ultimate

Le bouton 3D change la caméra. Explorer donne accès à trois projets. Dans les projets, ouvrez la galerie avec le bouton d’agrandissement et naviguez avec les flèches, la molette ou le balayage tactile. Le bouton en forme de document dans le menu ouvre le résumé recruteur. L’assistant classe les passages du portfolio par mots-clés pondérés selon leur fréquence. Les effets sonores synthétisés sont désactivés au départ.

Le laboratoire présente trois expériences par défaut. Le bouton « Plus » permet d’accéder aux trois autres.

- Le pilote IA optimise les décalages latéraux d’une trajectoire par sélection, croisement et mutation. Les chronos sont simulés. La conduite du joueur est assistée. Les flèches haut et bas accélèrent et freinent. Les flèches gauche et droite changent la ligne.
- Le réseau de chiffres contient 144 entrées, 32 neurones cachés et 10 sorties. `npm run train` régénère les poids à partir de 750 exemples par chiffre de la distribution npm de MNIST. Le test porte sur les 100 exemples suivants de chaque chiffre et concerne ce sous-ensemble uniquement.
- Le SVM interactif utilise un noyau linéaire sur des points simulés, distinct de l’étude RBF présentée dans les projets.
- La caméra charge localement les modèles Tiny Face Detector et Face Expression de @vladmandic/face-api à la demande. Elle nécessite un navigateur compatible, une autorisation et HTTPS ou localhost. Aucun flux n’est enregistré. La démonstration est indépendante du modèle EmotiVision.
- La démo d’optimisation cherche un circuit court à travers sept points. La démo de recherche classe cinq projets par correspondances de mots.

`npm run assets` prépare les modèles caméra, les pictogrammes Simple Icons et le fichier de licences. Les fichiers générés sont inclus. `node scripts/video.mjs` utilise Chrome et WebCodecs pour produire la bande-annonce MP4 dans `dist`. Elle présente les illustrations du site et une trajectoire calculée. Elle ne contient pas de son.

## Sélection et résultats

La sélection initiale contient NeuroMed, EmotiVision et le SVM. Le filtre « Tous » donne accès aux sept projets. Les deux résultats de l’accueil renvoient aux fiches avec les liens vers les notebooks.

- [PubMedBERT sur BC5CDR](https://github.com/ABDELARAHMENE-TABOUCHI/neuromed-ai/blob/main/notebooks/3.PubMedBERT_finale.ipynb) atteint un F1 micro de 83,37 % sur le test par document (70 % entraînement, 20 % validation, 10 % test). Le tableau comparatif contient une autre valeur de 82,45 %. Le site cite le rapport détaillé du notebook, avec son protocole explicite.
- [EmotiVision](https://github.com/ABDELARAHMENE-TABOUCHI/emotivision-ai/blob/main/TP_final.ipynb) obtient 67,57 % de bonnes classifications sur les 3 589 images PrivateTest de FER2013. La précision macro arrondie est de 64 %.
- Le SVM à noyau RBF reprend les résultats du CV, avec 88,14 % de bonnes classifications et une ROC-AUC de 0,8985.

## Ultimate Pro

Le mode sombre reste le thème par défaut. Le bouton de l’accueil active le mode clair sur tout le site. Le choix est mémorisé sur l’appareil.

Les captures du dossier public/screens proviennent des dossiers screenshots de [NeuroMed](https://github.com/ABDELARAHMENE-TABOUCHI/neuromed-ai) et [EmotiVision](https://github.com/ABDELARAHMENE-TABOUCHI/emotivision-ai). Les sept vues Architecture illustrent les étapes de chaque projet. L’activité GitHub affiche les dates de push des trois derniers dépôts publics, avec un instantané local en cas de panne et dans le fichier autonome.

Avant diffusion, activer l’accès public sur l’hébergement et contrôler le lien en navigation privée, le téléchargement du CV et la carte de partage. Configurer NEXT_PUBLIC_SITE_URL uniquement après attribution du domaine. Tester le site avec `node tests/pro.mjs http://127.0.0.1:3217/` après installation des navigateurs Playwright et de Chrome.
