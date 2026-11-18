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
# Environnement d'API attendu par le site public. La garde a change de sens le
# 15/11/2026 : elle refusait la PRODUCTION (l'API de production n'etait pas prete
# en octobre, le site devait viser la recette). C'est l'inverse qu'il faut
# empecher aujourd'hui - des demandes de vrais visiteurs envoyees a la recette
# n'arrivent dans aucune console que quelqu'un regarde. Verifie avant bascule :
# POST vide -> 422 sur api.rider.ci, la route existe et valide.
# Sauvegardes egarees : tout fichier .bak, ~ ou .save present dans le dossier
# source serait PUBLIE, et republie a chaque deploiement. C'est ainsi que
# applications.html.bak-20261110-034810 est reste telechargeable publiquement
# pendant cinq jours : le supprimer du site ne suffisait pas, il revenait.
restes=$(find "$SRC" -maxdepth 2 \( -name '*.bak*' -o -name '*~' -o -name '*.save' -o -name '*.orig' \) -print)
if [[ -n $restes ]]; then
  stop "sauvegardes dans le dossier a publier (deplacez-les hors de $SRC) :
$restes"
fi
if grep -rqE "api-staging\.rider\.ci" "$SRC"/*.html "$SRC"/*.js; then
  stop "URL de RECETTE trouvee dans le site public : les demandes des visiteurs n'arriveraient pas en production."
fi
grep -q "api\.rider\.ci/api/v1/public/website-leads" "$SRC/site-config.js"   || stop "site-config.js ne pointe pas sur l'API de production : formulaires muets."

# Estampille des fichiers statiques : l'adresse doit porter l'empreinte du
# CONTENU, sinon Cloudflare et les navigateurs continuent de servir l'ancienne
# version et la mise en ligne reste invisible - c'est arrive trois fois.
for f in app.js site-config.js styles.css; do
  attendu=$(sha256sum "$SRC/$f" | cut -c1-10)
  grep -q "$f?v=$attendu" "$SRC/index.html"     || stop "estampille perimee pour $f (attendu v=$attendu). Lancez : python deploy/estampiller.py"
done
# APK servis par le site (empreintes mises a jour le 11/11/2026) : noms STABLES reellement
# proposes au telechargement. La garde visait encore les APK pilotes retires du site,
# ce qui bloquait tout deploiement.
for apk in rider-bike.apk:44d7de6e54412395d15054ede2c5785ea22adb067700d52bfdc989ed2099759c rider-client.apk:0ffa08263b83847c08427aa41accb1bcbfa48ec1f5a6a95915f879d4bf5accce; do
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
# Les noms STABLES, ceux que la page propose reellement. Cette verification
# visait encore deux APK pilotes retires du site : le jour ou ils seraient
# nettoyes du dossier, le script aurait restaure le site precedent alors que
# le deploiement etait bon.
for f in rider-client.apk rider-bike.apk; do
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
