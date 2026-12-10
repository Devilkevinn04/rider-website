# Audit visuel et de compréhension du site RIDER

**Date :** 9 décembre 2026  
**Périmètre :** site local, accueil et parcours livreur rendus dans le navigateur, contrôles à 390 px, 1024 px et 1440 px, lecture des pages Applications, Commerces et RIDER TICKETS.  
**Objectif :** identifier ce qui empêche un visiteur de comprendre l’offre et son prochain geste, puis prioriser les corrections avant une refonte interactive 3D.

## Résumé

Le socle visuel est reconnaissable (vert RIDER, photographies contextualisées, typographie et composants réutilisés). La difficulté principale est la hiérarchie : plusieurs publics et services sont présentés ensemble, les appels à l’action se concurrencent, et certaines formulations promettent une action différente de celle réellement proposée. Sur mobile, le bouton flottant de téléchargement masque une partie du contenu à l’écran ; sur desktop, la fenêtre de téléchargement occupe une part importante de la zone de lecture et n’est pas adaptée aux pages partenaires.

**Ordre recommandé :** clarifier l’offre et les parcours, corriger les recouvrements et incohérences, harmoniser les composants et les états de disponibilité, puis seulement concevoir et tester l’expérience 3D.

## Suivi du premier lot de corrections

- **Corrigé :** retrait du panneau automatique desktop et du bouton flottant mobile ; les liens d’app restent dans les parcours et la page Applications.
- **Corrigé :** accueil ramené à deux actions hiérarchisées (« Choisir mon parcours », « Voir les applications »), quatre profils distincts et texte qui ne promet plus un rappel à tous les visiteurs.
- **Corrigé :** distinction entre quatre grandes étapes résumées et cinq étapes détaillées du parcours livreur ; formulaire renommé en demande de rappel et rappel explicite qu’il ne crée pas de compte.
- **Corrigé :** distinction entre la version web RIDER sur iPhone, RIDER BIKE sur Android, et une demande de partenariat commerce.
- **Corrigé :** précision que l’achat des billets se fait dans l’application, clarification de la disponibilité iPhone dans la FAQ et mise à jour de la mention de stockage local dans la politique de confidentialité.
- **Corrigé :** le texte d’accueil distingue désormais les téléchargements des demandes de suivi, au lieu de promettre un rappel à tous les visiteurs.
- **Prototype 3D retiré :** à la demande de l’utilisateur, l’accueil revient aux cartes de parcours précédentes. Les corrections visuelles et de contenu validées avant le prototype sont conservées. Une future refonte 3D devra être recadrée et validée avant implémentation.
- **À poursuivre :** valider les promesses commerciales, harmoniser le glossaire de marque et alléger la page Applications avant de cadrer le prototype 3D.

## Constats classés par priorité

### P1 — À corriger avant la refonte

1. **La fenêtre de téléchargement est intrusive et hors contexte.** Sur desktop, le panneau fixe est assez grand pour recouvrir une partie importante du hero. Il affiche « On te livre quoi aujourd’hui ? » et une publicité de livraison, y compris sur la page livreur. Sur mobile, le bouton fixe « Télécharger l’app » recouvre le bas du contenu visible, notamment le texte du hero de l’accueil.  
   **À faire :** supprimer la fenêtre automatique ou la rendre discrète, contextuelle et non bloquante ; conserver un accès au téléchargement sans masquer le contenu, en tenant compte des zones de sécurité mobiles.

2. **Le parcours livreur annonce quatre étapes mais en décrit cinq.** `livreurs.html` titre une section « Un parcours en quatre étapes », alors que les liens annoncent « 5 étapes » et `inscription.html` en liste cinq.  
   **À faire :** choisir le nombre officiel, harmoniser titre, étapes, liens, FAQ et textes de navigation.

3. **La demande de contact peut être prise pour une inscription.** Sur `livreurs.html`, « Être recontacté » est proche du parcours de candidature et le formulaire est répété par le titre « Être recontacté par RIDER ». Le texte précise pourtant que l’inscription complète et l’envoi des documents se font dans RIDER BIKE.  
   **À faire :** séparer visuellement « demander un rappel » de « commencer l’inscription dans RIDER BIKE » et nommer explicitement ce que le formulaire envoie.

