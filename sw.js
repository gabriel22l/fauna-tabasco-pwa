/* ==========================================================
   sw.js — Service worker de Fauna de Tabasco.
   Guarda la app en caché para que funcione sin conexión.
   Todas las rutas son relativas.
   ========================================================== */

const APP_VERSION = '1.01';
const CACHE = 'fauna-tabasco-v' + APP_VERSION;

const ARCHIVOS = [
  './',
  './index.html',
  './aprende.html',
  './juega.html',
  './juego-guardianes.html',
  './juego-quien-soy.html',
  './juego-memorama.html',
  './examen.html',
  './manifest.json',
  './css/base.css',
  './css/components.css',
  './css/pages.css',
  './js/utils/dom.js',
  './js/utils/pwa.js',
  './js/utils/navbar.js',
  './js/utils/shuffle.js',
  './js/utils/audio.js',
  './js/utils/images.js',
  './js/model/data.js',
  './js/model/db.js',
  './js/model/exam-logic.js',
  './js/viewmodel/catalog-vm.js',
  './js/viewmodel/exam-vm.js',
  './js/view/catalog-view.js',
  './js/view/exam-view.js',
  './js/listeners/catalog-listeners.js',
  './js/listeners/exam-listeners.js',
  './js/pages/inicio.js',
  './js/pages/catalogo.js',
  './js/pages/juega.js',
  './js/pages/examen.js',
  './js/games/guardianes.js',
  './js/games/quien-soy.js',
  './js/games/memorama.js'
];

const RECURSOS = [
  './img/icons/icon-192.png',
  './img/icons/icon-512.png',
  './img/animales/nutria-de-rio.jpg',
  './img/animales/manati.jpg',
  './img/animales/cocodrilo-americano.jpg',
  './img/animales/cocodrilo-de-pantano.jpg',
  './img/animales/jaguar.jpg',
  './img/animales/ocelote.jpg',
  './img/animales/mono-saraguato.jpg',
  './img/animales/mono-arana.jpg',
  './audio/acierto.wav',
  './audio/error.wav',
  './audio/victoria.wav',
  './audio/ficha.wav'
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        await Promise.all(
          ARCHIVOS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
        );
        await Promise.allSettled(
          RECURSOS.map((url) => cache.add(new Request(url, { cache: 'reload' })))
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) =>
        Promise.all(
          nombres
            .filter((nombre) => nombre.startsWith('fauna-tabasco-v') && nombre !== CACHE)
            .map((nombre) => caches.delete(nombre))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function responderRango(peticion, respuesta) {
  const datos = await respuesta.arrayBuffer();
  const total = datos.byteLength;
  const coincidencia = /bytes=(\d*)-(\d*)/.exec(peticion.headers.get('range')) || [];
  const [, desde, hasta] = coincidencia;

  let inicio = desde ? Number(desde) : 0;
  let fin = hasta ? Number(hasta) : total - 1;
  if (!desde && hasta) {
    inicio = Math.max(0, total - Number(hasta));
    fin = total - 1;
  }
  fin = Math.min(fin, total - 1);

  return new Response(datos.slice(inicio, fin + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': respuesta.headers.get('Content-Type') || 'audio/wav',
      'Content-Range': `bytes ${inicio}-${fin}/${total}`,
      'Content-Length': String(fin - inicio + 1)
    }
  });
}

self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET' || new URL(peticion.url).origin !== self.location.origin) return;

  evento.respondWith(
    caches.match(peticion, { cacheName: CACHE, ignoreSearch: true }).then((guardado) => {
      if (!guardado) return fetch(peticion);
      return peticion.headers.has('range')
        ? responderRango(peticion, guardado)
        : guardado;
    })
  );
});
