/* =========================================================
   HOME: hero, colecao com filtro, scroll-scrub, medidas
   ========================================================= */
(function () {
  const S = window.Store;
  const { $, $$, CAT, CFG } = S;
  S.init();

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const ess = CAT.products.filter((p) => p.line === 'essencial');

  /* ---------- HERO ---------- */
  const stage = $('#hero-stage');
  stage.innerHTML = Tee.svg({ line: 'essencial', hex: ess[0].color.hex, title: 'Camiseta Essencial (ilustração)' });
  const heroTee = $('svg', stage);
  const sw = $('#hero-swatches');
  sw.innerHTML = ess.map((p, i) => `<i style="background:${p.color.hex}" class="${i === 0 ? 'is-on' : ''}"></i>`).join('');
  let hi = 0, heroTimer = null, heroVisible = true;
  function heroNext() {
    hi = (hi + 1) % ess.length;
    Tee.setColor(heroTee, ess[hi].color.hex);
    $$('i', sw).forEach((d, k) => d.classList.toggle('is-on', k === hi));
    $('#hero-color').textContent = ess[hi].color.name;
  }
  function heroPlay() { if (!S.reduced && !heroTimer && heroVisible && !document.hidden) heroTimer = setInterval(heroNext, 3200); }
  function heroStop() { clearInterval(heroTimer); heroTimer = null; }
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; heroVisible ? heroPlay() : heroStop(); }).observe($('.hero'));
  document.addEventListener('visibilitychange', () => (document.hidden ? heroStop() : heroPlay()));
  heroPlay();
  if (!S.reduced) document.documentElement.classList.add('is-intro');

  // slot de video do hero
  const vsrc = innerWidth < 760 && CFG.media.heroVideoMobile ? CFG.media.heroVideoMobile : CFG.media.heroVideo;
  if (vsrc && !S.reduced) {
    const v = $('#hero-video');
    if (CFG.media.heroPoster) v.poster = CFG.media.heroPoster;
    v.src = vsrc; v.autoplay = true;
    v.addEventListener('canplay', () => { v.classList.add('is-ready'); v.play().catch(() => {}); heroStop(); }, { once: true });
  }

  /* ---------- COLECAO ---------- */
  const grid = $('#grid');
  grid.innerHTML = CAT.products.map((p, i) => S.card(p, i)).join('') +
    `<a class="tile" href="#medidas"><span class="tile__k label">Tamanho</span><span class="tile__t">Não sabe o tamanho? Meça uma camiseta sua.</span><span class="tile__a label">Abrir guia de medidas</span></a>
     <a class="tile" href="#como-pedir"><span class="tile__k label">Pedido</span><span class="tile__t">Monte o carrinho aqui. A gente fecha no WhatsApp.</span><span class="tile__a label">Ver como funciona</span></a>`;
  S.bindCards(grid);
  function filter(line, animate) {
    $$('.filter').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === line));
    let k = 0;
    $$('.tile', grid).forEach((t) => t.classList.toggle('is-out', line !== 'all'));
    $$('.card', grid).forEach((c) => {
      const show = line === 'all' || c.dataset.line === line;
      c.classList.toggle('is-out', !show);
      c.classList.remove('is-in');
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

  /* ---------- DO DOBRADO AO VESTIDO (scroll-scrub) ---------- */
  const fold = $('#caimento');
  const fstage = $('#fold-stage');
  const seq = CFG.media.foldSequence || {};
  let draw;

  if (seq.pattern && seq.count > 0) {
    // slot: sequencia real de frames (Bia/Veo -> ffmpeg -> webp)
    const cv = document.createElement('canvas'); fstage.appendChild(cv);
    const ctx = cv.getContext('2d'); const imgs = [];
    for (let i = 1; i <= seq.count; i++) { const im = new Image(); im.decoding = 'async'; im.src = seq.pattern.replace('{i}', String(i).padStart(4, '0')); imgs.push(im); }
    draw = (p) => {
      const im = imgs[Math.round(p * (seq.count - 1))];
      if (!im || !im.complete) return;
      cv.width = im.naturalWidth; cv.height = im.naturalHeight; ctx.drawImage(im, 0, 0);
    };
  } else {
    const f0 = ess.find((x) => x.slug.endsWith('areia')) || ess[0];
    fstage.innerHTML = Tee.svg({ line: 'essencial', hex: f0.color.hex, split: true, bust: true, title: 'Camiseta Essencial saindo dobrada e sendo vestida (ilustração)' });
    const t = $('svg', fstage);
    const sleeves = $$('.tee__sleeve-in', t);
    const lower = $('.tee__lower-in', t);
    const lowerShade = $('.tee__lower-shade', t);
    const crease = $('.tee__crease', t);
    const garment = $('.tee__garment', t);
    const sideRect = $('.tee__side-rect', t);
    const bust = $('.tee__bust', t);
    const shadow = $('.tee__shadow', t);
    const g = Tee.geo('essencial');
    const mid = Math.round((g.sy + g.hy) / 2 + 10);
    draw = (p) => {
      const u = smooth(0.03, 0.17, p);         // barra desdobra
      const sd = smooth(0.17, 0.33, p);        // laterais abrem
      const s2 = smooth(0.38, 0.6, p);         // levanta, busto aparece
      const s3 = smooth(0.64, 0.9, p);         // veste
      lower.setAttribute('transform', `translate(0 ${mid}) scale(1 ${lerp(-1, 1, u).toFixed(3)}) translate(0 ${-mid})`);
      lowerShade.style.opacity = ((1 - u) * 0.45).toFixed(3);
      crease.style.strokeOpacity = ((1 - u) * 0.3 + (1 - sd) * 0.1).toFixed(3);
      const half = lerp(g.ah * 0.64, 200, sd);
      sideRect.setAttribute('x', (200 - half).toFixed(1));
      sideRect.setAttribute('width', (half * 2).toFixed(1));
      const SX = g.cx + g.sx, SY = g.sy;
      sleeves.forEach((s) => { s.setAttribute('transform', `translate(${SX} ${SY}) rotate(${(s3 * 22).toFixed(2)}) scale(${lerp(0.55, 1, sd).toFixed(3)}) translate(${-SX} ${-SY})`); });
      const ty = (1 - u) * ((g.hy - mid) / 2) - s2 * 10;
      const sc = lerp(1.12, 1, u) * 1;
      garment.setAttribute('transform', `translate(200 ${(250 + ty).toFixed(1)}) scale(${(sc * lerp(1, 0.95, s3)).toFixed(4)} ${sc.toFixed(4)}) translate(-200 -250)`);
      bust.style.opacity = s2.toFixed(3);
      bust.setAttribute('transform', `translate(0 ${((1 - s2) * 24).toFixed(1)})`);
      shadow.style.opacity = lerp(0.85, 0.35, s2).toFixed(3);
    };
    // troca de cor ao vivo
    const fc = $('#fold-colors');
    fc.insertAdjacentHTML('beforeend', ess.map((p, i) => `<button class="swatch" type="button" role="radio" aria-checked="${p === f0}" aria-label="${p.color.name}" data-hex="${p.color.hex}"><i style="background:${p.color.hex}"></i></button>`).join(''));
    fc.addEventListener('click', (e) => {
      const b = e.target.closest('.swatch'); if (!b) return;
      $$('.swatch', fc).forEach((x) => x.setAttribute('aria-checked', x === b));
      Tee.setColor(t, b.dataset.hex);
    });
  }

  const steps = $$('.fold__step', fold);
  const bars = $$('.fold__progress i', fold);
  const marker = $('.fold__scale i', fold);
  let ticking = false, lastStep = -1;
  function onFold() {
    ticking = false;
    const r = fold.getBoundingClientRect();
    const total = fold.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    if (r.bottom < 0 || r.top > innerHeight) return;
    draw(p);
    const st = p < 0.36 ? 0 : p < 0.64 ? 1 : 2;
    if (st !== lastStep) { steps.forEach((s, k) => s.classList.toggle('is-on', k === st)); $$('.fold__progress li', fold).forEach((l, k) => l.classList.toggle('is-on', k === st)); lastStep = st; }
    bars.forEach((b, k) => { b.style.transform = `scaleX(${clamp((p - k / 3) * 3).toFixed(3)})`; });
    if (marker) marker.style.top = `${(p * 100).toFixed(2)}%`;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onFold); } }, { passive: true });
  addEventListener('resize', onFold);
  draw(0); onFold();

  /* ---------- MEDIDAS ---------- */
  S.sizeGuide($('#sizes-home'), 'essencial');

  // ancora na colecao quando vem de filtro do rodape
  if (qLine && location.hash === '#colecao') setTimeout(() => $('#colecao').scrollIntoView(), 50);
})();
