# Tests du site

Scripts Playwright de contrôle du site public, exécutés contre la version locale
(`http://localhost:8000/`) avant chaque mise en ligne. Aucun envoi réel : les
scénarios de formulaire interceptent l'appel `website-leads` et simulent la
réponse de l'API.

## Prérequis

- Node.js et Playwright disponibles.
- `rsync` disponible pour le test de la liste de publication.
- Le site servi en local depuis la racine du dépôt :

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

- Chromium Playwright installé avec `npx playwright install chromium`.
- Les scripts utilisent le navigateur géré par Playwright ; `CHROMIUM` peut
  indiquer un binaire personnalisé.

## Lancer

```bash
npm test
```

Les tests peuvent aussi être lancés séparément avec `npm run test:regression`,
`npm run test:navigation` ou `npm run test:forms`.

Variables reconnues :

| Variable | Défaut | Rôle |
|---|---|---|
| `BASE_URL` | `http://localhost:8000/` | adresse du site testé |
| `CHROMIUM` | cache Playwright de l'utilisateur | binaire Chromium |

## Fichiers

- `test_regression_finale.js` : santé des 21 pages sur 4 largeurs (HTTP, débordement,
  erreurs JS), menu mobile sans recouvrement, ancre `#etapes`, ouverture des FAQ.
- `test_navigation_globale.js` : fils d'Ariane, menu parcours mobile,
  absence des blocs de navigation répétitifs, cartes d’accueil responsive,
  absence du prototype 3D retiré, accès aux parcours sans panneau fixe, liens sociaux.
- `test_forms_final.js` : repères et progression des six formulaires, compteurs de texte,
  envoi simulé (succès et erreur), vérification du `kind` et des états de confirmation.
- `test_deploy_filter.js` : copie limitée aux fichiers publics, protection des
  APK et ressources déjà présents et conservation des fichiers exclus sur le serveur.

Les tests ne remplacent pas une vérification manuelle du rendu, mais ils
attrapent les régressions de liens, de mise en page mobile et de formulaires.
