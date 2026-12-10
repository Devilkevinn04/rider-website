"""
ESTAMPILLE DES FICHIERS STATIQUES (15/11/2026).

Pourquoi : trois deploiements de suite ont ete invisibles pour les visiteurs.
Le HTML n'est pas mis en cache, mais app.js, site-config.js et styles.css le
sont - par Cloudflare ET par le navigateur. Resultat : une page neuve pilotee
par un script vieux de plusieurs heures, qui ne connait pas les bannieres.

Purger a la main apres chaque mise en ligne ne tient pas : on l'oublie, et le
visiteur n'a aucun moyen de savoir qu'il regarde une version perimee.

La solution : l'adresse du fichier CHANGE quand son contenu change
(app.js?v=1a2b3c4d). Une adresse inconnue ne peut pas etre servie depuis un
cache. Aucune purge, aucune attente, et les anciennes versions restent en
cache sans gener personne.

PWA (09/12/2026) : le service worker (sw.js) precache la coquille du site.
Sa liste contient les adresses versionnees (styles.css?v=..., app.js?v=...) :
elle est donc regeneree ici. L'empreinte de cache couvre aussi la logique du
service worker et le contenu de la coquille, pour qu'une modification de
l'un ou de l'autre remplace bien l'ancien cache.

    python deploy/estampiller.py        (a lancer avant chaque envoi)
"""
import hashlib
import json
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
FICHIERS = (
    "assets/js/app.js",
    "assets/js/site-config.js",
    "assets/js/parcours-3d.js",
    "assets/css/styles.css",
)
SW = RACINE / "sw.js"
SW_DEBUT = "/* ESTAMPILLE:DEBUT */"
SW_FIN = "/* ESTAMPILLE:FIN */"

# Pages publiques precachees : tout le site, sauf les redirections et le
# back-office. Les images restent, elles, mises en cache a la visite.
PAGES_EXCLUES = {"rider-fret.html", "rider-trajet.html", "admin.html"}

# Fichiers dont le contenu invalide le cache du service worker. Le module
# Three.js reste absent du precache d'installation pour preserver son chargement
# differe, mais ses changements invalident les anciennes ressources en cache.
PWA_SHELL = (
    "offline.html",
    "manifest.json",
    "favicon.svg",
    "assets/images/rider-logo.svg",
    "assets/images/abidjan-courier-hero.webp",
    "assets/icons/icon.svg",
    "assets/icons/maskable.svg",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/maskable-192.png",
    "assets/icons/maskable-512.png",
    "assets/icons/apple-touch-icon.png",
    "assets/vendor/three.module.js",
)


def pages_publiques() -> list[str]:
    return sorted(
        page.name for page in RACINE.glob("*.html") if page.name not in PAGES_EXCLUES
    )


def empreinte(nom: str) -> str:
    contenu = (RACINE / nom).read_bytes()
    return hashlib.sha256(contenu).hexdigest()[:10]


def empreinte_fichier(nom: str) -> str:
    chemin = RACINE / nom
    if not chemin.exists():
        return "absent"
    return hashlib.sha256(chemin.read_bytes()).hexdigest()[:12]


def estampiller_html(versions: dict) -> int:
    touches = 0
    for page in sorted(RACINE.glob("*.html")):
        texte = page.read_text(encoding="utf-8")
        avant = texte
        for nom, version in versions.items():
            # Remplace nom.ext ou nom.ext?v=... par nom.ext?v=<empreinte>,
            # dans un attribut src= ou href= uniquement. Le slash initial est
            # conserve : 404.html et 50x.html utilisent des chemins absolus.
            motif = re.compile(
                r'((?:src|href)=")(/?)' + re.escape(nom) + r'(?:\?v=[0-9a-f]+)?(")'
            )
            texte = motif.sub(
                lambda m: f'{m.group(1)}{m.group(2)}{nom}?v={version}{m.group(3)}',
                texte,
            )
        if texte != avant:
            page.write_text(texte, encoding="utf-8")
            touches += 1
    return touches


def estampiller_sw(versions: dict) -> str:
    texte = SW.read_text(encoding="utf-8")
    if SW_DEBUT not in texte or SW_FIN not in texte:
        raise SystemExit(f"ARRET : reperes {SW_DEBUT} / {SW_FIN} absents de sw.js")
    avant, reste = texte.split(SW_DEBUT, 1)
    _, apres = reste.split(SW_FIN, 1)

    pages = pages_publiques()
    precache = ["/"]
    precache += [f"/{nom}" for nom in pages]
    precache += [
        "/manifest.json",
        "/favicon.svg",
        "/assets/images/rider-logo.svg",
        "/assets/images/abidjan-courier-hero.webp",
        "/assets/icons/icon.svg",
        "/assets/icons/maskable.svg",
        "/assets/icons/icon-192.png",
        "/assets/icons/icon-512.png",
        "/assets/icons/maskable-192.png",
        "/assets/icons/maskable-512.png",
        "/assets/icons/apple-touch-icon.png",
        f"/assets/css/styles.css?v={versions['assets/css/styles.css']}",
        f"/assets/js/app.js?v={versions['assets/js/app.js']}",
        f"/assets/js/site-config.js?v={versions['assets/js/site-config.js']}",
        f"/assets/js/parcours-3d.js?v={versions['assets/js/parcours-3d.js']}",
    ]

    # L'empreinte couvre la logique du service worker (hors bloc) ET le
    # contenu de la coquille : si l'un change, le cache doit etre remplace.
    # Les pages HTML y sont incluses : une correction de texte doit aussi
    # rafraichir la version precachee, pas seulement un changement de CSS/JS.
    graine = [avant, apres, repr(sorted(versions.items()))]
    for nom in sorted(set(PWA_SHELL) | set(pages)):
        graine.append(f"{nom}:{empreinte_fichier(nom)}")
    version_sw = hashlib.sha256("\n".join(graine).encode("utf-8")).hexdigest()[:10]

    bloc = (
        f"{SW_DEBUT}\n"
        f'const CACHE_VERSION = "{version_sw}";\n'
        f"const PRECACHE = {json.dumps(precache, indent=2, ensure_ascii=False)};\n"
        f"{SW_FIN}"
    )
    nouveau = avant + bloc + apres
    if nouveau != texte:
        SW.write_text(nouveau, encoding="utf-8")
    return version_sw


def main() -> int:
    versions = {nom: empreinte(nom) for nom in FICHIERS}
    touches = estampiller_html(versions)
    version_sw = estampiller_sw(versions)
    for nom, version in versions.items():
        print(f"  {nom:<28} v={version}")
    print(f"  sw.js            cache={version_sw}")
    print(f"{touches} page(s) estampillee(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
