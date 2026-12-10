(() => {
  const config = window.RIDER_CONFIG || {};
  const page = document.body.dataset.page || "home";
  if (page === "apps") {
    const profileLinks = [...document.querySelectorAll(".app-profile-links a")];
    const profileCards = [...document.querySelectorAll(".app-products-grid .app-card")];
    const emptyState = document.querySelector(".app-profile-empty");
    const resultState = document.querySelector(".app-profile-result");
    const profileIds = new Set(profileCards.map(card => card.id));
    const selectProfile = id => {
      const selectedId = profileIds.has(id) ? id : "";
      profileCards.forEach(card => { card.hidden = card.id !== selectedId; });
      profileLinks.forEach(link => {
        link.setAttribute("aria-expanded", String(link.hash.slice(1) === selectedId));
      });
      if (emptyState) emptyState.hidden = Boolean(selectedId);
      if (resultState) resultState.hidden = !selectedId;
    };

    if (profileLinks.length && profileCards.length && emptyState) {
      selectProfile(window.location.hash.slice(1));
      profileLinks.forEach(link => link.addEventListener("click", () => selectProfile(link.hash.slice(1))));
      window.addEventListener("hashchange", () => selectProfile(window.location.hash.slice(1)));
    }
  }
  // L'inscription livreur est une sous-etape du parcours « Devenir RIDER » :
  // le menu doit garder le meme point de repere que la page livreurs.
  const navPage = page === "signup" ? "couriers" : page;
  const icons = {
    phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h3l2 5-2 1.5a15 15 0 0 0 6.5 6.5L16 14l5 2v3a2 2 0 0 1-2 2C10 20 4 14 3 5a2 2 0 0 1 2-2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" class="icon-fill"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5H18V3.8c-.7-.1-1.7-.2-2.9-.2-2.8 0-4.7 1.7-4.7 4.8V10H7v3h3.4v8H14Z"/></svg>'
  };
  const menuGroups = [
    { title: "Clients", links: [["Télécharger ou ouvrir RIDER", "applications.html#telecharger-rider", "apps"], ["Découvrir RIDER TICKETS", "rider-tickets.html", "tickets"]] },
    { title: "Livreurs", links: [["Devenir livreur", "livreurs.html", "couriers"], ["Étapes d’inscription", "inscription.html#etapes", "signup"], ["Avantages livreur", "avantages.html", "benefits"]] },
    { title: "Professionnels", links: [["Restaurant ou magasin", "commerces.html", "merchants"], ["Présenter une flotte", "flottes.html", "fleets"], ["Organiser un événement", "organisateurs.html", "organizers"], ["Emplois chez RIDER", "jobs.html", "jobs"]] },
    { title: "Mon compte & aide", links: [["Mon compte RIDER", "connexion.html", "account"], ["Aide et questions fréquentes", "faq.html", "faq"]] }
  ];

  const header = document.querySelector("[data-site-header]");
  if (header) {
    header.innerHTML = `
      <header class="site-header">
        <div class="header-inner wrap">
          <a class="brand brand-header" href="index.html" aria-label="RIDER, accueil">
            <img class="brand-logo" src="assets/images/rider-logo.svg" alt="" width="40" height="40" aria-hidden="true"/>
            <span class="brand-tagline">${config.tagline || "La ville est notre terrain."}</span>
          </a>
          <nav class="header-shortcuts" aria-label="Accès rapides RIDER">
            <a href="applications.html"${navPage === "apps" ? ' aria-current="page"' : ""}>Applications</a>
            <a href="connexion.html"${navPage === "account" ? ' aria-current="page"' : ""}>Mon compte</a>
          </nav>
          <div class="header-actions">
            <span class="nav-locale" lang="fr" aria-label="Côte d’Ivoire, français"><svg class="ci-flag" viewBox="0 0 24 16" aria-hidden="true"><path fill="#f77f00" d="M0 0h8v16H0z"/><path fill="#fff" d="M8 0h8v16H8z"/><path fill="#009e60" d="M16 0h8v16h-8z"/></svg><span>CI</span><span class="locale-separator" aria-hidden="true">·</span><span>FR</span></span>
            <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Ouvrir le menu des parcours RIDER">
              <svg class="menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span class="menu-label">Parcours</span>
            </button>
          </div>
          <nav id="primary-nav" class="primary-nav" aria-label="Choisir un parcours RIDER" hidden>
            <h2 class="menu-heading">Où souhaitez-vous aller&nbsp;?</h2>
            <div class="menu-groups">${menuGroups.map(group => `<section class="menu-group"><h2>${group.title}</h2>${group.links.map(([label, href, key]) => `<a href="${href}"${navPage === key ? ' aria-current="page"' : ""}>${label}<span aria-hidden="true">→</span></a>`).join("")}</section>`).join("")}</div>
          </nav>
        </div>
      </header>`;
  }

  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="wrap footer-grid">
          <div class="footer-brand">
            <a class="brand brand-footer" href="index.html" aria-label="RIDER, accueil"><span class="brand-wordmark" aria-hidden="true">RIDER</span></a>
            <p class="footer-tagline">${config.tagline || "La ville est notre terrain."}</p>
            <p class="footer-market"><span class="footer-location-mark" aria-hidden="true">●</span>${config.market || "Abidjan, Côte d’Ivoire"}</p>
          </div>
          <nav class="footer-nav" aria-labelledby="footer-paths-title"><h2 id="footer-paths-title">Parcours</h2><ul><li><a href="livreurs.html">Devenir RIDER</a></li><li><a href="avantages.html">Avantages livreur</a></li><li><a href="commerces.html">Ajouter un restaurant ou un magasin</a></li><li><a href="flottes.html">Partenaires de flotte</a></li><li><a href="jobs.html">RIDER recrute</a></li></ul></nav>
          <nav class="footer-nav" aria-labelledby="footer-services-title"><h2 id="footer-services-title">Services</h2><ul><li><a href="applications.html">Applications RIDER</a></li><li><a href="rider-tickets.html">RIDER TICKETS</a></li><li><a href="organisateurs.html">Organisateurs d’événements</a></li><li><a href="connexion.html">Mon compte RIDER</a></li></ul></nav>
          <div class="footer-contacts" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title">Besoin d’aide&nbsp;?</h2><a href="${config.contactPhoneHref || "tel:0586395757"}">${icons.phone}<span>${config.contactPhone || "0586395757"}</span></a><a href="mailto:${config.contactEmail || "contact@rider.ci"}">${icons.mail}<span>${config.contactEmail || "contact@rider.ci"}</span></a><a href="mailto:${config.supportEmail || "support@rider.ci"}">${icons.mail}<span>Écrire à l’assistance</span></a><a href="faq.html">Consulter les questions fréquentes <span aria-hidden="true">→</span></a><div class="footer-legal-links"><a href="conditions.html">Conditions</a><a href="confidentialite.html">Confidentialité</a><a href="suppression-compte.html">Supprimer son compte</a></div></div>
        </div>
        <div class="footer-bottom"><div class="wrap footer-bottom-inner"><span>© <span data-year></span> RIDER</span><span class="social-links"><a href="${config.socialLinks?.instagram || "https://www.instagram.com/rider_bikeci/"}" target="_blank" rel="noopener noreferrer" aria-label="RIDER sur Instagram (nouvel onglet)">${icons.instagram}<span>Instagram</span></a><a href="${config.socialLinks?.facebook || "https://www.facebook.com/share/19uwiDn8W3/"}" target="_blank" rel="noopener noreferrer" aria-label="RIDER sur Facebook (nouvel onglet)">${icons.facebook}<span>Facebook</span></a></span><span>Site officiel · Côte d’Ivoire</span></div></div>
      </footer>`;
  }

  /* Liens profonds (#inscription, #contact, #parcours...) : l'en-tete et le
     pied de page sont injectes par ce script, donc le navigateur calcule la
     position de l'ancre avant que la page ait sa hauteur definitive. On la
     recale une fois tout charge, en reservant la hauteur de l'en-tete collant. */
  const alignerAncre = () => {
    const hash = window.location.hash;
    if (!hash || hash === "#") return;
    let cible = null;
    try { cible = document.querySelector(decodeURIComponent(hash)); } catch (_) { return; }
    if (!cible) return;
    const entete = document.querySelector(".site-header");
    const marge = (entete ? entete.getBoundingClientRect().height : 0) + 16;
    const haut = cible.getBoundingClientRect().top + window.scrollY - marge;
    const racine = document.documentElement;
    const precedent = racine.style.scrollBehavior;
    racine.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, haut));
    racine.style.scrollBehavior = precedent;
  };
  window.addEventListener("load", () => window.setTimeout(alignerAncre, 0), { once: true });
  window.addEventListener("hashchange", () => window.setTimeout(alignerAncre, 0));

  /* FIL D'ARIANE : le visiteur garde un repere de position sur les pages
     interieures, sans ajouter un bloc de liens identique a chaque page.
     L'accueil, les pages d'erreur autonomes et le back-office restent hors
     de ce cadre. */
  const filAriane = {
    apps: { label: "Applications" },
    benefits: { label: "Avantages livreur", parent: ["Devenir livreur", "livreurs.html"] },
    tickets: { label: "RIDER TICKETS" },
    couriers: { label: "Devenir livreur" },
    signup: { label: "Inscription livreur", parent: ["Devenir livreur", "livreurs.html"] },
    merchants: { label: "Commerces et restaurants" },
    fleets: { label: "Partenaires de flotte" },
    organizers: { label: "Organisateurs d’événements" },
    jobs: { label: "RIDER recrute" },
    account: { label: "Mon compte RIDER" },
    faq: { label: "Assistance et FAQ" },
    "legal-conditions": { label: "Conditions d’utilisation" },
    "legal-privacy": { label: "Confidentialité" },
    "legal-delete": { label: "Supprimer son compte" }
  };
  const principal = document.querySelector("main");
  if (principal) {
    const ici = filAriane[page];
    if (ici && !principal.querySelector(".breadcrumb")) {
      const nav = document.createElement("nav");
      nav.className = "breadcrumb";
      nav.setAttribute("aria-label", "Fil d’Ariane");
      const parent = ici.parent
        ? `<li><a href="${ici.parent[1]}">${ici.parent[0]}</a></li>`
        : "";
      nav.innerHTML = `<div class="wrap"><ol><li><a href="index.html">Accueil</a></li>${parent}<li aria-current="page">${ici.label}</li></ol></div>`;
      principal.prepend(nav);
    }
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
    const links = [...nav.querySelectorAll("a")];
    const closeMenu = () => { menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "Ouvrir le menu des parcours RIDER"); nav.hidden = true; document.body.classList.remove("menu-open"); };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Fermer le menu des parcours RIDER" : "Ouvrir le menu des parcours RIDER");
      nav.hidden = !open;
      document.body.classList.toggle("menu-open", open);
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
  }

  /* BANNIERES DEFILANTES (15/11/2026).

     Trois regles tenues ici, parce qu'un carrousel mal fait est pire que pas
     de carrousel :

     1. RIEN SANS CONTENU. Liste vide -> la section est retiree du document.
        Un cadre vide sur une page d'accueil fait plus de mal qu'une absence.
     2. LE MOUVEMENT S'ARRETE. Au survol, au focus clavier, et totalement si
        le visiteur a demande moins d'animations (prefers-reduced-motion) -
        un defilement qu'on ne peut pas arreter rend une page inutilisable
        pour qui lit lentement.
     3. AUCUN SAUT DE MISE EN PAGE. Le cadre garde sa hauteur des le depart,
        les visuels ne poussent pas le contenu en arrivant. */
  const banniereHote = document.querySelector("[data-rider-banners]");
  const rendreBannieres = (liste) => {
    if (!banniereHote) return;
    const annonces = Array.isArray(liste) ? liste.filter(b => b && b.image && b.alt) : [];
    if (!annonces.length) {
      banniereHote.remove();
    } else {
      const sobre = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
      banniereHote.innerHTML = `
        <div class="wrap">
          <div class="banner-carousel" aria-roledescription="carrousel" aria-label="Annonces RIDER">
            <div class="banner-track" data-banner-track></div>
            ${annonces.length > 1 ? `
            <button class="banner-arrow banner-prev" type="button" aria-label="Annonce précédente">‹</button>
            <button class="banner-arrow banner-next" type="button" aria-label="Annonce suivante">›</button>
            <div class="banner-dots" role="tablist" aria-label="Choisir une annonce" data-banner-dots></div>` : ""}
          </div>
        </div>`;
      const piste = banniereHote.querySelector("[data-banner-track]");
      const puces = banniereHote.querySelector("[data-banner-dots]");

      annonces.forEach((a, i) => {
        const lien = a.href ? document.createElement("a") : document.createElement("div");
        lien.className = "banner-slide";
        if (a.href) { lien.href = a.href; }
        lien.setAttribute("role", "group");
        lien.setAttribute("aria-roledescription", "annonce");
        lien.setAttribute("aria-label", `${i + 1} sur ${annonces.length}`);
        if (i !== 0) lien.setAttribute("aria-hidden", "true");
        // CONSTRUIT NOEUD PAR NOEUD, jamais en innerHTML. Depuis le
        // 16/11/2026 ces textes viennent de RIDER CONSOLE via l'API : les
        // interpoler dans du HTML ferait de chaque titre de banniere un point
        // d'injection sur la page d'accueil. textContent ecrit du texte, et
        // rien d'autre, quoi qu'il contienne.
        const visuel = document.createElement("img");
        visuel.src = a.image;
        visuel.alt = a.alt;
        visuel.loading = "lazy";
        visuel.decoding = "async";
        lien.appendChild(visuel);
        const bloc = document.createElement("div");
        bloc.className = "banner-text";
        if (a.title) {
          const titre = document.createElement("strong");
          titre.textContent = a.title;
          bloc.appendChild(titre);
        }
        if (a.text) {
          const texte = document.createElement("span");
          texte.textContent = a.text;
          bloc.appendChild(texte);
        }
        lien.appendChild(bloc);
        piste.appendChild(lien);
        if (puces) {
          const puce = document.createElement("button");
          puce.type = "button";
          puce.setAttribute("role", "tab");
          puce.setAttribute("aria-label", `Annonce ${i + 1}`);
          puce.addEventListener("click", () => montrer(i, true));
          puces.appendChild(puce);
        }
      });

      let courante = 0;
      let minuteur = null;
      const montrer = (i, manuel) => {
        courante = (i + annonces.length) % annonces.length;
        piste.style.transform = `translateX(-${courante * 100}%)`;
        [...piste.children].forEach((el, k) => {
          el.toggleAttribute("aria-hidden", k !== courante);
          el.tabIndex = k === courante ? 0 : -1;
        });
        if (puces) [...puces.children].forEach((p, k) => p.setAttribute("aria-selected", String(k === courante)));
        if (manuel) relancer();
      };
      const relancer = () => {
        clearInterval(minuteur);
        const pas = Number(config.bannerIntervalMs ?? 6000);
        if (!sobre && pas > 0 && annonces.length > 1) {
          minuteur = setInterval(() => montrer(courante + 1), pas);
        }
      };
      banniereHote.querySelector(".banner-prev")?.addEventListener("click", () => montrer(courante - 1, true));
      banniereHote.querySelector(".banner-next")?.addEventListener("click", () => montrer(courante + 1, true));
      banniereHote.addEventListener("mouseenter", () => clearInterval(minuteur));
      banniereHote.addEventListener("mouseleave", relancer);
      banniereHote.addEventListener("focusin", () => clearInterval(minuteur));
      banniereHote.addEventListener("focusout", relancer);
      montrer(0);
      relancer();
    }
  };

  /* BANNIERES : LA BASE D'ABORD, LE FICHIER EN SECOURS (16/11/2026).

     Elles sont desormais pilotees depuis RIDER CONSOLE. Trois precautions :

     1. LA SECTION EST SOUS LA LIGNE DE FLOTTAISON. On attend donc la reponse
        AVANT de dessiner, plutot que de dessiner deux fois : un carrousel qui
        se reconstruit sous les yeux du visiteur est pire qu'un carrousel qui
        arrive 200 ms plus tard.
     2. UN DELAI COURT, puis on se rabat sur la liste du fichier. Le site ne
        doit jamais dependre de la disponibilite de l'API pour s'afficher.
     3. LES ADRESSES D'IMAGES SONT RELATIVES A L'API, pas au site : elles sont
        resolues contre l'origine du point d'entree. */
  const chargerBannieres = async () => {
    if (!banniereHote) return;
    const point = config.apiEndpoints?.siteBanners;
    if (!point) { rendreBannieres(config.banners); return; }
    try {
      const abandon = new AbortController();
      const minuteur = setTimeout(() => abandon.abort(), 2500);
      const reponse = await fetch(point, { signal: abandon.signal });
      clearTimeout(minuteur);
      if (!reponse.ok) throw new Error(String(reponse.status));
      const corps = await reponse.json();
      const liste = Array.isArray(corps.banners) ? corps.banners : [];
      // Reponse vide = decision editoriale (aucune banniere en ligne), pas une
      // panne : on n'affiche pas les anciennes bannieres du fichier a la place.
      rendreBannieres(liste.map(b => ({
        image: new URL(b.image, point).href,
        alt: b.alt,
        title: b.title,
        text: b.text,
        href: b.href || ""
      })));
    } catch (_) {
      rendreBannieres(config.banners);
    }
  };
  chargerBannieres();

  /* OFFRES D'EMPLOI RIDER (onglet Jobs, 16/11/2026).

     Les offres sont redigees dans RIDER CONSOLE ; cette page les lit. Quatre
     regles tenues ici :

     1. TOUT EST ECRIT EN textContent. Le texte vient d'une API : l'injecter
        en HTML ferait de chaque intitule de poste un point d'injection.
     2. AUCUNE OFFRE N'EST UN ETAT NORMAL, pas une panne : on le dit, avec un
        contact. Un cadre vide laisserait croire a un bug.
     3. L'API INJOIGNABLE SE DIT AUTREMENT, avec une adresse ou ecrire. Les
        deux cas ne se confondent pas : l'un est une decision, l'autre un
        incident.
     4. POSTULER PRE-REMPLIT LA REFERENCE et amene au formulaire. Sans elle,
        l'equipe recoit des candidatures sans savoir a quel poste. */
  const jobsHote = document.querySelector("[data-rider-jobs]");
  if (jobsHote) {
    const champRef = document.querySelector("[data-job-ref]");
    const posteChoisi = document.querySelector("[data-job-chosen]");
    const formulaire = document.querySelector('[data-rider-form="jobApplication"]');

    const choisir = (offre) => {
      if (champRef) champRef.value = offre.reference;
      if (posteChoisi) {
        posteChoisi.textContent = `${offre.title} — ${offre.reference}`;
        posteChoisi.hidden = false;
      }
      formulaire?.scrollIntoView({ behavior: "smooth", block: "start" });
      formulaire?.querySelector("input, textarea, select")?.focus({ preventScroll: true });
    };

    const paragraphes = (parent, texte) => {
      String(texte || "").split(/\n+/).map(t => t.trim()).filter(Boolean).forEach(t => {
        const p = document.createElement("p");
        p.textContent = t;
        parent.appendChild(p);
      });
    };

    const message = (texte, lien) => {
      jobsHote.replaceChildren();
      const bloc = document.createElement("p");
      bloc.className = "jobs-empty";
      bloc.textContent = texte;
      if (lien) {
        bloc.appendChild(document.createTextNode(" "));
        const a = document.createElement("a");
        a.href = `mailto:${lien}`;
        a.textContent = lien;
        bloc.appendChild(a);
      }
      jobsHote.appendChild(bloc);
    };

    const rendreOffres = (offres) => {
      jobsHote.replaceChildren();
      offres.forEach(o => {
        const carte = document.createElement("article");
        carte.className = "job-card";
        carte.id = `offre-${o.reference}`;

        const titre = document.createElement("h3");
        titre.textContent = o.title;
        carte.appendChild(titre);

        const meta = document.createElement("div");
        meta.className = "job-meta";
        [o.contract_label, o.location, o.department_label, o.salary_text]
          .filter(Boolean)
          .forEach(v => {
            const puce = document.createElement("span");
            puce.className = "pill";
            puce.textContent = v;
            meta.appendChild(puce);
          });
        carte.appendChild(meta);

        if (o.closes_at) {
          const d = new Date(o.closes_at);
          if (!Number.isNaN(d.getTime())) {
            const note = document.createElement("p");
            note.className = "job-close";
            note.textContent = `Candidatures ouvertes jusqu’au ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(d)}.`;
            carte.appendChild(note);
          }
        }

        const corps = document.createElement("div");
        corps.className = "job-body";
        paragraphes(corps, o.description);
        if (o.profile) {
          const h = document.createElement("h4");
          h.textContent = "Profil recherché";
          corps.appendChild(h);
          paragraphes(corps, o.profile);
        }
        if (o.conditions) {
          const h = document.createElement("h4");
          h.textContent = "Ce que RIDER propose";
          corps.appendChild(h);
          paragraphes(corps, o.conditions);
        }
        carte.appendChild(corps);

        const pied = document.createElement("div");
        pied.className = "job-actions";
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.className = "button";
        bouton.textContent = "Postuler à cette offre";
        bouton.addEventListener("click", () => choisir(o));
        pied.appendChild(bouton);
        const ref = document.createElement("span");
        ref.className = "job-ref";
        ref.textContent = `Référence ${o.reference}`;
        pied.appendChild(ref);
        carte.appendChild(pied);

        jobsHote.appendChild(carte);
      });

      // Lien direct vers une offre (partage WhatsApp) : on la pre-selectionne.
      const demandee = new URLSearchParams(window.location.search).get("ref");
      const cible = demandee && offres.find(o => o.reference === demandee.toUpperCase());
      if (cible) {
        document.getElementById(`offre-${cible.reference}`)?.scrollIntoView({ block: "start" });
        choisir(cible);
      }
    };

    (async () => {
      const point = config.apiEndpoints?.jobOffers;
      if (!point) { message("Les offres ne sont pas disponibles pour le moment. Écrivez à", config.contactEmail || "contact@rider.ci"); return; }
      try {
        const abandon = new AbortController();
        const minuteur = setTimeout(() => abandon.abort(), 5000);
        const reponse = await fetch(point, { signal: abandon.signal });
        clearTimeout(minuteur);
        if (!reponse.ok) throw new Error(String(reponse.status));
        const corps = await reponse.json();
        const offres = Array.isArray(corps.offers) ? corps.offers : [];
        if (!offres.length) {
          message("Aucun poste n’est ouvert en ce moment. Vous pouvez envoyer une candidature spontanée à", config.contactEmail || "contact@rider.ci");
          return;
        }
        rendreOffres(offres);
      } catch (_) {
        message("La liste des offres est momentanément indisponible. Écrivez à", config.contactEmail || "contact@rider.ci");
      }
    })();
  }

  /* LOGOS DES PARTENAIRES (page RIDER EATS). Meme regle : aucun logo
     configure -> la section disparait. On n'affiche jamais un bandeau
     « nos partenaires » vide, ni de faux logo pour meubler. */
  const partenairesHote = document.querySelector("[data-rider-partners]");
  if (partenairesHote) {
    const partenaires = Array.isArray(config.partners) ? config.partners.filter(p => p && p.logo && p.name) : [];
    if (!partenaires.length) {
      partenairesHote.remove();
    } else {
      const liste = partenairesHote.querySelector("[data-partners-list]") || partenairesHote;
      partenaires.forEach(p => {
        const el = p.href ? document.createElement("a") : document.createElement("div");
        el.className = "partner-logo";
        if (p.href) { el.href = p.href; el.target = "_blank"; el.rel = "noopener noreferrer"; }
        el.innerHTML = `<img src="${p.logo}" alt="${p.name}" loading="lazy" decoding="async"/>`;
        liste.appendChild(el);
      });
    }
  }

  /* EVENEMENTS PUBLIES ET COMPTE A REBOURS (15/11/2026).

     Les evenements viennent du serveur : ce que les organisateurs publient
     depuis RIDER BUSINESS apparait ici sans toucher au site.

     LE COMPTE A REBOURS SE CALE SUR L'HEURE DU SERVEUR, jamais sur celle du
     visiteur. Un telephone mal regle - c'est courant - afficherait sinon
     « dans 3 jours » pour un concert de ce soir, ou un evenement deja commence
     comme a venir. On mesure l'ECART une fois, puis on compte avec l'horloge
     locale corrigee de cet ecart.

     Si l'API ne repond pas, la section DISPARAIT au lieu d'afficher une
     erreur : un visiteur venu voir des concerts n'a que faire d'un incident
     technique, et une grille vide donnerait l'impression qu'il n'y a rien. */
  const sectionEvenements = document.querySelector("[data-rider-events]");
  if (sectionEvenements) {
    const grille = sectionEvenements.querySelector("[data-events-grid]");
    const intro = sectionEvenements.querySelector("[data-events-intro]");
    const point = config.apiEndpoints?.ticketEvents;
    let ecartMs = 0;

    const deuxChiffres = n => String(n).padStart(2, "0");
    const restant = (iso) => {
      const cible = new Date(iso).getTime();
      const maintenant = Date.now() + ecartMs;
      let delta = Math.floor((cible - maintenant) / 1000);
      if (delta <= 0) return null;
      const jours = Math.floor(delta / 86400); delta -= jours * 86400;
      const heures = Math.floor(delta / 3600); delta -= heures * 3600;
      const minutes = Math.floor(delta / 60);
      const secondes = delta - minutes * 60;
      return { jours, heures, minutes, secondes };
    };
    const texteRebours = (iso) => {
      const r = restant(iso);
      if (!r) return "C’est maintenant";
      if (r.jours >= 1) return `${r.jours} j ${deuxChiffres(r.heures)} h ${deuxChiffres(r.minutes)} min`;
      return `${deuxChiffres(r.heures)} h ${deuxChiffres(r.minutes)} min ${deuxChiffres(r.secondes)} s`;
    };
    const dateLisible = (iso) => new Date(iso).toLocaleString("fr-FR", {
      weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"
    });
    const prixLisible = (p) => (p === null || p === undefined)
      ? "" : `à partir de ${Math.round(p).toLocaleString("fr-FR")} FCFA`;
    const echappe = (t) => String(t ?? "").replace(/[&<>"']/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const afficher = (evenements, base) => {
      grille.innerHTML = "";
      evenements.forEach(ev => {
        const carte = document.createElement("article");
        carte.className = "event-card";
        const affiche = ev.poster_url
          ? `<img class="event-poster" src="${base}${ev.poster_url}" alt="Affiche : ${echappe(ev.title)}" loading="lazy" decoding="async"/>`
          : '<div class="event-poster event-poster-vide" aria-hidden="true"></div>';
        const lieu = [ev.venue_name, ev.city].filter(Boolean).map(echappe).join(" · ");
        carte.innerHTML = `${affiche}
          <div class="event-body">
            <span class="event-countdown" data-countdown="${ev.starts_at}">${texteRebours(ev.starts_at)}</span>
            <h3>${echappe(ev.title)}</h3>
            <p class="event-when">${ev.starts_at ? echappe(dateLisible(ev.starts_at)) : ""}</p>
            ${lieu ? `<p class="event-where">${lieu}</p>` : ""}
            ${ev.price_from !== null && ev.price_from !== undefined
              ? `<p class="event-price">${prixLisible(ev.price_from)}</p>` : ""}
            <a class="button button-secondary" href="applications.html">Acheter dans l’application</a>
          </div>`;
        grille.appendChild(carte);
      });
      // Une seule horloge pour toutes les cartes, plutot qu'un minuteur par
      // evenement : vingt minuteurs independants finissent par se decaler.
      setInterval(() => {
        grille.querySelectorAll("[data-countdown]").forEach(el => {
          el.textContent = texteRebours(el.dataset.countdown);
        });
      }, 1000);
    };

    (async () => {
      if (!point) { sectionEvenements.remove(); return; }
      try {
        const reponse = await fetch(point, { headers: { Accept: "application/json" } });
        if (!reponse.ok) throw new Error(String(reponse.status));
        const corps = await reponse.json();
        const evenements = Array.isArray(corps.events) ? corps.events : [];
        if (corps.server_time) ecartMs = new Date(corps.server_time).getTime() - Date.now();
        if (!evenements.length) {
          // Aucun evenement publie : on le DIT, au lieu d'une grille vide.
          grille.remove();
          intro.textContent = "Aucun événement n’est en vente pour le moment. Revenez bientôt.";
          return;
        }
        intro.textContent = evenements.length > 1
          ? `${evenements.length} événements à venir à Abidjan.`
          : "Un événement à venir à Abidjan.";
        afficher(evenements, new URL(point).origin);
      } catch (_) {
        sectionEvenements.remove();
      }
    })();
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

    /* La recherche cherchait la PHRASE entiere dans le texte de la question.
       « comment payer une livraison ? » ne correspondait donc a rien : cette
       suite de mots n'apparait nulle part. On cherche desormais MOT PAR MOT.

       Les mots de liaison sont ignores (presents partout, ils feraient
       correspondre n'importe quoi), ainsi que les mots de moins de 3 lettres. */
    const MOTS_VIDES = new Set(["comment", "pourquoi", "quand", "quel", "quelle", "quels", "quelles", "est",
      "sont", "pour", "avec", "dans", "une", "des", "les", "que", "qui", "quoi", "mon", "ton", "son", "mes",
      "vos", "nos", "par", "sur", "aux", "cette", "faire", "puis", "peux", "peut", "dois", "doit", "suis",
      "etre", "avoir", "vous", "nous", "tout", "tous", "plus", "pas", "sans", "chez", "elle", "ils", "faut",
      "veux", "veut", "savoir", "rider", "marche", "fonctionne", "existe", "besoin", "aide", "trouve"]);

    /* Un visiteur n'emploie pas le vocabulaire du site. Ces equivalences sont la
       pour que sa question trouve la reponse qui existe deja. */
    const SYNONYMES = {
      prix: ["tarif", "cout", "coute", "frais", "montant"],
      paiement: ["payer", "paye", "regler", "especes", "wave", "orange", "mtn", "moov", "momo"],
      livreur: ["coursier", "livraison", "livrer"],
      ios: ["iphone", "apple", "appstore"],
      android: ["apk", "telecharger", "telechargement", "installer", "installation", "playstore"],
      inscription: ["inscrire", "compte", "creer", "rejoindre", "candidature", "postuler"],
      billet: ["ticket", "tickets", "evenement", "concert", "entree"],
      commerce: ["restaurant", "boutique", "magasin", "marchand", "vendeur", "eats"],
      flotte: ["flottes", "partenaire", "partenaires"],
      suppression: ["supprimer", "effacer", "fermer"],
      zone: ["quartier", "quartiers", "commune", "abidjan", "disponible", "disponibilite"],
      remuneration: ["gain", "gains", "salaire", "revenu", "revenus", "gagner"]
    };
    /* Racine du mot, pour absorber les conjugaisons et les pluriels : sans
       elle, « je m'inscris » ne trouvait pas « s'inscrire », et
       « restaurateur » ne trouvait pas « restaurant ». Cinq lettres suffisent
       en francais et evitent les rapprochements abusifs des racines trop
       courtes. */
    const racine = mot => (mot.length > 5 ? mot.slice(0, 5) : mot);
    const etendre = mot => {
      const sorties = [mot];
      Object.entries(SYNONYMES).forEach(([cle, variantes]) => {
        if (cle === mot || variantes.includes(mot)) sorties.push(cle, ...variantes);
      });
      return sorties;
    };

    /* Texte indexe : la question ET la reponse ET les mots-cles de l'article.
       Chercher dans la seule question raterait une reponse qui contient
       justement le mot demande. */
    const indexes = new Map(faqItems.map(item => [item,
      normalize(`${item.textContent} ${item.dataset.faqKeywords || ""}`)]));

    // Ordre d'origine de la page, a restituer quand la recherche est vide : le
    // reclassement DEPLACE les articles, et sans cette memoire la page restait
    // melangee apres avoir efface la recherche - l'ordre choisi (voyageurs
    // d'abord, confidentialite plus loin) etait perdu pour de bon.
    const ordreInitial = [...faqItems];

    const motsDeLaRecherche = () => normalize(faqSearch.value)
      .split(/[^a-z0-9]+/)
      .filter(mot => mot.length >= 3 && !MOTS_VIDES.has(mot));

    /* Un SCORE, pas un simple oui/non : filtrer ne suffit pas. Les articles
       restaient dans l'ordre de la page, donc la reponse la plus pertinente
       pouvait arriver cinquieme - un visiteur lit la premiere et repart. */
    const motsCles = new Map(faqItems.map(item => [item, normalize(item.dataset.faqKeywords || "")]));
    const scoreDe = (item, mots) => {
      const texte = indexes.get(item) || "";
      const cles = motsCles.get(item) || "";
      return mots.reduce((total, mot) => {
        const variantes = etendre(mot).map(racine);
        if (variantes.some(v => cles.includes(v))) return total + 1.5;   // mot-cle : intention explicite
        if (variantes.some(v => texte.includes(v))) return total + 1;
        return total;
      }, 0);
    };
    const updateFaq = () => {
      const mots = motsDeLaRecherche();
      /* Les reponses qui couvrent TOUS les mots d'abord. A defaut, les trois
         meilleures seulement : tout afficher noyait la question posee sous des
         articles qui partagent un mot courant comme « livraison ». */
      const classees = mots.length === 0 ? [] : faqItems
        .map(item => ({ item, score: scoreDe(item, mots) }))
        .filter(c => c.score > 0)
        .sort((a, b) => b.score - a.score);
      const completes = classees.filter(c => c.score >= mots.length);
      const retenus = new Set((completes.length ? completes : classees.slice(0, 3)).map(c => c.item));
      const meilleurScore = classees.length ? classees[0].score : 0;
      let visibleCount = 0;
      faqItems.forEach(item => {
        const matchesCategory = selectedCategory === "all" || item.dataset.faqCategory === selectedCategory;
        const matchesQuery = mots.length === 0 || retenus.has(item);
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
      if (result) {
        result.textContent = visibleCount === 0 ? "Aucune réponse ne correspond."
          : `${visibleCount} réponse${visibleCount > 1 ? "s" : ""}`;
      }
      // Le formulaire « posez votre question » n'apparait que lorsqu'il sert
      // vraiment : une recherche saisie qui ne trouve rien.
      // Reordonner reellement les articles : le score ne sert a rien s'il ne
      // change pas ce que le visiteur lit en premier.
      const parent = ordreInitial[0].parentNode;
      if (classees.length) {
        classees.filter(c => retenus.has(c.item)).forEach(c => parent.appendChild(c.item));
      } else if (mots.length === 0) {
        ordreInitial.forEach(item => parent.appendChild(item));
      }
      /* Proposer de poser la question des que la meilleure reponse ne couvre
         pas la moitie des mots demandes : « quel est le prix d'une livraison »
         trouvait cinq articles dont aucun ne parle de prix, et le formulaire
         restait cache. Afficher des reponses approchantes sans offrir de
         demander, c'est renvoyer le visiteur chez lui. */
      const ask = document.querySelector("[data-faq-ask]");
      /* Seuil STRICT : il faut avoir trouve chaque mot demande. Un seuil a la
         moitie laissait passer « quel est le prix d'une livraison » - le mot
         « livraison » suffisait, le site affichait trois reponses sur les
         livreurs, aucune sur les prix, et ne proposait pas de demander. Mieux
         vaut offrir la question une fois de trop que renvoyer le visiteur
         avec une reponse a cote. */
      const approximatif = mots.length > 0 && meilleurScore < mots.length;
      if (ask) ask.hidden = !(mots.length > 0 && (visibleCount === 0 || approximatif));
      const repris = document.querySelector("[data-faq-ask-question]");
      if (repris && ask && !ask.hidden) {
        const current = repris.value.trim();
        const auto = repris.dataset.autofilled || "";
        const suggestion = faqSearch.value.trim();
        if ((!current || current === auto) && current !== suggestion) {
          repris.value = suggestion;
          repris.dataset.autofilled = repris.value.trim();
          repris.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
      if (empty) empty.hidden = visibleCount !== 0;
    };
    /* « Posez votre question » : la question part dans RIDER CONSOLE.

       Elle emprunte le point d'entree des demandes du site, avec le type
       SUPPORT : elle apparait donc dans la meme liste suivie, avec un statut
       et une notification, au lieu d'atterrir dans une boite mail que
       personne ne releve.

       Le nom et le numero sont demandes parce que le serveur les exige, et il
       les exige pour une bonne raison : une question a laquelle on ne peut pas
       repondre n'a aucune valeur pour l'equipe qui la recoit.

       Si l'envoi n'aboutit pas - service indisponible, reseau coupe, API pas
       encore deployee - la page ne laisse PAS le visiteur dans le vide : elle
       propose la meme question prete a envoyer par e-mail. */
    const askForm = document.querySelector("[data-faq-ask]");
    if (askForm) {
      const champQuestion = askForm.querySelector("[data-faq-ask-question]");
      const etat = askForm.querySelector("[data-faq-ask-status]");
      const envoi = askForm.querySelector('[type="submit"]');
      const adresse = config.supportEmail || "support@rider.ci";
      const point = config.apiEndpoints?.supportQuestion || config.leadsEndpoint;
      const valeur = nom => (askForm.querySelector(`[name="${nom}"]`)?.value || "").trim();
      const texteComplet = () => {
        const contact = [valeur("name"), valeur("phone"), valeur("email")].filter(Boolean).join(" · ");
        return contact ? `${valeur("message")}

Pour me répondre : ${contact}` : valeur("message");
      };
      const dire = (message, kind) => {
        if (!etat) return;
        etat.textContent = message;
        etat.dataset.state = kind || "";
      };
      const replier = () => {
        const sujet = encodeURIComponent("Question depuis le site RIDER");
        const corps = encodeURIComponent(texteComplet());
        dire(`L’envoi en ligne n’a pas abouti. Écrivez-nous à ${adresse} — votre question est prête, `
          + "le bouton « Copier la question » la met dans le presse-papiers.", "error");
        window.open(`mailto:${adresse}?subject=${sujet}&body=${corps}`, "_blank");
      };

      askForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (valeur("message").length < 10) {
          dire("Écrivez votre question en quelques mots de plus.", "error");
          champQuestion?.focus();
          return;
        }
        if (!askForm.checkValidity()) { askForm.reportValidity(); return; }
        const params = new URLSearchParams();
        params.set("kind", "SUPPORT");
        ["name", "phone", "email", "message", "consent", "website"].forEach(nom => {
          params.set(nom, valeur(nom));
        });
        const libelle = envoi ? envoi.textContent : "";
        if (envoi) { envoi.disabled = true; envoi.textContent = "Envoi…"; }
        dire("Envoi de votre question…", "pending");
        try {
          const reponse = await fetch(point, { method: "POST", body: params });
          let corps = {};
          try { corps = await reponse.json(); } catch (_) { corps = {}; }
          if (reponse.status === 201 || (reponse.ok && corps.ok)) {
            dire(`Question reçue${corps.reference ? ` (référence ${corps.reference})` : ""}. `
              + "L’équipe RIDER vous répond.", "success");
            askForm.reset();
          } else if (reponse.status === 429) {
            dire("Trop de demandes envoyées depuis votre connexion. Réessayez dans quelques minutes.", "error");
          } else if (reponse.status === 422 && corps.message) {
            dire(corps.message, "error");
          } else {
            replier();
          }
        } catch (_) {
          replier();
        } finally {
          if (envoi) { envoi.disabled = false; envoi.textContent = libelle; }
        }
      });

      askForm.querySelector("[data-faq-ask-copy]")?.addEventListener("click", async () => {
        if (!valeur("message")) { champQuestion?.focus(); return; }
        try {
          await navigator.clipboard.writeText(texteComplet());
          dire(`Question copiée. Collez-la dans un message à ${adresse}.`, "success");
        } catch (_) {
          champQuestion?.select();
          dire("Copie impossible sur cet appareil : la question est sélectionnée, copiez-la à la main.", "error");
        }
      });
    }

    faqSearch.addEventListener("input", updateFaq);
    filterButtons.forEach(button => button.addEventListener("click", () => {
      selectedCategory = button.dataset.faqFilter;
      filterButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      updateFaq();
    }));
    updateFaq();

    /* Les cartes de categorie et les liens « Voir les reponses » ciblent une
       question precise (#help-couriers, #help-business...). A l'arrivee, on
       ouvre sa reponse : sinon le visiteur atterrit sur un titre replie et le
       bouton ne tient pas sa promesse. */
    const ouvrirDepuisAncre = () => {
      if (!location.hash) return;
      let cible;
      try { cible = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (_) { return; }
      if (!cible || !cible.classList.contains("faq-item")) return;
      const bouton = cible.querySelector("button[aria-controls]");
      if (!bouton) return;
      bouton.setAttribute("aria-expanded", "true");
      const panneau = document.getElementById(bouton.getAttribute("aria-controls"));
      if (panneau) panneau.hidden = false;
    };
    window.addEventListener("hashchange", ouvrirDepuisAncre);
    ouvrirDepuisAncre();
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

  document.querySelectorAll("form").forEach(form => {
    if (form.querySelector("[data-progress]")) return;
    const required = [...form.querySelectorAll("input[required], select[required], textarea[required]")]
      .filter(field => field.type !== "hidden" && !field.closest(".hp-field, .faq-ask-trap"));
    if (!required.length) return;

    const groups = [];
    const radioGroups = new Map();
    required.forEach(field => {
      if (field.type === "radio") {
        if (!radioGroups.has(field.name)) {
          const group = required.filter(item => item.type === "radio" && item.name === field.name);
          radioGroups.set(field.name, group);
          groups.push(group);
        }
      } else {
        groups.push([field]);
      }

      const markerTarget = field.type === "radio"
        ? form.querySelector(".field-label")
        : field.type === "checkbox"
          ? field.closest("label")?.querySelector("span")
          : [...form.querySelectorAll("label[for]")].find(label => label.htmlFor === field.id);
      if (markerTarget && !markerTarget.querySelector(".required-mark")) {
        const marker = document.createElement("span");
        marker.className = "required-mark";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = " *";
        markerTarget.append(marker);
      }
    });

    const completion = document.createElement("div");
    completion.className = "form-completion";
    completion.innerHTML = `<div class="form-completion-heading"><span><span class="required-mark" aria-hidden="true">*</span> Champs obligatoires</span><strong data-completion-count></strong></div><div class="form-completion-track" role="progressbar" aria-label="Champs obligatoires complétés" aria-valuemin="0" aria-valuemax="${groups.length}" aria-valuenow="0"><span></span></div>`;
    const heading = form.querySelector("h2");
    const following = heading?.nextElementSibling;
    const introduction = form.querySelector(".form-notice")
      || (following?.matches("p:not([hidden])") ? following : heading);
    if (introduction) introduction.after(completion);
    else form.prepend(completion);

    const count = completion.querySelector("[data-completion-count]");
    const progress = completion.querySelector('[role="progressbar"]');
    const updateCompletion = () => {
      const completed = groups.filter(group => group[0].type === "radio"
        ? group.some(field => field.checked)
        : group.every(field => field.validity.valid)).length;
      const percent = Math.round(completed / groups.length * 100);
      count.textContent = `${completed} / ${groups.length}`;
      progress.setAttribute("aria-valuenow", String(completed));
      progress.setAttribute("aria-valuetext", `${completed} sur ${groups.length} champs obligatoires renseignés`);
      progress.style.setProperty("--completion", `${percent}%`);
      completion.dataset.complete = String(completed === groups.length);
    };

    const updateCounters = [];
    form.querySelectorAll("textarea[maxlength]").forEach((field, index) => {
      const counter = document.createElement("span");
      counter.className = "field-counter";
      counter.id = `form-counter-${form.id || form.dataset.riderForm || "faq"}-${index}`;
      const hintIds = new Set((field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean));
      hintIds.add(counter.id);
      field.setAttribute("aria-describedby", [...hintIds].join(" "));
      const updateCounter = () => { counter.textContent = `${field.value.length} / ${field.maxLength}`; };
      updateCounters.push(updateCounter);
      field.addEventListener("input", updateCounter);
      field.after(counter);
      updateCounter();
    });

    form.addEventListener("input", updateCompletion);
    form.addEventListener("change", updateCompletion);
    form.addEventListener("reset", () => window.setTimeout(() => {
      updateCompletion();
      updateCounters.forEach(update => update());
    }, 0));
    updateCompletion();
  });

  /* Numéros de téléphone : ne garder que les chiffres (10). Le maxlength HTML
     est volontairement un peu plus large pour laisser coller un numéro formaté
     avec espaces avant nettoyage, sans le tronquer. */
  document.querySelectorAll('input[type="tel"][inputmode="numeric"]').forEach(input => {
    const clean = () => {
      const digits = input.value.replace(/\D/g, "").slice(0, 10);
      if (input.value !== digits) input.value = digits;
    };
    input.addEventListener("input", clean);
    input.addEventListener("paste", () => setTimeout(clean, 0));
    input.addEventListener("blur", clean);
  });

  /* Formulaires de demande (26/10/2026) : envoyés au point de réception RIDER, champ « kind » selon le parcours.
     Requête simple (URLSearchParams) : aucun en-tête personnalisé, aucune donnée gardée dans le navigateur. */
  const formKinds = { courierSignup: "COURIER", merchantLead: "MERCHANT", fleetLead: "FLEET", organizerLead: "ORGANIZER",
    jobApplication: "JOB" };
  // job_ref : reference de l'offre postulee. Le serveur ne la garde que pour
  // une candidature (kind = JOB), jamais pour les autres demandes.
  const leadFields = ["name", "business", "email", "phone", "city", "neighborhood", "merchant_type", "fleet_size",
    "event_types", "job_ref", "message", "consent", "website"];
  document.querySelectorAll("[data-rider-form]").forEach(form => {
    const key = form.dataset.riderForm;
    const endpoint = config.apiEndpoints?.[key] || config.leadsEndpoint;
    const ready = Boolean(endpoint && formKinds[key] && config.apiContractsConfirmed?.[key] === true);
    const fieldset = form.querySelector("fieldset");
    const submit = form.querySelector('[type="submit"]');
    const status = form.querySelector("[data-form-status]");
    const label = submit ? submit.textContent : "";
    const say = (text, kind) => {
      if (!status) return;
      status.textContent = text;
      status.dataset.state = kind || "";
    };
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
      form.setAttribute("aria-busy", "true");
      say("Envoi de votre demande…", "pending");
      try {
        const response = await fetch(endpoint, { method: "POST", body: params });
        let body = {};
        try { body = await response.json(); } catch (_) { body = {}; }
        if (response.status === 201 || (response.ok && body.ok)) {
          say(`Merci ! Votre demande est bien enregistrée${body.reference ? ` (référence ${body.reference})` : ""}. L’équipe RIDER vous recontacte.`,
            "success");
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
        form.removeAttribute("aria-busy");
        if (submit) { submit.disabled = false; submit.textContent = label; }
      }
    });
  });

})();

/* ---------------------------------------------------------------------------
   Limites de saisie des formulaires (11/11/2026).
   Les attributs maxlength/pattern bloquent la longueur et la soumission, mais
   pas le COLLAGE de caracteres interdits : ce filtre nettoie a la frappe et au
   collage. Memes regles que les applications (rider_core/auth/auth_widgets.dart)
   et que le backend (app/auth/schemas.py).
--------------------------------------------------------------------------- */
(() => {
  const NAME_FORBIDDEN = /[^A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF'\u2019 -]/g;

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

/* ---------------------------------------------------------------------------
   PWA (09/12/2026) : hors-ligne et mises a jour.

   Le service worker (sw.js) garde une coquille du site en cache. Ici on ne
   fait que deux choses, sans jamais bloquer la page :
     * enregistrer le service worker ;
     * signaler une perte de reseau ou une nouvelle version, une seule fois
       par version, en laissant le visiteur choisir de recharger.
   L'installation reste accessible depuis la page Applications, sans invite
   automatique pendant la navigation.
--------------------------------------------------------------------------- */
(() => {
  const page = document.body.dataset.page || "";
  if (page === "admin") return;

  const canRegister =
    "serviceWorker" in navigator &&
    (location.protocol === "https:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1");

  const UPDATE_SEEN_KEY = "rider_pwa_update_seen_version";
  const seenUpdateVersion = () => {
    try {
      return window.localStorage.getItem(UPDATE_SEEN_KEY) ||
        window.sessionStorage.getItem(UPDATE_SEEN_KEY) || "";
    } catch (_) {
      try { return window.sessionStorage.getItem(UPDATE_SEEN_KEY) || ""; } catch (_) { return ""; }
    }
  };
  const rememberUpdateVersion = version => {
    let persistent = false;
    try {
      window.localStorage.setItem(UPDATE_SEEN_KEY, version);
      persistent = true;
    } catch (_) {}
    if (!persistent) {
      try { window.sessionStorage.setItem(UPDATE_SEEN_KEY, version); } catch (_) {}
    }
  };

  let toastEl = null;
  let toastTimer = 0;

  function buildToast() {
    if (toastEl) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "pwa-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    toastEl.hidden = true;
    toastEl.innerHTML = `
      <span class="pwa-toast-text"></span>
      <button class="pwa-toast-action" type="button" hidden></button>
      <button class="pwa-toast-close" type="button" aria-label="Fermer le message">×</button>`;
    const header = document.querySelector("[data-site-header]");
    if (header) header.insertAdjacentElement("afterend", toastEl);
    else document.body.appendChild(toastEl);
    toastEl.querySelector(".pwa-toast-close").addEventListener("click", hideToast);
    return toastEl;
  }

  function showToast(message, actionLabel, onAction, duration) {
    const el = buildToast();
    el.querySelector(".pwa-toast-text").textContent = message;
    const action = el.querySelector(".pwa-toast-action");
    if (actionLabel) {
      action.hidden = false;
      action.textContent = actionLabel;
      action.onclick = () => {
        hideToast();
        if (onAction) onAction();
      };
    } else {
      action.hidden = true;
      action.onclick = null;
    }
    el.classList.toggle("pwa-toast-banner", Boolean(actionLabel));
    el.hidden = false;
    window.clearTimeout(toastTimer);
    if (duration) toastTimer = window.setTimeout(hideToast, duration);
  }

  function hideToast() {
    window.clearTimeout(toastTimer);
    if (toastEl) toastEl.hidden = true;
  }

  /* Etat du reseau -------------------------------------------------------- */
  const offlineMessage = "Vous êtes hors ligne. Les pages déjà consultées restent disponibles.";
  if (!navigator.onLine) {
    showToast(offlineMessage, "", null, 0);
  }
  window.addEventListener("offline", () => {
    showToast(offlineMessage, "", null, 0);
  });
  window.addEventListener("online", () => {
    if (toastEl?.querySelector(".pwa-toast-text").textContent === offlineMessage) hideToast();
  });

  /* Service worker -------------------------------------------------------- */
  if (!canRegister) return;

  let updateRequested = false;
  let refreshing = false;
  let lastNotifiedVersion = "";

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!updateRequested || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  const getWorkerVersion = worker => new Promise(resolve => {
    const fallback = worker.scriptURL || "unknown";
    if (typeof MessageChannel !== "function") { resolve(fallback); return; }
    let channel;
    try { channel = new MessageChannel(); } catch (_) { resolve(fallback); return; }
    let settled = false;
    const finish = version => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      channel.port1.close();
      resolve(version);
    };
    const timeout = window.setTimeout(() => finish(fallback), 1000);
    channel.port1.onmessage = event => {
      finish(typeof event.data?.version === "string" ? event.data.version : fallback);
    };
    try {
      worker.postMessage({ type: "GET_VERSION" }, [channel.port2]);
    } catch (_) {
      finish(fallback);
    }
  });

  const notifyUpdate = async worker => {
    const version = await getWorkerVersion(worker);
    if (version === seenUpdateVersion() || version === lastNotifiedVersion) return;
    lastNotifiedVersion = version;
    rememberUpdateVersion(version);
    showToast(
      "Une nouvelle version de RIDER est disponible.",
      "Recharger",
      () => {
        updateRequested = true;
        if (worker) worker.postMessage({ type: "SKIP_WAITING" });
      },
      0
    );
  };

  const watchRegistration = registration => {
    if (registration.waiting) notifyUpdate(registration.waiting);

    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) {
          notifyUpdate(worker);
        }
      });
    });

    /* Verifier les mises a jour au retour sur l'onglet, au plus une fois par
       heure : le service worker se met ainsi a jour sans purger de cache. */
    let lastCheck = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastCheck < 60 * 60 * 1000) return;
      lastCheck = Date.now();
      registration.update().catch(error => {
        console.warn("Vérification de la mise à jour RIDER échouée :", error);
      });
    });
  };

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then(watchRegistration)
      .catch(error => {
        console.warn("Service worker RIDER non enregistré :", error);
      });
  });
})();
