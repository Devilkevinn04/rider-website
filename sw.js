/* =============================================================================
   RIDER — service worker de www.rider.ci (09/12/2026).

   Objectif : le site reste consultable quand le réseau manque, sans jamais
   servir une version périmée des pages ou des données.

     * coquille (HTML d'accueil, CSS, JS, icônes, page hors-ligne) : précachée ;
     * moteur 3D : téléchargé seulement à l'approche des parcours ;
     * pages visitées : réseau d'abord, puis cache, puis /offline.html ;
     * images et fichiers statiques : cache immédiat + mise à jour en arrière-plan ;
     * API (api.rider.ci) : réseau d'abord, cache de secours uniquement ;
     * APK : jamais mis en cache (binaires lourds, téléchargements ponctuels).

   Les images des pages vivent dans un cache média séparé et plafonné (60
   entrées) : la coquille précachée ne peut pas être évincée par leur volume.

   Le bloc CACHE_VERSION / PRECACHE est réécrit par deploy/estampiller.py :
   l'empreinte change dès que styles.css, app.js, site-config.js, parcours-3d.js,
   le moteur 3D ou un fichier de la coquille change, ce qui force la mise à jour
   du cache. Ne pas modifier ce bloc à la main.
   ============================================================================= */
"use strict";

const CACHE_PREFIX = "rider-pwa";
const OFFLINE_URL = "/offline.html";
const MAX_PAGES = 40;
const MAX_DATA = 40;
const MAX_MEDIA = 60;

/* ESTAMPILLE:DEBUT */
const CACHE_VERSION = "16ae784bfb";
const PRECACHE = [
  "/",
  "/404.html",
  "/50x.html",
  "/applications.html",
  "/avantages.html",
  "/commerces.html",
  "/conditions.html",
  "/confidentialite.html",
  "/connexion.html",
  "/faq.html",
  "/flottes.html",
  "/index.html",
  "/inscription.html",
  "/jobs.html",
  "/livreurs.html",
  "/offline.html",
  "/organisateurs.html",
  "/rider-tickets.html",
  "/suppression-compte.html",
  "/manifest.json",
  "/favicon.svg",
  "/assets/images/rider-logo.svg",
  "/assets/images/abidjan-courier-hero.webp",
  "/assets/icons/icon.svg",
  "/assets/icons/maskable.svg",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/icons/maskable-192.png",
  "/assets/icons/maskable-512.png",
  "/assets/icons/apple-touch-icon.png",
  "/assets/css/styles.css?v=4c5336a73a",
  "/assets/js/app.js?v=68741f7ae7",
  "/assets/js/site-config.js?v=e9e6997b81",
  "/assets/js/parcours-3d.js?v=7230b0a2fe"
];
/* ESTAMPILLE:FIN */

const STATIC_CACHE = `${CACHE_PREFIX}-static-${CACHE_VERSION}`;
const PAGES_CACHE = `${CACHE_PREFIX}-pages-${CACHE_VERSION}`;
const DATA_CACHE = `${CACHE_PREFIX}-data-${CACHE_VERSION}`;
const MEDIA_CACHE = `${CACHE_PREFIX}-media-${CACHE_VERSION}`;

/* Adresses de la coquille, en URL absolues : elles seules vivent dans le cache
   statique. Les autres fichiers (images des pages, par exemple) vont dans un
   cache media separe et plafonne, pour ne pas grossir sans fin. */
const PRECACHE_URLS = new Set(
  PRECACHE.map(url => new URL(url, self.location.origin).href)
);

const CACHEABLE_ASSET = /\.(?:css|js|mjs|json|webmanifest|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf)$/i;

/* --------------------------------------------------------------------------
   Installation : on précache la coquille. Un fichier absent ou une coupure
   réseau ne doit pas empêcher l'installation : chaque URL est traitée seule.
   -------------------------------------------------------------------------- */
self.addEventListener("install", event => {
  event.waitUntil(precache());
});

async function precache() {
  const cache = await caches.open(STATIC_CACHE);
  await Promise.all(
    PRECACHE.map(async url => {
      try {
        const response = await fetch(new Request(url, { cache: "reload" }));
        if (response && (response.ok || response.type === "opaque")) {
          await cache.put(url, response);
        }
      } catch (_) {
        /* Une ressource manquante ne bloque pas le reste de la coquille. */
      }
    })
  );
}

