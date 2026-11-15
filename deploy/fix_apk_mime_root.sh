#!/usr/bin/env bash
# =============================================================================
# www.rider.ci : servir les APK avec leur vrai type MIME.
#   sudo bash /home/rideradmin/fix_apk_mime_root.sh
# Aujourd'hui /apk/*.apk sort en application/octet-stream (mime.types de nginx ne
# connait pas l'extension .apk). Certains navigateurs Android refusent alors
# d'ouvrir l'installeur et renomment le fichier en .zip.
# Ce script ajoute UN bloc location au vhost rider-website, teste la config,
# recharge nginx et verifie le type servi. Sauvegarde avant, retour arriere
# automatique si le test nginx ou la verification echoue. Aucun autre vhost,
# aucun service ni fichier du site n'est touche. Relancable sans effet de bord.
#
# IMPORTANT (11/11/2026) : www.rider.ci est derriere Cloudflare, qui met les
# APK en cache 4 h. Une verification passant par le reseau public interroge le
# CACHE, pas ce serveur : elle renvoie l'ancien type pour les fichiers deja
# caches et le nouveau pour les autres, donc un resultat incoherent qui
# declenchait un retour arriere alors que la configuration etait bonne.
# La verification force donc la resolution vers 127.0.0.1 (--resolve) : elle
# teste nginx directement. Le cache Cloudflare se purge ensuite separement.
# =============================================================================
set -euo pipefail
CONF=/etc/nginx/sites-available/rider-website
BK_DIR=/var/backups/nginx-rider
TS=$(date +%Y%m%d-%H%M%S)
BK="$BK_DIR/rider-website.$TS"
MIME=application/vnd.android.package-archive
stop() { printf '\nARRET : %s\n' "$*" >&2; exit 1; }

[[ $EUID -eq 0 ]] || stop "lancer avec sudo."
[[ -f $CONF ]] || stop "$CONF absent."

if grep -q 'android.package-archive' "$CONF"; then
  echo "Le bloc est deja en place dans $CONF. Rien a modifier."
else
  mkdir -p "$BK_DIR"
  cp -a "$CONF" "$BK"
  echo "OK : sauvegarde -> $BK"

  python3 - "$CONF" <<'PY'
import sys
path = sys.argv[1]
src = open(path, encoding='utf-8').read()
anchor = "    index index.html;\n"
if anchor not in src:
    sys.exit("ancre 'index index.html;' introuvable : configuration inattendue, rien n'a ete modifie.")
block = (
    "\n"
    "    # Les APK du site sont servis avec leur vrai type MIME\n"
    "    # (mime.types de nginx ne connait pas .apk -> octet-stream).\n"
    "    location ~* ^/apk/.+\\.apk$ {\n"
    "        types { application/vnd.android.package-archive apk; }\n"
    "        default_type application/vnd.android.package-archive;\n"
    "    }\n"
)
src = src.replace(anchor, anchor + block, 1)
open(path, 'w', encoding='utf-8').write(src)
print("OK : bloc APK ajoute a", path)
PY

  restore() {
    echo "RETOUR ARRIERE : configuration precedente..." >&2
    cp -a "$BK" "$CONF"
    nginx -t >/dev/null 2>&1 && systemctl reload nginx || true
    echo "Configuration precedente restauree." >&2
  }

  if ! nginx -t; then
    restore
    stop "nginx -t a echoue : configuration precedente restauree."
  fi
  systemctl reload nginx
  # Un reload rend la main tout de suite, mais les anciens processus de travail
  # servent encore quelques requetes le temps de se retirer. Verifier dans la
  # seconde renvoie donc l'ancien type sur les premieres requetes.
  sleep 3
  echo "OK : nginx recharge."
fi

echo
echo "Verification du type servi :"
fail=0
for f in /var/www/rider-website/apk/*.apk; do
  [[ -e $f ]] || { echo "  aucun APK dans /var/www/rider-website/apk/"; break; }
  n=$(basename "$f")
  # --resolve : on interroge CE serveur, pas le cache Cloudflare. Le certificat
  # reste valide, le nom demande est toujours www.rider.ci.
  # Jusqu'a 3 tentatives : un echec isole au premier essai signifie presque
  # toujours que le rechargement n'etait pas encore termine, pas que la
  # configuration est mauvaise.
  for essai in 1 2 3; do
    r=$(curl -s -o /dev/null -r 0-99 --resolve www.rider.ci:443:127.0.0.1           -w '%{http_code} %{content_type}' "https://www.rider.ci/apk/$n") || r="000 -"
    [[ $r == *"$MIME"* ]] && break
    [[ $essai -lt 3 ]] && sleep 2
  done
  echo "  $n -> $r"
  [[ $r == *"$MIME"* ]] || fail=1
done
if [[ $fail -ne 0 ]]; then
  if [[ -f ${BK:-} ]]; then
    cp -a "$BK" "$CONF"; nginx -t >/dev/null 2>&1 && systemctl reload nginx || true
    stop "type MIME toujours incorrect : configuration precedente restauree."
  fi
  stop "type MIME toujours incorrect a l'origine : ce n'est pas un probleme de cache."
fi
echo
echo "FAIT : nginx sert desormais les APK en $MIME."
echo
echo "RESTE A FAIRE - purger le cache Cloudflare, sinon les visiteurs continueront"
echo "de recevoir l'ancien type pendant 4 h au maximum :"
echo "  Cloudflare > rider.ci > Caching > Configuration > Purge Everything"
[[ -f ${BK:-} ]] && echo "Retour arriere : sudo cp -a $BK $CONF && sudo nginx -t && sudo systemctl reload nginx"
exit 0
