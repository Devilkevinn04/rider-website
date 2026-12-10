const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:8000/";

async function remplir(page) {
  const form = page.locator("[data-rider-form]");
  const set = async (sel, val) => { const el = form.locator(sel); if (await el.count()) await el.fill(val); };
  await set('input[name="name"]', "Aya Kouassi");
  await set('input[name="phone"]', "0700000000");
  await set('input[name="email"]', "aya@example.com");
  await set('input[name="business"]', "Boutique Aya");
  const selects = form.locator("select");
  for (let i = 0; i < await selects.count(); i++) {
    const opts = await selects.nth(i).locator("option").evaluateAll(os => os.map(o => o.value).filter(Boolean));
    if (opts.length) await selects.nth(i).selectOption(opts[0]);
  }
  const area = form.locator("textarea");
  if (await area.count()) await area.fill("Bonjour, je souhaite être recontacté par l’équipe RIDER.");
  const radio = form.locator('input[type="radio"]').first();
  if (await radio.count()) await radio.check();
  const consent = form.locator('input[name="consent"]');
  if (await consent.count()) await consent.check();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const out = [];
  let ko = 0;
  for (const [file, selector] of [
    ["livreurs.html", "[data-rider-form]"],
    ["commerces.html", "[data-rider-form]"],
    ["flottes.html", "[data-rider-form]"],
    ["organisateurs.html", "[data-rider-form]"],
    ["jobs.html", "[data-rider-form]"],
    ["faq.html", "[data-faq-ask]"]
  ]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(BASE + file, { waitUntil: "load" });
    if (file === "faq.html") {
      await page.locator("[data-faq-search]").fill("question introuvable xyz987");
      await page.waitForFunction(() => !document.querySelector("[data-faq-ask]").hidden);
    }
    const form = page.locator(selector);
    const progress = form.locator('.form-completion [role="progressbar"]');
    const initial = Number(await progress.getAttribute("aria-valuenow"));
    const textareaCount = await form.locator("textarea[maxlength]").count();
    const textarea = form.locator("textarea[maxlength]").first();
    const textareaValue = textareaCount ? await textarea.inputValue() : "";
    const textareaLimit = textareaCount ? await textarea.getAttribute("maxlength") : "";
    const counterText = textareaCount ? (await form.locator(".field-counter").first().textContent()).trim() : "";
    const counterMatches = !textareaCount || counterText === `${textareaValue.length} / ${textareaLimit}`;
    await form.locator('[name="name"]').fill("Aya Kouassi");
    const updated = Number(await progress.getAttribute("aria-valuenow"));
    const markers = await form.locator(".required-mark").count();
    const counters = await form.locator(".field-counter").count();
    const ok = await progress.count() === 1 && updated > initial && markers > 1 && counterMatches
      && counters === textareaCount;
    out.push(`${ok ? "OK " : "KO "} ${file} -> progression ${initial}/${await progress.getAttribute("aria-valuemax")} à ${updated}, repères=${markers}, compteurs=${counters}`);
    if (!ok) ko++;
    await page.close();
  }

  for (const [file, scenario, kind] of [["livreurs.html", 201, "COURIER"], ["commerces.html", 500, null]]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    let posted = null;
    await page.route("**/website-leads", async route => {
      posted = new URLSearchParams(route.request().postData() || "");
      await route.fulfill({ status: scenario, contentType: "application/json", body: scenario === 201 ? JSON.stringify({ ok: true, reference: "RID-99" }) : "{}" });
    });
    await page.goto(BASE + file, { waitUntil: "load" });
    await page.waitForTimeout(120);
    await remplir(page);
    await page.locator("[data-rider-form] [type=submit]").click();
    await page.waitForFunction(() => {
      const el = document.querySelector("[data-form-status]");
      return el && el.dataset.state && el.dataset.state !== "pending";
    }, { timeout: 5000 });
    await page.waitForTimeout(20);
    const state = await page.locator("[data-form-status]").getAttribute("data-state");
    const link = await page.locator("[data-form-status] a").getAttribute("href").catch(() => null);
    const completed = await page.locator(".form-completion [role=progressbar]").getAttribute("aria-valuenow");
    const expected = scenario === 201 ? "success" : "error";
    const kindOk = !kind || posted?.get("kind") === kind;
    const progressOk = scenario !== 201 || completed === "0";
    const ok = state === expected && kindOk && progressOk && (scenario !== 201 || link === null);
    out.push(`${ok ? "OK " : "KO "} ${file} [${scenario}] -> state=${state}, kind=${posted?.get("kind")}, lien=${link || "-"}, progression=${completed}`);
    if (!ok) ko++;
    await page.close();
  }
  console.log(out.join("\n"));
  console.log(`\nTOTAL: ${out.length - ko} OK / ${ko} KO`);
  await browser.close();
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error("ECHEC", e); process.exit(1); });
