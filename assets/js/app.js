/* =========================================================
   APP COMPARTILHADO: marca, carrinho, drawer, WhatsApp, cards
   (no WooCommerce: o carrinho vira o cart do Woo + plugin de
   checkout por WhatsApp, ou mantem este drawer via fragments)
   ========================================================= */
(function () {
  const CFG = window.STORE_CONFIG;
  const CAT = window.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- marca ---------- */
  function brandKey() {
    const q = new URLSearchParams(location.search).get('marca');
    try {
      if (q && CFG.brands[q]) sessionStorage.setItem('marca', q);
      const s = sessionStorage.getItem('marca');
      if (s && CFG.brands[s]) return s;
    } catch (e) { /* storage bloqueado */ }
    return CFG.brand;
  }
  const BRAND = CFG.brands[brandKey()] || CFG.brands[CFG.brand];
  function applyBrand() {
    const r = document.documentElement.style;
    r.setProperty('--accent', BRAND.accent);
    r.setProperty('--accent-ink', BRAND.accentInk);
    r.setProperty('--accent-text', BRAND.accentText);
    $$('[data-brand="name"]').forEach((el) => { el.textContent = BRAND.name; });
    $$('[data-brand="tagline"]').forEach((el) => { el.textContent = BRAND.tagline; });
    if (BRAND.name !== 'VANTO') document.title = document.title.replace(/VANTO/g, BRAND.name);
  }

  /* ---------- utilidades ---------- */
  const money = (n) => n.toLocaleString(CFG.locale, { style: 'currency', currency: CFG.currency });
  const bySlug = (slug) => CAT.products.find((p) => p.slug === slug);
  const siblings = (p) => CAT.products.filter((x) => x.line === p.line);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const productUrl = (p) => `produto.html?p=${encodeURIComponent(p.slug)}`;

  const ICON = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h16"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6L4.5 19.5Z"/><path d="M9.2 8.6c.3 2.7 2.5 5 5.4 5.6l1-1.2-1.6-.9-.8.6a4 4 0 0 1-2-2l.6-.8-.9-1.6-1.7.3Z"/></svg>',
    drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 9 4 12l3 3M17 9l3 3-3 3M4 12h16"/></svg>'
  };

  /* ---------- carrinho (localStorage) ---------- */
  const Cart = {
    items: [],
    load() {
      let raw = [];
      try { raw = JSON.parse(localStorage.getItem(CFG.cartKey) || '[]'); } catch (e) { raw = []; }
      // valida contra o catalogo (nunca confiar no que esta salvo)
      this.items = (Array.isArray(raw) ? raw : []).map((it) => {
        const p = it && bySlug(it.slug);
        const qty = Math.min(20, Math.max(1, parseInt(it && it.qty, 10) || 1));
        return p && p.sizes.includes(it.size) ? { slug: p.slug, size: it.size, qty } : null;
      }).filter(Boolean);
    },
    save() {
      try { localStorage.setItem(CFG.cartKey, JSON.stringify(this.items)); } catch (e) { /* modo privado */ }
      document.dispatchEvent(new CustomEvent('cart:change'));
    },
    add(slug, size, qty = 1) {
      const p = bySlug(slug);
      if (!p || !p.sizes.includes(size)) return false;
      const ex = this.items.find((i) => i.slug === slug && i.size === size);
      if (ex) ex.qty = Math.min(20, ex.qty + qty); else this.items.push({ slug, size, qty: Math.min(20, qty) });
      this.save();
      return true;
    },
    setQty(idx, qty) { if (!this.items[idx]) return; this.items[idx].qty = Math.min(20, Math.max(1, qty)); this.save(); },
    remove(idx) { this.items.splice(idx, 1); this.save(); },
    count() { return this.items.reduce((s, i) => s + i.qty, 0); },
    total() { return this.items.reduce((s, i) => s + bySlug(i.slug).price * i.qty, 0); }
  };

  /* ---------- mensagem do WhatsApp ---------- */
  function waMessage(items) {
    const n = items.reduce((s, i) => s + i.qty, 0);
    const total = items.reduce((s, i) => s + bySlug(i.slug).price * i.qty, 0);
    const lines = items.map((it, k) => {
      const p = bySlug(it.slug);
      return `${k + 1}. ${p.name} ${p.color.name} (${p.sku})\n   Tamanho: ${it.size} | Qtd: ${it.qty} | ${money(p.price * it.qty)}`;
    });
    return `Olá! Quero fechar este pedido na ${BRAND.name}:\n\n${lines.join('\n')}\n\nTotal: ${money(total)} (${n} ${n === 1 ? 'peça' : 'peças'})\n\nPara a entrega:\nNome completo:\nEndereço com CEP:\nForma de pagamento (Pix ou cartão):`;
  }
  const waUrl = (text) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;
  const waHello = () => waUrl(`Olá! Vi as camisetas da ${BRAND.name} no site e quero tirar uma dúvida.`);

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2600);
  }

  /* ---------- drawers (carrinho, medidas, menu) ---------- */
  let lastFocus = null;
  function openDrawer(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.classList.add('is-open'); el.setAttribute('aria-hidden', 'false');
    $('.scrim').classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    const f = el.querySelector('button, a[href], input');
    setTimeout(() => f && f.focus({ preventScroll: true }), 60);
  }
  function closeDrawers() {
    $$('.drawer.is-open').forEach((d) => { d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true'); });
    $('.scrim') && $('.scrim').classList.remove('is-open');
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function trapFocus(e) {
    const d = $('.drawer.is-open') || $('.mnav.is-open');
    if (!d || e.key !== 'Tab') return;
    const f = $$('button:not([disabled]), a[href], input, [tabindex="0"]', d).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function renderCart() {
    const body = $('#cart-body');
    if (!body) return;
    const n = Cart.count();
    $$('.cart-btn__count').forEach((c) => { c.textContent = n; c.dataset.n = n; });
    $$('.cart-btn').forEach((b) => b.setAttribute('aria-label', `Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`));
    const foot = $('#cart-foot');
    if (!Cart.items.length) {
      body.innerHTML = `<div class="empty">${Tee.svg({ hex: '#3a3631', title: 'Carrinho vazio' })}<p>Seu carrinho está vazio.</p><a class="btn btn--ghost" href="index.html#colecao" data-close>Ver coleção ${ICON.arrow}</a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = Cart.items.map((it, i) => {
      const p = bySlug(it.slug);
      return `<div class="line-item" data-i="${i}">
        <a class="line-item__img" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${p.media.front ? `<img src="${esc(p.media.front)}" alt="">` : Tee.svg({ line: p.line, hex: p.color.hex, heather: p.color.heather })}</a>
        <div>
          <div class="line-item__top"><a class="line-item__name" href="${productUrl(p)}">${esc(p.name)}</a><span class="card__price">${money(p.price * it.qty)}</span></div>
          <p class="line-item__meta">${esc(p.color.name)} · Tamanho ${it.size}</p>
          <div class="line-item__bottom">
            <div class="qty qty--sm" role="group" aria-label="Quantidade">
              <button type="button" data-act="dec" aria-label="Diminuir quantidade">${ICON.minus}</button>
              <output aria-live="polite">${it.qty}</output>
              <button type="button" data-act="inc" aria-label="Aumentar quantidade">${ICON.plus}</button>
            </div>
            <button type="button" class="line-item__remove" data-act="rm">Remover</button>
          </div>
        </div>
      </div>`;
    }).join('');
    $('#cart-total').textContent = money(Cart.total());
    $('#cart-count-label').textContent = `${n} ${n === 1 ? 'peça' : 'peças'}`;
    const wa = $('#cart-wa');
    wa.href = waUrl(waMessage(Cart.items));
  }

  function bindCart() {
    const body = $('#cart-body');
    if (!body) return;
    body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (e.target.closest('[data-close]')) { closeDrawers(); return; }
      if (!b) return;
      const row = b.closest('.line-item'); const i = +row.dataset.i;
      if (b.dataset.act === 'inc') Cart.setQty(i, Cart.items[i].qty + 1);
      if (b.dataset.act === 'dec') Cart.setQty(i, Cart.items[i].qty - 1);
      if (b.dataset.act === 'rm') {
        row.classList.add('is-leaving');
        setTimeout(() => Cart.remove(i), reduced ? 0 : 320);
      }
    });
    document.addEventListener('cart:change', renderCart);
    $('#cart-wa').addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('checkout:whatsapp', { detail: { items: Cart.items.slice() } }));
    });
  }

  /* voo da camiseta ate o carrinho */
  function flyToCart(fromEl, p) {
    const btn = $$('.cart-btn').find((b) => b.offsetParent !== null);
    if (reduced || !fromEl || !btn) return;
    const a = fromEl.getBoundingClientRect(); const b = btn.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'fly';
    f.innerHTML = Tee.svg({ line: p.line, hex: p.color.hex });
    document.body.appendChild(f);
    const x0 = a.left + a.width / 2 - 28, y0 = a.top + a.height / 2 - 28;
    const x1 = b.left + b.width / 2 - 28, y1 = b.top + b.height / 2 - 28;
    const anim = f.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1.4)`, opacity: 0 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 80}px) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(.3)`, opacity: 0.2 }
    ], { duration: 820, easing: 'cubic-bezier(.5,0,.3,1)' });
    anim.onfinish = () => f.remove();
  }
  function bumpCart() { $$('.cart-btn').forEach((b) => { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }); }

  function addToCart(slug, size, qty, fromEl, opts = {}) {
    const p = bySlug(slug);
    if (!Cart.add(slug, size, qty)) return false;
    flyToCart(fromEl, p);
    setTimeout(bumpCart, reduced ? 0 : 700);
    if (opts.open !== false) setTimeout(() => openDrawer($('#cart')), reduced ? 0 : 760);
    else toast(`${p.name} ${p.color.name} · ${size} no carrinho`);
    return true;
  }

  /* ---------- card de produto (componente reaproveitavel) ---------- */
  function card(p, i = 0) {
    const sib = siblings(p);
    const media = p.media.front
      ? `<img src="${esc(p.media.front)}" alt="${esc(p.name + ' ' + p.color.name)}" loading="lazy">${p.media.back ? `<img class="card__back" src="${esc(p.media.back)}" alt="" loading="lazy">` : ''}`
      : Tee.svg({ line: p.line, hex: p.color.hex, heather: p.color.heather, cls: 'tee--front', title: `${p.name} ${p.color.name}, frente (ilustração)` }) +
        Tee.svg({ line: p.line, hex: p.color.hex, heather: p.color.heather, view: 'back', cls: 'tee--back', title: `${p.name} ${p.color.name}, costas (ilustração)` });
    return `<article class="card" data-line="${p.line}" data-slug="${p.slug}" style="--i:${i}">
      <div class="card__media">
        <a class="card__link" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">
          <div class="card__stage" data-slot="produto: foto capa + costas + video hover">
            ${media}
            ${p.media.video ? `<video muted playsinline loop preload="none" data-src="${esc(p.media.video)}"></video>` : ''}
            <span class="card__tag label">${p.sku}</span>
            <span class="card__fit label">${CAT.lines[p.line].name}</span>
          </div>
        </a>
        <div class="quick" role="group" aria-label="Adicionar ${esc(p.name + ' ' + p.color.name)} ao carrinho">
          <span class="quick__label label">Adicionar · tamanho</span>
          ${p.sizes.map((s) => `<button type="button" data-quick="${s}" aria-label="Adicionar tamanho ${s}">${s}</button>`).join('')}
        </div>
      </div>
      <a class="card__link" href="${productUrl(p)}">
        <div class="card__meta">
          <div class="card__row"><h3 class="card__name"><span class="sr-only">Camiseta </span>${esc(CAT.lines[p.line].name)}</h3><span class="card__price">${money(p.price)}</span></div>
          <p class="card__color">${esc(p.color.name)}</p>
          <div class="dots" aria-hidden="true">${sib.map((s) => `<i style="background:${s.color.hex}" class="${s.slug === p.slug ? 'is-on' : ''}"></i>`).join('')}</div>
        </div>
      </a>
    </article>`;
  }
  function bindCards(root) {
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]');
      if (!b) return;
      const c = b.closest('.card');
      addToCart(c.dataset.slug, b.dataset.quick, 1, c.querySelector('.card__stage'), { open: false });
      b.textContent = 'ok'; setTimeout(() => { b.textContent = b.dataset.quick; }, 1200);
    });
    // video no hover (quando existir)
    $$('.card video[data-src]', root).forEach((v) => {
      const c = v.closest('.card');
      c.addEventListener('mouseenter', () => { if (!v.src) { v.src = v.dataset.src; v.addEventListener('canplay', () => v.classList.add('is-ready'), { once: true }); } v.play().catch(() => {}); });
      c.addEventListener('mouseleave', () => v.pause());
    });
  }

  /* ---------- guia de medidas (tabela + fita) ---------- */
  function sizeGuide(root, line) {
    const lines = Object.keys(CAT.lines);
    let cur = line || lines[0];
    let val = 54;
    root.innerHTML = `
      <div>
        <div class="tabs" role="tablist" aria-label="Modelo">${lines.map((l) => `<button class="tab" role="tab" type="button" data-line="${l}" aria-selected="${l === cur}">${CAT.lines[l].name}</button>`).join('')}</div>
        <table class="table"><caption class="sr-only">Medidas da peça em centímetros</caption>
          <thead><tr><th scope="col">Tam.</th><th scope="col">Largura</th><th scope="col">Comprimento</th><th scope="col">Manga</th></tr></thead>
          <tbody></tbody></table>
        <p class="table__note">Medidas da peça estendida, em cm. Tolerância de 1 a 2 cm.</p>
      </div>
      <div class="tape">
        <p class="tape__q">Tem uma camiseta que veste bem em você?</p>
        <div class="tape__how">
          <svg viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M38 6c5 7 39 7 44 0l22 8 12 22-14 8-8-9v53H26V35l-8 9-14-8 12-22 22-8Z" stroke="currentColor" stroke-width="1.2"/><path d="M28 34h64" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M28 30v8M92 30v8" stroke="var(--accent)" stroke-width="1.5"/></svg>
          <span>Estenda na mesa e meça de uma axila à outra. Arraste a fita até essa medida.</span>
        </div>
        <div class="tape__value"><output class="tnum" aria-live="polite">${val}</output><span class="label">cm</span></div>
        <div class="tape__range">
          <div class="tape__ticks" aria-hidden="true"></div>
          <input type="range" min="44" max="70" step="1" value="${val}" aria-label="Largura de axila a axila, em centímetros">
          <div class="tape__nums" aria-hidden="true"><span>44</span><span>49</span><span>54</span><span>59</span><span>64</span><span>70</span></div>
        </div>
        <div class="tape__result"><span class="label">Seu tamanho na <b data-l></b></span><strong data-size>M</strong></div>
        <p class="tape__help" data-help></p>
      </div>`;
    const tbody = $('tbody', root), out = $('output', root), range = $('input', root);
    function recommend() {
      const m = CAT.lines[cur].measures; const keys = Object.keys(m);
      let pick = keys.find((k) => m[k].largura >= val - 1);
      let help = 'Folga parecida com a da sua camiseta.';
      if (!pick) { pick = keys[keys.length - 1]; help = 'Sua medida passa do GG: ele pode ficar mais justo que a sua.'; }
      else if (m[pick].largura - val >= 3) help = 'Vai ficar um pouco mais folgada que a sua.';
      if (pick === keys[0] && val < m[keys[0]].largura - 3) help = 'O P é o menor tamanho: deve ficar mais solto que a sua.';
      return { pick, help };
    }
    function render() {
      const m = CAT.lines[cur].measures; const { pick, help } = recommend();
      tbody.innerHTML = Object.keys(m).map((k) => `<tr class="${k === pick ? 'is-match' : ''}"><td>${k}</td><td>${m[k].largura}</td><td>${m[k].comprimento}</td><td>${m[k].manga}</td></tr>`).join('');
      $('[data-l]', root).textContent = CAT.lines[cur].name;
      $('[data-size]', root).textContent = pick;
      $('[data-help]', root).textContent = help;
      out.textContent = val;
      $$('.tab', root).forEach((t) => t.setAttribute('aria-selected', t.dataset.line === cur));
      root.dispatchEvent(new CustomEvent('size:recommend', { detail: { line: cur, size: pick }, bubbles: true }));
    }
    root.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) { cur = t.dataset.line; render(); } });
    range.addEventListener('input', () => { val = +range.value; render(); });
    render();
    return { setLine(l) { cur = l; render(); } };
  }

  /* ---------- header / menu / reveal ---------- */
  function bindHeader() {
    const h = $('.header');
    const solidAlways = document.body.classList.contains('page-solid');
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      h.classList.toggle('is-solid', solidAlways || y > 40);
      const anyOpen = $('.drawer.is-open') || $('.mnav.is-open');
      if (!anyOpen && !solidAlways) h.classList.toggle('is-hidden', y > 420 && y > lastY + 4);
      if (y < lastY - 4) h.classList.remove('is-hidden');
      lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    const mnav = $('.mnav');
    $$('.menu-btn').forEach((b) => b.addEventListener('click', () => {
      mnav.classList.add('is-open'); mnav.setAttribute('aria-hidden', 'false'); b.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden'; lastFocus = b; setTimeout(() => $('.mnav__close').focus(), 50);
    }));
    const closeMenu = () => {
      mnav.classList.remove('is-open'); mnav.setAttribute('aria-hidden', 'true');
      $$('.menu-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      document.documentElement.style.overflow = '';
    };
    if (mnav) {
      $('.mnav__close').addEventListener('click', () => { closeMenu(); lastFocus && lastFocus.focus(); });
      $$('a', mnav).forEach((a) => a.addEventListener('click', closeMenu));
    }

    $$('.cart-btn').forEach((b) => b.addEventListener('click', () => openDrawer($('#cart'))));
    $$('[data-open-sizes]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openDrawer($('#sizes-drawer')); }));
    $$('.drawer [data-dismiss]').forEach((b) => b.addEventListener('click', closeDrawers));
    $('.scrim') && $('.scrim').addEventListener('click', closeDrawers);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { if (mnav && mnav.classList.contains('is-open')) { closeMenu(); } else closeDrawers(); }
      trapFocus(e);
    });
    $$('[data-wa-hello]').forEach((a) => { a.href = waHello(); });
  }

  function bindReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduced) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
  }

  function init() {
    applyBrand();
    if (new URLSearchParams(location.search).get('slots') === '1') document.documentElement.classList.add('show-slots');
    Cart.load();
    bindHeader();
    bindCart();
    renderCart();
    const sg = $('#sizes-drawer-body');
    if (sg) window.Store.sizeDrawer = sizeGuide(sg);
    bindReveal();
    $$('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });
  }

  window.Store = { CFG, CAT, BRAND, $, $$, ICON, money, bySlug, siblings, esc, productUrl, Cart, waMessage, waUrl, waHello, openDrawer, closeDrawers, addToCart, card, bindCards, sizeGuide, toast, reduced, init };
})();
