import { CATEGORIAS, brl, FRETE_GRATIS_ACIMA } from './lib/shop.js';

// Template seguro: tudo que é interpolado é escapado, a menos que venha de html`` ou raw().
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(s);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const render = (v) => (v == null || v === false ? '' : v instanceof Raw ? v.s : Array.isArray(v) ? v.map(render).join('') : esc(String(v)));
export const html = (str, ...vals) => raw(str.reduce((o, s, i) => o + render(vals[i - 1]) + s));

const V = Date.now().toString(36); // quebra cache de css/js a cada deploy
const ld = (obj) => raw(`<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`);
const wa = (cfg, texto) => `https://wa.me/${cfg.loja.whatsapp}?text=${encodeURIComponent(texto)}`;
const abs = (cfg, u) => (u.startsWith('http') ? u : `${cfg.siteUrl}/${u}`);

const icone = {
  sacola: raw('<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'),
  menu: raw('<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'),
  whats: raw('<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'),
};

export function layout(cfg, { titulo, descricao = cfg.descricao, caminho = '/', corpo, imagem = 'static/img/colar-ouro.svg', extra, noindex, script }) {
  const tituloFinal = titulo ? `${titulo} · Ulisses Joias` : 'Ulisses Joias · Joias em ouro 18k e prata 925';
  return html`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<base href="${cfg.base}/">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tituloFinal}</title>
<meta name="description" content="${descricao}">
${noindex ? raw('<meta name="robots" content="noindex">') : html`<link rel="canonical" href="${cfg.siteUrl + caminho}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ulisses Joias">
<meta property="og:title" content="${tituloFinal}">
<meta property="og:description" content="${descricao}">
<meta property="og:image" content="${abs(cfg, imagem)}">
<meta name="theme-color" content="#faf7f2">
<link rel="icon" href="static/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="static/style.css?v=${V}">
<link rel="modulepreload" href="static/shop.js">
<script type="module" src="static/${script ?? 'app'}.js?v=${V}"></script>
${extra}
</head>
<body>
<a class="pular" href="${caminho.slice(1)}#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="topo-in">
    <a class="marca" href="./">Ulisses <span>Joias</span></a>
    <nav class="nav" id="nav" aria-label="Principal">
      <a href="catalogo/">Catálogo</a>
      ${Object.entries(CATEGORIAS).map(([k, v]) => html`<a class="so-celular" href="catalogo/?categoria=${k}">${v}</a>`)}
      <a href="sobre/">Sobre</a>
      <a href="contato/">Contato</a>
    </nav>
    <div class="topo-acoes">
      <a class="icone-btn" href="carrinho/" aria-label="Carrinho">${icone.sacola}<span class="contador" data-contador hidden>0</span></a>
      <button class="icone-btn menu-btn" type="button" aria-controls="nav" aria-expanded="false" aria-label="Abrir menu" data-menu>${icone.menu}</button>
    </div>
  </div>
</header>
<main id="conteudo">${corpo}</main>
<footer class="rodape">
  <div class="rodape-in">
    <div>
      <p class="marca">Ulisses <span>Joias</span></p>
      <p class="suave">Joias em ouro 18k e prata 925, com garantia e certificado.</p>
    </div>
    <div>
      <p class="rodape-titulo">Loja</p>
      <a href="catalogo/">Catálogo</a><a href="sobre/">Sobre a marca</a><a href="contato/">Contato</a>
    </div>
    <div>
      <p class="rodape-titulo">Fale com a gente</p>
      <a href="${wa(cfg, 'Olá! Vim pelo site da Ulisses Joias.')}" rel="noopener">WhatsApp</a>
      <a href="https://instagram.com/${cfg.loja.instagram}" rel="noopener">Instagram</a>
      <a href="mailto:${cfg.loja.email}">${cfg.loja.email}</a>
    </div>
    <div>
      <p class="rodape-titulo">Pagamento</p>
      <p class="suave">Pix, cartão de crédito e boleto, processados com segurança pelo Asaas.</p>
    </div>
  </div>
  <p class="rodape-fim">© ${new Date().getFullYear()} Ulisses Joias</p>
</footer>
<div class="toast" role="status" aria-live="polite" data-toast></div>
</body>
</html>`;
}

const img = (src, alt, { eager, classe } = {}) =>
  html`<img src="${src}" alt="${alt}" width="800" height="800" ${eager ? raw('fetchpriority="high"') : raw('loading="lazy"')} decoding="async"${classe ? html` class="${classe}"` : ''}>`;

const card = (p) => html`<article class="card" data-categoria="${p.categoria}" data-material="${p.material}" data-preco="${p.preco}" data-novo="${p.lancamento ? 1 : 0}">
  <a href="produto/${p.slug}/">
    <div class="card-img">${img(p.imagens[0], p.nome)}</div>
    <h3>${p.nome}</h3>
    <p class="suave">${p.material}</p>
    <p class="preco">${brl(p.preco)}</p>
  </a>
</article>`;

const grade = (lista) => html`<div class="grade">${lista.map(card)}</div>`;

export function home(cfg, produtos) {
  const ativos = produtos.filter((p) => p.ativo);
  const novos = ativos.filter((p) => p.lancamento).slice(0, 4);
  const destaques = ativos.filter((p) => p.destaque).slice(0, 4);
  const capa = destaques[0] ?? ativos[0];
  const imgCategoria = (k) => ativos.find((p) => p.categoria === k)?.imagens[0] ?? 'static/img/anel-ouro.svg';
  return layout(cfg, {
    caminho: '/',
    extra: ld({
      '@context': 'https://schema.org', '@type': 'JewelryStore', name: 'Ulisses Joias', url: cfg.siteUrl,
      email: cfg.loja.email, telephone: '+' + cfg.loja.whatsapp, sameAs: [`https://instagram.com/${cfg.loja.instagram}`],
    }),
    corpo: html`
<section class="hero">
  <div class="hero-texto entrada">
    <h1>Joias feitas para atravessar gerações</h1>
    <p>Ouro 18k e prata 925 com acabamento à mão, certificado de autenticidade e garantia.</p>
    <div class="acoes"><a class="btn" href="catalogo/">Ver coleção</a><a class="btn btn-claro" href="catalogo/?ordem=novidades">Lançamentos</a></div>
  </div>
  ${capa ? html`<a class="hero-img entrada entrada-2" href="produto/${capa.slug}">${img(capa.imagens[0], capa.nome, { eager: true })}</a>` : ''}
</section>

<section class="secao">
  <h2>Categorias</h2>
  <div class="categorias">
    ${Object.entries(CATEGORIAS).map(([k, v]) => html`<a class="categoria revelar" href="catalogo/?categoria=${k}">${img(imgCategoria(k), '')}<span>${v}</span></a>`)}
  </div>
</section>

${novos.length ? html`<section class="secao"><div class="secao-topo"><h2>Lançamentos</h2><a href="catalogo/?ordem=novidades">Ver todos</a></div>${grade(novos)}</section>` : ''}

<section class="diferenciais">
  <div><h3>Ouro 18k certificado</h3><p>Toda peça acompanha certificado de autenticidade.</p></div>
  <div><h3>Garantia de 1 ano</h3><p>Cobrimos defeitos de fabricação sem burocracia.</p></div>
  <div><h3>Frete grátis</h3><p>Em compras acima de ${brl(FRETE_GRATIS_ACIMA)}, para todo o Brasil.</p></div>
  <div><h3>Pix, cartão ou boleto</h3><p>Pagamento em ambiente seguro, com parcelamento no cartão.</p></div>
</section>

${destaques.length ? html`<section class="secao"><div class="secao-topo"><h2>Destaques</h2><a href="catalogo/">Ver catálogo</a></div>${grade(destaques)}</section>` : ''}
`,
  });
}