4. **La disponibilité iPhone est formulée de façon contradictoire.** `applications.html` présente RIDER comme utilisable sur iPhone depuis l’écran d’accueil, puis indique plus bas que les applications ne sont pas disponibles sur iPhone. RIDER n’est pas dans l’App Store, mais une version web installable est proposée ; RIDER BIKE, elle, n’est pas utilisable pour travailler sur iPhone.  
   **À faire :** distinguer clairement application native, version web installable (PWA) et application livreur Android ; reprendre la même formulation partout.

5. **« Créer mon compte partenaire » ne crée pas de compte.** Le bouton de `commerces.html` descend vers un formulaire de demande ; son texte explique que RIDER recontactera le commerce pour ouvrir la boutique.  
   **À faire :** remplacer la promesse de création de compte par une demande de partenariat, jusqu’à ce qu’une véritable inscription autonome existe.

6. **La page d’accueil mélange plusieurs publics et quatre actions de même importance.** Le hero parle des services aux clients, aux livreurs et aux commerces, puis donne plusieurs boutons presque équivalents, ainsi que des liens directs APK. Le visiteur doit lui-même déterminer quel parcours correspond à son besoin.  
   **À faire :** choisir une action principale et regrouper les autres profils sous des entrées distinctes (« Commander », « Livrer », « Partenaire », « Événement »), avec des libellés qui annoncent la destination réelle.

### P2 — Cohérence et finition

7. **Les informations partenaires mélangent promesse commerciale et modalités non confirmées.** La page commerces promet visibilité, ventes et simplicité, tout en indiquant que les outils et modalités seront confirmés avant l’ouverture des comptes ; « Gratuit » et « Sans engagement » apparaissent aussi comme des promesses générales.  
   **À faire :** faire valider les engagements réels, préciser ce qui est gratuit (par exemple l’inscription ou les frais d’entrée) et séparer les bénéfices attendus des garanties contractuelles.

8. **Les noms et la casse des offres varient.** On rencontre notamment RIDER EATS / RIDER Eats, « Marketplace » / « marketplace » et des formulations différentes pour RIDER BUSINESS.  
   **À faire :** établir un mini-glossaire de marque et l’appliquer aux titres, boutons, pages, menu et FAQ.

9. **La page Applications portait beaucoup d’informations au même niveau.** Les trois produits, les téléchargements APK et QR, l’installation iPhone, la version Android, les empreintes SHA-256 et une longue explication étaient rapprochés. La partie BUSINESS, en particulier, répétait le fonctionnement navigateur/Android. *(Amélioré au deuxième lot : accès direct par profil et aide Android repliée.)*  
   **À faire :** organiser par profil et appareil, avec une fiche courte par produit et des détails techniques repliés ou secondaires.

10. **Le menu desktop reposait sur un bouton hamburger peu explicite.** Les destinations principales n’étaient pas directement visibles dans l’en-tête ; l’action « Créer un compte » ne disait pas quel profil serait créé. *(Amélioré au deuxième lot : bouton « Parcours », catégories par public et destination « Mon compte RIDER ».)*

11. **Le bloc de marque répète visuellement le nom.** Dans l’en-tête, l’icône contenant déjà « Rider » est suivie du mot-symbole RIDER, ce qui alourdit le petit écran.  
    **À faire :** valider une version compacte du logo pour mobile et conserver le lockup complet seulement là où il reste lisible.

12. **L’accès aux événements est ambigu.** `rider-tickets.html` explique que l’achat se fait dans l’application et affiche aussi une section web « Les événements à venir ». Il faut distinguer sans équivoque la consultation d’événements de l’achat, qui reste dans l’application.  
    **À faire :** indiquer sur la liste si elle est consultative ou transactionnelle et relier chaque événement à la bonne étape du parcours.

## Vérifications et limites

