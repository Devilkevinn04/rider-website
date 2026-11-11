(() => {
  const config = window.RIDER_CONFIG || {};
  const page = document.body.dataset.page || "home";
  const icons = {
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h3l2 5-2 1.5a15 15 0 0 0 6.5 6.5L16 14l5 2v3a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" class="icon-fill"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5H18V3.8c-.7-.1-1.7-.2-2.9-.2-2.8 0-4.7 1.7-4.7 4.8V10H7v3h3.4v8H14Z"/></svg>'
  };
  const menuGroups = [
    { title: "Découvrir", links: [["Aperçu RIDER", "index.html#parcours", "home"], ["Avantages livreur", "avantages.html", "couriers"], ["Assistance et FAQ", "faq.html", "support"]] },
    { title: "Services", links: [["Télécharger RIDER", "applications.html", "apps"], ["RIDER TICKETS", "rider-tickets.html", "tickets"], ["Organisateurs d’événements", "organisateurs.html", "organizers"]] },
    { title: "Rejoindre RIDER", links: [["Devenir RIDER", "livreurs.html", "couriers"], ["Ajouter un restaurant ou un magasin", "commerces.html", "merchants"], ["Partenaires de flotte", "flottes.html", "fleets"]] }
  ];

  const header = document.querySelector("[data-site-header]");
  if (header) {
    if (page === "merchants") {
      header.innerHTML = `
        <header class="site-header eats-site-header">
          <div class="header-inner wrap eats-header-inner">
            <a class="brand eats-brand" href="index.html" aria-label="RIDER Eats, accueil"><span class="brand-wordmark">RIDER</span><span class="eats-brand-name">eats</span></a>
            <div class="header-actions eats-header-actions">
              <span class="nav-locale" lang="fr" aria-label="Côte d’Ivoire, français"><svg class="ci-flag" viewBox="0 0 24 16" aria-hidden="true"><path fill="#f77f00" d="M0 0h8v16H0z"/><path fill="#fff" d="M8 0h8v16H8z"/><path fill="#009e60" d="M16 0h8v16h-8z"/></svg><span>CI</span><span aria-hidden="true">·</span><span>FR</span></span>
              <a class="eats-login-link" href="connexion.html">Se connecter</a>
              <a class="button nav-signup" href="commerces.html#partner-registration">S’inscrire</a>
              <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Ouvrir le menu RIDER Eats"><span></span><span></span><span></span></button>
            </div>
            <nav id="primary-nav" class="primary-nav eats-nav" aria-label="Menu RIDER Eats" hidden>
              <a href="index.html">Accueil</a><a href="index.html#parcours">Livraison</a><a href="commerces.html" aria-current="page">RIDER Eats</a><a href="commerces.html#partner-registration">Restaurants &amp; Magasins</a><a href="livreurs.html">Devenir livreur</a><a href="index.html#apropos">À propos</a><a href="faq.html">FAQ</a><a href="faq.html#contact">Contact</a>
            </nav>
          </div>
        </header>`;
    } else {
    header.innerHTML = `
      <header class="site-header">
        <div class="header-inner wrap">
          <a class="brand" href="index.html" aria-label="RIDER, accueil">
            <span class="brand-wordmark" aria-hidden="true">RIDER</span>
            <span class="brand-tagline">${config.tagline || "La ville est notre terrain."}</span>
          </a>
          <div class="header-actions">
            <span class="nav-locale" lang="fr" aria-label="Côte d’Ivoire, français"><svg class="ci-flag" viewBox="0 0 24 16" aria-hidden="true"><path fill="#f77f00" d="M0 0h8v16H0z"/><path fill="#fff" d="M8 0h8v16H8z"/><path fill="#009e60" d="M16 0h8v16h-8z"/></svg><span>CI</span><span class="locale-separator" aria-hidden="true">·</span><span>FR</span></span>
            <a class="header-help" href="faq.html">Assistance</a>
            <a class="button nav-signup" href="inscription.html">S’inscrire</a>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Ouvrir le menu RIDER">
              <span></span><span></span><span></span>
            </button>
          </div>
          <nav id="primary-nav" class="primary-nav" aria-label="Menu principal RIDER" hidden>
            <div class="menu-groups">${menuGroups.map(group => `<section class="menu-group"><h2>${group.title}</h2>${group.links.map(([label, href, key]) => `<a href="${href}"${page === key ? ' aria-current="page"' : ""}>${label}<span aria-hidden="true">→</span></a>`).join("")}</section>`).join("")}</div>
            <aside class="menu-shortcuts" aria-label="Accès rapides">
              <a class="menu-shortcut" href="livreurs.html"><span class="shortcut-mark" aria-hidden="true">01</span><span><strong>Devenir livreur</strong><small>Découvrir le parcours RIDER</small></span><span aria-hidden="true">→</span></a>
              <a class="menu-shortcut" href="commerces.html"><span class="shortcut-mark" aria-hidden="true">02</span><span><strong>Ajouter un restaurant ou un magasin</strong><small>Parcours partenaire RIDER Eats</small></span><span aria-hidden="true">→</span></a>
              <a class="menu-shortcut" href="flottes.html"><span class="shortcut-mark" aria-hidden="true">03</span><span><strong>Inscrire une flotte</strong><small>Espace partenaire dédié</small></span><span aria-hidden="true">→</span></a>
              <a class="menu-shortcut" href="rider-tickets.html"><span class="shortcut-mark" aria-hidden="true">★</span><span><strong>RIDER TICKETS</strong><small>Billets d’événements, ouvert à tous</small></span><span aria-hidden="true">→</span></a>
              <a class="menu-shortcut menu-shortcut-muted" href="applications.html"><span class="shortcut-mark" aria-hidden="true">04</span><span><strong>Télécharger RIDER</strong><small>Android · version pilote</small></span><span aria-hidden="true">→</span></a>
            </aside>
          </nav>
        </div>
      </header>`;
    }
  }

  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="wrap footer-grid">
          <div class="footer-brand">
            <a class="brand brand-footer" href="index.html" aria-label="RIDER, accueil"><span class="brand-wordmark" aria-hidden="true">RIDER</span></a>
            <p>${config.tagline || "La ville est notre terrain."}</p>
            <p class="footer-market">${config.market || "Abidjan, Côte d’Ivoire"}</p>
          </div>
          <div><h2>Découvrir</h2><a href="livreurs.html">Devenir RIDER</a><a href="avantages.html">Avantages livreur</a><a href="commerces.html">Ajouter un restaurant ou un magasin</a><a href="flottes.html">Partenaires de flotte</a></div>
          <div><h2>Services</h2><a href="applications.html">Télécharger l’application</a><a href="rider-tickets.html">RIDER TICKETS</a><a href="organisateurs.html">Organisateurs d’événements</a></div>
          <div class="footer-contacts"><h2>Contact et informations</h2><a href="${config.contactPhoneHref || "tel:0586395757"}">${icons.phone}<span>${config.contactPhone || "0586395757"}</span></a><a href="mailto:${config.contactEmail || "contact@rider.ci"}">${icons.mail}<span>${config.contactEmail || "contact@rider.ci"}</span></a><a href="mailto:${config.supportEmail || "support@rider.ci"}">${icons.mail}<span>Assistance RIDER</span></a><a href="faq.html">Questions fréquentes</a><a href="conditions.html">Conditions générales</a><a href="confidentialite.html">Confidentialité</a><a href="suppression-compte.html">Supprimer son compte</a></div>
        </div>
        <div class="wrap footer-bottom"><span>© <span data-year></span> RIDER</span><span class="social-links"><a href="${config.socialLinks?.instagram || "https://www.instagram.com/rider_bikeci/"}" target="_blank" rel="noopener noreferrer" aria-label="RIDER sur Instagram (nouvel onglet)">${icons.instagram}<span>Instagram</span></a><a href="${config.socialLinks?.facebook || "https://www.facebook.com/share/19uwiDn8W3/"}" target="_blank" rel="noopener noreferrer" aria-label="RIDER sur Facebook (nouvel onglet)">${icons.facebook}<span>Facebook</span></a></span><span>Site public — Côte d’Ivoire</span></div>
      </footer>`;
  }

  const contactLinks = {
    phone: { href: config.contactPhoneHref || "tel:0586395757", text: config.contactPhone || "0586395757" },
    contact: { href: `mailto:${config.contactEmail || "contact@rider.ci"}`, text: config.contactEmail || "contact@rider.ci" },
    support: { href: `mailto:${config.supportEmail || "support@rider.ci"}`, text: config.supportEmail || "support@rider.ci" },
    instagram: { href: config.socialLinks?.instagram || "https://www.instagram.com/rider_bikeci/" },
    facebook: { href: config.socialLinks?.facebook || "https://www.facebook.com/share/19uwiDn8W3/" }
  };
  document.querySelectorAll("[data-rider-contact]").forEach(link => {
    const value = contactLinks[link.dataset.riderContact];
    if (!value) return;
    link.href = value.href;
    if (value.text) link.textContent = value.text;
  });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (menuButton && nav) {
    const isEatsMobile = () => page === "merchants" && window.matchMedia("(max-width: 1100px)").matches;
    if (page === "merchants") nav.hidden = isEatsMobile();
    const links = [...nav.querySelectorAll("a")];
    const closeMenu = () => { menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "Ouvrir le menu RIDER"); nav.hidden = page === "merchants" ? isEatsMobile() : true; };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Fermer le menu RIDER" : "Ouvrir le menu RIDER");
      nav.hidden = !open;
      if (open) links[0]?.focus();
      else menuButton.focus();
    });
    nav.addEventListener("click", event => { if (event.target.closest("a")) closeMenu(); });
    document.addEventListener("click", event => { if (!nav.hidden && !event.target.closest(".header-inner")) closeMenu(); });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") { closeMenu(); menuButton.focus(); }
      if (event.key === "Tab" && menuButton.getAttribute("aria-expanded") === "true") {
        const first = links[0], last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    });
    if (page === "merchants") window.addEventListener("resize", () => {
      if (!isEatsMobile()) { menuButton.setAttribute("aria-expanded", "false"); nav.hidden = false; }
      else if (menuButton.getAttribute("aria-expanded") !== "true") nav.hidden = true;
    });
  }

  document.querySelectorAll("[data-year]").forEach(node => { node.textContent = new Date().getFullYear(); });

  document.querySelectorAll(".faq-item button").forEach(button => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      if (panel) panel.hidden = expanded;
    });
  });

  const faqSearch = document.querySelector("[data-faq-search]");
  const faqItems = [...document.querySelectorAll(".faq-item[data-faq-category]")];
  if (faqSearch && faqItems.length) {
    const filterButtons = [...document.querySelectorAll("[data-faq-filter]")];
    const result = document.querySelector("[data-faq-result]");
    const empty = document.querySelector("[data-faq-empty]");
    let selectedCategory = "all";
    const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr");
    const updateFaq = () => {
      const query = normalize(faqSearch.value.trim());
      let visibleCount = 0;
      faqItems.forEach(item => {
        const matchesCategory = selectedCategory === "all" || item.dataset.faqCategory === selectedCategory;
        const matchesQuery = !query || normalize(item.textContent).includes(query);
        const visible = matchesCategory && matchesQuery;
        item.hidden = !visible;
        if (!visible) {
          const toggle = item.querySelector("[aria-expanded='true']");
          if (toggle) {
            toggle.setAttribute("aria-expanded", "false");
            document.getElementById(toggle.getAttribute("aria-controls"))?.setAttribute("hidden", "");
          }
        }
        if (visible) visibleCount++;
      });
      if (result) result.textContent = `${visibleCount} question${visibleCount > 1 ? "s" : ""}`;
      if (empty) empty.hidden = visibleCount !== 0;
    };
    faqSearch.addEventListener("input", updateFaq);
    filterButtons.forEach(button => button.addEventListener("click", () => {
      selectedCategory = button.dataset.faqFilter;
      filterButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      updateFaq();
    }));
    updateFaq();
  }

  document.querySelectorAll(".step-form").forEach(form => {
    const steps = [...form.querySelectorAll("[data-form-step]")];
    const status = form.querySelector("[data-form-status]");
    const progress = form.querySelector("[data-progress]");
    let current = 0;
    const showStep = index => {
      current = Math.max(0, Math.min(index, steps.length - 1));
      steps.forEach((step, i) => { step.hidden = i !== current; });
      if (progress) {
        progress.textContent = `Étape ${current + 1} sur ${steps.length}`;
        progress.setAttribute("aria-valuenow", String(current + 1));
        progress.setAttribute("aria-valuemax", String(steps.length));
      }
      const first = steps[current]?.querySelector("input, select, textarea");
      first?.focus({ preventScroll: true });
    };
    form.querySelectorAll("[data-next]").forEach(button => button.addEventListener("click", () => {
      const fields = [...steps[current].querySelectorAll("input, select, textarea")];
      const invalid = fields.find(field => !field.checkValidity());
      if (invalid) { invalid.reportValidity(); return; }
      if (status) status.textContent = "";
      showStep(current + 1);
    }));
    form.querySelectorAll("[data-back]").forEach(button => button.addEventListener("click", () => showStep(current - 1)));
    showStep(0);
  });

  /* Formulaires de demande (26/10/2026) : envoyés au point de réception RIDER, champ « kind » selon le parcours.
     Requête simple (URLSearchParams) : aucun en-tête personnalisé, aucune donnée gardée dans le navigateur. */
  const formKinds = { courierSignup: "COURIER", merchantLead: "MERCHANT", fleetLead: "FLEET", organizerLead: "ORGANIZER" };
  const leadFields = ["name", "business", "email", "phone", "city", "neighborhood", "merchant_type", "fleet_size",
    "event_types", "message", "consent", "website"];
  document.querySelectorAll("[data-rider-form]").forEach(form => {
    const key = form.dataset.riderForm;
    const endpoint = config.apiEndpoints?.[key] || config.leadsEndpoint;
    const ready = Boolean(endpoint && formKinds[key] && config.apiContractsConfirmed?.[key] === true);
    const fieldset = form.querySelector("fieldset");
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector("[data-form-status]");
    const label = submit ? submit.textContent : "";
    const say = (text, kind) => { if (status) { status.textContent = text; status.dataset.state = kind || ""; } };
    if (!ready) {
      if (fieldset) fieldset.disabled = true;
      if (submit) submit.disabled = true;
      say(`L’envoi en ligne est momentanément indisponible. Écrivez à ${config.contactEmail || "contact@rider.ci"}.`, "error");
      form.addEventListener("submit", event => event.preventDefault());
      return;
    }
    if (fieldset) fieldset.disabled = false;
    if (submit) submit.disabled = false;
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      const params = new URLSearchParams();
      params.set("kind", formKinds[key]);
      leadFields.forEach(name => {
        const values = data.getAll(name).map(v => String(v).trim()).filter(Boolean);
        if (values.length) params.set(name, values.join(", "));
      });
      if (!params.has("website")) params.set("website", "");
      // Service de reception absent ou injoignable : message clair, jamais d'erreur brute.
      const unavailable = `Envoi temporairement indisponible. Contactez ${config.supportEmail || "support@rider.ci"} ou le 05 86 39 57 57.`;
      if (submit) { submit.disabled = true; submit.textContent = "Envoi…"; }
      say("Envoi de votre demande…", "pending");
      try {
        const response = await fetch(endpoint, { method: "POST", body: params });
        let body = {};
        try { body = await response.json(); } catch (_) { body = {}; }
        if (response.status === 201 || (response.ok && body.ok)) {
          say(`Merci ! Votre demande est bien enregistrée${body.reference ? ` (référence ${body.reference})` : ""}. L’équipe RIDER vous recontacte.`, "success");
          form.reset();
        } else if (response.status === 429) {
          say("Trop de demandes envoyées depuis votre connexion. Réessayez dans quelques minutes.", "error");
        } else if (response.status === 404 || response.status === 405 || response.status >= 500) {
          say(unavailable, "error");
        } else {
          say(body.message || "Votre demande n’a pas pu être enregistrée. Vérifiez les champs puis réessayez.", "error");
        }
      } catch (_) {
        say(unavailable, "error");
      } finally {
        if (submit) { submit.disabled = false; submit.textContent = label; }
      }
    });
  });

  /* Téléchargement des applications (26/10/2026) : carte « Flashez pour télécharger l’app » sur ordinateur, bouton
     « Télécharger l’app » sur téléphone. La fermeture est mémorisée sur cet appareil quand le navigateur le permet. */
  const popKey = "rider_download_pop_closed";
  const downloadsUrl = config.downloadsUrl || "https://www.rider.ci/applications.html";
  let popClosed = false;
  try { popClosed = window.localStorage.getItem(popKey) === "1"; } catch (_) { popClosed = false; }
  if (page !== "apps") {
    const fab = document.createElement("a");
    fab.className = "download-fab";
    fab.href = "applications.html";
    fab.textContent = "Télécharger l’app";
    document.body.appendChild(fab);
  }
  if (page !== "apps" && !popClosed) {
    const pop = document.createElement("aside");
    pop.className = "download-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Télécharger l’application RIDER");
    pop.setAttribute("aria-describedby", "download-pop-text");
    pop.innerHTML = `
      <span class="download-pop-tab" aria-hidden="true">RIDER</span>
      <button class="download-pop-close" type="button" aria-label="Fermer la fenêtre de téléchargement"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <p class="download-pop-title" id="download-pop-text">On te livre quoi aujourd’hui ?</p>
      <a class="download-pop-promo-link" href="${downloadsUrl}" aria-label="Télécharger l’application RIDER"><img class="download-pop-promo" src="assets/promo-livraison.png" alt="RIDER — on te livre quoi aujourd’hui ?" loading="lazy"/></a>
      <a class="download-pop-cta" href="${downloadsUrl}">Télécharger l’app RIDER</a>
      <p class="download-pop-note">Android · version pilote</p>`;
    document.body.appendChild(pop);
    const close = () => {
      pop.remove();
      try { window.localStorage.setItem(popKey, "1"); } catch (_) { /* navigateur sans stockage : rien n'est gardé */ }
    };
    pop.querySelector(".download-pop-close").addEventListener("click", close);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.body.contains(pop) && (pop.contains(document.activeElement) || !menuButton || menuButton.getAttribute("aria-expanded") !== "true")) close();
    });
  }
})();

/* ---------------------------------------------------------------------------
   Limites de saisie des formulaires (11/11/2026).
   Les attributs maxlength/pattern bloquent la longueur et la soumission, mais
   pas le COLLAGE de caracteres interdits : ce filtre nettoie a la frappe et au
   collage. Memes regles que les applications (rider_core/auth/auth_widgets.dart)
   et que le backend (app/auth/schemas.py).
--------------------------------------------------------------------------- */
(() => {
  const NAME_FORBIDDEN = /[^A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF' -]/g;

  const filter = (input, clean) => {
    const apply = () => {
      const before = input.value;
      const after = clean(before);
      if (before === after) return;
      const pos = input.selectionStart - (before.length - after.length);
      input.value = after;
      try { input.setSelectionRange(pos, pos); } catch (_) { /* champ sans curseur */ }
    };
    input.addEventListener("input", apply);
    input.addEventListener("paste", () => window.setTimeout(apply, 0));
  };

  document.querySelectorAll('input[type="tel"]').forEach(input => {
    filter(input, v => v.replace(/\D/g, "").slice(0, 10));
  });

  document.querySelectorAll('input[autocomplete="name"]').forEach(input => {
    filter(input, v => v.replace(NAME_FORBIDDEN, "").slice(0, 70));
  });
})();
