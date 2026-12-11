# Ulisses Joias

Site da joalheria Ulisses Joias. Só front end: HTML, CSS e JS gerados por `build.js`, sem servidor e sem dependências.

## Páginas

- **Início**: destaque, categorias, lançamentos e diferenciais
- **Catálogo**: filtro por categoria, material e preço, com ordenação
- **Produto**: fotos com zoom, descrição, material, preço, carrinho e botão do WhatsApp
- **Carrinho**: frete por CEP, dados de entrega e escolha de Pix, cartão ou boleto
- **Pedido**: confirmação e envio do pedido pelo WhatsApp
- **Sobre** e **Contato** (WhatsApp, Instagram, e-mail e formulário)
- **Painel** (`/painel/`): pedidos, produtos e mensagens, **em modo demonstração**

## Rodar

```bash
npm run dev     # gera em modo local e abre em http://localhost:8080
npm test        # regras de preço, frete e formulário
npm run build   # gera docs/ para o GitHub Pages
```

Requer Node 22+ e Python 3 (só para o servidor local).

## Personalizar

- Telefone, Instagram, e-mail e endereço do site: `config.js`
- Produtos: `data/produtos.json` (preço em centavos)
- Fotos: troque as ilustrações de `public/img/` por fotos reais
- Textos: `views.js`

Depois rode `npm run build` e faça commit de `docs/`.

## Limites desta versão (só front)

- Carrinho, pedidos, mensagens e edições do painel ficam no `localStorage` do navegador de quem usa.
- O painel não tem login e não altera a loja publicada.
- O pedido é fechado pelo WhatsApp; o link de pagamento (Pix, cartão ou boleto via Asaas) é enviado pela loja.
- Frete é uma tabela fixa por região do CEP, grátis acima de R$ 500.

Pagamento automático pelo Asaas, painel com login e cadastro que atualiza o site pedem um back end.