- Le serveur statique répond sur `http://127.0.0.1:8000/`. Le port 8000 étant déjà occupé, le serveur trouvé en écoute a été réutilisé plutôt que d’en démarrer un second.
- Aucun débordement horizontal n’a été observé sur les mesures prises à 390 px et 1440 px pour les pages testées.
- Les versions indiquées dans `version.json`, `site-config.js` et les cartes de téléchargement consultées sont actuellement alignées : RIDER **1.0.28**, RIDER BIKE **1.0.24**. L’écart noté dans l’audit du 5 décembre n’est donc pas reproduit dans les sources locales actuelles ; la correspondance avec les APK réellement servis en production reste à contrôler au déploiement.
- L’origine locale ne peut pas appeler l’API de production : le navigateur a signalé un refus CORS pour les bannières et une réponse 503 pendant le parcours. Ces messages sont des limites de validation locale, pas une preuve d’une panne en production. Les données dynamiques (bannières, événements, offres) doivent être vérifiées dans un environnement de préproduction autorisé.
- Le navigateur intégré a été utilisé pour l’inspection ; Playwright MCP n’a pas pu démarrer faute de Chrome installé. Cet audit est une revue visuelle et éditoriale ciblée, pas une recette exhaustive de toutes les pages, tailles d’écran, lecteurs d’écran ou états API.

## Plan de correction avant la refonte 3D

### Étape 1 — Valider l’offre et le vocabulaire

- Valider les publics, les services réellement disponibles, les plateformes supportées et les actions que chaque formulaire effectue.
- Confirmer les promesses commerciales publiables et le nombre officiel d’étapes livreur.
- Fixer les noms des applications et produits, et distinguer application native, PWA, demande de rappel et inscription.

**Livrable :** tableau « public → besoin → destination → action → statut » et glossaire validé.

### Étape 2 — Corriger les parcours prioritaires

- Refaire la hiérarchie du hero d’accueil autour d’une action principale et de parcours séparés par public.
- Revoir l’en-tête, le menu et l’entrée « Créer un compte ».
- Clarifier les deux actions livreur (rappel vs inscription dans RIDER BIKE), corriger le compte des étapes et harmoniser les ancres.
- Renommer l’action partenaire et clarifier la liste/achat RIDER TICKETS.

**Critère de sortie :** un visiteur test peut identifier son profil, la prochaine action et ce qui se passera après chaque clic, sans explication orale.

### Étape 3 — Réparer l’interface responsive et les composants communs

- Retirer ou repenser le panneau automatique de téléchargement et le bouton flottant mobile.
- Contrôler que les actions fixes ne couvrent ni texte, ni formulaire, ni bouton et respectent les zones de sécurité.
- Simplifier le lockup mobile ; homogénéiser boutons, états de disponibilité, noms de produits, formulaires et blocs de navigation.
- Réorganiser la page Applications en parcours courts par appareil et profil.

**Critère de sortie :** revue à 360/390 px, tablette et desktop ; aucun recouvrement, débordement horizontal ou action principale masquée.

### Étape 4 — Valider le contenu et les intégrations

- Faire valider les affirmations commerciales, données d’application et étapes d’inscription.
- Tester bannières, événements, offres et formulaires sur un environnement autorisé, avec réponses d’erreur et de contenu vide.
- Vérifier les versions et empreintes des APK après déploiement, sans se fier uniquement aux libellés locaux.
- Rejouer les tests de navigation et de formulaires sur les tailles ciblées.

**Critère de sortie :** aucune promesse ne contredit le service réel ; les chemins essentiels et états API sont vérifiés.

### Étape 5 — Cadrer puis prototyper la refonte interactive 3D

- Après validation des étapes 1 à 4, choisir une seule scène 3D au service d’un parcours métier (par exemple découvrir les services ou suivre le trajet d’une livraison), plutôt qu’un décor sans fonction.
- Définir un prototype sur une page, avec navigation classique toujours accessible, variante 2D de secours, commande clavier/tactile, prise en charge de `prefers-reduced-motion` et budget de performance mobile.
- Tester compréhension, temps de chargement, fluidité et lisibilité avant d’étendre l’effet aux autres pages.

**Critère de sortie :** la 3D améliore la compréhension ou l’engagement sans ralentir ni empêcher l’accès au contenu et aux formulaires.

La refonte 3D ne doit donc pas commencer avant la validation des parcours et contenus : sinon elle risque de rendre plus spectaculaire une expérience dont les étapes restent ambiguës.

## Reprise de l’audit et corrections ciblées

### Contrôles effectués

