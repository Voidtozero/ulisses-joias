// Gera o site estático em docs/ (GitHub Pages publica direto dessa pasta).
import fs from 'node:fs';
import path from 'node:path';
import cfg from './config.js';
import * as v from './views.js';

const OUT = 'docs';
const produtos = JSON.parse(fs.readFileSync('data/produtos.json', 'utf8'));
const ativos = produtos.filter((p) => p.ativo);
const escrever = (arquivo, conteudo) => {
  fs.mkdirSync(path.dirname(path.join(OUT, arquivo)), { recursive: true });
  fs.writeFileSync(path.join(OUT, arquivo), String(conteudo));
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('public', path.join(OUT, 'static'), { recursive: true });
fs.copyFileSync('lib/shop.js', path.join(OUT, 'static/shop.js'));
escrever('static/produtos.json', JSON.stringify(produtos));
escrever('.nojekyll', '');

escrever('index.html', v.home(cfg, produtos));
escrever('catalogo/index.html', v.catalogo(cfg, produtos));
for (const p of ativos) {
  const rel = ativos.filter((x) => x.categoria === p.categoria && x.id !== p.id).slice(0, 4);
  escrever(`produto/${p.slug}/index.html`, v.produto(cfg, p, rel));
}
escrever('sobre/index.html', v.sobre(cfg));
escrever('contato/index.html', v.contato(cfg));
escrever('carrinho/index.html', v.carrinho(cfg));
escrever('pedido/index.html', v.pedido(cfg));
escrever('painel/index.html', v.painel(cfg));
escrever('404.html', v.erro(cfg));

const urls = ['/', '/catalogo/', '/sobre/', '/contato/', ...ativos.map((p) => `/produto/${p.slug}/`)];
escrever('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${cfg.siteUrl}${u}</loc></url>`).join('')}</urlset>\n`);
escrever('robots.txt', `User-agent: *\nDisallow: ${cfg.base}/painel/\nDisallow: ${cfg.base}/carrinho/\nDisallow: ${cfg.base}/pedido/\nSitemap: ${cfg.siteUrl}/sitemap.xml\n`);

console.log(`docs/ gerado: ${ativos.length} produtos, base "${cfg.base || '/'}"`);
