// Regras da loja sem I/O, usadas no build (Node) e no navegador. Valores sempre em centavos.

export class ErroUsuario extends Error {
  constructor(msg, status = 400) { super(msg); this.status = status; }
}

export const CATEGORIAS = { aneis: 'Anéis', colares: 'Colares', brincos: 'Brincos', pulseiras: 'Pulseiras' };
export const PAGAMENTOS = { pix: 'Pix', cartao: 'Cartão de crédito', boleto: 'Boleto' };
export const STATUS = ['PENDENTE', 'PAGO', 'ENVIADO', 'ENTREGUE', 'CANCELADO'];
export const FRETE_GRATIS_ACIMA = 50000;

// shortcut: frete fixo pela região (1º dígito do CEP); trocar pela API do Melhor Envio/Correios quando houver contrato.
const FRETE_POR_REGIAO = [1990, 1990, 2490, 2490, 3490, 3490, 3990, 3290, 2790, 2790];

export const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const soDigitos = (s) => String(s ?? '').replace(/\D/g, '');

export function frete(cep, subtotal) {
  const d = soDigitos(cep);
  if (d.length !== 8) return null;
  return subtotal >= FRETE_GRATIS_ACIMA ? 0 : FRETE_POR_REGIAO[Number(d[0])];
}

// itens vêm do navegador: só id e quantidade valem, o preço é sempre o do cadastro.
export function cotar(itens, produtos, cep) {
  if (!Array.isArray(itens) || itens.length === 0) throw new ErroUsuario('Seu carrinho está vazio.');
  if (itens.length > 50) throw new ErroUsuario('Carrinho grande demais.');
  const linhas = itens.map(({ id, qtd } = {}) => {
    const p = produtos.find((x) => x.id === id && x.ativo);
    if (!p) throw new ErroUsuario('Um item do carrinho não está mais disponível. Remova-o e tente de novo.');
    const q = Number(qtd);
    if (!Number.isInteger(q) || q < 1 || q > 20) throw new ErroUsuario('Quantidade inválida.');
    return { id: p.id, slug: p.slug, nome: p.nome, imagem: p.imagens[0], preco: p.preco, qtd: q, total: p.preco * q };
  });
  const subtotal = linhas.reduce((s, l) => s + l.total, 0);
  const valorFrete = cep ? frete(cep, subtotal) : null;
  if (cep && valorFrete === null) throw new ErroUsuario('CEP inválido. Use 8 números.');
  return { linhas, subtotal, frete: valorFrete, total: subtotal + (valorFrete ?? 0) };
}

const texto = (v, max) => String(v ?? '').trim().slice(0, max);

export function validarCliente(c = {}) {
  const cliente = {
    nome: texto(c.nome, 120),
    email: texto(c.email, 160).toLowerCase(),
    telefone: soDigitos(c.telefone).slice(0, 13),
    cpfCnpj: soDigitos(c.cpfCnpj),
    cep: soDigitos(c.cep),
    endereco: texto(c.endereco, 200),
    complemento: texto(c.complemento, 100),
    cidade: texto(c.cidade, 120),
  };
  if (cliente.nome.split(/\s+/).length < 2) throw new ErroUsuario('Informe nome e sobrenome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email)) throw new ErroUsuario('E-mail inválido.');
  if (cliente.telefone.length < 10) throw new ErroUsuario('Telefone inválido. Inclua o DDD.');
  if (cliente.cpfCnpj.length !== 11 && cliente.cpfCnpj.length !== 14) throw new ErroUsuario('CPF ou CNPJ inválido.');
  if (cliente.cep.length !== 8) throw new ErroUsuario('CEP inválido.');
  if (!cliente.endereco || !cliente.cidade) throw new ErroUsuario('Informe o endereço de entrega completo.');
  return cliente;
}

// Aceita "1290", "1.290,00", "1290,5" e "1290.50".
export function parsePreco(s) {
  let t = String(s ?? '').trim().replace(/^R\$\s*/, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}

export function slugify(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const ROTULO_STATUS = { PENDENTE: 'Aguardando pagamento', PAGO: 'Pagamento aprovado', ENVIADO: 'Enviado', ENTREGUE: 'Entregue', CANCELADO: 'Cancelado' };
