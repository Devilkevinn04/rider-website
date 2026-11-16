#!/usr/bin/env bash
# =============================================================================
# www.rider.ci : AUTORISER LES APPELS A L'API DANS LA CSP (16/11/2026).
#
#     sudo bash ~/rider-website-deploy/site/deploy/fix_site_csp_root.sh check
#     sudo bash ~/rider-website-deploy/site/deploy/fix_site_csp_root.sh apply
#
# LE DEFAUT. Les en-tetes de securite poses le 11/11/2026 declarent
# "default-src 'self'" SANS "connect-src". Or connect-src n'a pas de valeur
# propre : il retombe sur default-src, donc 'self'. Resultat : le navigateur
# refuse TOUT appel du site vers https://api.rider.ci, en silence pour le
# visiteur. Verifie dans Chrome le 16/11 depuis la page : "TypeError: Failed to
# fetch", alors que la meme adresse repond 200 en ligne de commande - curl
# n'applique pas de CSP, un navigateur si.
#
# CE QUE CELA CASSAIT, et personne ne pouvait le voir :
#   * les formulaires du site (livreurs, commerces, flottes, organisateurs,
#     assistance, candidatures) : website_leads = 0 ligne en production, aucune
#     demande n'est jamais arrivee depuis que le site vise l'API de production ;
#   * les bannieres de la page d'accueil et les offres d'emploi, qui se
#     rabattaient sur leur message d'indisponibilite ;
#   * les evenements publies depuis RIDER BUSINESS.
#
# LE CORRECTIF EST MINIMAL : on ajoute connect-src, on ne touche a rien
# d'autre. Les images des bannieres passent deja (img-src autorise https:).
# Idempotent : relancable sans effet si connect-src est deja la.
# =============================================================================
set -euo pipefail

MODE="${1:-check}"
VHOST=/etc/nginx/sites-available/rider-website
AJOUT="connect-src 'self' https://api.rider.ci; "
TS=$(date +%Y%m%d-%H%M%S)
BK=/root/backups/rider-website-vhost-$TS.conf

stop() { printf '\nARRET : %s\n' "$*" >&2; exit 1; }

# Le check se lit sans privilege (le vhost est lisible) : on doit pouvoir
# constater le defaut avant d'ouvrir une session root. Seul "apply" exige root.
if [ "$MODE" = "apply" ] && [ "$(id -u)" -ne 0 ]; then
  stop "'apply' doit etre lance avec sudo (ou en root depuis la console web du VPS)."
fi
[ -s "$VHOST" ] || stop "$VHOST absent."

aiguilles=$(grep -c "Content-Security-Policy" "$VHOST" || true)
deja=$(grep -c "connect-src" "$VHOST" || true)
echo "== Etat"
echo "   lignes Content-Security-Policy : $aiguilles (attendu 2 : le server et /admin.html)"
echo "   lignes contenant deja connect-src : $deja"
[ "$aiguilles" -ge 1 ] || stop "aucune CSP trouvee : vhost inattendu, ne rien modifier a l'aveugle."

if [ "$deja" -ge "$aiguilles" ]; then
  echo "== Rien a faire : connect-src est deja present partout."
  exit 0
fi

if [ "$MODE" != "apply" ]; then
  echo "== CHECK : $((aiguilles - deja)) ligne(s) a corriger. Rien n'a ete modifie."
  echo "   Ajout prevu, juste avant object-src : $AJOUT"
  exit 0
fi

echo "== Sauvegarde -> $BK"
install -d -m 700 /root/backups
cp -a "$VHOST" "$BK"

echo "== Modification"
# Insertion AVANT object-src, uniquement sur les lignes de CSP qui n'ont pas
# encore connect-src. Toute autre ligne est laissee telle quelle.
python3 - "$VHOST" "$AJOUT" <<'PYEOF'
import sys
chemin, ajout = sys.argv[1], sys.argv[2]
lignes = open(chemin, encoding="utf-8").read().split("\n")
sortie, touchees = [], 0
for l in lignes:
    if "Content-Security-Policy" in l and "connect-src" not in l and "object-src" in l:
        l = l.replace("object-src", ajout + "object-src", 1)
        touchees += 1
    sortie.append(l)
open(chemin, "w", encoding="utf-8", newline="\n").write("\n".join(sortie))
print(f"   {touchees} ligne(s) corrigee(s)")
PYEOF

echo "== Controle de la configuration"
if ! nginx -t; then
  cp -a "$BK" "$VHOST"
  nginx -t && systemctl reload nginx
  stop "nginx -t a refuse la configuration : vhost restaure."
fi
systemctl reload nginx
echo "   nginx recharge"

echo "== Verification (a l'origine, sans Cloudflare)"
# UN RECHARGEMENT NGINX EST ASYNCHRONE : les anciens workers finissent de
# servir pendant quelques instants. Interroger l'en-tete immediatement renvoie
# l'ANCIENNE reponse - c'est ce qui a fait restaurer un vhost pourtant correct
# le 16/11/2026. On attend donc que le nouvel en-tete apparaisse, 15 s au plus.
entete=""
for _ in $(seq 1 10); do
  entete=$(curl -sI --resolve www.rider.ci:443:127.0.0.1 https://www.rider.ci/ | grep -i "content-security-policy" || true)
  case "$entete" in *"connect-src 'self' https://api.rider.ci"*) break ;; esac
  sleep 1.5
done
echo "   $entete" | sed 's/.*\(connect-src[^;]*\).*/   connect-src trouve : \1/'
echo "$entete" | grep -q "connect-src 'self' https://api.rider.ci" \
  || { cp -a "$BK" "$VHOST"; nginx -t && systemctl reload nginx; stop "connect-src absent de l'en-tete servi : vhost restaure."; }
code=$(curl -s -o /dev/null -w '%{http_code}' --resolve www.rider.ci:443:127.0.0.1 https://www.rider.ci/)
echo "   www.rider.ci/ -> $code (200)"
[ "$code" = "200" ] || { cp -a "$BK" "$VHOST"; nginx -t && systemctl reload nginx; stop "le site ne repond plus 200 : vhost restaure."; }
adm=$(curl -sI --resolve www.rider.ci:443:127.0.0.1 https://www.rider.ci/admin.html | grep -ci "connect-src" || true)
echo "   /admin.html porte aussi connect-src : $adm (attendu 1)"
echo "== Termine. Sauvegarde du vhost : $BK"
echo "   Purger le cache Cloudflare (l'en-tete voyage avec la reponse),"
echo "   puis recharger www.rider.ci/jobs.html : l'offre doit apparaitre."