- Les 21 routes HTML ont été ouvertes dans le navigateur. Les destinations internes et les ancres locales contrôlables existent ; aucun lien interne cassé n’a été relevé.
- Les 21 routes ont été vérifiées à 320, 390, 768 et 1280 px : 84 chargements, aucun débordement horizontal et aucun titre H1 manquant.
- Huit parcours ont été rejoués sans envoyer de données : client, livreur, commerce, flotte, organisateur, compte, assistance et recrutement. Les formulaires vides sont bien bloqués par la validation native ; aucun formulaire n’a été soumis.
- Le menu s’ouvre, se ferme avec Échap et navigue correctement vers un parcours à 390 et 1280 px.
- Les boutons APK, les services externes et les formulaires n’ont pas été activés : aucun téléchargement, compte, demande de contact ou donnée réelle n’a été envoyé.
- Les appels à l’action des parcours ont été vérifiés dans leur contexte. Les formulaires restent soumis à leur validation HTML native.
- Capture mobile à 390 px : l’avis de mise à jour recouvrait le hero livreur ; le logo de marque affichait le mot-symbole deux fois ; le titre « Devenir partenaire livreur… » était long et peu naturel.
- Le parcours commerce demandait de « créer un compte » alors que le formulaire envoie une demande de partenariat et que l’équipe RIDER ouvre ensuite la boutique.
- Depuis la page Recrutement, la carte « Devenir partenaire » pointait uniquement vers les commerces malgré un texte mentionnant aussi les flottes et les organisateurs.
- `rider-fret.html` et `rider-trajet.html` sont des redirections `noindex` vers l’accueil, et non des pages de service actives.
- L’illustration de l’étape « Recevez des commandes » dans RIDER Eats affiche un fond noir, contrairement aux autres cartes. L’asset reste à remplacer ou retoucher.

### Revue des 21 routes

| Page | Parcours / action principale | Constat |
|---|---|---|
| `index.html` | Choisir un profil, puis ouvrir son parcours ou les applications | Les quatre profils sont distincts. Pas de scrollytelling actif dans cette version. |
| `applications.html` | Choisir un profil, télécharger Android, installer RIDER sur iPhone, ouvrir RIDER BUSINESS | Fiches révélées à la demande ; accès et compatibilités organisés par profil. |
| `avantages.html` | Comprendre le parcours et aller vers l’inscription | CTA corrigé pour annoncer la page d’étapes ; gains et versements restent à valider côté RIDER. |
| `commerces.html` | Envoyer une demande de partenariat RIDER Eats | Parcours clarifié ; promesses « gratuit / sans engagement » à confirmer et illustration noire à remplacer. |
| `conditions.html` | Lire les conditions du site | Page légale accessible ; validation juridique du contenu hors périmètre. |
| `confidentialite.html` | Comprendre l’usage des données et les droits | Page légale accessible ; validation juridique du contenu hors périmètre. |
| `connexion.html` | Choisir client, livreur, commerce, organisateur ou flotte | Sélecteur unique, ancres de connexion/création conservées ; gestion du profil et aide repliées pour alléger le parcours. |
| `faq.html` | Rechercher, filtrer, ouvrir une réponse ou contacter RIDER | Filtres, accordéon et affichage de la demande sans résultat testés ; aucun envoi effectué. |
| `flottes.html` | Présenter une flotte à RIDER | Formulaire explicite ; validation vide bloquée, aucune demande envoyée. |
| `inscription.html` | Lire les cinq étapes et ouvrir RIDER BIKE | La page explique que l’inscription réelle et les documents restent dans l’application. |
| `jobs.html` | Voir les offres et envoyer une candidature | Liste dynamique non vérifiable localement (503) ; formulaire non envoyé ; lien partenaire corrigé. |
| `livreurs.html` | Télécharger RIDER BIKE ou demander un rappel | Distinction entre téléchargement, rappel et inscription dans l’app ; titre mobile simplifié. |
| `organisateurs.html` | Présenter un événement à RIDER | Formulaire et destination dédiés ; aucune demande envoyée. |
| `rider-tickets.html` | Découvrir l’achat de billets dans l’application | La page distingue l’information web de l’achat dans RIDER ; liste d’événements dynamique (503 local). |
| `suppression-compte.html` | Lire la procédure et contacter RIDER | Parcours détaillé ; délais et règles de conservation à faire confirmer juridiquement. |
| `404.html` | Revenir aux parcours utiles | La page propose des destinations de récupération pertinentes. |
| `50x.html` | Réessayer ou contacter l’assistance | Page d’erreur autonome, sans dépendance au CSS ou au JavaScript du site. |
| `offline.html` | Réessayer ou ouvrir une page déjà utile | Page autonome avec liens de secours et conseil d’installation. |
| `admin.html` | Ouvrir les consoles internes | Page `noindex`, séparée du parcours public ; authentification des consoles non testée. |
| `rider-fret.html` | Ancienne adresse RIDER FRET | Redirection `noindex` vers l’accueil ; confirmer que cette destination reste voulue. |
| `rider-trajet.html` | Ancienne adresse RIDER TRAJET | Redirection `noindex` vers l’accueil ; confirmer que cette destination reste voulue. |

