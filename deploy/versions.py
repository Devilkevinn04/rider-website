"""
UNE SEULE SOURCE POUR LES NUMEROS DE VERSION (05/12/2026).

Pourquoi : le site a annonce jusqu'a SIX numeros differents pour les memes deux
applications - 1.0.25/1.0.21 sur applications.html, 1.0.24/1.0.20 dans
version.json, 1.0.18/1.0.16 dans site-config.js, 1.0.15/1.0.14 sur l'accueil et
1.0.12 sur quatre pages. La cause n'est pas l'inattention : le numero etait
recopie A LA MAIN dans cinq fichiers. Tant qu'il y restait, il redevenait faux
a chaque publication.

Desormais version.json est la SEULE verite, et ce script la recopie partout :

    python deploy/versions.py            verifie, n'ecrit rien (code 1 si ecart)
    python deploy/versions.py --ecrire   met les pages a jour

version.json porte, pour chaque application :
    version_name  1.0.26          affiche au visiteur
    version_code  29              lu par l'application pour proposer la mise a jour
    url           /apk/rider-client.apk    URL STABLE, jamais versionnee
    file          rider-client-1.0.26-29-abc1234.apk   le fichier reellement publie
    size_bytes    51365048        taille affichee ("49,0 Mo")
    sha256        d16e20ff...     empreinte affichee, verifiable par le visiteur

Les pages portent des reperes `data-rider="<app>.<champ>"` ; le script remplace
le TEXTE de ces balises, jamais leur structure. Un repere qui vise une
application ou un champ absent de version.json arrete le script : mieux vaut
refuser de publier qu'afficher un numero invente.

CE SCRIPT NE TOUCHE PAS AUX URL : elles sont stables par construction
(rider-client.apk, rider-bike.apk). Une URL versionnee cesse d'etre la bonne a
chaque publication sans que personne ne s'en apercoive - c'est exactement ce
qui s'est produit, et c'est pourquoi le script en REFUSE desormais une.
"""
import json
import pathlib
import re
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
SOURCE = RACINE / "version.json"
CHAMPS = ("version_name", "version_code", "url", "file", "size_bytes", "sha256")


def mo(octets: int) -> str:
    """Taille lisible, virgule decimale francaise : 51365048 -> « 49,0 Mo »."""
    return f"{octets / (1024 * 1024):.1f}".replace(".", ",") + " Mo"


def attendu(app: dict, champ: str) -> str:
    if champ == "version":
        return f"Version {app['version_name']}"
    if champ == "size":
        return mo(int(app["size_bytes"]))
    if champ == "sha256":
        return str(app["sha256"])
    raise KeyError(champ)


def main(ecrire: bool) -> int:
    source = json.loads(SOURCE.read_text(encoding="utf-8"))

    # La source elle-meme doit etre complete : un champ manquant produirait un
    # affichage vide, plus trompeur qu'un numero perime.
    for nom, app in source.items():
        manquants = [c for c in CHAMPS if c not in app]
        if manquants:
            print(f"ARRET : version.json, « {nom} » sans {', '.join(manquants)}")
            return 1
        if "-1." in str(app["url"]).rsplit("/", 1)[-1]:
            print(f"ARRET : version.json, « {nom} » a une URL versionnee : {app['url']}")
            print("        Les liens du site doivent rester stables (rider-client.apk).")
            return 1
        fichier = RACINE / "apk" / str(app["file"])
        if fichier.exists() and fichier.stat().st_size != int(app["size_bytes"]):
            print(f"ARRET : {app['file']} pese {fichier.stat().st_size} octets, version.json dit {app['size_bytes']}")
            return 1

    repere = re.compile(r'(<(\w+) data-rider="([a-z-]+)\.(\w+)"[^>]*>)(.*?)(</\2>)')
    ecarts, touches = 0, 0

    for page in sorted(RACINE.glob("*.html")):
        texte = page.read_text(encoding="utf-8")

        def remplace(m: re.Match) -> str:
            nonlocal ecarts
            ouvrant, _, app, champ, actuel, fermant = m.groups()
            if app not in source:
                raise SystemExit(f"ARRET : {page.name} cite « {app} », absent de version.json")
            try:
                voulu = attendu(source[app], champ)
            except KeyError:
                raise SystemExit(f"ARRET : {page.name} cite le champ « {champ} », que ce script ne connait pas")
            if actuel != voulu:
                ecarts += 1
                print(f"  {page.name:<22} {app}.{champ} : « {actuel} » -> « {voulu} »")
            return f"{ouvrant}{voulu}{fermant}"

        neuf = repere.sub(remplace, texte)
        if neuf != texte and ecrire:
            page.write_text(neuf, encoding="utf-8")
            touches += 1

    # site-config.js : les memes numeros, pour le script du site.
    config = RACINE / "assets" / "js" / "site-config.js"
    texte = config.read_text(encoding="utf-8")
    neuf = texte
    for cle, app in (("riderApp", "rider-client"), ("riderBikeApp", "rider-bike")):
        if app not in source:
            continue
        for suffixe, valeur in (("Version", source[app]["version_name"]), ("Url", source[app]["url"])):
            motif = re.compile(rf'({cle}{suffixe}:\s*")([^"]*)(")')
            trouve = motif.search(neuf)
            if not trouve:
                print(f"ARRET : site-config.js sans {cle}{suffixe}")
                return 1
            if trouve.group(2) != str(valeur):
                ecarts += 1
                print(f"  site-config.js         {cle}{suffixe} : « {trouve.group(2)} » -> « {valeur} »")
            neuf = motif.sub(lambda m: f"{m.group(1)}{valeur}{m.group(3)}", neuf, count=1)
    if neuf != texte and ecrire:
        config.write_text(neuf, encoding="utf-8")
        touches += 1

    if not ecarts:
        print("Versions coherentes partout.")
        return 0
    if ecrire:
        print(f"{ecarts} ecart(s) corrige(s) dans {touches} fichier(s).")
        print("Penser a relancer `python deploy/estampiller.py` : app.js ou site-config.js ont change.")
        return 0
    print(f"{ecarts} ecart(s). Relancer avec --ecrire.")
    return 1


if __name__ == "__main__":
    raise SystemExit(main("--ecrire" in sys.argv))
