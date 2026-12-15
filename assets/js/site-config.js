/* Configuration publique du site. Aucun secret ne doit être placé ici. */
window.RIDER_CONFIG = Object.freeze({
  brand: "RIDER",
  tagline: "La ville est notre terrain.",
  market: "Abidjan, Côte d’Ivoire",
  contactPhone: "0586395757",
  contactPhoneHref: "tel:0586395757",
  contactEmail: "contact@rider.ci",
  supportEmail: "support@rider.ci",
  socialLinks: Object.freeze({
    instagram: "https://www.instagram.com/rider_bikeci/",
    facebook: "https://www.facebook.com/share/19uwiDn8W3/"
  }),
  /* Réception des formulaires (26/10/2026) : un seul point de réception RIDER, champ « kind » par parcours.
     Requête simple (application/x-www-form-urlencoded, sans en-tête personnalisé). */
  leadsEndpoint: "https://api.rider.ci/api/v1/public/website-leads",
  apiEndpoints: Object.freeze({
    courierSignup: "https://api.rider.ci/api/v1/public/website-leads",
    merchantLead: "https://api.rider.ci/api/v1/public/website-leads",
    fleetLead: "https://api.rider.ci/api/v1/public/website-leads",
    organizerLead: "https://api.rider.ci/api/v1/public/website-leads",
    supportQuestion: "https://api.rider.ci/api/v1/public/website-leads",
    ticketEvents: "https://api.rider.ci/api/v1/public/tickets/events",
    /* Bannieres et offres d'emploi : pilotees depuis RIDER CONSOLE
       (16/11/2026). Les bannieres plus bas dans ce fichier ne servent plus
       que de SECOURS, si l'API est injoignable. */
    siteBanners: "https://api.rider.ci/api/v1/public/site/banners",
    jobOffers: "https://api.rider.ci/api/v1/public/site/jobs",
    jobApplication: "https://api.rider.ci/api/v1/public/website-leads"
  }),
  apiContractsConfirmed: Object.freeze({
    courierSignup: true,
    merchantLead: true,
    fleetLead: true,
    organizerLead: true,
    supportQuestion: true,
    jobApplication: true
  }),
  /* BANNIERES DEFILANTES (15/11/2026). Liste vide = aucune banniere affichee,
     la section disparait entierement : jamais un cadre vide sur la page.

     COMMUNICATION RIDER UNIQUEMENT (precise le 15/11/2026). La publicite des
     clients annonceurs vit DANS LES APPLICATIONS (module app/ads, emplacements
     CLIENT_HOME, CLIENT_MARKETPLACE, BIKE_HOME, TICKETS), ou les impressions et
     les clics sont deja comptes. Le site, lui, ne parle que de RIDER : aucune
     mention « Publicite » n'y a donc sa place, elle tromperait le visiteur.

     Chaque entree : { image, alt, title, text, href }
       image  chemin du visuel (assets/...), format large recommande 1200x400
       alt    description pour un lecteur d'ecran - obligatoire, jamais vide
       href   lien au clic (facultatif) */
  banners: Object.freeze([
    Object.freeze({
      image: "assets/images/promo-livraison.webp",
      alt: "Un livreur RIDER prend en charge un colis a Abidjan",
      title: "Faites livrer en moins d'une heure",
      text: "Commandez depuis l'application RIDER, suivez votre livreur en direct.",
      href: "applications.html"
    }),
    Object.freeze({
      image: "assets/images/rider-eats-hero-abidjan.webp",
      alt: "Plats proposes par les restaurants partenaires de RIDER EATS",
      title: "RIDER EATS",
      text: "Vos restaurants et commerces d'Abidjan, livres chez vous.",
      href: "commerces.html"
    }),
    Object.freeze({
      image: "assets/images/rider-tickets-illustration.svg",
      alt: "Billets evenementiels avec code QR RIDER TICKETS",
      title: "RIDER TICKETS",
      text: "Achetez vos billets dans l'application, entrez avec votre code QR.",
      href: "rider-tickets.html"
    })
  ]),
  /* Defilement : duree d'un visuel en millisecondes. 0 = pas de defilement
     automatique (les fleches restent utilisables). */
  bannerIntervalMs: 6000,

  /* LOGOS DES PARTENAIRES (bandeau de la page RIDER EATS). Volontairement VIDE :
     aucun logo n'est affiche tant que tu n'as pas fourni les vrais. Afficher de
     faux partenaires engagerait RIDER.
     Chaque entree : { name, logo, href } - logo dans assets/partners/. */
  partners: Object.freeze([]),

  /* Applications Android. iOS : en préparation, aucun lien a annoncer.

     Les URL pointent sur les noms STABLES (rider-client.apk / rider-bike.apk),
     jamais sur un nom contenant la version : une URL versionnee cesse d'etre la
     bonne a chaque publication sans que personne ne s'en apercoive, et c'est
     exactement ce qui s'est produit - ces deux liens servaient encore la
     version pilote 1.0.12 alors que le site publiait 1.0.18 et 1.0.16. */
  riderAppUrl: "https://www.rider.ci/apk/rider-client.apk",
  riderAppVersion: "1.0.32",
  riderBikeAppUrl: "https://www.rider.ci/apk/rider-bike.apk",
  riderBikeAppVersion: "1.0.26"
});