### Corrections effectuées

- L’avis de mise à jour du service worker est dans le flux, juste après l’en-tête ; les notifications réseau restent des toasts discrets en bas de l’écran.
- Le mot-symbole n’est plus répété dans le verrouillage de marque de l’en-tête.
- Le titre du parcours livreur est raccourci et cohérent avec la navigation ; les boutons qui ouvraient une page d’explication ne prétendent plus créer directement le compte.
- Les étapes RIDER Eats décrivent désormais une demande de partenariat, l’échange avec l’équipe et la préparation de la boutique. Le texte sur les paiements précise que les modalités sont confirmées avant l’ouverture.
- La carte Partenaires depuis le recrutement mène au sélecteur de parcours qui couvre commerces, flottes et organisateurs.

### À valider avant production et avant la 3D

- Les promesses commerciales « gratuit », « sans engagement », « rapide », ainsi que les modalités de gains et paiements, restent à faire confirmer par RIDER.
- Les annonces, événements, offres d’emploi et réponses API doivent être testés en préproduction : l’origine locale reçoit encore une réponse 503 pour certaines données dynamiques.
- Les scripts Playwright ne démarrent pas : `package.json` est vide (`ERR_INVALID_PACKAGE_CONFIG`) et le paquet `playwright` est absent. Le navigateur partagé a servi aux vérifications visuelles et aux interactions sans envoi ; les fichiers JavaScript ont été analysés séparément pour leur syntaxe.
- `tests/test_navigation_globale.js` avait des attentes de scrollytelling absentes du HTML actif ; ses assertions sont réalignées sur le parcours 2D actuellement retenu. Aucune scène 3D n’a été ajoutée.
- La revue couvre les destinations de liens des 21 routes, mais la validation visuelle complète à toutes les tailles et l’envoi simulé des formulaires restent à faire dans un environnement de test autorisé.

## Parcours et formulaires — deuxième lot

- **Navigation simplifiée :** le bouton « Parcours » ouvre un menu classé par public (clients, livreurs, professionnels, compte et aide). Les raccourcis en double du menu ont été retirés. Les fils d’Ariane restent présents ; les trois cartes « Et ensuite » injectées en bas de chaque page ont été supprimées, car elles répétaient les liens et appels à l’action déjà présents.
- **Page Applications raccourcie :** trois accès en un clic mènent aux fiches Client, Livreur et Professionnel. Les détails d’installation Android, déjà expliqués ailleurs, sont maintenant repliés et les empreintes restent près de leurs téléchargements.
- **Fiches à la demande :** une seule carte s’affiche selon le profil choisi ; l’accès pour changer de profil reste disponible près de la carte.
- **Formulaires harmonisés :** les cinq formulaires de demande et le formulaire de question FAQ affichent des repères de champs obligatoires, une progression mise à jour pendant la saisie et des compteurs pour les zones de texte. Les états de chargement, de succès et d’erreur sont plus visibles ; les animations respectent la préférence de réduction des mouvements.
- **Suite logique corrigée :** après l’envoi d’une demande, le site confirme le suivi par l’équipe au lieu d’envoyer vers « Mon compte », qui n’est pas créé par ces formulaires. Le bouton du formulaire livreur précise « Demander un rappel ».
- **Page Mon compte clarifiée :** un seul sélecteur distingue les cinq profils et leurs prochaines actions, sans répéter les blocs « créer un compte » et « se connecter ». Les anciens liens `#se-connecter` et `#creer-un-compte` restent valides ; la gestion du profil et l’aide s’ouvrent à la demande.
- **Tests adaptés :** les tests de navigation vérifient les destinations, les ancres historiques, la grille de profils en desktop/mobile, l’absence de champ de mot de passe sur le site et l’absence de blocs de liens répétés ; les tests de formulaires couvrent la progression, les marqueurs, les compteurs et les réponses simulées.

