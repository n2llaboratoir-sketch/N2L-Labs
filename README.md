# N2L Labs - site statique GitHub Pages

Ce dossier contient une première version réellement publiable du site N2L Labs, sans serveur ni base de données.

## Projets affichés

- **N2L Studio Android** — logo fourni par toi
- **N2L Studio Lite** — logo fourni par toi
- **N2L Studio Translate** — logo fourni par toi, marqué **En développement**

L'application anti-gaspillage et le logiciel professionnel ne sont pas affichés pour le moment.

## Fichiers

- `index.html` : page d'accueil
- `projects/` : une page dédiée par application
- `assets/css/style.css` : design du site
- `assets/js/main.js` : menu mobile + année automatique
- `assets/img/` : logos
- `404.html` : page d'erreur GitHub Pages

## Publier gratuitement sur GitHub Pages

1. Crée un dépôt GitHub, par exemple `n2l-labs-site`.
2. Envoie tout le contenu de ce dossier à la racine du dépôt.
3. Dans GitHub : **Settings > Pages**.
4. Dans **Build and deployment**, choisis **Deploy from a branch**.
5. Sélectionne la branche `main` et le dossier `/ (root)`.
6. Enregistre. GitHub te donnera une adresse du type `https://tonpseudo.github.io/n2l-labs-site/`.

## Ajouter le domaine plus tard

Quand tu achèteras `n2l-labs.fr`, tu pourras le déclarer dans les paramètres GitHub Pages. Il n'est volontairement pas inclus ici pour éviter qu'un fichier `CNAME` bloque la publication avant que le domaine soit réellement configuré.

## Ajouter les téléchargements

Le plus simple sera d'utiliser **GitHub Releases** pour chaque application. Ensuite, remplace le texte temporaire de la section « Téléchargement » par un bouton vers la bonne release.

Exemple :

```html
<a class="btn btn-primary" href="URL_DE_LA_RELEASE">Télécharger</a>
```

## Important

Les textes sont volontairement modestes : ils indiquent que les projets sont développés en autodidacte, sur ton temps libre, sans te présenter comme une entreprise ou une équipe professionnelle.


## Contact et soutien

- Contact : n2l.laboratoir@gmail.com
- PayPal : https://paypal.me/N2LStudio
- N2L Studio Android : téléchargement depuis la dernière GitHub Release du dépôt `n2l-studio`.
- N2L Studio Lite : téléchargement depuis la page de la dernière GitHub Release du dépôt `N2L-Studio-Lite`, avec clé d'activation gratuite sur demande par e-mail.


## N2L Studio V2

La v6 ajoute une page dédiée à N2L Studio V2, actuellement disponible en bêta. Le dépôt recommandé pour cette version est `N2L-Studio-V2` afin de séparer ses Releases de N2L Studio Android et de N2L Studio Lite. Tant que le dépôt n'existe pas, le bouton de la page V2 ouvre un e-mail de demande d'accès bêta.

Une fois la première Release publiée, remplacer ce bouton par un lien direct de type :

`https://github.com/n2llaboratoir-sketch/N2L-Studio-V2/releases/latest/download/N2L-Studio-V2-Setup.exe`

Conserver un nom de fichier stable (`N2L-Studio-V2-Setup.exe`) permet au site de toujours télécharger automatiquement la dernière Release.

- **N2L Image** — disponible sur Windows, téléchargement direct de la dernière Release (`N2L.Image.exe`).
