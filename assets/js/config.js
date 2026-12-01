/* =========================================================
   CONFIG DA LOJA (trocar aqui: marca, cor de destaque, WhatsApp)
   No WordPress isto vira opcoes do tema / Customizer.
   ========================================================= */
window.STORE_CONFIG = {
  /* marca ativa: vanto | koda | satis | prumo | breu
     (no preview da pra testar com ?marca=koda na URL) */
  brand: 'vanto',

  brands: {
    vanto: { name: 'VANTO', tagline: 'Básico com orgulho.',       accent: '#B8955A', accentInk: '#0D0C0B', accentText: '#C9A86E' },
    koda:  { name: 'KODA',  tagline: 'A peça que fecha o look.',  accent: '#B06A3B', accentInk: '#0D0C0B', accentText: '#CD8A5C' },
    satis: { name: 'SATIS', tagline: 'O suficiente. Bem feito.',  accent: '#D9CBB0', accentInk: '#0D0C0B', accentText: '#D9CBB0' },
    prumo: { name: 'PRUMO', tagline: 'Caimento no prumo.',        accent: '#A4532E', accentInk: '#FFF5EC', accentText: '#C7714A' },
    breu:  { name: 'BREU',  tagline: 'Escuro. Limpo. Seu.',       accent: '#D49A3A', accentInk: '#0D0C0B', accentText: '#D49A3A' }
  },

  /* checkout = WhatsApp (so digitos, com DDI 55) */
  whatsapp: '5514998978309',
  currency: 'BRL',
  locale: 'pt-BR',

  /* chave do carrinho no localStorage */
  cartKey: 'loja_camisetas_cart_v1',

  /* SLOTS DE MIDIA GLOBAIS (vazio = usa o mockup SVG animado)
     Ex.: heroVideo: 'assets/media/hero/hero.mp4' */
  media: {
    heroVideo: '',
    heroVideoMobile: '',
    heroPoster: '',
    /* sequencia "do dobrado ao vestido" em frames (canvas scrub).
       Ex.: { pattern: 'assets/media/sequencia/frame-{i}.webp', count: 120 } */
    foldSequence: { pattern: '', count: 0 }
  }
};
