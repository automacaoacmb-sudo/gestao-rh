// Gestão RH - Acmb: tela guardada primeiro (abre na hora), atualização por trás.
const CACHE = 'gestao-rh-telas-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // chamadas ao servidor: direto
  const chave = u.origin + u.pathname; // assinar.html?f=... de qualquer fazenda usa a mesma tela guardada
  e.respondWith(caches.open(CACHE).then(cache => cache.match(chave).then(guardada => {
    const busca = fetch(e.request, { cache: 'no-cache' }).then(nova => {
      if (nova && nova.ok) {
        const c = nova.clone();
        nova.clone().text().then(txtNovo => (guardada ? guardada.clone().text() : Promise.resolve(null)).then(txtVelho => {
          cache.put(chave, c);
          if (guardada && txtVelho !== txtNovo && /\.html$|\/$/.test(u.pathname))
            self.clients.matchAll().then(cs => cs.forEach(cl => cl.postMessage('nova-versao')));
        }));
      }
      return nova;
    });
    if (guardada) { e.waitUntil(busca.catch(() => {})); return guardada; }
    return busca;
  })));
});
