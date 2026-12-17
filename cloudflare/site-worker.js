// MARCA-DE-VERSAO: site-worker-v2026-12-10a-www-redireciona
// Site vlsolutions.com.br na Cloudflare, com o mesmo comportamento de enderecos do GitHub Pages:
// arquivo existente sai como esta; /pasta/ abre /pasta/index.html; /pagina abre /pagina.html;
// /pasta (sem barra) redireciona para /pasta/. O resto e 404.
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    // www vira o dominio principal (o GitHub Pages fazia o mesmo).
    if (url.hostname === 'www.vlsolutions.com.br') {
      url.hostname = 'vlsolutions.com.br';
      return Response.redirect(url.toString(), 301);
    }
    const caminho = url.pathname;
    // Enderecos antigos que mudaram de nome: redirecionamento permanente (301).
    const MOVIDAS = {
      "/blog/como-entregamos-o-laudo-em-4-horas.html": "/blog/do-registro-em-campo-ao-laudo.html",
    };
    if (MOVIDAS[caminho]) {
      url.pathname = MOVIDAS[caminho];
      return Response.redirect(url.toString(), 301);
    }
    const buscar = (p) => env.ASSETS.fetch(new Request(new URL(p + url.search, url), req));
    if (caminho.endsWith('/')) {
      const r = await buscar(caminho + 'index.html');
      if (r.status !== 404) return r;
    } else if (/\.[a-z0-9]+$/i.test(caminho)) {
      // Arquivo com extensao: entrega como esta (o worker roda antes dos arquivos por causa do www).
      const r = await buscar(caminho);
      if (r.status !== 404) return r;
    } else {
      const r = await buscar(caminho + '.html');
      if (r.status !== 404) return r;
      const idx = await buscar(caminho + '/index.html');
      if (idx.status !== 404) {
        url.pathname = caminho + '/';
        return Response.redirect(url.toString(), 301);
      }
    }
    return new Response('Página não encontrada', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};
