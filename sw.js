const CACHE_NAME = 'u-quiz-app-v48-carga-liviana-ficha-jugadores';

const APP_FILES = [
  "./configuracion.html",
  "./index.html",
  "./modos.html",
  "./partidos.html",
  "./partidos.css",
  "./partidos.js",
  "./juego.html",
  "./racha.html",
  "./anuario.html",
  "./camisetas.html",
  "./manifest.webmanifest",

  "./assets/escudo-bulla.png",
  "./assets/marca-udechile.png",
  "./assets/fondo-hinchada-modos.webp",

  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./Datos/PARTIDOS.JS",
  "./Datos/ESTADIOS_CONFIRMADOS.JS",
  "./Datos/GOLEADORES_ALIASES.JS",

  "./escudos-clubes/curico-unido.png",
  "./escudos-clubes/deportes-antofagasta.png",
  "./escudos-clubes/deportes-concepcion.png",
  "./escudos-clubes/deportes-copiapo.png",
  "./escudos-clubes/deportes-iquique.png",
  "./escudos-clubes/deportes-limache.png",
  "./escudos-clubes/deportes-temuco.png",
  "./escudos-clubes/everton.png",
  "./escudos-clubes/huachipato.png",
  "./escudos-clubes/la-serena.png",
  "./escudos-clubes/magallanes.png",
  "./escudos-clubes/nublense.png",
  "./escudos-clubes/ohiggins.png",
  "./escudos-clubes/palestino.png",
  "./escudos-clubes/san-luis-de-quillota.png",
  "./escudos-clubes/santiago-wanderers.png",
  "./escudos-clubes/union-espanola.png",
  "./escudos-clubes/union-la-calera.png",
  "./escudos-clubes/universidad-catolica.png",
  "./escudos-clubes/universidad-de-chile.png",
  "./escudos-clubes/universidad-de-concepcion.png",
  "./escudos-clubes/racing-club.png",
  "./escudos-clubes/santiago-morning.png",
  "./escudos-clubes/vasco-da-gama.png",
  "./escudos-clubes/carabobo.png",
  "./escudos-clubes/san-lorenzo.png",
  "./escudos-clubes/general-velasquez.png",
  "./escudos-clubes/rangers.png",
  "./escudos-clubes/botafogo.png",
  "./escudos-clubes/corinthians.png",
  "./escudos-clubes/estudiantes-de-la-plata.png",
  "./escudos-clubes/internacional.png",
  "./escudos-clubes/lanus.png",
  "./escudos-clubes/independiente.png",
  "./escudos-clubes/melgar.png",
  "./escudos-clubes/cruzeiro.png",
  "./escudos-clubes/alianza-lima.png",
  "./escudos-clubes/colchagua.png",
  "./escudos-clubes/recoleta.png",
  "./escudos-clubes/guarani.png",
  "./escudos-clubes/audax-italiano.png",
  "./escudos-clubes/cobreloa.png",
  "./escudos-clubes/cobresal.png",
  "./escudos-clubes/chimbarongo.png",
  "./escudos-clubes/coquimbo-unido.png",
  "./escudos-clubes/fernandez-vial.png",
  "./escudos-clubes/melipilla.png",
  "./escudos-clubes/municipal-puente-alto.png",
  "./escudos-clubes/san-antonio-unido.png",
'./repasar.html', './rendimiento.html'
];

self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('u-quiz-app-') && key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(response => { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); return response; }).catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) {
      // Clone before handing the response back to the page. The cache write is
      // asynchronous and must not clone a body that the page already consumed.
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  })));
});