/* --------------------------------------------------------------------------
   Activation : on supprime les anciennes versions du cache, puis on prend la
   main sur les pages déjà ouvertes (sans rechargement : l'utilisateur choisit).
   -------------------------------------------------------------------------- */
self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC_CACHE, PAGES_CACHE, DATA_CACHE, MEDIA_CACHE]);
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(key => key.startsWith(CACHE_PREFIX) && !keep.has(key))
          .map(key => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

/* --------------------------------------------------------------------------
   Mise à jour pilotée par la page : app.js affiche « Nouvelle version » et
   envoie SKIP_WAITING quand le visiteur choisit de recharger.
   -------------------------------------------------------------------------- */
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (event.data && event.data.type === "GET_VERSION" && event.ports[0]) {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }
});

/* --------------------------------------------------------------------------
   Routage des requêtes.
   -------------------------------------------------------------------------- */
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  /* Les APK ne sont jamais mis en cache : ce sont des binaires de plusieurs
     dizaines de Mo, téléchargés une fois, et le cache grossirait sans fin. */
  if (url.pathname.startsWith("/apk/") || url.pathname === "/sw.js") return;

  /* API : on ne sert jamais une réponse périmée en priorité. Le réseau passe
     d'abord ; le cache ne sert qu'en secours hors ligne. */
  if (url.origin === "https://api.rider.ci" || url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  /* Le service worker ne s'occupe que de son propre domaine. */
  if (url.origin !== self.location.origin) return;

  /* Navigation : réseau d'abord (5 s), puis page en cache, puis hors-ligne. */
  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(request));
    return;
  }

  /* Fichiers statiques : réponse immédiate depuis le cache, rafraîchissement
     en arrière-plan pour la prochaine visite. La coquille reste dans le cache
     statique ; tout le reste (images des pages) va dans un cache média
     plafonné, pour ne pas accumuler des dizaines de Mo sans limite. */
  if (CACHEABLE_ASSET.test(url.pathname)) {
    const cacheName = PRECACHE_URLS.has(url.href) ? STATIC_CACHE : MEDIA_CACHE;
    event.respondWith(staleWhileRevalidate(event, request, cacheName));
  }
});

async function handleNavigation(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await withTimeout(fetch(request), 5000);
    if (response && response.ok) {
      await cache.put(request, response.clone());
      await trimCache(PAGES_CACHE, MAX_PAGES);
    }
    return response;
  } catch (_) {
    const cached =
      (await cache.match(request, { ignoreSearch: true })) ||
      (await caches.match(request, { ignoreSearch: true }));
    if (cached) return cached;
    return (
      (await caches.match(OFFLINE_URL)) ||
      new Response("<h1>Hors ligne</h1><p>RIDER est momentanément indisponible.</p>", {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8" }
      })
    );
  }
}

async function staleWhileRevalidate(event, request, cacheName) {
  /* Le rafraîchissement démarre tout de suite et la durée de vie de
     l'événement est étendue immédiatement : même si la réponse en cache part
     aussitôt, la mise à jour en arrière-plan peut se terminer. */
  const network = fetch(request)
    .then(async response => {
      if (response && response.ok) {
        try {
          const cache = await caches.open(cacheName);
          await cache.put(request, response.clone());
          if (cacheName === MEDIA_CACHE) await trimCache(MEDIA_CACHE, MAX_MEDIA);
        } catch (_) {
          /* Quota plein ou cache indisponible : la réponse réseau reste servie. */
        }
      }
      return response;
    })
    .catch(() => null);
  event.waitUntil(network);

  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await network;
  if (response) return response;
  return new Response("", { status: 504, statusText: "Offline" });
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await withTimeout(fetch(request), 6000);
    if (response && response.ok) {
      await cache.put(request, response.clone());
      await trimCache(cacheName, MAX_DATA);
    }
    return response;
  } catch (_) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    return new Response(JSON.stringify({ error: "offline" }), {
      status: 503,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, keys.length - maxEntries).map(key => cache.delete(key)));
}

function withTimeout(promise, milliseconds) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), milliseconds);
    promise.then(
      value => {
        clearTimeout(timer);
        resolve(value);
      },
      error => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}
