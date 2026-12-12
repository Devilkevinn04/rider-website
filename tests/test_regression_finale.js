const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:8000/";
const PAGES = ["index.html","applications.html","avantages.html","commerces.html","conditions.html","confidentialite.html","connexion.html","faq.html","flottes.html","inscription.html","jobs.html","livreurs.html","organisateurs.html","rider-tickets.html","suppression-compte.html","404.html","50x.html","offline.html","admin.html","rider-fret.html","rider-trajet.html"];
(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const out = [];
  let ko = 0;
  const rec = (ok, label) => { out.push(`${ok ? "OK " : "KO "} ${label}`); if (!ok) ko++; };

  // 1) Santé des pages : 200, pas de débordement, pas d'erreur JS applicative.
  let sante = true, details = [];
  for (const width of [320, 390, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errs = [];
    page.on("pageerror", e => errs.push("pageerror: " + e.message.split("\n")[0]));
    page.on("console", m => { if (m.type() === "error") errs.push("console: " + m.text().split("\n")[0]); });
    for (const name of PAGES) {
      errs.length = 0;
      const resp = await page.goto(BASE + name, { waitUntil: "load" });
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const installPrompts = await page.locator(".pwa-install").count();
      const bad = errs.filter(e => !/favicon|manifest|sw\.js|ERR_|Failed to load resource|404/i.test(e));
      if (resp.status() >= 400 || overflow > 1 || bad.length || installPrompts) {
        sante = false;
        details.push(`${width} ${name}: http=${resp.status()} overflow=${overflow} install=${installPrompts} ${bad.join(" | ")}`);
      }
    }
    await page.close();
  }
  rec(sante, `21 pages × 4 largeurs -> ${sante ? "HTTP 200, aucun débordement, aucune erreur JS" : details.slice(0, 5).join(" ; ")}`);

  // 2) Menu mobile : aucun bouton flottant ne recouvre ses liens.
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(BASE + "index.html", { waitUntil: "load" });
  await page.waitForSelector('.menu-toggle', { timeout: 10000 });
  const overlaysBefore = await page.locator(".download-pop, .download-fab, .pwa-install").count();
  await page.locator(".menu-toggle").click();
  const overlaysOpen = await page.locator(".download-pop, .download-fab, .pwa-install").count();
  const faqLink = page.locator('.primary-nav a[href="faq.html"]');
  await faqLink.click();
  await page.waitForTimeout(150);
  const lastOk = new URL(page.url()).pathname.endsWith("/faq.html");
  rec(overlaysBefore === 0 && overlaysOpen === 0 && lastOk, `menu mobile : aucun bouton fixe, accès FAQ direct=${lastOk}`);

  await page.goto(BASE + "index.html", { waitUntil: "load" });
  await page.waitForSelector('.menu-toggle', { timeout: 10000 });
  await page.locator(".menu-toggle").click();
  await page.keyboard.press("Escape");
  const overlaysAfter = await page.locator(".download-pop, .download-fab, .pwa-install").count();
  rec(overlaysAfter === 0, `fermeture du menu : aucun bouton fixe ajouté=${overlaysAfter}`);
  await page.close();

  // 3) Ancre #etapes sous l'en-tête.
  for (const width of [320, 768, 1280]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    await p.goto(BASE + "inscription.html#etapes", { waitUntil: "load" });
    await p.waitForTimeout(220);
    const info = await p.evaluate(() => {
      const el = document.getElementById("etapes");
      const h = document.querySelector("[data-site-header] .header-inner") || document.querySelector("header");
      return { top: el.getBoundingClientRect().top, head: h.getBoundingClientRect().bottom, n: document.querySelectorAll("ol.signup-stages > li").length };
    });
    rec(info.top >= info.head - 2 && info.n === 5, `#etapes @${width}px -> top=${Math.round(info.top)}, header=${Math.round(info.head)}, ${info.n} étapes`);
    await p.close();
  }

  // 4) FAQ : les 5 cartes ouvrent leur réponse.
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const id of ["help-clients","help-couriers","help-business","help-fleets","help-privacy"]) {
    await p.goto(BASE + "faq.html", { waitUntil: "load" });
    await p.locator(`a.faq-category-card[href="#${id}"]`).click();
    await p.waitForTimeout(150);
    const article = p.locator(`#${id}`);
    const exp = await article.locator("button[aria-controls]").getAttribute("aria-expanded");
    const pid = await article.locator("button[aria-controls]").getAttribute("aria-controls");
    const vis = await p.locator(`#${pid}`).isVisible();
    rec(exp === "true" && vis, `FAQ #${id} -> ouverte=${exp}, réponse visible=${vis}`);
  }
  await p.close();

  console.log(out.join("\n"));
  console.log(`\nTOTAL: ${out.length - ko} OK / ${ko} KO`);
  await browser.close();
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error("ECHEC", e); process.exit(1); });
