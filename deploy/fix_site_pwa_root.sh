#!/usr/bin/env bash
# =============================================================================
# www.rider.ci : SERVICE WORKER ET MANIFESTE PWA (09/12/2026).
#
#     sudo bash ~/rider-website-deploy/site/deploy/fix_site_pwa_root.sh check
#     sudo bash ~/rider-website-deploy/site/deploy/fix_site_pwa_root.sh apply
#
# LE DEFAUT. Rien dans la configuration nginx ne protege /sw.js du cache. Le
# service worker est le seul fichier dont une version perimee empeche TOUTE
# mise a jour du site : le navigateur continue d'executer l'ancien, qui sert
# l'ancien cache. Cloudflare peut en plus garder le fichier quelques minutes.
#
# LE CORRECTIF EST MINIMAL : deux locations exactes.
#   * /sw.js          : expires -1 (Cache-Control: no-cache), revalide a chaque
#                       visite. Le navigateur recupere ainsi la nouvelle liste
#                       de precache des qu'elle change.
#   * /manifest.json  : expires 1h, il peut etre mis en cache sans risque.
#
# `expires` est utilise a la place de `add_header` : contrairement a add_header,
# il n'annule pas les en-tetes de securite poses au niveau du server (CSP,
# HSTS...). Idempotent : relancable sans effet si les locations existent.
# =============================================================================
set -euo pipefail

MODE="${1:-check}"
VHOST=/etc/nginx/sites-available/rider-website
TS=$(date +%Y%m%d-%H%M%S)
BK=/root/backups/rider-website-vhost-$TS.conf

stop() { printf '\nARRET : %s\n' "$*" >&2; exit 1; }

if [ "$MODE" = "apply" ] && [ "$(id -u)" -ne 0 ]; then
  stop "'apply' doit etre lance avec sudo (ou en root depuis la console web du VPS)."
fi
[ -s "$VHOST" ] || stop "$VHOST absent."

bloc_sw=0
bloc_manifest=0
grep -q "location = /sw.js" "$VHOST" && bloc_sw=1
grep -q "location = /manifest.json" "$VHOST" && bloc_manifest=1

if [ "$bloc_sw" -eq 1 ] && [ "$bloc_manifest" -eq 1 ]; then
  echo "== Rien a faire : les locations /sw.js et /manifest.json sont deja presentes."
  exit 0
fi

if [ "$MODE" != "apply" ]; then
  echo "== CHECK : $VHOST ne protege pas encore completement la PWA."
  [ "$bloc_sw" -eq 1 ] || echo "     manque : location = /sw.js         { expires -1; try_files \$uri =404; }"
  [ "$bloc_manifest" -eq 1 ] || echo "     manque : location = /manifest.json { expires 1h; try_files \$uri =404; }"
  echo "   Rien n'a ete modifie."
  exit 0
fi

echo "== Sauvegarde -> $BK"
install -d -m 700 /root/backups
cp -a "$VHOST" "$BK"

echo "== Modification"
BLOC_SW="$bloc_sw" BLOC_MANIFEST="$bloc_manifest" python3 - "$VHOST" <<'PYEOF'
import os
import sys

chemin = sys.argv[1]
texte = open(chemin, encoding="utf-8").read()

blocs = []
if os.environ.get("BLOC_SW") != "1":
    blocs.append("""    location = /sw.js {
        expires -1;
        try_files $uri =404;
    }""")
if os.environ.get("BLOC_MANIFEST") != "1":
    blocs.append("""    location = /manifest.json {
        expires 1h;
        try_files $uri =404;
    }""")

bloc = (
    "\n    # PWA (09/12/2026) : le service worker doit etre revalide a chaque visite,\n"
    "    # sinon une nouvelle version reste invisible derriere le cache.\n"
    + "\n".join(blocs)
)

lignes = texte.split("\n")
sortie = []
insere = False
for ligne in lignes:
    sortie.append(ligne)
    if not insere and "server_name" in ligne and "www.rider.ci" in ligne:
        sortie.append(bloc)
        insere = True

if not insere:
    raise SystemExit("ARRET : bloc server de www.rider.ci introuvable.")

open(chemin, "w", encoding="utf-8", newline="\n").write("\n".join(sortie))
PYEOF

echo "== Controle de la configuration"
if ! nginx -t; then
  cp -a "$BK" "$VHOST"
  nginx -t && systemctl reload nginx
  stop "nginx -t a refuse la configuration : vhost restaure."
fi
systemctl reload nginx
echo "   nginx recharge"

echo "== Verification"
sleep 1
for f in sw.js manifest.json; do
  entete=$(curl -sI --resolve www.rider.ci:443:127.0.0.1 "https://www.rider.ci/$f" || true)
  code=$(printf '%s' "$entete" | awk 'NR==1{print $2}')
  cache=$(printf '%s' "$entete" | grep -i "cache-control" | tr -d '\r' || true)
  echo "   /$f -> ${code:-?} ${cache:-(pas de cache-control)}"
done
code=$(curl -s -o /dev/null -w '%{http_code}' --resolve www.rider.ci:443:127.0.0.1 https://www.rider.ci/sw.js || true)
if [ "$code" != "200" ]; then
  cp -a "$BK" "$VHOST"
  nginx -t && systemctl reload nginx
  stop "/sw.js -> $code : vhost restaure."
fi
echo "== Termine. Sauvegarde du vhost : $BK"
echo "   Purger /sw.js dans Cloudflare si l'ancienne version y est encore."