La suite automatisée reste à exécuter dans un environnement avec un manifeste Node valide et Playwright installé ; aucune demande réelle n’a été soumise.

## Partenaires de flotte — troisième lot

- **Promesse réalignée :** la description de la page ne prétend plus que RIDER propose déjà la maintenance, le suivi des affectations ou les revenus par véhicule. L’introduction précise à qui s’adresse le partenariat et les conditions sont définies lors de l’échange.
- **Hiérarchie visuelle :** les trois étapes sont passées de blocs uniformément sombres à des cartes claires, mieux différenciées. Le texte d’accompagnement du formulaire est aligné en haut au lieu d’être centré face à un formulaire long, ce qui supprimait un grand vide.
- **Formulaire plus explicite :** les champs décrivent mieux l’organisation et le projet. L’indicatif +225 est accompagné d’un exemple cohérent avec la validation (10 chiffres sans espaces).
- **Parcours simplifié :** le bouton secondaire du hero annonce directement les trois étapes et le CTA final répond aux questions au lieu de répéter l’invitation à présenter sa flotte.

Vérification visuelle et interaction réalisées sur navigateur desktop ; aucun formulaire n’a été envoyé. La vérification mobile reste à faire, le navigateur de test ne disposant pas de Chrome.

## Notifications et en-tête — quatrième lot

- **Moins d’interruptions :** retrait de l’invitation automatique à installer l’application (y compris le délai iOS) ; les consignes restent accessibles depuis Applications. Le toast « Connexion rétablie » a été supprimé ; l’avis hors-ligne se ferme silencieusement au retour du réseau.
- **Mise à jour non répétitive :** l’avis de nouvelle version est mémorisé par version du cache du service worker. Un échange `GET_VERSION` fournit cette version ; le visiteur choisit toujours quand recharger.
- **En-tête plus utile :** ajout des raccourcis « Applications » et « Mon compte » sur desktop, masqués sur mobile où le menu « Parcours » reste l’accès principal. Le repère CI · FR est maintenant une pastille plus lisible.
- **Nettoyage :** suppression des styles inutilisés de la fenêtre d’installation et adaptation des tests de navigation pour vérifier l’absence de pop-up d’installation ainsi que la visibilité responsive des raccourcis.

Les scripts JavaScript passent `node --check` via stdin et le serveur local répond HTTP 200. Après rechargement des nouveaux assets, les contrôles visuels de la page Compte à 1280 et 390 px confirment les raccourcis desktop, leur masquage mobile et l’absence de pop-up. Le manifeste npm a depuis été restauré et Playwright/Chromium configurés ; les suites complètes passent (voir la recette du 10 décembre).

## Page Applications — refonte visuelle

- **Hero plus informatif :** fond profond RIDER, choix direct par profil et résumé des appareils compatibles sans illustration décorative.
- **Fiches mieux hiérarchisées :** les trois accès ressortent dans des cartes cohérentes ; les boutons de téléchargement et d’ouverture ont une priorité visuelle claire, tandis que QR et empreintes restent visibles pour vérification.
- **Installation iPhone structurée :** le guide est désormais présenté en trois étapes numérotées, avec les limites de la version iPhone et un accès distinct à RIDER BUSINESS.
- **Parcours conservés :** les ancres de profils, URLs de téléchargement, QR, empreintes et données de version restent en place. Le test de navigation vérifie aussi le résumé des plateformes et les trois étapes iPhone.