const ORDENS = { relevancia: 'Relevância', 'menor-preco': 'Menor preço', 'maior-preco': 'Maior preço', novidades: 'Novidades' };
const FAIXAS = [['', 'Qualquer preço'], [30000, 'Até R$ 300'], [80000, 'Até R$ 800'], [200000, 'Até R$ 2.000']]; // array: objeto poria as chaves numéricas antes de ''

// Página estática com todas as peças; static/app.js aplica categoria/filtros/ordem lendo a URL.
export function catalogo(cfg, produtos) {
  const ativos = produtos.filter((p) => p.ativo);
  const materiais = [...new Set(ativos.map((p) => p.material))].sort();
  const opt = (valor, rotulo) => html`<option value="${valor}">${rotulo}</option>`;
  return layout(cfg, {
    titulo: 'Catálogo',
    descricao: 'Anéis, colares, brincos e pulseiras da Ulisses Joias em ouro 18k e prata 925. Compre online com Pix, cartão ou boleto.',
    caminho: '/catalogo/',
    corpo: html`
<section class="secao" data-catalogo>
  <h1 data-titulo>Catálogo</h1>
  <nav class="chips" aria-label="Categorias">
    <a href="catalogo/" data-cat="" aria-current="page">Todas</a>
    ${Object.entries(CATEGORIAS).map(([k, v]) => html`<a href="catalogo/?categoria=${k}" data-cat="${k}">${v}</a>`)}
  </nav>
  <form class="filtros" data-filtros>
    <label>Material<select name="material">${opt('', 'Todos')}${materiais.map((m) => opt(m, m))}</select></label>
    <label>Preço<select name="max">${FAIXAS.map(([v, r]) => opt(v, r))}</select></label>
    <label>Ordenar<select name="ordem">${Object.entries(ORDENS).map(([v, r]) => opt(v, r))}</select></label>
  </form>
  <p class="suave" data-contagem role="status">${ativos.length} peças</p>
  ${grade(ativos)}
  <div class="vazio" data-vazio hidden><p>Nenhuma peça com esses filtros.</p><a class="btn btn-claro" href="catalogo/">Limpar filtros</a></div>
</section>`,
  });
}

