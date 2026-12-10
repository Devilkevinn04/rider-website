# RIDER — site public `www.rider.ci`

Site vitrine statique de RIDER (Abidjan) : présentation des services, parcours
d'inscription livreur, conversion commerces / flottes / organisateurs, espace
« Mon compte RIDER », assistance et pages légales.

## Principe de structure

**Les pages HTML restent à la racine.** Une page = une URL publique
(`https://www.rider.ci/livreurs.html`). Les déplacer casserait le sitemap, le
manifest PWA, le service worker et les liens déjà partagés. Le reste est rangé
par rôle.

```
.
├── *.html                  pages publiques (URLs inchangées)
├── favicon.svg             icône du site (racine, servie par défaut)
├── manifest.json           manifeste PWA
├── sw.js                   service worker (liste précachée régénérée)
├── robots.txt              indexation
├── sitemap.xml             URLs publiques
├── version.json            source unique des versions d'APK
├── assets/
│   ├── css/styles.css      styles globaux
│   ├── js/app.js           en-tête, menu, formulaires, PWA, FAQ
│   ├── js/site-config.js   configuration publique (endpoints, bannières)
│   ├── images/             visuels du site
│   └── icons/              icônes PWA et favicons
├── apk/                    binaires servis au téléchargement (protégés au déploiement)
├── deploy/                 scripts de mise en ligne et d'estampillage
├── docs/                   audit et documentation de travail (non publiée)
├── tests/                  scripts Playwright (non publiés)
└── archive/                anciens fichiers non référencés (conservés, non publiés)
```

Seuls les fichiers autorisés dans `deploy/site-publication.rules` sont copiés :
les pages publiques nommées, les fichiers publics racine, `assets/` et les deux
APK stables. Ajouter toute nouvelle page à cette liste avant publication.
Les anciens fichiers `assets/`, les autres APK et les fichiers exclus déjà
présents sur le serveur ne sont pas supprimés.

## Travailler en local

```bash
python3 -m http.server 8000 --bind 127.0.0.1
# puis ouvrir http://localhost:8000/
```

Aucun build n'est nécessaire : ce sont des fichiers statiques. Les formulaires
appellent `https://api.rider.ci/api/v1/public/website-leads` ; pour tester sans
envoyer de vrai lead, utiliser les scripts de `tests/` (l'appel est intercepté).

## Versions et cache

Le site est mis en cache par le navigateur, Cloudflare et le service worker.
Pour qu'une modification soit visible immédiatement, l'adresse des fichiers
change avec leur contenu (`assets/js/app.js?v=...`).

Avant **chaque** mise en ligne, dans cet ordre :

```bash
python3 deploy/versions.py       # vérifie que les pages et site-config.js sont cohérents avec version.json
python3 deploy/estampiller.py    # recalcule les empreintes et la liste précachée de sw.js
```

`deploy/versions.py --ecrire` recopie les versions de `version.json` dans les
pages quand elles ont changé.

## Mise en ligne

Voir `deploy/README.md`. En résumé :

```bash
sudo bash deploy/deploy_site_root.sh
```

Le script sauvegarde le site en place, vérifie les fichiers et les empreintes,
copie avec `rsync --delete` (en protégeant `apk/`), restaure automatiquement
l'ancienne version en cas d'échec, puis contrôle que le site et la PWA
répondent.

## Tests

Les scripts de `tests/` couvrent la santé des pages, la navigation, les ancres,
le menu mobile sans recouvrement et les formulaires (succès et erreur simulés).
Voir `tests/README.md`.

## Historique

`docs/AUDIT-2026-12-05.md` contient l'audit à l'origine du plan de migration.
Les fichiers retirés de la structure active (doublons PNG, anciens QR, visuels
remplacés) sont conservés dans `archive/` sans être publiés.
