/* =========================================================
   APP COMPARTILHADO: marca, carrinho, drawers, WhatsApp, cards,
   placeholders de foto real, guia de medidas, reveal.
   v2 (01/12/2026): casca nova na linguagem da LP Caroline Alves.
   Funcionalidade da v1 mantida (carrinho, mensagem, medidas).
   No WooCommerce: o carrinho vira o cart do Woo + checkout por
   WhatsApp, ou mantem este drawer via fragments.
   ========================================================= */
(function () {
  const CFG = window.STORE_CONFIG;
  const CAT = window.CATALOG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BRAND = CFG.brand;

  /* ---------- utilidades ---------- */
  const money = (n) => n.toLocaleString(CFG.locale, { style: 'currency', currency: CFG.currency });
  const bySlug = (slug) => CAT.products.find((p) => p.slug === slug);
  const siblings = (p) => CAT.products.filter((x) => x.line === p.line);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const productUrl = (p) => `produto.html?p=${encodeURIComponent(p.slug)}`;

  /* icones do sprite inline (Phosphor thin + symbols da LP Caroline) */
  const ico = (id, cls = '') => `<svg class="ico ${cls}" aria-hidden="true" focusable="false" viewBox="0 0 ${id === 'wa' || id === 'estrela' ? 24 : 256} ${id === 'wa' || id === 'estrela' ? 24 : 256}"><use href="#i-${id}"/></svg>`;
  const ICON = { bag: ico('shopping-bag'), close: ico('x'), plus: ico('plus'), minus: ico('minus'), arrow: ico('arrow-right', 'arrow'), wa: ico('wa'), drag: ico('arrows-clockwise') };

  /* tom da cor (para o icone dentro do disco ficar legivel) */
  function luminance(hex) {
    const h = hex.replace('#', '');
    const c = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const tone = (hex) => (luminance(hex) > 0.36 ? 'light' : 'dark');

  /* ---------- PLACEHOLDER DE FOTO REAL ----------
     Nenhuma imagem gerada: um quadro neutro (areia, filete cobre interno) que diz
     QUAL foto real entra ali. Com produto, o disco mostra a cor da peca (troca ao vivo). */
  const VIEWS = {
    frente: { k: 'Foto real', t: 'Frente', s: '1200 x 1500 · webp', i: 'camera' },
    costas: { k: 'Foto real', t: 'Costas', s: '1200 x 1500 · webp', i: 'camera' },
    tecido: { k: 'Foto real', t: 'Macro da malha', s: '1200 x 1200 · webp', i: 'lupa' },
    video: { k: 'Vídeo real', t: 'Peça em movimento', s: '6 a 10 s · mp4 mudo', i: 'video-camera' },
    giro: { k: 'Fotos reais', t: 'Giro 360°', s: '24 fotos · webp', i: 'arrows-clockwise' }
  };
  function ph(o = {}) {
    const v = VIEWS[o.view] || null;
    const k = o.k || (v && v.k) || 'Foto real';
    const t = o.t || (v && v.t) || '';
    const s = o.s || (v && v.s) || '';
    const p = o.p;
    const disco = p
      ? `<span class="ph__disco${p.color.heather ? ' ph__disco--mescla' : ''}" data-tone="${tone(p.color.hex)}" style="--cor:${p.color.hex}">${ico(o.view === 'tecido' ? 'lupa' : o.view === 'video' ? 'video-camera' : o.view === 'giro' ? 'arrows-clockwise' : 't-shirt')}</span>`
      : `<span class="ph__ico">${ico((v && v.i) || o.icon || 'camera')}</span>`;
    const quem = p && !o.semNome ? `<span class="ph__t">${esc(t ? t + ' · ' : '')}${esc(p.color.name)}</span>` : (t ? `<span class="ph__t">${esc(t)}</span>` : '');
    return `<div class="ph${o.cls ? ' ' + o.cls : ''}" role="img" aria-label="${esc(o.alt || `Espaço para ${k.toLowerCase()}: ${t}${p ? ' ' + p.name + ' ' + p.color.name : ''}`)}">
      ${disco}
      ${o.semInfo ? '' : `<span class="ph__info" aria-hidden="true"><span class="ph__k">${esc(k)}</span>${quem}${s ? `<span class="ph__s">${esc(s)}</span>` : ''}</span>`}
    </div>`;
  }
  /* foto real se existir no catalogo/config, senao placeholder */
  function media(src, alt, phOpts, imgAttrs = '') {
    return src ? `<img src="${esc(src)}" alt="${esc(alt)}" ${imgAttrs}>` : ph(phOpts);
  }

  /* ---------- marca ---------- */
  function applyBrand() {
    $$('[data-brand="name"]').forEach((el) => { el.textContent = BRAND.name; });
    $$('[data-brand="tagline"]').forEach((el) => { el.textContent = BRAND.tagline; });
  }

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

  /* ---------- mensagem do WhatsApp (igual a v1) ---------- */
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

  /* ---------- drawers (carrinho, medidas) ---------- */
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

  function swatchDot(p) {
    return `<span class="dot-cor${p.color.heather ? ' dot-cor--mescla' : ''}" style="--cor:${p.color.hex}" aria-hidden="true"></span>`;
  }

  function renderCart() {
    const body = $('#cart-body');
    const n = Cart.count();
    $$('.cart-btn__count').forEach((c) => { c.textContent = n; c.dataset.n = n; });
    $$('.cart-btn').forEach((b) => b.setAttribute('aria-label', `Abrir carrinho, ${n} ${n === 1 ? 'item' : 'itens'}`));
    if (!body) return;
    const foot = $('#cart-foot');
    if (!Cart.items.length) {
      body.innerHTML = `<div class="empty"><span class="empty__ico">${ICON.bag}</span><p class="empty__t">Seu carrinho está <em>vazio.</em></p><p class="empty__s">Escolha a cor e o tamanho na coleção.</p><a class="btn btn--linha" href="index.html#colecao" data-close><span>Ver a coleção</span>${ICON.arrow}</a></div>`;
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    body.innerHTML = Cart.items.map((it, i) => {
      const p = bySlug(it.slug);
      return `<div class="line-item" data-i="${i}">
        <a class="line-item__img" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">${p.media.front ? `<img src="${esc(p.media.front)}" alt="">` : ph({ p, view: 'frente', semInfo: true, cls: 'ph--mini' })}</a>
        <div>
          <div class="line-item__top"><a class="line-item__name" href="${productUrl(p)}">${esc(p.name)}</a><span class="line-item__price">${money(p.price * it.qty)}</span></div>
          <p class="line-item__meta">${swatchDot(p)}${esc(p.color.name)} · Tamanho ${it.size}</p>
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
    $('#cart-wa').href = waUrl(waMessage(Cart.items));
  }

  function bindCart() {
    const body = $('#cart-body');
    if (!body) return;
    body.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { closeDrawers(); return; }
      const b = e.target.closest('[data-act]');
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

  /* voo da cor da peca ate o carrinho (disco, sem imagem) */
  function flyToCart(fromEl, p) {
    const btn = $$('.cart-btn').find((b) => b.offsetParent !== null);
    if (reduced || !fromEl || !btn) return;
    const a = fromEl.getBoundingClientRect(); const b = btn.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'fly'; f.style.setProperty('--cor', p.color.hex);
    document.body.appendChild(f);
    const x0 = a.left + a.width / 2 - 22, y0 = a.top + a.height / 2 - 22;
    const x1 = b.left + b.width / 2 - 22, y1 = b.top + b.height / 2 - 22;
    const anim = f.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1.6)`, opacity: 0 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 90}px) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${x1}px, ${y1}px) scale(.35)`, opacity: 0.3 }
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

  /* ---------- card de produto ---------- */
  function card(p, i = 0) {
    const sib = siblings(p);
    const L = CAT.lines[p.line];
    const front = media(p.media.front, `${p.name} ${p.color.name}, frente`, { p, view: 'frente' }, 'loading="lazy" decoding="async"');
    const back = media(p.media.back, '', { p, view: 'costas', cls: 'ph--costas' }, 'loading="lazy" decoding="async"');
    return `<article class="card sr" data-line="${p.line}" data-slug="${p.slug}" style="--i:${i}">
      <div class="card__media">
        <a class="card__link" href="${productUrl(p)}" tabindex="-1" aria-hidden="true">
          <div class="card__stage" data-slot="produto: foto frente + costas (hover) + video">
            <div class="card__face card__face--front">${front}</div>
            <div class="card__face card__face--back">${back}</div>
            ${p.media.video ? `<video muted playsinline loop preload="none" data-src="${esc(p.media.video)}"></video>` : ''}
          </div>
        </a>
        <span class="card__fit">${esc(L.name)}</span>
        <div class="quick" role="group" aria-label="Adicionar ${esc(p.name + ' ' + p.color.name)} ao carrinho">
          <span class="quick__label">Adicionar</span>
          ${p.sizes.map((s) => `<button type="button" data-quick="${s}" aria-label="Adicionar tamanho ${s}">${s}</button>`).join('')}
        </div>
      </div>
      <a class="card__link card__meta" href="${productUrl(p)}">
        <div class="card__row"><h3 class="card__name"><span class="sr-only">Camiseta </span>${esc(L.name)} <em>${esc(p.color.name)}</em></h3><span class="card__price">${money(p.price)}</span></div>
        <span class="card__sub">${esc(L.fit)}</span>
        <span class="dots" aria-hidden="true">${sib.map((s) => `<i style="--cor:${s.color.hex}" class="${s.slug === p.slug ? 'is-on' : ''}${s.color.heather ? ' is-mescla' : ''}"></i>`).join('')}</span>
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
      <div class="sizes__tabela">
        <div class="tabs" role="tablist" aria-label="Modelo">${lines.map((l) => `<button class="tab" role="tab" type="button" data-line="${l}" aria-selected="${l === cur}">${CAT.lines[l].name}</button>`).join('')}</div>
        <table class="table"><caption class="sr-only">Medidas da peça em centímetros</caption>
          <thead><tr><th scope="col">Tam.</th><th scope="col">Largura</th><th scope="col">Comprimento</th><th scope="col">Manga</th></tr></thead>
          <tbody></tbody></table>
        <p class="table__note">Medidas da peça estendida, em cm. Tolerância de 1 a 2 cm.</p>
      </div>
      <div class="tape">
        <p class="tape__q">Tem uma camiseta que veste bem em você?</p>
        <div class="tape__how">
          <svg viewBox="0 0 120 90" fill="none" aria-hidden="true"><path d="M38 6c5 7 39 7 44 0l22 8 12 22-14 8-8-9v53H26V35l-8 9-14-8 12-22 22-8Z" stroke="currentColor" stroke-width="1.2"/><path d="M28 34h64" stroke="var(--cobre)" stroke-width="1.5" stroke-dasharray="3 2"/><path d="M28 30v8M92 30v8" stroke="var(--cobre)" stroke-width="1.5"/></svg>
          <span>Estenda na mesa e meça de uma axila à outra. Arraste a fita até essa medida.</span>
        </div>
        <div class="tape__value"><output class="tnum" aria-live="polite">${val}</output><span>cm</span></div>
        <div class="tape__range">
          <div class="tape__ticks" aria-hidden="true"></div>
          <input type="range" min="44" max="70" step="1" value="${val}" aria-label="Largura de axila a axila, em centímetros">
          <div class="tape__nums" aria-hidden="true"><span>44</span><span>49</span><span>54</span><span>59</span><span>64</span><span>70</span></div>
        </div>
        <div class="tape__result"><span>Seu tamanho na <b data-l></b></span><strong data-size>M</strong></div>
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
      range.style.setProperty('--p', `${((val - 44) / 26 * 100).toFixed(2)}%`);
      $$('.tab', root).forEach((t) => t.setAttribute('aria-selected', t.dataset.line === cur));
      root.dispatchEvent(new CustomEvent('size:recommend', { detail: { line: cur, size: pick }, bubbles: true }));
    }
    root.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) { cur = t.dataset.line; render(); } });
    range.addEventListener('input', () => { val = +range.value; render(); });
    render();
    return { setLine(l) { cur = l; render(); } };
  }

  /* ---------- topo, menu, carrinho flutuante ---------- */
  function bindHeader() {
    const fab = $('.cart-fab');
    const topo = $('.topo');
    const onScroll = () => {
      const y = scrollY;
      if (fab) fab.classList.toggle('is-scrolled', y > 80);
      if (topo) topo.classList.toggle('is-away', y > 80);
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

  /* ---------- REVEAL (LP Caroline: opacity + translateY, stagger por irmao + varredura rAF) ---------- */
  function bindReveal() {
    window.__revealPronto = true;
    const alvos = () => $$('.sr:not(.sr-visible)');
    function revela(el, atraso) {
      if (el.classList.contains('sr-visible')) return;
      if (atraso) setTimeout(() => el.classList.add('sr-visible'), atraso); else el.classList.add('sr-visible');
    }
    if (reduced || !('IntersectionObserver' in window)) { alvos().forEach((el) => el.classList.add('sr-visible')); return { observe() { alvos().forEach((el) => el.classList.add('sr-visible')); } }; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const irmaos = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, (c) => c.classList.contains('sr') && !c.classList.contains('sr-visible')) : [];
        const i = Math.max(0, irmaos.indexOf(el));
        revela(el, Math.min(i, 4) * 90);
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    let pendente = false;
    function varre() {
      pendente = false;
      const h = innerHeight;
      alvos().forEach((el) => { if (el.offsetParent !== null && el.getBoundingClientRect().top < h * 0.94) { revela(el, 0); io.unobserve(el); } });
    }
    const agenda = () => { if (!pendente) { pendente = true; requestAnimationFrame(varre); } };
    addEventListener('scroll', agenda, { passive: true });
    addEventListener('resize', agenda);
    addEventListener('load', agenda);
    const api = { observe() { alvos().forEach((el) => io.observe(el)); agenda(); } };
    api.observe();
    return api;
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
    window.Store.reveal = bindReveal();
    $$('[data-year]').forEach((e) => { e.textContent = new Date().getFullYear(); });
  }

  window.Store = { CFG, CAT, BRAND, $, $$, ICON, ico, ph, media, tone, money, bySlug, siblings, esc, productUrl, Cart, waMessage, waUrl, waHello, openDrawer, closeDrawers, addToCart, card, bindCards, sizeGuide, toast, reduced, init, swatchDot };
})();
