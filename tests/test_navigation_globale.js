const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:8000/";

const BREADCRUMB = {
  "applications.html": ["Accueil", "Applications"],
  "avantages.html": ["Accueil", "Devenir livreur", "Avantages livreur"],
  "rider-tickets.html": ["Accueil", "RIDER TICKETS"],
  "livreurs.html": ["Accueil", "Devenir livreur"],
  "inscription.html": ["Accueil", "Devenir livreur", "Inscription livreur"],
  "commerces.html": ["Accueil", "Commerces et restaurants"],
  "flottes.html": ["Accueil", "Partenaires de flotte"],
  "organisateurs.html": ["Accueil", "Organisateurs d’événements"],
  "jobs.html": ["Accueil", "RIDER recrute"],
  "connexion.html": ["Accueil", "Mon compte RIDER"],
  "faq.html": ["Accueil", "Assistance et FAQ"],
  "conditions.html": ["Accueil", "Conditions d’utilisation"],
  "confidentialite.html": ["Accueil", "Confidentialité"],
  "suppression-compte.html": ["Accueil", "Supprimer son compte"]
};

const MENU = [
  ["Télécharger ou ouvrir RIDER", "applications.html#telecharger-rider"],
  ["Découvrir RIDER TICKETS", "rider-tickets.html"],
  ["Devenir livreur", "livreurs.html"],
  ["Étapes d’inscription", "inscription.html#etapes"],
  ["Avantages livreur", "avantages.html"],
  ["Restaurant ou magasin", "commerces.html"],
  ["Présenter une flotte", "flottes.html"],
  ["Organiser un événement", "organisateurs.html"],
  ["Emplois chez RIDER", "jobs.html"],
  ["Mon compte RIDER", "connexion.html"],
  ["Aide et questions fréquentes", "faq.html"]
];

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const out = [];
  let ko = 0;
  const record = (ok, label) => { out.push(`${ok ? "OK " : "KO "} ${label}`); if (!ok) ko++; };

  // 1) Fils d'Ariane : présence, ordre des libellés, liens valides.
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const [name, labels] of Object.entries(BREADCRUMB)) {
    await page.goto(BASE + name, { waitUntil: "load" });
    await page.waitForSelector('.menu-toggle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(100);
    const got = await page.locator(".breadcrumb li").evaluateAll(li => li.map(x => x.textContent.trim()));
    record(JSON.stringify(got) === JSON.stringify(labels), `fil d’Ariane ${name} -> ${got.join(" > ")}`);
  }

  // 2) Les parcours propres à chaque page remplacent les blocs de liens répétés.
  for (const name of Object.keys(BREADCRUMB)) {
    await page.goto(BASE + name, { waitUntil: "load" });
    const duplicates = await page.locator("[data-next-steps]").count();
    record(duplicates === 0, `bloc de navigation répétitif retiré de ${name}`);
  }

  // 3) Menu mobile : chaque entrée mène à sa destination.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + "index.html", { waitUntil: "load" });
  await page.waitForSelector('.menu-toggle', { timeout: 10000 });
  for (const [label, expected] of MENU) {
    const toggle = page.locator(".menu-toggle");
    if (!(await page.locator(".primary-nav").isVisible())) await toggle.click();
    let link = page.locator(".primary-nav").getByRole("link", { name: label, exact: true }).first();
    if (!(await link.count())) {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      link = page.locator(".primary-nav").getByRole("link", { name: new RegExp("^" + escaped) }).first();
    }
    if (!(await link.count())) { record(false, `menu mobile « ${label} » introuvable`); continue; }
    await Promise.all([
      page.waitForNavigation({ waitUntil: "load", timeout: 8000 }).catch(() => {}),
      link.click()
    ]);
    await page.waitForTimeout(120);
    const got = new URL(page.url());
    const want = new URL(expected, BASE);
    record(got.href === want.href, `menu mobile « ${label} » -> ${got.pathname}${got.hash}`);
    await page.goto(BASE + "index.html", { waitUntil: "load" });
    await page.waitForSelector('.menu-toggle', { timeout: 10000 }).catch(() => {});
  }

  // 4) Les parcours de téléchargement restent accessibles sans recouvrir la page.
  await page.setViewportSize({ width: 1280, height: 900 });
  const popPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await popPage.goto(BASE + "index.html", { waitUntil: "load" });
  await popPage.waitForSelector('.menu-toggle', { timeout: 10000 }).catch(() => {});
  const overlayCount = await popPage.locator(".download-pop, .download-fab, .pwa-install").count();
  const shortcuts = await popPage.locator(".header-shortcuts a").evaluateAll(as => as.map(a => a.getAttribute("href")));
  const shortcutsVisible = await popPage.locator(".header-shortcuts a").evaluateAll(as =>
    as.every(a => getComputedStyle(a).display !== "none"));
  const heroActions = await popPage.locator(".hero-actions a").evaluateAll(as => as.map(a => a.getAttribute("href")));
  const homeProfiles = await popPage.locator("#parcours .grid-2 .card h3").allTextContents();
  const scrollyCount = await popPage.locator("#parcours [data-parcours-scrolly]").count();
  const profileLinks = await popPage.locator("#parcours .grid-2 .card a").evaluateAll(as => as.map(a => a.getAttribute("href")));
  record(overlayCount === 0 && heroActions[0] === "#parcours" && heroActions[1] === "applications.html"
    && homeProfiles.length === 4 && homeProfiles[0].includes("clients")
    && scrollyCount === 0
    && profileLinks.join(",") === "applications.html,livreurs.html,commerces.html,flottes.html",
  `parcours 2D conservés -> overlays=${overlayCount}, profils=${homeProfiles.join(" / ")}`);
  record(shortcuts.join(",") === "applications.html,connexion.html" && shortcutsVisible,
    `accès rapides desktop -> ${shortcuts.join(", ")}`);
  await popPage.setViewportSize({ width: 390, height: 844 });
  await popPage.reload({ waitUntil: "load" });
  const mobileOverlayCount = await popPage.locator(".download-pop, .download-fab, .pwa-install").count();
  const mobileProfileCards = await popPage.locator("#parcours .grid-2 .card").count();
  const mobileShortcutsVisible = await popPage.locator(".header-shortcuts").isVisible();
  record(mobileOverlayCount === 0 && mobileProfileCards === 4 && !mobileShortcutsVisible,
    `cartes mobile sans popup ni raccourcis desktop -> overlays=${mobileOverlayCount}, cartes=${mobileProfileCards}`);
  await popPage.goto(BASE + "livreurs.html", { waitUntil: "load" });
  const courierSummary = await popPage.locator("#steps-title").textContent();
  const courierCards = await popPage.locator(".courier-step-card").count();
  await popPage.goto(BASE + "inscription.html", { waitUntil: "load" });
  const signupSteps = await popPage.locator(".signup-stages > li").count();
  record(courierCards === 4 && /quatre grandes étapes/.test(courierSummary) && signupSteps === 5,
    `parcours livreur -> ${courierCards} grandes étapes, ${signupSteps} étapes détaillées`);
  await popPage.goto(BASE + "applications.html", { waitUntil: "load" });
  const applicationLead = await popPage.locator(".page-hero .lead").textContent();
  const platformSummary = await popPage.locator(".apps-platform-list").innerText();
  const profileTargets = await popPage.locator(".app-profile-links a").evaluateAll(as => as.map(a => a.getAttribute("href")));
  const profileTargetsExist = await popPage.locator(".app-profile-links a").evaluateAll(as =>
    as.every(a => document.querySelector(a.getAttribute("href"))));
  const appCards = popPage.locator(".app-products-grid .app-card");
  const profilesStartHidden = await appCards.evaluateAll(cards => cards.every(card => card.hidden));
  await popPage.locator('.app-profile-links a[href="#rider-bike"]').click({ force: true });
  const bikeSelected = await popPage.locator("#rider-bike").evaluate(card => !card.hidden);
  const onlyBikeVisible = await appCards.evaluateAll(cards =>
    cards.filter(card => !card.hidden).map(card => card.id).join(",") === "rider-bike");
  const bikeExpanded = await popPage.locator('.app-profile-links a[href="#rider-bike"]').getAttribute("aria-expanded");
  const changeProfileVisible = await popPage.locator(".app-profile-result a").isVisible();
  await popPage.locator('.app-profile-links a[href="#rider-business"]').click({ force: true });
  const businessSelected = await popPage.locator("#rider-business").evaluate(card => !card.hidden);
  const onlyBusinessVisible = await appCards.evaluateAll(cards =>
    cards.filter(card => !card.hidden).map(card => card.id).join(",") === "rider-business");
  await popPage.locator('.app-profile-links a[href="#rider-client"]').click({ force: true });
  const onlyClientVisible = await appCards.evaluateAll(cards =>
    cards.filter(card => !card.hidden).map(card => card.id).join(",") === "rider-client");
  await popPage.goto(BASE + "applications.html#rider-bike", { waitUntil: "load" });
  const directProfileLinkWorks = await popPage.locator("#rider-bike").evaluate(card => !card.hidden);
  const iphoneSteps = await popPage.locator(".iphone-step-list > li").count();
  const businessInstallLink = await popPage.locator(".iphone-business-note a").getAttribute("href");
  const footerNavs = await popPage.locator(".site-footer nav h2").allTextContents();
  const footerTargets = await popPage.locator(".site-footer a").evaluateAll(links => links.map(link => link.getAttribute("href")));
  const footerLinksPreserved = [
    "applications.html", "livreurs.html", "avantages.html", "commerces.html",
    "flottes.html", "jobs.html", "rider-tickets.html", "organisateurs.html",
    "connexion.html", "faq.html", "conditions.html", "confidentialite.html",
    "suppression-compte.html"
  ].every(href => footerTargets.includes(href));
  const installHelp = popPage.locator(".install-help");
  await installHelp.locator("summary").click();
  const installHelpOpens = await installHelp.evaluate(el => el.open);
  record(applicationLead.toLowerCase().includes("choisissez votre profil")
    && platformSummary.includes("RIDER BIKE") && platformSummary.includes("Depuis Safari")
    && profileTargets.join(",") === "#rider-client,#rider-bike,#rider-business"
    && profileTargetsExist && profilesStartHidden && bikeSelected && onlyBikeVisible && bikeExpanded === "true" && changeProfileVisible
    && businessSelected && onlyBusinessVisible && onlyClientVisible && directProfileLinkWorks && iphoneSteps === 3
    && businessInstallLink === "https://business.rider.ci" && installHelpOpens
    && footerNavs.join(",") === "Parcours,Services" && footerLinksPreserved,
  "accès applications par profil, installation iPhone et liens du footer commun");
  await popPage.goto(BASE + "commerces.html", { waitUntil: "load" });
  const merchantCta = await popPage.locator(".eats-hero-cta").textContent();
  const cutoutImages = await popPage.locator(".eats-step-art-cutout img").evaluateAll(images =>
    images.map(image => new URL(image.src).pathname.endsWith("-transparent.webp")));
  record(merchantCta.trim() === "Demander à devenir partenaire", `CTA commerce -> ${merchantCta.trim()}`);
  record(cutoutImages.length === 2 && cutoutImages.every(Boolean),
    `illustrations RIDER Eats sans fond noir -> ${cutoutImages.length} assets transparents`);
  await popPage.setViewportSize({ width: 1280, height: 900 });
  await popPage.goto(BASE + "flottes.html", { waitUntil: "load" });
  await popPage.waitForFunction(() => {
    const form = document.querySelector(".fleet-form-layout .form-shell");
    return form && form.getAnimations().every(animation => animation.playState === "finished");
  });
  const fleetMeta = await popPage.locator('meta[name="description"]').getAttribute("content");
  const fleetSteps = await popPage.locator(".fleet-steps .merchant-step").count();
  const fleetColumns = await popPage.locator(".fleet-form-layout > *").evaluateAll(els =>
    els.map(el => el.getBoundingClientRect().top));
  const fleetLayoutDelta = Math.abs(fleetColumns[0] - fleetColumns[1]);
  const fleetPhone = popPage.locator("#fleet-phone");
  const phoneMaxlength = await fleetPhone.getAttribute("maxlength");
  const phonePattern = await fleetPhone.getAttribute("pattern");
  const phonePlaceholder = await fleetPhone.getAttribute("placeholder");
  const phoneHint = await fleetPhone.getAttribute("aria-describedby");
  record(fleetMeta.includes("Partenariat de flotte") && !/maintenance|revenus par véhicule/.test(fleetMeta)
    && fleetSteps === 3 && fleetLayoutDelta < 2
    && phoneMaxlength === "10" && phonePattern === "[0-9]{10}" && phonePlaceholder === "0700000000"
    && phoneHint === "fleet-phone-hint",
  "page flotte -> promesse exacte, étapes, formulaire aligné et téléphone cohérent");
  await popPage.setViewportSize({ width: 390, height: 844 });
  await popPage.reload({ waitUntil: "load" });
  const mobileFleetColumns = await popPage.locator(".fleet-form-layout").evaluate(el =>
    getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
  const mobileStepColumns = await popPage.locator(".fleet-steps").evaluate(el =>
    getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
  const mobileFleetWidth = await popPage.evaluate(() => document.documentElement.scrollWidth);
  record(mobileFleetColumns === 1 && mobileStepColumns === 1 && mobileFleetWidth <= 390,
    `page flotte mobile -> colonnes formulaire=${mobileFleetColumns}, étapes=${mobileStepColumns}, largeur=${mobileFleetWidth}`);

  await popPage.setViewportSize({ width: 1280, height: 900 });
  await popPage.goto(BASE + "connexion.html", { waitUntil: "load" });
  const accountProfiles = await popPage.locator(".account-path-card h3").allTextContents();
  const accountCards = await popPage.locator(".account-path-card").count();
  const accountPasswordFields = await popPage.locator('input[type="password"]').count();
  const accountAnchors = await popPage.evaluate(() => {
    const login = document.getElementById("se-connecter");
    const signup = document.getElementById("creer-un-compte");
    return Boolean(login && signup && login.closest("section") === signup.closest("section"));
  });
  const desktopAccountRows = await popPage.locator(".account-path-card").evaluateAll(cards => {
    const rows = new Map();
    for (const card of cards) {
      const top = Math.round(card.getBoundingClientRect().top);
      rows.set(top, (rows.get(top) || 0) + 1);
    }
    return [...rows.values()].join(",");
  });
  record(accountCards === 5 && accountProfiles.join(",") === "Client,Livreur,Commerce ou restaurant,Organisateur,Gestionnaire de flotte"
    && accountAnchors && accountPasswordFields === 0 && desktopAccountRows === "3,2",
  `page compte -> ${accountCards} profils, ancres conservées=${accountAnchors}, disposition=${desktopAccountRows}, champs mot de passe=${accountPasswordFields}`);
  const incomingAccountLinks = [];
  for (const [source, hash] of [
    ["livreurs.html", "#se-connecter"],
    ["commerces.html", "#se-connecter"],
    ["inscription.html", "#creer-un-compte"]
  ]) {
    await popPage.goto(BASE + source, { waitUntil: "load" });
    incomingAccountLinks.push(await popPage.locator(`a[href="connexion.html${hash}"]`).count());
  }
  record(incomingAccountLinks.every(count => count > 0),
    `liens entrants vers Mon compte -> ${incomingAccountLinks.join(" / ")}`);
  await popPage.goto(BASE + "connexion.html", { waitUntil: "load" });
  await popPage.setViewportSize({ width: 390, height: 844 });
  await popPage.reload({ waitUntil: "load" });
  const mobileAccountColumns = await popPage.locator(".account-pathways-grid").evaluate(el =>
    getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length);
  const mobileAccountWidth = await popPage.evaluate(() => document.documentElement.scrollWidth);
  record(mobileAccountColumns === 1 && mobileAccountWidth <= 390,
    `page compte mobile -> colonnes profils=${mobileAccountColumns}, largeur=${mobileAccountWidth}`);
  await popPage.close();

  // 5) Liens sociaux : nouvel onglet + rel sécurisé.
  const social = await page.locator(".social-links a").evaluateAll(as => as.map(a => ({
    href: a.href, target: a.target, rel: a.rel
  })));
  const socialOk = social.length === 2 && social.every(s => s.target === "_blank" && /noopener/.test(s.rel) && /instagram|facebook/.test(s.href));
  record(socialOk, `liens sociaux -> ${social.map(s => s.href.split("/")[2]).join(", ")}`);

  console.log(out.join("\n"));
  console.log(`\nTOTAL: ${out.length - ko} OK / ${ko} KO`);
  await browser.close();
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error("ECHEC", e); process.exit(1); });
