import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frete, cotar, parsePreco, validarCliente, slugify } from '../lib/shop.js';
import { html } from '../views.js';

const produtos = [
  { id: 'a', slug: 'a', nome: 'Anel', preco: 10000, ativo: true, imagens: ['x.svg'] },
  { id: 'b', slug: 'b', nome: 'Colar', preco: 45000, ativo: true, imagens: ['y.svg'] },
  { id: 'c', slug: 'c', nome: 'Oculto', preco: 100, ativo: false, imagens: ['z.svg'] },
];

test('frete por região e grátis acima de R$ 500', () => {
  assert.equal(frete('01310-100', 10000), 1990);
  assert.equal(frete('90000000', 10000), 2790);
  assert.equal(frete('01310100', 50000), 0);
  assert.equal(frete('123', 10000), null);
});

test('cotar usa o preço do cadastro e soma frete', () => {
  const r = cotar([{ id: 'a', qtd: 2, preco: 1 }, { id: 'b', qtd: 1 }], produtos, '01310100');
  assert.equal(r.subtotal, 65000);
  assert.equal(r.frete, 0);
  assert.equal(r.total, 65000);
  assert.equal(cotar([{ id: 'a', qtd: 1 }], produtos, '').frete, null);
});

test('cotar recusa item oculto, quantidade inválida e CEP ruim', () => {
  assert.throws(() => cotar([{ id: 'c', qtd: 1 }], produtos), /disponível/);
  assert.throws(() => cotar([{ id: 'a', qtd: 0 }], produtos), /Quantidade/);
  assert.throws(() => cotar([{ id: 'a', qtd: 1.5 }], produtos), /Quantidade/);
  assert.throws(() => cotar([], produtos), /vazio/);
  assert.throws(() => cotar([{ id: 'a', qtd: 1 }], produtos, '12'), /CEP/);
});

test('parsePreco aceita formatos brasileiros', () => {
  assert.equal(parsePreco('1.290,00'), 129000);
  assert.equal(parsePreco('R$ 89,9'), 8990);
  assert.equal(parsePreco('1290.50'), 129050);
  assert.equal(parsePreco('abc'), null);
});

test('validarCliente exige dados de entrega', () => {
  const ok = { nome: 'Maria Silva', email: 'm@x.com', telefone: '(11) 99999-0000', cpfCnpj: '123.456.789-09', cep: '01310-100', endereco: 'Av. Paulista, 1', cidade: 'São Paulo / SP' };
  assert.equal(validarCliente(ok).cpfCnpj, '12345678909');
  assert.throws(() => validarCliente({ ...ok, nome: 'Maria' }), /sobrenome/);
  assert.throws(() => validarCliente({ ...ok, email: 'x' }), /E-mail/);
});

test('slugify e template escapam corretamente', () => {
  assert.equal(slugify('Anel Solitário Aurora!'), 'anel-solitario-aurora');
  assert.equal(String(html`<p>${'<script>"x"</script>'}</p>`), '<p>&lt;script&gt;&quot;x&quot;&lt;/script&gt;</p>');
});
