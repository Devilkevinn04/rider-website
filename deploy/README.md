# Mise en ligne de www.rider.ci

1. Copier le dossier du site sur le serveur (par exemple dans `~/rider-website-deploy/site/`).
2. Lancer : `sudo bash ~/rider-website-deploy/site/deploy/deploy_site_root.sh`

Le script sauvegarde le site actuel (`/var/backups/rider-website/`), copie la nouvelle version dans
`/var/www/rider-website` (sans `deploy/`, `.git`, `README.md`), applique les droits root:root 644/755 et vérifie
que https://www.rider.ci/ répond 200. En cas d'échec, l'ancien site est restauré automatiquement.

Les formulaires envoient les demandes à `https://api-staging.rider.ci/api/v1/public/website-leads` : ce point de
réception doit être déployé côté serveur RIDER (et autoriser l'origine https://www.rider.ci) avant que les
envois aboutissent.
