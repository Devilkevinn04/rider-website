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
  /* Les parcours restent désactivés jusqu'à confirmation des URL ET contrats API. */
  apiEndpoints: Object.freeze({
    courierSignup: null,
    merchantLead: null,
    fleetLead: null
  }),
  apiContractsConfirmed: Object.freeze({
    courierSignup: false,
    merchantLead: false,
    fleetLead: false
  }),
  riderAppUrl: null,
  riderBikeAppUrl: null
});
