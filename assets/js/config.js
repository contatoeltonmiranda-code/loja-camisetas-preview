/* =========================================================
   CONFIG DA LOJA (marca, WhatsApp, slots de midia globais)
   Marca definitiva: VANTO (Elton, 01/12/2026). Sem troca de marca.
   Cores e fontes ficam em assets/css/tokens.css (linguagem da LP Caroline Alves).
   No WordPress isto vira opcoes do tema / Customizer.
   ========================================================= */
window.STORE_CONFIG = {
  brand: { name: 'VANTO', tagline: 'Básico com orgulho.' },

  /* checkout = WhatsApp (so digitos, com DDI 55) */
  whatsapp: '5514998978309',
  currency: 'BRL',
  locale: 'pt-BR',

  /* chave do carrinho no localStorage (mantida da v1: carrinho salvo continua valendo) */
  cartKey: 'loja_camisetas_cart_v1',

  /* SLOTS DE FOTO REAL GLOBAIS (vazio = placeholder neutro com a descricao da foto)
     Nada de imagem ou video gerado por IA: so fotos reais enviadas pelo Elton. */
  media: {
    hero: '',          /* horizontal 1672 x 941 webp: modelo vestindo a Essencial */
    heroMobile: '',    /* vertical 1122 x 1402 webp */
    ficha: '',         /* vertical 1122 x 1402 webp: detalhe de gola e malha */
    fechamento: ''     /* vertical 1200 x 1500 webp: pecas dobradas / embalagem */
  }
};
