/* =========================================================
   CATALOGO (fonte unica). Espelho em assets/data/products.json
   (gerado por scripts/export-json.cjs) para importar no WooCommerce.
   Mapeamento Woo: cada "line" = produto variavel (atributos Cor + Tamanho)
   OU cada item = produto variavel so com Tamanho. Ver _brain/DECISOES.md.
   Campos com "confirmar: true" sao valores de referencia: checar antes de publicar.
   ========================================================= */
window.CATALOG = {
  lines: {
    essencial: {
      name: 'Essencial',
      fit: 'Corte regular, gola careca',
      summary: 'A camiseta de todo dia. Ombro no lugar, comprimento que cobre o cós e gola que segura a forma.',
      specs: {
        confirmar: true,
        malha: 'Algodão penteado, fio 30.1',
        gramatura: '160 g/m²',
        gola: 'Ribana 1x1 com reforço na nuca',
        costura: 'Ombro a ombro com vivo; barra e manga com costura dupla',
        cuidado: 'Lavar do avesso em água fria. Não usar secadora.'
      },
      /* medidas da peca em cm (referencia, confirmar com a peca real) */
      measures: {
        P:  { largura: 50, comprimento: 69, manga: 19 },
        M:  { largura: 53, comprimento: 71, manga: 20 },
        G:  { largura: 56, comprimento: 73, manga: 21 },
        GG: { largura: 59, comprimento: 75, manga: 22 }
      }
    },
    oversized: {
      name: 'Oversized',
      fit: 'Ombro caído, corpo amplo',
      summary: 'Mais larga no corpo, ombro caído e manga que desce até o meio do braço. Fica solta sem parecer grande demais.',
      specs: {
        confirmar: true,
        malha: 'Algodão penteado, fio 26.1',
        gramatura: '180 g/m²',
        gola: 'Ribana 1x1 larga',
        costura: 'Ombro deslocado; barra e manga com costura dupla',
        cuidado: 'Lavar do avesso em água fria. Não usar secadora.'
      },
      measures: {
        P:  { largura: 56, comprimento: 70, manga: 23 },
        M:  { largura: 59, comprimento: 72, manga: 24 },
        G:  { largura: 62, comprimento: 74, manga: 25 },
        GG: { largura: 65, comprimento: 76, manga: 26 }
      }
    }
  },

  /* media: deixar vazio = placeholder neutro. So FOTO/VIDEO REAL (nada gerado por IA):
     front/back/macro = imagem (webp), video = mp4 curto mudo,
     frames360 = { pattern: 'assets/media/produtos/<slug>/360-{i}.webp', count: 24 } */
  products: [
    { id: 1,  slug: 'camiseta-essencial-preto-carvao', sku: 'ESS-01', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Preto Carvão', hex: '#1A1918' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 2,  slug: 'camiseta-essencial-branco-osso',  sku: 'ESS-02', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Branco Osso', hex: '#E9E4D8' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 3,  slug: 'camiseta-essencial-grafite',      sku: 'ESS-03', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Grafite', hex: '#3E3E40' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 4,  slug: 'camiseta-essencial-areia',        sku: 'ESS-04', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Areia', hex: '#C6B391' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 5,  slug: 'camiseta-essencial-verde-musgo',  sku: 'ESS-05', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Verde Musgo', hex: '#4B5238' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 6,  slug: 'camiseta-essencial-azul-noite',   sku: 'ESS-06', line: 'essencial', name: 'Camiseta Essencial', color: { name: 'Azul Noite', hex: '#212A3D' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 7,  slug: 'camiseta-oversized-preto',        sku: 'OVS-01', line: 'oversized', name: 'Camiseta Oversized', color: { name: 'Preto', hex: '#151515' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 8,  slug: 'camiseta-oversized-off-white',    sku: 'OVS-02', line: 'oversized', name: 'Camiseta Oversized', color: { name: 'Off-white', hex: '#DED7C8' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 9,  slug: 'camiseta-oversized-cafe',         sku: 'OVS-03', line: 'oversized', name: 'Camiseta Oversized', color: { name: 'Café', hex: '#4E3B2E' }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } },
    { id: 10, slug: 'camiseta-oversized-cinza-mescla', sku: 'OVS-04', line: 'oversized', name: 'Camiseta Oversized', color: { name: 'Cinza Mescla', hex: '#8A8987', heather: true }, price: 50, sizes: ['P','M','G','GG'],
      media: { front: '', back: '', video: '', macro: '', frames360: { pattern: '', count: 0 } } }
  ]
};