export function produto(cfg, p, relacionados) {
  const url = `${cfg.siteUrl}/produto/${p.slug}/`;
  return layout(cfg, {
    titulo: p.nome,
    descricao: `${p.nome} em ${p.material}. ${p.descricao}`.slice(0, 160),
    caminho: `/produto/${p.slug}/`,
    imagem: p.imagens[0],
    extra: ld({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nome, sku: p.id, description: p.descricao,
      material: p.material, image: p.imagens.map((i) => abs(cfg, i)), brand: { '@type': 'Brand', name: 'Ulisses Joias' },
      offers: { '@type': 'Offer', url, priceCurrency: 'BRL', price: (p.preco / 100).toFixed(2), availability: 'https://schema.org/InStock' },
    }),
    corpo: html`
<nav class="migalha secao" aria-label="Você está em"><a href="catalogo/">Catálogo</a> / <a href="catalogo/?categoria=${p.categoria}">${CATEGORIAS[p.categoria]}</a></nav>
<section class="produto">
  <div class="galeria">
    <button class="foto-principal" type="button" data-zoom aria-label="Ampliar foto">${img(p.imagens[0], p.nome, { eager: true })}</button>
    ${p.imagens.length > 1 ? html`<div class="miniaturas">${p.imagens.map((src, i) => html`<button type="button" data-foto="${src}" aria-label="Foto ${i + 1}"${i === 0 ? raw(' aria-current="true"') : ''}>${img(src, '')}</button>`)}</div>` : ''}
  </div>
  <div class="produto-info entrada">
    <h1>${p.nome}</h1>
    <p class="preco preco-grande">${brl(p.preco)}</p>
    <p class="suave">ou em até 10x de ${brl(Math.ceil(p.preco / 10))} no cartão</p>
    <dl class="ficha"><dt>Material</dt><dd>${p.material}</dd><dt>Categoria</dt><dd>${CATEGORIAS[p.categoria]}</dd></dl>
    <p>${p.descricao}</p>
    <div class="acoes acoes-col">
      <button class="btn" type="button" data-adicionar="${p.id}">Adicionar ao carrinho</button>
      <a class="btn btn-whats" href="${wa(cfg, `Olá! Tenho interesse na peça ${p.nome} (${url})`)}" rel="noopener">${icone.whats} Comprar pelo WhatsApp</a>
    </div>
    <p class="suave">Frete grátis acima de ${brl(FRETE_GRATIS_ACIMA)}. Certificado e garantia de 1 ano.</p>
  </div>
</section>
<dialog class="lightbox" data-lightbox aria-label="Foto ampliada">
  <form method="dialog"><button class="fechar" aria-label="Fechar">×</button></form>
  <img src="${p.imagens[0]}" alt="${p.nome}">
</dialog>
${relacionados.length ? html`<section class="secao"><h2>Você também pode gostar</h2>${grade(relacionados)}</section>` : ''}`,
  });
}