Contrôle visuel desktop effectué à 1055 px ; le document ne déborde pas horizontalement et les trois fiches ont la même hauteur. Les contrôles automatisés responsive sont désormais exécutés sur 21 pages aux largeurs 320, 390, 768 et 1280 px.

## Sélection des applications par profil

- Les fiches de téléchargement sont masquées au chargement ; une invitation claire occupe leur place.
- Les liens Client, Livreur et Professionnel affichent uniquement la fiche choisie, mettent à jour leur état accessible et conservent les ancres pour les liens directs.
- L’affichage de la fiche respecte la préférence de réduction des animations. Sans JavaScript, les fiches restent accessibles.
- Le navigateur partagé confirme l’état initial masqué et l’ouverture exclusive des fiches Livreur puis Professionnel. Le test de navigation couvre aussi ces interactions et passe dans la suite complète.

## Page Applications et footer commun — cinquième lot

- **Page Applications :** la fiche active est centrée et plus lisible, le choix initial a un état d’attente visuel, et un lien « Changer de profil » évite de remonter au hero.
- **Footer partagé :** fond vert profond, marque et localisation distinctes, navigation sémantique en deux groupes, aide et coordonnées regroupées, liens légaux séparés, réseaux sociaux mis en évidence. Les destinations existantes sont conservées sur les 17 pages qui utilisent le footer commun.
- **Vérification :** dans le navigateur partagé, la carte Client s’affiche seule, le lien de changement est visible, les deux groupes de navigation du footer et ses 19 liens sont présents. Pas de débordement à 1055 px ; les empreintes des assets et du cache du service worker ont été renouvelées.
- **Responsive :** contrôles Chromium aux largeurs 320, 390, 768 et 1280 px sans débordement horizontal sur Applications et le footer. Ces mesures utilisent des viewports simulés, pas un appareil Android physique.

## Recette et contrôles finaux — 10 décembre 2026

- **Tests automatisés :** `npm test` passe avec 11 contrôles de régression, 52 contrôles de navigation et 8 contrôles de formulaires (71 au total, 0 échec). La régression contrôle 21 pages sur quatre largeurs, les liens, l’absence de débordement et les erreurs JavaScript. Les tests de formulaires interceptent les appels et simulent les réponses : aucun lead réel n’a été envoyé.
- **Applications et footer :** les essais Chromium à 320, 390, 768 et 1280 px ne détectent aucun débordement horizontal. Les assets et le cache du service worker ont été estampillés ; aucune mise en production n’a été effectuée.
- **Illustrations RIDER Eats :** les deux illustrations à fond noir ont été remplacées par des fichiers WebP transparents et les contrôles de navigation confirment leur présence.
- **Données dynamiques de recette :** les GET de staging répondent HTTP 200. Bannières : 0 ; événements : 0 ; offres d’emploi : 0 (8 départements et 6 types de contrat disponibles). Un POST vide à l’endpoint de formulaire répond HTTP 422 avec les validations attendues. Aucune soumission valide ni donnée réelle n’a été créée ; les listes vides ne valident pas encore leur rendu avec du contenu réel.
- **APK :** les binaires accessibles publiquement correspondent à `version.json` : RIDER 1.0.28 (code 31, 82 515 633 octets, SHA-256 `f95d21ba363f2cba28c14743af6f4f443ad55b28328445263b37bde74f141f4b`) et RIDER BIKE 1.0.24 (code 26, 81 192 661 octets, SHA-256 `a872957ae001dbd74ef6fceed795afff20e4e8345d16e5a12ee097a90da46a30`). Les URL configurées sont publiques, pas des artefacts de préproduction : l’identité de build et l’API embarquée des APK de recette restent à vérifier.
- **Validation métier et légale :** toujours requise par un responsable RIDER. À confirmer explicitement : gratuité/frais, conditions de partenariat, revenus et versements, modalités de collecte et délais de conservation/suppression des données. Cet audit ne vaut pas approbation juridique ou commerciale.
- **À poursuivre :** obtenir les artefacts APK et l’environnement de préproduction exacts, tester les parcours avec des données de test approuvées, faire confirmer les contenus métier/légaux et, si nécessaire, vérifier sur appareil Android physique. Le projet de scrollytelling 3D reste à cadrer séparément avec un objectif de page et un budget de performance mobile.
