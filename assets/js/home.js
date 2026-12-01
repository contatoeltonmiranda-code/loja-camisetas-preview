/* =========================================================
   HOME (v2): fotos reais por slot, colecao com filtro, medidas.
   Saiu da v1: camiseta SVG trocando de cor no hero e o scroll-scrub
   "do dobrado ao vestido" (eram ilustracoes da peca; a loja agora so
   mostra foto real, e ate ela chegar, placeholder neutro).
   ========================================================= */
(function () {
  const S = window.Store;
  const { $, $$, CAT, CFG } = S;
  S.init();

  /* ---------- slots globais de foto real ---------- */
  const M = CFG.media || {};
  const fill = (sel, html) => { const el = $(sel); if (el && html) el.innerHTML = html; };
  if (M.hero) fill('#hero-foto', `<picture>${M.heroMobile ? `<source media="(max-width: 899px)" srcset="${S.esc(M.heroMobile)}">` : ''}<img src="${S.esc(M.hero)}" alt="Homem vestindo a camiseta básica masculina Essencial da VANTO" fetchpriority="high"></picture>`);
  if (M.ficha) fill('#ficha-foto', `<img src="${S.esc(M.ficha)}" alt="Detalhe da gola e da malha da camiseta básica VANTO" loading="lazy" decoding="async">`);
  if (M.fechamento) fill('#fecho-foto', `<img src="${S.esc(M.fechamento)}" alt="Camisetas VANTO dobradas na embalagem" loading="lazy" decoding="async">`);

  /* cores do hero (bolinhas com o nome das 10 cores) */
  const cores = $('#hero-cores');
  if (cores) cores.innerHTML = CAT.products.map((p) => `<li title="${S.esc(p.color.name)}">${S.swatchDot(p)}<span class="sr-only">${S.esc(p.color.name)}</span></li>`).join('');

  /* ---------- COLECAO ---------- */
  const grid = $('#grid');
  grid.innerHTML = CAT.products.map((p, i) => S.card(p, i)).join('') +
    `<a class="tile sr" href="#medidas"><span class="tile__ico">${S.ico('ruler')}</span><span class="tile__t">Não sabe o tamanho? <em>Meça uma camiseta sua.</em></span><span class="tile__a">Abrir guia de medidas ${S.ICON.arrow}</span></a>
     <a class="tile tile--claro sr" href="#como-pedir"><span class="tile__ico">${S.ico('wa')}</span><span class="tile__t">Monte o carrinho aqui. <em>A gente fecha no WhatsApp.</em></span><span class="tile__a">Ver como funciona ${S.ICON.arrow}</span></a>`;
  S.bindCards(grid);
  S.reveal && S.reveal.observe();

  function filter(line, animate) {
    $$('.filter').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === line));
    let k = 0;
    $$('.tile', grid).forEach((t) => t.classList.toggle('is-out', line !== 'all'));
    $$('.card', grid).forEach((c) => {
      const show = line === 'all' || c.dataset.line === line;
      c.classList.toggle('is-out', !show);
      c.classList.remove('is-in');
      if (show) c.classList.add('sr-visible');
      if (show && animate && !S.reduced) { void c.offsetWidth; c.style.animationDelay = `${k++ * 50}ms`; c.classList.add('is-in'); }
    });
  }
  $$('.filter').forEach((b) => b.addEventListener('click', () => {
    filter(b.dataset.filter, true);
    const u = new URL(location.href);
    if (b.dataset.filter === 'all') u.searchParams.delete('linha'); else u.searchParams.set('linha', b.dataset.filter);
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  }));
  const qLine = new URLSearchParams(location.search).get('linha');
  if (qLine && CAT.lines[qLine]) filter(qLine, false);

  /* ---------- MEDIDAS ---------- */
  S.sizeGuide($('#sizes-home'), 'essencial');

  // ancora na colecao quando vem de filtro do rodape
  if (qLine && location.hash === '#colecao') setTimeout(() => $('#colecao').scrollIntoView(), 50);
})();
