// Service worker. As páginas fixas vêm do cache (abrem na hora e sem conexão) e se atualizam em segundo plano;
// os dados e as páginas de subpastas (vereador/, materia/, projetos/…) vêm da rede, com o cache como reserva.
// 252889f7 é trocada no build por um resumo do conteúdo de web/: mudou um arquivo, muda o cache.
const SHELL = "shell-252889f7";
const DATA = "data-v1";
const FILES = ["./", "index.html", "vereadores.html", "bairros.html", "sobre.html", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  ...["pagina.css", "pagina.js", "feed.js", "lista.js"].map(f => `${f}?v=252889f7`)];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(
    ks.filter(k => ![SHELL, DATA].includes(k)).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

// pergunta sempre ao servidor: o cache HTTP do navegador guarda cada arquivo por alguns minutos e devolveria o antigo
// e um erro do servidor (5xx) vale como falta de conexão
const busca = pedido => fetch(pedido, {cache: "no-cache"}).then(r => r.status < 500 ? r : Promise.reject(r.status));
const guarda = (cache, chave, r) => {
  if (r.ok) { const copia = r.clone(); caches.open(cache).then(c => c.put(chave, copia)); }
  return r;
};

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const caminho = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (caminho.includes("/") || /\.(json|xml|csv|md)$/.test(caminho)) {
    e.respondWith(busca(e.request).then(r => guarda(DATA, url.pathname, r))
      .catch(async () => await caches.match(url.pathname) || Response.error()));
    return;
  }
  // página fixa: responde do cache e atualiza em segundo plano (vale na próxima abertura). Estilo e scripts trazem a
  // versão no endereço; sem conexão, uma página guardada antes da troca usa a versão que houver.
  e.respondWith((async () => {
    const hit = await (await caches.open(SHELL)).match(e.request, {ignoreSearch: e.request.mode === "navigate"});
    const rede = busca(e.request).then(r => guarda(SHELL, e.request, r));
    if (hit) { e.waitUntil(rede.catch(() => {})); return hit; }
    return rede.catch(async () => await caches.match(e.request, {ignoreSearch: true}) || Response.error());
  })());
});
