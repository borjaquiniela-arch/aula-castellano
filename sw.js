// Guarda el aula en el aparato: se abre al instante y funciona sin internet.
// Al publicar una versión nueva, cambia el número de CACHE.
const CACHE = 'aula-v3';
const CORE = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png'];
const IMGS = ["img/acueducto.jpg", "img/alhambra.jpg", "img/caminito.jpg", "img/ciudad.jpg", "img/guggenheim.jpg", "img/m_alcala.jpg", "img/m_carrasca.jpg", "img/m_feria.jpg", "img/m_molinos.jpg", "img/m_navajas.jpg", "img/m_queso.jpg", "img/m_ruidera.jpg", "img/m_villahermosa.jpg", "img/mezquita.jpg", "img/picos.jpg", "img/plaza.jpg", "img/prado.jpg", "img/sagrada.jpg", "img/santiago.jpg", "img/t_castells.jpg", "img/t_feria.jpg", "img/t_flamenco.jpg", "img/t_gigantes.jpg", "img/t_mascleta.jpg", "img/t_paella.jpg", "img/t_roscon.jpg", "img/t_sanjuan.jpg", "img/t_sol.jpg", "img/teide.jpg"];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
  // Las fotos se guardan después, poco a poco, sin retrasar la instalación.
  caches.open(CACHE).then(c => IMGS.forEach(u => c.add(u).catch(() => {})));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la copia guardada (rápido); a la vez busca la versión nueva para la próxima vez.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(saved => {
      const fresh = fetch(e.request).then(r => {
        if (r.ok && (sameOrigin || r.type === 'opaque' || e.request.url.includes('fonts.g'))) c.put(e.request, r.clone());
        return r;
      }).catch(() => saved || c.match('index.html'));
      return saved || fresh;
    }))
  );
});
