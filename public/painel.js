import { lerJson } from './app.js';
import { brl, parsePreco, slugify, CATEGORIAS, PAGAMENTOS, ROTULO_STATUS, STATUS } from './shop.js';

// Painel de demonstração: pedidos e mensagens vêm do localStorage; produtos do catálogo + edições locais.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const data = (iso) => new Date(iso).toLocaleString('pt-BR');
const area = $('[data-painel]');
const editor = $('[data-editor]');
const formP = $('[data-form-produto]');
let produtos = lerJson('uj-produtos', null) ?? (await fetch('static/produtos.json').then((r) => r.json()));
let aba = 'pedidos';

const salvar = (k, v) => localStorage.setItem(k, JSON.stringify(v));

const telas = {
  pedidos() {
    const pedidos = lerJson('uj-pedidos');
    const pagos = pedidos.filter((p) => ['PAGO', 'ENVIADO', 'ENTREGUE'].includes(p.status));
    return `<div class="numeros">
      <div><p class="suave">Pedidos</p><p class="numero">${pedidos.length}</p></div>
      <div><p class="suave">Pagos</p><p class="numero">${pagos.length}</p></div>
      <div><p class="suave">Faturado</p><p class="numero">${brl(pagos.reduce((s, p) => s + p.total, 0))}</p></div>
    </div>
    ${pedidos.length ? '' : '<p class="vazio">Nenhum pedido ainda. Faça uma compra de teste na loja.</p>'}
    <div class="cartoes">${pedidos.map((p) => `<article class="cartao">
      <div class="secao-topo"><strong>#${esc(p.id.slice(0, 8))}</strong><span class="status status-${p.status.toLowerCase()}">${ROTULO_STATUS[p.status]}</span></div>
      <p class="suave">${data(p.criadoEm)} · ${esc(PAGAMENTOS[p.pagamento])}</p>
      <p><strong>${esc(p.cliente.nome)}</strong><br>${esc(p.cliente.email)} · ${esc(p.cliente.telefone)}</p>
      <p>${esc(p.cliente.endereco)}${p.cliente.complemento ? `, ${esc(p.cliente.complemento)}` : ''}<br>${esc(p.cliente.cidade)} · CEP ${esc(p.cliente.cep)}</p>
      <ul class="lista">${p.itens.map((i) => `<li>${i.qtd}× ${esc(i.nome)} · ${brl(i.preco * i.qtd)}</li>`).join('')}</ul>
      <p>Frete ${brl(p.frete)} · <strong>Total ${brl(p.total)}</strong></p>
      <label class="linha-form">Status<select data-status="${esc(p.id)}">${STATUS.map((s) => `<option value="${s}"${s === p.status ? ' selected' : ''}>${ROTULO_STATUS[s]}</option>`).join('')}</select></label>
    </article>`).join('')}</div>`;
  },
  produtos() {
    return `<p><button class="btn" type="button" data-editar="">Cadastrar produto</button></p>
    <div class="cartoes">${produtos.map((p) => `<button type="button" class="cartao cartao-produto" data-editar="${esc(p.id)}">
      <img src="${esc(p.imagens[0])}" alt="" width="80" height="80" loading="lazy">
      <span><strong>${esc(p.nome)}</strong><span class="suave">${CATEGORIAS[p.categoria]} · ${esc(p.material)}</span>
      <span class="preco">${brl(p.preco)}</span>${p.ativo ? '' : '<span class="status status-cancelado">Oculto</span>'}</span>
    </button>`).join('')}</div>`;
  },
  mensagens() {
    const m = lerJson('uj-mensagens');
    return (m.length ? '' : '<p class="vazio">Nenhuma mensagem ainda.</p>') + `<div class="cartoes">${m.map((x) => `<article class="cartao">
      <p><strong>${esc(x.nome)}</strong> · <span class="suave">${data(x.criadoEm)}</span></p>
      <p>${esc(x.email)}${x.telefone ? ` · ${esc(x.telefone)}` : ''}</p><p class="quebra">${esc(x.mensagem)}</p></article>`).join('')}</div>`;
  },
};

const mostrar = () => {
  area.removeAttribute('aria-busy');
  area.innerHTML = telas[aba]();
  document.querySelectorAll('[data-aba]').forEach((b) => b.setAttribute('aria-selected', b.dataset.aba === aba));
};

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-aba]');
  if (t) { aba = t.dataset.aba; mostrar(); }
  const ed = e.target.closest('[data-editar]');
  if (ed) {
    const p = produtos.find((x) => x.id === ed.dataset.editar) ?? { ativo: true, categoria: 'aneis', imagens: [] };
    formP.reset();
    $('[data-editor-titulo]').textContent = p.id ? 'Editar produto' : 'Novo produto';
    for (const k of ['id', 'nome', 'categoria', 'material', 'descricao']) formP[k].value = p[k] ?? '';
    formP.preco.value = p.preco ? (p.preco / 100).toFixed(2).replace('.', ',') : '';
    formP.imagens.value = p.imagens.join('\n');
    for (const k of ['ativo', 'destaque', 'lancamento']) formP[k].checked = !!p[k];
    $('[data-editor-erro]').hidden = true;
    editor.showModal();
  }
});

document.addEventListener('change', (e) => {
  const s = e.target.closest('[data-status]');
  if (!s) return;
  const pedidos = lerJson('uj-pedidos');
  pedidos.find((p) => p.id === s.dataset.status).status = s.value;
  salvar('uj-pedidos', pedidos);
  mostrar();
});

formP.addEventListener('submit', (e) => {
  if (e.submitter?.value !== 'salvar') return;
  const f = Object.fromEntries(new FormData(formP));
  const preco = parsePreco(f.preco);
  const erro = $('[data-editor-erro]');
  if (!preco) { e.preventDefault(); erro.textContent = 'Preço inválido. Exemplo: 1.290,00'; erro.hidden = false; return; }
  const p = {
    id: f.id || crypto.randomUUID(), slug: slugify(f.nome), nome: f.nome.trim(), categoria: f.categoria, material: f.material.trim(),
    descricao: f.descricao.trim(), preco, imagens: f.imagens.split('\n').map((s) => s.trim()).filter(Boolean),
    ativo: !!f.ativo, destaque: !!f.destaque, lancamento: !!f.lancamento, criadoEm: new Date().toISOString(),
  };
  const i = produtos.findIndex((x) => x.id === p.id);
  if (i >= 0) produtos[i] = { ...produtos[i], ...p, criadoEm: produtos[i].criadoEm }; else produtos = [p, ...produtos];
  salvar('uj-produtos', produtos);
  mostrar();
});

mostrar();
