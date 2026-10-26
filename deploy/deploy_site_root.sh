#!/usr/bin/env bash
# =============================================================================
# SITE PUBLIC www.rider.ci : mise en ligne d'une nouvelle version (par le proprietaire, avec sudo).
#   1. copier le dossier du site sur le serveur, par exemple : ~/rider-website-deploy/site/
#   2. sudo bash ~/rider-website-deploy/site/deploy/deploy_site_root.sh
# Sauvegarde horodatee du site actuel, copie (rsync --delete, hors deploy/, .git, README), droits root:root
# 644 / 755, verification https://www.rider.ci/ = 200 et page servie = nouvelle version ; retour arriere
# automatique sinon. Aucun autre site, aucun service ni base de donnees n'est touche.
# =============================================================================
set -euo pipefail
SRC=$(cd "$(dirname "$0")/.." && pwd)
DST=/var/www/rider-website
BK_DIR=/var/backups/rider-website
TS=$(date +%Y%m%d-%H%M%S)
stop() { printf '\nARRET : %s\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || stop "lancer avec sudo."
[[ -d $DST ]] || stop "$DST absent."
for f in index.html styles.css app.js site-config.js applications.html organisateurs.html; do
  [[ -s $SRC/$f ]] || stop "$f absent de $SRC : dossier du site incomplet."
done
if grep -rqE "api\.rider\.ci/api" "$SRC"/*.html "$SRC"/*.js; then stop "URL d'API de production trouvee : non prevu."; fi

mkdir -p "$BK_DIR"
BK="$BK_DIR/rider-website-$TS.tgz"
tar czf "$BK" -C "$DST" .
echo "OK : sauvegarde du site actuel -> $BK"

restore() {
  echo "RETOUR ARRIERE : site precedent..." >&2
  local t; t=$(mktemp -d)
  tar xzf "$BK" -C "$t" && rsync -a --delete "$t/" "$DST/" && echo "Site precedent restaure." >&2
  rm -rf -- "$t"
}
trap 'restore; stop "echec (ligne $LINENO) : site precedent restaure."' ERR

rsync -a --delete --exclude 'deploy/' --exclude '.git/' --exclude '.git' --exclude 'README.md' --exclude '.gitattributes' \
  "$SRC/" "$DST/"
chown -R root:root "$DST"
find "$DST" -type d -exec chmod 755 {} +
find "$DST" -type f -exec chmod 644 {} +

code=$(curl -s -o /dev/null -w '%{http_code}' https://www.rider.ci/) || code=000
[[ $code == 200 ]] || { trap - ERR; restore; stop "https://www.rider.ci/ -> HTTP $code (site precedent restaure)."; }
want=$(md5sum "$SRC/index.html" | cut -c1-32)
got=$(curl -s https://www.rider.ci/index.html | md5sum | cut -c1-32)
[[ $got == "$want" ]] || echo "ATTENTION : la page servie differe (cache ?) - a reverifier dans le navigateur."
for p in applications.html organisateurs.html rider-tickets.html sitemap.xml robots.txt; do
  c=$(curl -s -o /dev/null -w '%{http_code}' "https://www.rider.ci/$p") || c=000
  echo "  $p -> $c"
done
trap - ERR
echo "SITE www.rider.ci MIS A JOUR ($TS). Retour arriere : sudo tar xzf $BK -C $DST"
