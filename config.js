// Dados da loja. Troque pelos reais antes de publicar.
const siteUrl = (process.env.SITE_URL || 'https://voidtozero.github.io/ulisses-joias').replace(/\/$/, '');

export default {
  siteUrl,
  base: new URL(siteUrl).pathname.replace(/\/$/, ''),
  descricao: 'Ulisses Joias: anéis, colares, brincos e pulseiras em ouro 18k e prata 925. Compre online com Pix, cartão ou boleto.',
  loja: {
    whatsapp: '5511999999999',
    instagram: 'ulissesjoias',
    email: 'contato@ulissesjoias.com.br',
  },
};
