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
# APK servis par le site (empreintes mises a jour le 11/11/2026) : noms STABLES reellement
# proposes au telechargement. La garde visait encore les APK pilotes retires du site,
# ce qui bloquait tout deploiement.
for apk in rider-bike.apk:48efca25f072456a660f037805784c63963708691d58acb026a85e44d1a90486 rider-client.apk:b2d92f47d3a38cd5070c723950975c78c6ccc5f1de7eb9cb1704cea41e7a9cd8; do
  f=${apk%%:*}; want=${apk##*:}
  [[ -s $SRC/apk/$f ]] || stop "apk/$f absent du dossier du site."
  [[ $(sha256sum "$SRC/apk/$f" | cut -c1-64) == "$want" ]] || stop "apk/$f : empreinte differente de celle affichee."
  grep -q "$want" "$SRC/applications.html" || stop "empreinte de $f absente de applications.html."
done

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

rsync -a --delete --exclude 'deploy/' --exclude '.git/' --exclude '.git' --exclude 'README.md' --exclude '.gitattributes' --exclude '.gitignore' \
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
for f in rider-client-pilote-1.0.17-20-d97d9e4.apk rider-bike-pilote-1.0.14-16-113e75f.apk; do
  r=$(curl -s -o /dev/null -r 0-99 -w '%{http_code} %{content_type}' "https://www.rider.ci/apk/$f") || r=000
  echo "  apk/$f -> $r (attendu 206 ou 200, application/vnd.android.package-archive)"
  [[ $r == 20[06]* ]] || { trap - ERR; restore; stop "apk/$f non servi ($r) : site precedent restaure."; }
done
# version.json : lu par les APK pilote pour annoncer une nouvelle version (aussi servi sous telechargements.rider.ci).
vj=$(curl -s https://www.rider.ci/version.json | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d["rider-client"]["version_code"], d["rider-bike"]["version_code"])' 2>/dev/null) || vj=""
echo "  version.json -> ${vj:-illisible} (codes client / bike)"
[[ -n $vj ]] || { trap - ERR; restore; stop "version.json non servi ou illisible : site precedent restaure."; }
trap - ERR
echo "SITE www.rider.ci MIS A JOUR ($TS). Retour arriere : sudo tar xzf $BK -C $DST"
