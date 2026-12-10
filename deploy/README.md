# Mise en ligne de www.rider.ci

1. Copier le dossier du site sur le serveur (par exemple dans `~/rider-website-deploy/site/`).
2. Lancer : `sudo bash ~/rider-website-deploy/site/deploy/deploy_site_root.sh`

Le script sauvegarde le site actuel (`/var/backups/rider-website/`), copie les fichiers autorisés par
`deploy/site-publication.rules` dans `/var/www/rider-website`, applique les droits root:root 644/755 et vérifie
que https://www.rider.ci/ répond 200. En cas d'échec, l'ancien site est restauré automatiquement.

La liste autorise les pages publiques nommées, les fichiers de configuration publics,
`assets/` et les deux APK stables. Toute nouvelle page doit y être ajoutée avant
sa publication. Les autres APK et les anciennes ressources `assets/` restent
protégés sur le serveur afin de préserver les liens existants.
Les fichiers exclus déjà présents sur le serveur ne sont pas supprimés : il faut
les inventorier et les retirer séparément après vérification si nécessaire.

Les formulaires envoient les demandes à `https://api.rider.ci/api/v1/public/website-leads` (PRODUCTION, et non
la recette : corrigé le 05/12/2026, la documentation était restée en arrière du code). Vérifié ce jour : le point
de réception répond et autorise l'origine `https://www.rider.ci`.

Avant chaque envoi, dans cet ordre :

1. `python deploy/versions.py` — refuse de publier si une page annonce une version que `version.json` ne dit pas.
2. `python deploy/estampiller.py` — change l'adresse des fichiers mis en cache qui ont changé, et régénère la liste précachée de `sw.js`.

## PWA (09/12/2026)

Le site est installable et fonctionne hors-ligne :

- `manifest.json` : nom, icônes (192/512 + maskable), raccourcis, couleurs ;
- `sw.js` : service worker à la racine (portée `/`). Il précache la coquille, garde les pages visitées et bascule sur `offline.html` si le réseau manque ;
- `offline.html` : page de secours autonome (styles en ligne) ;
- `assets/icons/` : icônes générées depuis `icon.svg` / `maskable.svg`.

`sw.js` contient un bloc `ESTAMPILLE:DEBUT … FIN` réécrit par `deploy/estampiller.py`. Ne pas le modifier à la main : l'empreinte de cache change avec `styles.css`, `app.js`, `site-config.js` et la coquille.

Le script de publication exclut les archives `*.rar*` et supprime celles déjà présentes à la racine du site. Il vérifie aussi que `manifest.json`, `sw.js` et `offline.html` répondent 200.

Le vhost nginx doit servir `sw.js` sans cache, sinon une nouvelle version du site peut rester invisible. Une seule fois (ou après un changement de vhost) :

```bash
sudo bash deploy/fix_site_pwa_root.sh check
sudo bash deploy/fix_site_pwa_root.sh apply
```

Après la mise en ligne, si Cloudflare garde une ancienne version de `sw.js` ou `manifest.json`, purger ces deux URL dans Cloudflare. Le service worker se met ensuite à jour au chargement suivant ; un message « Recharger » apparaît quand une nouvelle version est prête.

Pour tester en local : servir le dossier en HTTP sur `localhost` (le service worker exige HTTPS ou `localhost`), puis Chrome → DevTools → Application → Manifest / Service Workers / Cache Storage.