export function sobre(cfg) {
  return layout(cfg, {
    titulo: 'Sobre a marca',
    descricao: 'Conheça a história da Ulisses Joias e o que torna cada peça especial.',
    caminho: '/sobre/',
    corpo: html`
<section class="secao texto-longo entrada">
  <h1>Sobre a Ulisses Joias</h1>
  <p>A Ulisses Joias nasceu na bancada de um ourives. Cada peça começa no desenho, passa pela fundição e termina no polimento feito à mão, com o mesmo cuidado de quando a primeira aliança saiu da oficina.</p>
  <p>Trabalhamos com ouro 18k e prata 925, sempre com procedência e certificado. Preferimos coleções menores e bem acabadas a vitrines cheias de peças iguais.</p>
  <h2>O que nos diferencia</h2>
  <ul class="lista">
    <li><strong>Feito à mão.</strong> Acabamento e cravação feitos por ourives, peça por peça.</li>
    <li><strong>Metal certificado.</strong> Toda joia sai com certificado de autenticidade.</li>
    <li><strong>Garantia de 1 ano.</strong> E ajuste de tamanho gratuito em anéis nos primeiros 30 dias.</li>
    <li><strong>Atendimento de perto.</strong> Tire dúvidas pelo WhatsApp com quem conhece cada peça.</li>
  </ul>
  <a class="btn" href="catalogo/">Conhecer as peças</a>
</section>`,
  });
}

export function contato(cfg) {
  return layout(cfg, {
    titulo: 'Contato',
    descricao: 'Fale com a Ulisses Joias pelo WhatsApp, Instagram, e-mail ou formulário.',
    caminho: '/contato/',
    corpo: html`
<section class="secao contato">
  <div class="entrada">
    <h1>Contato</h1>
    <p>Responderemos o mais rápido possível, em horário comercial.</p>
    <div class="canais">
      <a class="btn btn-whats" href="${wa(cfg, 'Olá! Vim pelo site da Ulisses Joias.')}" rel="noopener">${icone.whats} WhatsApp</a>
      <a class="btn btn-claro" href="https://instagram.com/${cfg.loja.instagram}" rel="noopener">Instagram @${cfg.loja.instagram}</a>
      <a class="btn btn-claro" href="mailto:${cfg.loja.email}">${cfg.loja.email}</a>
    </div>
  </div>
  <form class="form" data-contato data-whatsapp="${cfg.loja.whatsapp}">
    <p class="aviso aviso-ok" role="status" data-enviado hidden>Pronto! Sua mensagem abriu no WhatsApp, é só tocar em enviar.</p>
    <label>Nome<input name="nome" required maxlength="120" autocomplete="name"></label>
    <div class="duas">
      <label>E-mail<input name="email" type="email" required maxlength="160" autocomplete="email"></label>
      <label>Telefone<input name="telefone" type="tel" maxlength="20" autocomplete="tel"></label>
    </div>
    <label>Mensagem<textarea name="mensagem" required maxlength="2000" rows="5"></textarea></label>
    <button class="btn" type="submit">Enviar mensagem</button>
  </form>
</section>`,
  });
}

export function carrinho(cfg) {
  return layout(cfg, {
    titulo: 'Carrinho',
    caminho: '/carrinho/',
    noindex: true,
    corpo: html`
<section class="secao">
  <h1>Carrinho</h1>
  <noscript><p class="aviso aviso-erro">Ative o JavaScript para usar o carrinho, ou compre pelo WhatsApp.</p></noscript>
  <div class="checkout" data-checkout data-whatsapp="${cfg.loja.whatsapp}">
    <div>
      <div class="itens" data-itens aria-busy="true">
        ${[1, 2].map(() => raw('<div class="item item-esqueleto"><div class="esqueleto esq-img"></div><div class="esq-linhas"><div class="esqueleto"></div><div class="esqueleto esq-curta"></div></div></div>'))}
      </div>
      <form class="form" data-form-checkout hidden>
        <h2>Entrega</h2>
        <div class="duas">
          <label>CEP<input name="cep" inputmode="numeric" autocomplete="postal-code" required maxlength="9" placeholder="00000-000" data-cep></label>
          <label>Cidade / UF<input name="cidade" required maxlength="120" autocomplete="address-level2" placeholder="São Paulo / SP"></label>
        </div>
        <label>Endereço e número<input name="endereco" required maxlength="200" autocomplete="street-address"></label>
        <label>Complemento (opcional)<input name="complemento" maxlength="100"></label>
        <h2>Seus dados</h2>
        <label>Nome completo<input name="nome" required maxlength="120" autocomplete="name"></label>
        <div class="duas">
          <label>E-mail<input name="email" type="email" required maxlength="160" autocomplete="email"></label>
          <label>Celular com DDD<input name="telefone" type="tel" required maxlength="20" autocomplete="tel"></label>
        </div>
        <label>CPF ou CNPJ<input name="cpfCnpj" inputmode="numeric" required maxlength="18"></label>
        <fieldset class="pagamentos">
          <legend>Pagamento</legend>
          <label class="opcao"><input type="radio" name="pagamento" value="pix" checked> Pix <span class="suave">aprovação na hora</span></label>
          <label class="opcao"><input type="radio" name="pagamento" value="cartao"> Cartão de crédito <span class="suave">até 10x</span></label>
          <label class="opcao"><input type="radio" name="pagamento" value="boleto"> Boleto <span class="suave">vence em 3 dias</span></label>
        </fieldset>
        <p class="aviso aviso-erro" role="alert" data-erro hidden></p>
        <button class="btn btn-largo" type="submit">Finalizar compra</button>
        <p class="suave">Ao finalizar, você confirma o pedido no WhatsApp e recebe o link de pagamento seguro (Pix, cartão ou boleto).</p>
      </form>
    </div>
    <aside class="resumo" data-resumo hidden>
      <h2>Resumo</h2>
      <dl>
        <dt>Subtotal</dt><dd data-subtotal>—</dd>
        <dt>Frete</dt><dd data-frete>Informe o CEP</dd>
        <dt class="total">Total</dt><dd class="total" data-total>—</dd>
      </dl>
      <p class="suave">Frete grátis acima de ${brl(FRETE_GRATIS_ACIMA)}.</p>
    </aside>
  </div>
</section>`,
  });
}

