/* Funcionamento sem internet. Ao mudar arquivos do site, aumente a VERSAO. */
var VERSAO = 'advento-v2';
var ARQUIVOS = [
  './', 'index.html', 'estilo.css', 'app.js', 'dados/lucas.js', 'dados/dias.js',
  'img/escrituras-estrela.webp', 'img/coroa-advento.webp', 'img/icone-180.png', 'manifest.webmanifest'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.filter(function (n) { return n !== VERSAO; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var fonte = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonte) return;

  if (fonte || /\.(webp|png)$/.test(url.pathname)) {
    // Imagens e fontes: usa a cópia guardada; se não houver, baixa e guarda.
    e.respondWith(caches.match(req).then(function (r) {
      return r || fetch(req).then(function (resp) {
        var copia = resp.clone();
        caches.open(VERSAO).then(function (c) { c.put(req, copia); });
        return resp;
      });
    }));
    return;
  }
  // Página, estilos, código e texto: tenta a versão mais nova; sem internet, usa a guardada.
  e.respondWith(fetch(req).then(function (resp) {
    var copia = resp.clone();
    caches.open(VERSAO).then(function (c) { c.put(req, copia); });
    return resp;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
