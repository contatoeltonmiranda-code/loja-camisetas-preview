/* =========================================================
   PAGINA DE PRODUTO (v2): vistas (frente, costas, 360, tecido, video),
   troca de cor ao vivo, tamanho com guia, quantidade, carrinho.
   Midia: foto/video real do catalogo; sem ela, placeholder neutro que
   diz qual foto entra (nenhuma imagem gerada).
   ========================================================= */
(function () {
  const S = window.Store;
  const { $, $$, CAT, ICON, money, esc } = S;
  S.init();

  const BASE = 'https://contatoeltonmiranda-code.github.io/loja-camisetas-preview/';
  const qs = new URLSearchParams(location.search);
  let p = S.bySlug(qs.get('p')) || CAT.products[0];
  let size = null, qty = 1, view = 'front';
  const line = () => CAT.lines[p.line];

  /* ---------- galeria ---------- */
  const stage = $('#stage');
  function buildStage() {
    const m = p.media;
    const img = (src, alt) => `<img src="${esc(src)}" alt="${esc(alt)}" decoding="async">`;
    const has360 = m.frames360 && m.frames360.count;
    stage.innerHTML = `
      <div class="view view--front" data-v="front" data-slot="produto: foto frente (webp)">
        ${m.front ? img(m.front, `${p.name} ${p.color.name}, frente`) : S.ph({ p, view: 'frente', cls: 'ph--grande' })}
      </div>
      <div class="view view--back" data-v="back" data-slot="produto: foto costas (webp)">
        ${m.back ? img(m.back, `${p.name} ${p.color.name}, costas`) : S.ph({ p, view: 'costas', cls: 'ph--grande' })}
      </div>
      <div class="view view--360" data-v="spin" data-slot="produto: 360 (24 fotos)">
        <div class="spin"><div class="spin__wrap">
          ${has360 ? `<img class="spin__img" alt="${esc(p.name)} girando" src="${esc(m.frames360.pattern.replace('{i}', '01'))}">`
            : `<div class="spin__face spin__face--front">${S.ph({ p, view: 'giro', t: 'Giro 360° · frente', cls: 'ph--grande' })}</div><div class="spin__face spin__face--back">${S.ph({ p, view: 'giro', t: 'Giro 360° · costas', cls: 'ph--grande' })}</div>`}
        </div></div>
        <span class="view__hint">${ICON.drag} Arraste para girar</span>
      </div>
      <div class="view view--knit" data-v="knit" data-slot="produto: foto macro do tecido">
        ${m.macro ? img(m.macro, `Detalhe da malha ${p.color.name}`) : S.ph({ p, view: 'tecido', cls: 'ph--grande' })}
        <div class="knit__notes"><span>${esc(line().specs.malha)}</span><span>${esc(line().specs.gramatura)}</span><span>${esc(line().specs.gola)}</span></div>
      </div>
      <div class="view view--video" data-v="video" data-slot="produto: video curto mudo (mp4)">
        ${m.video ? `<video muted playsinline loop preload="none" data-src="${esc(m.video)}" aria-label="${esc(p.name)} em movimento"></video>`
          : S.ph({ p, view: 'video', cls: 'ph--grande' })}
      </div>
      <div class="lens" aria-hidden="true"><div class="lens__in"></div><span class="lens__tag">Zoom</span></div>`;
    // a lupa amplia o que estiver na frente (foto real ou placeholder)
    $('.lens__in', stage).innerHTML = $('.view--front', stage).innerHTML;
    setView(view, true);
  }
  function setView(v) {
    view = v;
    $$('.view', stage).forEach((el) => el.classList.toggle('is-on', el.dataset.v === v));
    $$('#views [role=tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.view === v));
    const vid = $('.view--video video', stage);
    if (vid) {
      if (v === 'video') { if (!vid.src) vid.src = vid.dataset.src; vid.play().catch(() => {}); } else vid.pause();
    }
    if (v === 'spin' && !spun) autoSpin();
  }
  $('#views').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  $('#views').addEventListener('keydown', (e) => {
    const tabs = $$('#views [role=tab]'); const i = tabs.findIndex((t) => t.dataset.view === view);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      setView(n.dataset.view); n.focus();
    }
  });

  /* lupa sobre a frente */
  stage.addEventListener('pointermove', (e) => {
    const lens = $('.lens', stage);
    if (view !== 'front' || !lens || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    const inside = x > 0.12 && x < 0.88 && y > 0.1 && y < 0.9;
    lens.classList.toggle('is-on', inside);
    lens.style.left = `${e.clientX - r.left}px`; lens.style.top = `${e.clientY - r.top}px`;
    const inn = $('.lens__in', lens);
    inn.style.width = `${r.width}px`; inn.style.height = `${r.height}px`;
    // ponto sob o cursor vai para o centro da lupa (lens__in comeca em 50%/50%, origem 0 0)
    inn.style.transform = `scale(2.2) translate(${(-x * r.width).toFixed(1)}px, ${(-y * r.height).toFixed(1)}px)`;
  });
  stage.addEventListener('pointerleave', () => { const l = $('.lens', stage); l && l.classList.remove('is-on'); });

  /* 360: arrastar (placeholder com 2 faces; 24 fotos reais quando existirem) */
  let angle = 0, spun = false, dragging = false, lastX = 0, vel = 0, raf;
  function renderSpin() {
    const wrap = $('.spin__wrap', stage); if (!wrap) return;
    const fr = p.media.frames360;
    if (fr && fr.count) {
      const n = ((Math.round((angle % 360 + 360) % 360 / (360 / fr.count))) % fr.count) + 1;
      $('.spin__img', stage).src = fr.pattern.replace('{i}', String(n).padStart(2, '0'));
      return;
    }
    const a = ((angle % 360) + 360) % 360;
    const c = Math.cos((a * Math.PI) / 180);
    const front = $('.spin__face--front', stage), back = $('.spin__face--back', stage);
    const sx = Math.max(0.16, Math.abs(c));
    front.style.cssText = `transform:scaleX(${sx.toFixed(3)});opacity:${c >= 0 ? 1 : 0}`;
    back.style.cssText = `transform:scaleX(${sx.toFixed(3)});opacity:${c < 0 ? 1 : 0}`;
    wrap.style.filter = `brightness(${(1 - (1 - Math.abs(c)) * 0.25).toFixed(3)})`;
  }
  function autoSpin() {
    if (S.reduced) return;
    const start = performance.now();
    const step = (t) => {
      if (spun || view !== 'spin') return;
      angle = ((t - start) / 1600) * 90; renderSpin();
      if (t - start < 6400) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  stage.addEventListener('pointerdown', (e) => {
    if (view !== 'spin') return;
    dragging = true; spun = true; lastX = e.clientX; vel = 0; cancelAnimationFrame(raf);
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; vel = dx; angle += dx * 0.9; renderSpin();
  });
  const endDrag = () => {
    if (!dragging) return; dragging = false;
    const glide = () => { vel *= 0.92; angle += vel * 0.9; renderSpin(); if (Math.abs(vel) > 0.2) raf = requestAnimationFrame(glide); };
    if (!S.reduced) raf = requestAnimationFrame(glide);
  };
  stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('keydown', (e) => { if (view === 'spin' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { spun = true; angle += e.key === 'ArrowRight' ? 20 : -20; renderSpin(); } });

  /* ---------- info ---------- */
  const plus = '<span class="acc__ico" aria-hidden="true"></span>';
  function renderInfo() {
    const l = line();
    $('#pdp-name').textContent = p.name;
    $('#pdp-color').textContent = p.color.name;
    $('#pdp-price').textContent = money(p.price);
    $('#pdp-sku').textContent = `${p.sku} · ${l.fit}`;
    $('#pdp-summary').textContent = l.summary;
    $('#color-label').textContent = p.color.name;
    const cl = $('#crumb-line'); cl.textContent = l.name; cl.href = `index.html?linha=${p.line}#colecao`;
    $('#sticky-name').textContent = `${l.name} · ${p.color.name}`;
    $('#sticky-price').textContent = money(p.price) + (size ? ` · ${size}` : '');

    $('#swatches').innerHTML = S.siblings(p).map((s) => `<button type="button" class="swatch${s.color.heather ? ' swatch--mescla' : ''}" role="radio" aria-checked="${s.slug === p.slug}" aria-label="${esc(s.color.name)}" data-slug="${s.slug}" style="--cor:${s.color.hex}"><i></i></button>`).join('');
    $('#sizes').innerHTML = p.sizes.map((z) => `<button type="button" class="size" role="radio" aria-checked="${z === size}" data-size="${z}">${z}<small>${l.measures[z].largura} cm</small></button>`).join('');

    $('#acc').innerHTML = `
      <details open><summary>Descrição ${plus}</summary>
        <div class="answer"><p>${esc(p.name)} na cor ${esc(p.color.name)}. ${esc(l.summary)}</p><p>${esc(l.fit)}. Vendida nos tamanhos ${p.sizes.join(', ')}.</p></div></details>
      <details><summary>Ficha técnica ${plus}</summary>
        <div class="answer"><dl class="ficha-mini">
          <dt>Malha</dt><dd>${esc(l.specs.malha)}</dd><dt>Gramatura</dt><dd>${esc(l.specs.gramatura)}</dd>
          <dt>Gola</dt><dd>${esc(l.specs.gola)}</dd><dt>Costura</dt><dd>${esc(l.specs.costura)}</dd><dt>Cuidado</dt><dd>${esc(l.specs.cuidado)}</dd>
        </dl></div></details>
      <details><summary>Medidas ${plus}</summary>
        <div class="answer"><table class="table"><thead><tr><th scope="col">Tam.</th><th scope="col">Largura</th><th scope="col">Compr.</th><th scope="col">Manga</th></tr></thead><tbody>
          ${Object.entries(l.measures).map(([k, v]) => `<tr><td>${k}</td><td>${v.largura}</td><td>${v.comprimento}</td><td>${v.manga}</td></tr>`).join('')}
        </tbody></table><p><a class="link" href="#" data-open-sizes-inline>Descobrir meu tamanho</a></p></div></details>
      <details><summary>Troca e envio ${plus}</summary>
        <div class="answer"><p>Frete calculado pelo seu CEP e informado no WhatsApp antes do pagamento.</p><p>Troca de tamanho em até 7 dias depois de receber, com a peça sem uso e com etiqueta. <a href="politicas.html#trocas">Política de trocas</a>.</p></div></details>`;
    $('[data-open-sizes-inline]').addEventListener('click', (e) => { e.preventDefault(); openGuide(); });
  }

  function updateMeta() {
    const title = `${p.name} ${p.color.name} | ${S.BRAND.name}`;
    document.title = title;
    const desc = `Camiseta básica masculina ${line().name} na cor ${p.color.name}. ${line().fit}, tamanhos P ao GG por ${money(p.price).replace(/\s/g, ' ')}. Escolha aqui e finalize pelo WhatsApp.`;
    $('meta[name=description]').content = desc;
    const url = `${BASE}produto.html?p=${p.slug}`;
    $('link[rel=canonical]').href = url;
    $('meta[property="og:title"]').content = title;
    $('meta[property="og:url"]').content = url;
    const ld = {
      '@context': 'https://schema.org', '@type': 'Product', name: `${p.name} ${p.color.name}`, sku: p.sku, color: p.color.name,
      size: p.sizes, material: 'Algodão', description: `${line().summary}`, image: `${BASE}assets/img/og.jpg`,
      brand: { '@type': 'Brand', name: S.BRAND.name },
      offers: { '@type': 'Offer', price: p.price.toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', url }
    };
    $('#ld-product').textContent = JSON.stringify(ld);
  }

  /* troca de cor ao vivo (galeria, textos, URL, title, meta e schema) */
  $('#swatches').addEventListener('click', (e) => {
    const b = e.target.closest('.swatch'); if (!b || b.dataset.slug === p.slug) return;
    p = S.bySlug(b.dataset.slug);
    stage.classList.remove('is-troca'); void stage.offsetWidth; stage.classList.add('is-troca');
    buildStage(); renderInfo(); updateMeta();
    history.replaceState(null, '', `produto.html?p=${p.slug}`);
  });
  $('#swatches').addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const sw = $$('.swatch', $('#swatches')); const i = sw.findIndex((x) => x.dataset.slug === p.slug);
    const n = sw[(i + (e.key === 'ArrowRight' ? 1 : sw.length - 1)) % sw.length];
    n.click(); setTimeout(() => $(`.swatch[data-slug="${n.dataset.slug}"]`).focus(), 0);
  });

  /* tamanho */
  function setSize(z) {
    size = z;
    $$('#sizes .size').forEach((b) => b.setAttribute('aria-checked', b.dataset.size === z));
    $('#size-label').innerHTML = `Tamanho: <b>${z}</b>`;
    $('#size-field').classList.remove('is-error'); $('#size-error').textContent = '';
    $('#sticky-price').textContent = `${money(p.price)} · ${z}`;
  }
  $('#sizes').addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b) setSize(b.dataset.size); });
  function needSize() {
    if (size) return false;
    const f = $('#size-field'); f.classList.remove('is-error'); void f.offsetWidth; f.classList.add('is-error');
    $('#size-error').textContent = 'Escolha um tamanho para continuar.';
    f.scrollIntoView({ behavior: S.reduced ? 'auto' : 'smooth', block: 'center' });
    return true;
  }

  /* quantidade */
  const setQty = (n) => { qty = Math.min(20, Math.max(1, n)); $('#qty').textContent = qty; };
  $('#qty-dec').addEventListener('click', () => setQty(qty - 1));
  $('#qty-inc').addEventListener('click', () => setQty(qty + 1));

  /* adicionar */
  function add(btn) {
    if (needSize()) return;
    S.addToCart(p.slug, size, qty, $('.view.is-on', stage));
    const lbl = btn.querySelector('span') || btn;
    const t = lbl.textContent; btn.classList.add('is-done'); lbl.textContent = 'Adicionado';
    setTimeout(() => { btn.classList.remove('is-done'); lbl.textContent = t; }, 1600);
  }
  $('#add').addEventListener('click', (e) => add(e.currentTarget));
  $('#sticky-add').addEventListener('click', (e) => add(e.currentTarget));
  $('#buy-wa').addEventListener('click', (e) => {
    if (needSize()) { e.preventDefault(); return; }
    e.currentTarget.href = S.waUrl(S.waMessage([{ slug: p.slug, size, qty }]));
    document.dispatchEvent(new CustomEvent('checkout:whatsapp', { detail: { items: [{ slug: p.slug, size, qty }] } }));
  });

  /* barra fixa no celular */
  const sticky = $('#sticky-buy');
  new IntersectionObserver(([en]) => {
    const on = !en.isIntersecting && en.boundingClientRect.top < 0;
    sticky.classList.toggle('is-on', on); sticky.setAttribute('aria-hidden', String(!on));
    $('#sticky-add').tabIndex = on ? 0 : -1;
  }).observe($('#buy'));

  /* guia de medidas (drawer) */
  let rec = 'M';
  function openGuide() { S.sizeDrawer && S.sizeDrawer.setLine(p.line); S.openDrawer($('#sizes-drawer')); }
  $$('[data-open-sizes]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); S.sizeDrawer && S.sizeDrawer.setLine(p.line); }));
  $('#sizes-drawer').addEventListener('size:recommend', (e) => { rec = e.detail.size; $('#use-size span').textContent = `Usar tamanho ${rec}`; });
  $('#use-size').addEventListener('click', () => { setSize(rec); S.closeDrawers(); });

  /* relacionados */
  const others = CAT.products.filter((x) => x.slug !== p.slug);
  const rel = [...others.filter((x) => x.line !== p.line).slice(0, 2), ...others.filter((x) => x.line === p.line).slice(0, 2)];
  $('#related').innerHTML = rel.map((x, i) => S.card(x, i)).join('');
  S.bindCards($('#related'));
  S.reveal && S.reveal.observe();

  stage.tabIndex = 0;
  stage.setAttribute('aria-label', 'Galeria da camiseta. Na vista 360, use as setas para girar.');
  buildStage(); renderInfo(); updateMeta();
})();