export function pedido(cfg) {
  return layout(cfg, {
    titulo: 'Pedido',
    caminho: '/pedido/',
    noindex: true,
    corpo: html`
<section class="secao texto-longo" data-pedido data-whatsapp="${cfg.loja.whatsapp}" aria-busy="true">
  <div class="esqueleto esq-titulo"></div><div class="esqueleto"></div><div class="esqueleto esq-curta"></div>
</section>`,
  });
}

export function erro(cfg) {
  return layout(cfg, {
    titulo: 'Página não encontrada',
    noindex: true,
    corpo: html`<section class="secao vazio"><h1>Página não encontrada</h1><p>O endereço pode ter mudado.</p><a class="btn" href="catalogo/">Ver catálogo</a></section>`,
  });
}

// shortcut: painel só no navegador (localStorage), sem login de verdade; precisa de back end para valer em produção.
export function painel(cfg) {
  return layout(cfg, {
    titulo: 'Painel',
    caminho: '/painel/',
    noindex: true,
    script: 'painel',
    corpo: html`
<section class="secao painel">
  <p class="aviso aviso-info">Demonstração: o que você mudar aqui fica salvo só neste navegador.</p>
  <div class="secao-topo">
    <div class="chips" role="tablist" aria-label="Painel">
      <button type="button" role="tab" data-aba="pedidos" aria-selected="true">Pedidos</button>
      <button type="button" role="tab" data-aba="produtos" aria-selected="false">Produtos</button>
      <button type="button" role="tab" data-aba="mensagens" aria-selected="false">Mensagens</button>
    </div>
  </div>
  <div data-painel aria-busy="true"><div class="esqueleto"></div><div class="esqueleto esq-curta"></div></div>
  <dialog class="gaveta" data-editor aria-label="Produto">
    <form class="form" method="dialog" data-form-produto>
      <h2 data-editor-titulo>Produto</h2>
      <input type="hidden" name="id">
      <label>Nome<input name="nome" required maxlength="120"></label>
      <div class="duas">
        <label>Categoria<select name="categoria">${Object.entries(CATEGORIAS).map(([k, v]) => html`<option value="${k}">${v}</option>`)}</select></label>
        <label>Preço (R$)<input name="preco" required inputmode="decimal" placeholder="1.290,00"></label>
      </div>
      <label>Material<input name="material" required maxlength="80" list="materiais"></label>
      <datalist id="materiais"><option>Ouro 18k</option><option>Ouro branco 18k</option><option>Prata 925</option></datalist>
      <label>Descrição<textarea name="descricao" required maxlength="2000" rows="4"></textarea></label>
      <label>Fotos (endereço de cada foto, uma por linha)<textarea name="imagens" required rows="3"></textarea></label>
      <div class="checks">
        <label class="opcao"><input type="checkbox" name="ativo"> Visível na loja</label>
        <label class="opcao"><input type="checkbox" name="destaque"> Destaque na página inicial</label>
        <label class="opcao"><input type="checkbox" name="lancamento"> Lançamento</label>
      </div>
      <p class="aviso aviso-erro" role="alert" data-editor-erro hidden></p>
      <div class="acoes"><button class="btn" value="salvar">Salvar produto</button><button class="btn btn-claro" value="cancelar" formnovalidate>Cancelar</button></div>
    </form>
  </dialog>
</section>`,
  });
}
