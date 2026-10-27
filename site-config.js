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
  leadsEndpoint: "https://api-staging.rider.ci/api/v1/public/website-leads",
  apiEndpoints: Object.freeze({
    courierSignup: "https://api-staging.rider.ci/api/v1/public/website-leads",
    merchantLead: "https://api-staging.rider.ci/api/v1/public/website-leads",
    fleetLead: "https://api-staging.rider.ci/api/v1/public/website-leads",
    organizerLead: "https://api-staging.rider.ci/api/v1/public/website-leads"
  }),
  apiContractsConfirmed: Object.freeze({
    courierSignup: true,
    merchantLead: true,
    fleetLead: true,
    organizerLead: true
  }),
  /* Applications Android (version pilote) : espace de téléchargement RIDER. */
  downloadsUrl: "https://www.rider.ci/applications.html",
  riderAppUrl: "https://www.rider.ci/apk/rider-client-pilote-1.0.12-15-36c4e9b.apk",
  riderAppVersion: "1.0.12",
  riderBikeAppUrl: "https://www.rider.ci/apk/rider-bike-pilote-1.0.12-14-120f0fd.apk",
  riderBikeAppVersion: "1.0.12"
});
