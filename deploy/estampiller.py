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

    python deploy/estampiller.py        (a lancer avant chaque envoi)
"""
import hashlib
import pathlib
import re

RACINE = pathlib.Path(__file__).resolve().parent.parent
FICHIERS = ("app.js", "site-config.js", "styles.css")


def empreinte(nom: str) -> str:
    contenu = (RACINE / nom).read_bytes()
    return hashlib.sha256(contenu).hexdigest()[:10]


def main() -> int:
    versions = {nom: empreinte(nom) for nom in FICHIERS}
    touches = 0
    for page in sorted(RACINE.glob("*.html")):
        texte = page.read_text(encoding="utf-8")
        avant = texte
        for nom, version in versions.items():
            # Remplace nom.ext ou nom.ext?v=... par nom.ext?v=<empreinte>,
            # dans un attribut src= ou href= uniquement.
            motif = re.compile(r'((?:src|href)=")' + re.escape(nom) + r'(?:\?v=[0-9a-f]+)?(")')
            texte = motif.sub(lambda m: f'{m.group(1)}{nom}?v={version}{m.group(2)}', texte)
        if texte != avant:
            page.write_text(texte, encoding="utf-8")
            touches += 1
    for nom, version in versions.items():
        print(f"  {nom:<16} v={version}")
    print(f"{touches} page(s) estampillee(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
