#!/usr/bin/env bash
# =============================================================================
# SITE PUBLIC www.rider.ci : mise en ligne d'une nouvelle version (par le proprietaire, avec sudo).
#   1. copier le dossier du site sur le serveur, par exemple : ~/rider-website-deploy/site/
#   2. sudo bash ~/rider-website-deploy/site/deploy/deploy_site_root.sh
# Sauvegarde horodatee du site actuel, copie des fichiers publics autorises,
# droits root:root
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
for f in deploy/site-publication.rules index.html assets/css/styles.css assets/js/app.js assets/js/site-config.js applications.html organisateurs.html \
         manifest.json sw.js offline.html \
         assets/icons/icon-192.png assets/icons/icon-512.png \
         assets/icons/maskable-512.png assets/icons/apple-touch-icon.png; do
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
if grep -rqE "api-staging\.rider\.ci" "$SRC"/*.html "$SRC"/assets/js/*.js; then
  stop "URL de RECETTE trouvee dans le site public : les demandes des visiteurs n'arriveraient pas en production."
fi
grep -q "api\.rider\.ci/api/v1/public/website-leads" "$SRC/assets/js/site-config.js"   || stop "site-config.js ne pointe pas sur l'API de production : formulaires muets."

# Estampille des fichiers statiques : l'adresse doit porter l'empreinte du
# CONTENU, sinon Cloudflare et les navigateurs continuent de servir l'ancienne
# version et la mise en ligne reste invisible - c'est arrive trois fois.
for f in assets/js/app.js assets/js/site-config.js assets/css/styles.css; do
  attendu=$(sha256sum "$SRC/$f" | cut -c1-10)
  grep -q "$f?v=$attendu" "$SRC/index.html"     || stop "estampille perimee pour $f (attendu v=$attendu). Lancez : python deploy/estampiller.py"
  grep -q "$f?v=$attendu" "$SRC/sw.js"          || stop "sw.js ne precache pas $f v=$attendu : lancez python deploy/estampiller.py."
done
python3 -c 'import json,sys; d=json.load(open(sys.argv[1], encoding="utf-8")); assert d.get("name") and d.get("start_url") and d.get("icons")' \
  "$SRC/manifest.json" || stop "manifest.json invalide ou incomplet (name, start_url, icons)."
# APK servis par le site : noms STABLES reellement proposes au telechargement.
# Le fichier publie, l'empreinte annoncee sous le bouton et celle attendue ici
# doivent dire la meme chose - sinon on met en ligne un APK dont personne ne
# peut verifier l'origine.
#
# L'EMPREINTE N'EST PLUS ECRITE DANS CE SCRIPT (06/12/2026). Elle y etait
# recopiee a la main, et elle y restait : a chaque nouvelle version le
# deploiement s'arretait sur « empreinte differente de celle affichee », il
# fallait se souvenir d'un troisieme endroit ou la changer. version.json est
# la source - c'est deja le fichier que les applications interrogent pour
# proposer la mise a jour, et celui que deploy/versions.py recopie dans les
# pages. Le controle garde tout son mordant : les trois doivent concorder.
for f in rider-bike.apk rider-client.apk; do
  want=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))[sys.argv[2]]["sha256"])'          "$SRC/version.json" "${f%.apk}") || stop "version.json illisible ou sans ${f%.apk}."
  [[ ${#want} -eq 64 ]] || stop "version.json : empreinte de $f invalide."
  [[ -s $SRC/apk/$f ]] || stop "apk/$f absent du dossier du site."
  [[ $(sha256sum "$SRC/apk/$f" | cut -c1-64) == "$want" ]] || stop "apk/$f : empreinte differente de celle de version.json."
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

# APK PROTEGES DE LA SUPPRESSION (05/12/2026). `--delete` gouvernait aussi apk/ :
# la copie de travail en contenait 13, le serveur 20. Une publication aurait donc
# efface rider-business.apk et douze autres binaires deja distribues - et des liens
# circulent. Un dossier de travail qui derive ne doit pas pouvoir retirer du serveur
# un fichier que des gens telechargent. `P apk/***` laisse ajouter et remplacer,
# jamais supprimer. Le retour arriere, lui, restaure l'etat complet de la sauvegarde.
# La page de telechargement de RIDER BUSINESS n'a rien a faire ici : elle vit
# sur business.rider.ci/telecharger/, ecrite par ~/deploy_business_apk.sh.
# (Le 06/12/2026 un 404 sur www.rider.ci/telecharger/ a fait croire que cette
# publication l'avait effacee ; cette adresse n'a jamais existe.)
# La liste positive empeche la publication des dependances et fichiers locaux.
# Les fichiers exclus deja presents sur le serveur sont conserves par rsync.
rsync -a --delete --safe-links --filter "merge $SRC/deploy/site-publication.rules" \
  "$SRC/" "$DST/"
# Archives de travail (RIDER.rar-3, RIDER-MAP.rar) : jamais publiees, et
# retirees du serveur si une publication precedente les y a laissees. Un
# `--exclude` protege de la copie mais aussi de `--delete` ; il faut donc les
# supprimer explicitement a la racine du site.
find "$DST" -maxdepth 1 -type f \( -name '*.rar' -o -name '*.rar-*' \) -print -delete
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
for p in manifest.json sw.js offline.html; do
  c=$(curl -s -o /dev/null -w '%{http_code}' "https://www.rider.ci/$p") || c=000
  [[ $c == 200 ]] || { trap - ERR; restore; stop "$p non servi (HTTP $c) : site precedent restaure."; }
done
# PWA : le service worker servi doit etre celui du dossier. Cloudflare peut
# garder l'ancien quelques minutes ; dans ce cas, purger /sw.js et recharger.
sw_local=$(grep -o 'const CACHE_VERSION = "[^"]*"' "$SRC/sw.js" | head -1)
sw_servi=$(curl -s https://www.rider.ci/sw.js | grep -o 'const CACHE_VERSION = "[^"]*"' | head -1)
if [[ $sw_local != "$sw_servi" ]]; then
  echo "ATTENTION : sw.js servi different (cache Cloudflare ?) - purger /sw.js puis recharger."
fi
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
