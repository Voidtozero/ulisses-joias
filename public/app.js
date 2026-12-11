import { cotar, validarCliente, brl, CATEGORIAS, PAGAMENTOS, ROTULO_STATUS } from './shop.js';

// Carrinho no localStorage ([{id, qtd}]); preço e frete são recalculados a partir de static/produtos.json.
const CHAVE = 'uj-carrinho';
export const lerJson = (k, padrao = []) => { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } };
const ler = () => lerJson(CHAVE);
const gravar = (c) => { localStorage.setItem(CHAVE, JSON.stringify(c)); contar(); };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const produtos = () => fetch('static/produtos.json').then((r) => r.json());
const wa = (num, texto) => `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;

function contar() {
  const n = ler().reduce((s, i) => s + i.qtd, 0);
  const el = $('[data-contador]');
  el.textContent = n;
  el.hidden = n === 0;
}
contar();

let timerToast;
function toast(texto, link) {
  const t = $('[data-toast]');
  t.replaceChildren(texto);
  if (link) { const a = document.createElement('a'); a.href = link[1]; a.textContent = link[0]; t.append(a); }
  t.dataset.visivel = '';
  clearTimeout(timerToast);
  timerToast = setTimeout(() => delete t.dataset.visivel, 3500);
}

const ocupado = (btn, sim, texto) => {
  btn.disabled = sim;
  btn.setAttribute('aria-busy', sim);
  if (sim) { btn.dataset.texto = btn.textContent; btn.textContent = texto; } else if (btn.dataset.texto) btn.textContent = btn.dataset.texto;
};

// Menu do celular
const menuBtn = $('[data-menu]');
menuBtn.addEventListener('click', () => {
  const aberto = menuBtn.getAttribute('aria-expanded') === 'true';
  menuBtn.setAttribute('aria-expanded', !aberto);
  $('#nav').toggleAttribute('data-aberto', !aberto);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { menuBtn.click(); menuBtn.focus(); }
});

// Adicionar ao carrinho
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-adicionar]');
  if (!b) return;
  const c = ler();
  const item = c.find((i) => i.id === b.dataset.adicionar);
  if (item) item.qtd = Math.min(item.qtd + 1, 20); else c.push({ id: b.dataset.adicionar, qtd: 1 });
  gravar(c);
  toast('Adicionado ao carrinho. ', ['Ver carrinho', 'carrinho/']);
});

// Galeria: miniaturas, zoom seguindo o mouse e foto ampliada
const foto = $('[data-zoom]');
if (foto) {
  const principal = $('img', foto);
  const caixa = $('[data-lightbox]');
  $$('[data-foto]').forEach((b) => b.addEventListener('click', () => {
    principal.src = $('img', caixa).src = b.dataset.foto;
    $$('[data-foto]').forEach((x) => x.removeAttribute('aria-current'));
    b.setAttribute('aria-current', 'true');
  }));
  foto.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = foto.getBoundingClientRect();
    principal.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });
  foto.addEventListener('click', () => caixa.showModal());
  caixa.addEventListener('click', (e) => { if (e.target === caixa) caixa.close(); });
}

// Catálogo: categoria, material, faixa de preço e ordem vêm da URL
const cat = $('[data-catalogo]');
if (cat) {
  const form = $('[data-filtros]');
  const grade = $('.grade', cat);
  const cards = $$('.card', grade);
  const aplicar = () => {
    const q = new URLSearchParams(location.search);
    const c = CATEGORIAS[q.get('categoria')] ? q.get('categoria') : '';
    for (const campo of ['material', 'max', 'ordem']) form[campo].value = q.get(campo) ?? form[campo].options[0].value;
    const max = Number(form.max.value) || Infinity;
    const visiveis = cards.filter((k) => {
      const ok = (!c || k.dataset.categoria === c) && (!form.material.value || k.dataset.material === form.material.value) && Number(k.dataset.preco) <= max;
      k.hidden = !ok;
      return ok;
    });
    const ordem = form.ordem.value;
    const chave = { 'menor-preco': (k) => Number(k.dataset.preco), 'maior-preco': (k) => -k.dataset.preco, novidades: (k) => -k.dataset.novo }[ordem];
    grade.append(...(chave ? cards.toSorted((a, b) => chave(a) - chave(b)) : cards));
    $('[data-titulo]').textContent = CATEGORIAS[c] ?? 'Catálogo';
    document.title = `${CATEGORIAS[c] ?? 'Catálogo'} · Ulisses Joias`;
    $$('[data-cat]', cat).forEach((a) => (a.dataset.cat === c ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    $('[data-contagem]').textContent = `${visiveis.length} ${visiveis.length === 1 ? 'peça' : 'peças'}`;
    $('[data-vazio]').hidden = visiveis.length > 0;
  };
  form.addEventListener('change', () => {
    const q = new URLSearchParams(location.search);
    for (const campo of ['material', 'max', 'ordem']) form[campo].value && form[campo].selectedIndex ? q.set(campo, form[campo].value) : q.delete(campo);
    history.replaceState(null, '', `?${q}`);
    aplicar();
  });
  $$('[data-cat]', cat).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const q = new URLSearchParams(location.search);
    a.dataset.cat ? q.set('categoria', a.dataset.cat) : q.delete('categoria');
    history.pushState(null, '', `?${q}`);
    aplicar();
  }));
  addEventListener('popstate', aplicar);
  aplicar();
}

// Contato: guarda a mensagem (painel de demonstração) e abre no WhatsApp
const contato = $('[data-contato]');
contato?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(contato));
  localStorage.setItem('uj-mensagens', JSON.stringify([{ ...d, criadoEm: new Date().toISOString() }, ...lerJson('uj-mensagens')]));
  open(wa(contato.dataset.whatsapp, `Olá! Sou ${d.nome} (${d.email}${d.telefone ? `, ${d.telefone}` : ''}).\n\n${d.mensagem}`), '_blank', 'noopener');
  $('[data-enviado]', contato).hidden = false;
  contato.reset();
});

// Carrinho / checkout
const checkout = $('[data-checkout]');
if (checkout) {
  const itensEl = $('[data-itens]');
  const form = $('[data-form-checkout]');
  const resumo = $('[data-resumo]');
  const erroEl = $('[data-erro]');
  const cepEl = $('[data-cep]');
  const catalogo = await produtos();

  const linha = (l) => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `<a class="item-foto"><img alt="" width="80" height="80"></a>
      <div class="item-info"><a class="item-nome"></a><p class="suave"></p>
        <div class="qtd"><button type="button" aria-label="Diminuir">−</button><span aria-live="polite"></span><button type="button" aria-label="Aumentar">+</button>
        <button type="button" class="remover">Remover</button></div></div>
      <p class="preco"></p>`;
    $('.item-foto', el).href = $('.item-nome', el).href = `produto/${l.slug}/`;
    $('img', el).src = l.imagem;
    $('.item-nome', el).textContent = l.nome;
    $('.suave', el).textContent = brl(l.preco);
    $('.qtd span', el).textContent = l.qtd;
    $('.preco', el).textContent = brl(l.total);
    const [menos, mais, remover] = $$('button', el);
    const mudar = (d) => {
      gravar(ler().map((i) => (i.id === l.id ? { ...i, qtd: Math.min(20, i.qtd + d) } : i)).filter((i) => i.qtd > 0));
      atualizar();
    };
    menos.onclick = () => mudar(-1);
    mais.onclick = () => mudar(1);
    remover.onclick = () => mudar(-99);
    return el;
  };

  // Itens que saíram do catálogo somem do carrinho em vez de travar a compra.
  gravar(ler().filter((i) => catalogo.some((p) => p.id === i.id && p.ativo)));

  function atualizar() {
    itensEl.removeAttribute('aria-busy');
    const c = ler();
    if (!c.length) {
      itensEl.innerHTML = '<div class="vazio"><p>Seu carrinho está vazio.</p><a class="btn" href="catalogo/">Ver catálogo</a></div>';
      form.hidden = resumo.hidden = true;
      return null;
    }
    const cep = cepEl.value.replace(/\D/g, '');
    const r = cotar(c, catalogo, cep.length === 8 ? cep : '');
    itensEl.replaceChildren(...r.linhas.map(linha));
    $('[data-subtotal]').textContent = brl(r.subtotal);
    $('[data-frete]').textContent = r.frete == null ? 'Informe o CEP' : r.frete === 0 ? 'Grátis' : brl(r.frete);
    $('[data-total]').textContent = brl(r.total);
    form.hidden = resumo.hidden = false;
    return r;
  }

  cepEl.addEventListener('input', () => {
    const d = cepEl.value.replace(/\D/g, '').slice(0, 8);
    cepEl.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    if (d.length === 8 || d.length === 0) atualizar();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const b = $('button[type=submit]', form);
    const dados = Object.fromEntries(new FormData(form));
    erroEl.hidden = true;
    try {
      const cliente = validarCliente(dados);
      const cot = cotar(ler(), catalogo, cliente.cep);
      ocupado(b, true, 'Finalizando…');
      const pedido = {
        id: crypto.randomUUID(), criadoEm: new Date().toISOString(), status: 'PENDENTE', pagamento: dados.pagamento, cliente,
        itens: cot.linhas.map(({ id, nome, preco, qtd }) => ({ id, nome, preco, qtd })), subtotal: cot.subtotal, frete: cot.frete, total: cot.total,
      };
      localStorage.setItem('uj-pedidos', JSON.stringify([pedido, ...lerJson('uj-pedidos')]));
      gravar([]);
      location.href = `pedido/?id=${pedido.id}`;
    } catch (err) {
      erroEl.textContent = err.message;
      erroEl.hidden = false;
      erroEl.scrollIntoView({ block: 'center' });
    }
  });

  atualizar();
}

// Confirmação do pedido
const pedidoEl = $('[data-pedido]');
if (pedidoEl) {
  const p = lerJson('uj-pedidos').find((x) => x.id === new URLSearchParams(location.search).get('id'));
  pedidoEl.removeAttribute('aria-busy');
  if (!p) {
    pedidoEl.innerHTML = '<h1>Pedido não encontrado</h1><p>Abra o link no mesmo aparelho em que fez a compra.</p><a class="btn" href="catalogo/">Ver catálogo</a>';
  } else {
    const codigo = p.id.slice(0, 8);
    const texto = [`Olá! Quero confirmar o pedido #${codigo}:`, ...p.itens.map((i) => `${i.qtd}x ${i.nome} - ${brl(i.preco * i.qtd)}`),
      `Frete: ${p.frete ? brl(p.frete) : 'grátis'}`, `Total: ${brl(p.total)}`, `Pagamento: ${PAGAMENTOS[p.pagamento]}`,
      `Entrega: ${p.cliente.endereco}${p.cliente.complemento ? `, ${p.cliente.complemento}` : ''} - ${p.cliente.cidade} - CEP ${p.cliente.cep}`,
      `Nome: ${p.cliente.nome}`].join('\n');
    pedidoEl.innerHTML = `<div class="entrada"><h1></h1>
      <p>Pedido <strong>#${codigo}</strong> · <span class="status status-${p.status.toLowerCase()}">${ROTULO_STATUS[p.status]}</span></p>
      <p>Falta só um passo: envie o pedido pelo WhatsApp e receba o link de pagamento (${PAGAMENTOS[p.pagamento]}).</p>
      <p><a class="btn btn-whats" rel="noopener" target="_blank">Enviar pedido pelo WhatsApp</a></p>
      <ul class="lista"></ul><p class="suave"></p></div>`;
    $('h1', pedidoEl).textContent = `Obrigado, ${p.cliente.nome.split(' ')[0]}!`;
    $('.btn-whats', pedidoEl).href = wa(pedidoEl.dataset.whatsapp, texto);
    $('.lista', pedidoEl).append(...p.itens.map((i) => Object.assign(document.createElement('li'), { textContent: `${i.qtd}× ${i.nome} · ${brl(i.preco * i.qtd)}` })));
    $('p.suave', pedidoEl).textContent = `Frete: ${p.frete ? brl(p.frete) : 'grátis'} · Total: ${brl(p.total)}`;
  }
}

addEventListener('pageshow', (e) => { if (e.persisted) $$('[aria-busy=true]').forEach((b) => b.tagName === 'BUTTON' && ocupado(b, false)); });
