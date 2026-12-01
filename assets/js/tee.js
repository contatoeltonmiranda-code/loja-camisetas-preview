/* =========================================================
   MOCKUP DE CAMISETA EM SVG (placeholder ate chegarem fotos/videos)
   Tee.svg({ line, hex, heather, view, split, bust, cls })
   - cor via CSS var --tee (troca ao vivo com transicao)
   - partes nomeadas para animar (mangas, corpo, metade de baixo)
   ========================================================= */
(function () {
  let uid = 0;
  const r = (n) => Math.round(n * 10) / 10;

  function geo(line) {
    const o = line === 'oversized';
    return o
      ? { cx: 200, nh: 44, ny: 40, nd: 22, sx: 112, sy: 64, ah: 108, ay: 178, hh: 110, hy: 330, L: 100, a: 52, w: 58 }
      : { cx: 200, nh: 38, ny: 34, nd: 22, sx: 92,  sy: 50, ah: 90,  ay: 146, hh: 94,  hy: 318, L: 84,  a: 36, w: 48 };
  }

  function luminance(hex) {
    const h = hex.replace('#', '');
    const c = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function tone(hex) { return luminance(hex) < 0.08 ? 'dark' : luminance(hex) > 0.45 ? 'light' : 'mid'; }

  function paths(g, view) {
    const { cx, nh, ny, nd, sx, sy, ah, ay, hh, hy, L, a, w } = g;
    const back = view === 'back';
    const neckTop = back
      ? `M${cx - nh},${ny} C${cx - nh + 14},${ny + 8} ${cx + nh - 14},${ny + 8} ${cx + nh},${ny}`
      : `M${cx - nh},${ny} C${cx - nh + 10},${ny + nd + 6} ${cx + nh - 10},${ny + nd + 6} ${cx + nh},${ny}`;
    const body =
      `${neckTop} L${cx + sx},${sy} C${cx + sx - 10},${sy + 30} ${cx + ah - 2},${ay - 30} ${cx + ah},${ay} ` +
      `C${cx + ah + 2},${ay + 50} ${cx + hh},${hy - 60} ${cx + hh},${hy} ` +
      `C${r(cx + hh * 0.35)},${hy + 8} ${r(cx - hh * 0.35)},${hy + 8} ${cx - hh},${hy} ` +
      `C${cx - hh},${hy - 60} ${cx - ah - 2},${ay + 50} ${cx - ah},${ay} ` +
      `C${cx - ah + 2},${ay - 30} ${cx - sx + 10},${sy + 30} ${cx - sx},${sy} Z`;

    const rad = (a * Math.PI) / 180;
    const d = [Math.cos(rad), Math.sin(rad)];
    const n = [-Math.sin(rad), Math.cos(rad)];
    const S = [cx + sx, sy];
    const E1 = [S[0] + L * d[0], S[1] + L * d[1]];
    const E2 = [E1[0] + w * n[0], E1[1] + w * n[1]];
    const A = [cx + ah, ay];
    const C1 = [S[0] + d[0] * L * 0.5 - n[0] * 6, S[1] + d[1] * L * 0.5 - n[1] * 6];
    const C2 = [(E2[0] + A[0]) / 2 + n[0] * 4, (E2[1] + A[1]) / 2 + n[1] * 4];
    const sleeve =
      `M${r(S[0])},${r(S[1])} Q${r(C1[0])},${r(C1[1])} ${r(E1[0])},${r(E1[1])} L${r(E2[0])},${r(E2[1])} ` +
      `Q${r(C2[0])},${r(C2[1])} ${A[0]},${A[1]} C${A[0] + 2},${A[1] - 40} ${S[0] - 6},${S[1] + 34} ${S[0]},${S[1]} Z`;
    // bainha da manga (costura) paralela a abertura
    const k = 9;
    const hemSleeve = `M${r(E1[0] - d[0] * k)},${r(E1[1] - d[1] * k)} L${r(E2[0] - d[0] * k)},${r(E2[1] - d[1] * k)}`;
    const hemBody = `M${cx - hh + 3},${hy - 11} C${r(cx - hh * 0.35)},${hy - 3} ${r(cx + hh * 0.35)},${hy - 3} ${cx + hh - 3},${hy - 11}`;
    const inner = `M${cx - nh},${ny} C${cx - nh + 14},${ny + 8} ${cx + nh - 14},${ny + 8} ${cx + nh},${ny} ` +
      `C${cx + nh - 10},${ny + nd + 6} ${cx - nh + 10},${ny + nd + 6} ${cx - nh},${ny} Z`;
    const ribFront = `M${cx - nh + 1},${ny + 1} C${cx - nh + 11},${ny + nd + 4} ${cx + nh - 11},${ny + nd + 4} ${cx + nh - 1},${ny + 1}`;
    const ribBack = `M${cx - nh + 1},${ny + 1} C${cx - nh + 14},${ny + 9} ${cx + nh - 14},${ny + 9} ${cx + nh - 1},${ny + 1}`;
    const folds = back
      ? [`M${cx - 40},${ay + 10} Q${cx},${ay + 70} ${cx + 30},${hy - 60}`, `M${cx + ah - 14},${ay + 20} Q${cx + ah - 40},${ay + 120} ${cx + ah - 20},${hy - 40}`]
      : [`M${cx - ah + 12},${ay + 6} Q${cx - 30},${ay + 60} ${cx - 50},${hy - 70}`,
         `M${cx + ah - 10},${ay + 12} Q${cx + 40},${ay + 110} ${cx + 18},${hy - 30}`,
         `M${cx - 20},${ny + nd + 30} Q${cx - 6},${ny + nd + 80} ${cx + 4},${ny + nd + 130}`];
    return { body, sleeve, hemSleeve, hemBody, inner, ribFront, ribBack, folds, S, A };
  }

  function bust(g, id) {
    const { cx, sx, sy, ny, hy } = g;
    return `
    <g class="tee__bust" aria-hidden="true">
      <defs>
        <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2a2723"/><stop offset=".42" stop-color="#57514a"/><stop offset="1" stop-color="#24211e"/>
        </linearGradient>
        <linearGradient id="bf${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".82" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <mask id="bm${id}"><rect x="0" y="-60" width="400" height="${hy + 120}" fill="url(#bf${id})"/></mask>
      </defs>
      <g mask="url(#bm${id})">
        <rect x="${cx - 3}" y="${hy + 20}" width="6" height="90" fill="#24211d"/>
        <path d="M${cx - 19},${ny - 46} L${cx - 21},${ny + 6} L${cx + 21},${ny + 6} L${cx + 19},${ny - 46} Z" fill="url(#bg${id})"/>
        <ellipse cx="${cx}" cy="${ny - 46}" rx="19" ry="6" fill="#6b645b"/>
        <path d="M${cx - 21},${ny + 2} C${cx - 60},${sy - 6} ${cx - sx + 4},${sy - 4} ${cx - sx + 2},${sy + 30} C${cx - sx + 8},${sy + 110} ${cx - sx + 22},${hy - 90} ${cx - sx + 12},${hy + 30} L${cx + sx - 12},${hy + 30} C${cx + sx - 22},${hy - 90} ${cx + sx - 8},${sy + 110} ${cx + sx - 2},${sy + 30} C${cx + sx - 4},${sy - 4} ${cx + 60},${sy - 6} ${cx + 21},${ny + 2} Z" fill="url(#bg${id})"/>
      </g>
    </g>`;
  }

  function svg(opts) {
    const o = Object.assign({ line: 'essencial', hex: '#1A1918', heather: false, view: 'front', split: false, bust: false, cls: '', title: '' }, opts);
    const g = geo(o.line);
    const p = paths(g, o.view);
    const id = 't' + (++uid);
    const mid = Math.round((g.sy + g.hy) / 2 + 10);
    const heather = o.heather
      ? `<filter id="h${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .55"/></feComponentTransfer><feComposite in2="SourceGraphic" operator="in"/></filter>`
      : '';
    const heatherLayer = (d, t) => (o.heather ? `<path d="${d}" ${t || ''} filter="url(#h${id})" fill="#fff" opacity=".5"/>` : '');

    const bodyCore = `
        <path class="tee__fill" d="${p.body}"/>
        ${heatherLayer(p.body)}
        <path d="${p.body}" fill="url(#side${id})"/>
        <path d="${p.body}" fill="url(#hl${id})" class="tee__hl"/>
        <g clip-path="url(#cb${id})" filter="url(#blur${id})" class="tee__folds">
          ${p.folds.map((f) => `<path d="${f}" stroke="#000" stroke-opacity=".13" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${f}" transform="translate(-9 -2)" stroke="#fff" stroke-opacity=".05" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
        </g>
        <path d="${p.hemBody}" class="tee__stitch"/>
        ${o.view === 'front'
          ? `<path class="tee__inner" d="${p.inner}"/>
             <rect class="tee__label" x="${g.cx - 9}" y="${g.ny + 4}" width="18" height="7" rx=".5"/>
             <path d="${p.ribBack}" class="tee__rib tee__rib--back"/>
             <path d="${p.ribFront}" class="tee__rib"/>`
          : `<path d="${p.ribBack}" class="tee__rib"/>`}
        <path d="M${g.cx - g.nh},${g.ny} L${g.cx - g.sx},${g.sy}" class="tee__seam"/>
        <path d="M${g.cx + g.nh},${g.ny} L${g.cx + g.sx},${g.sy}" class="tee__seam"/>`;

    const sleeve = (side) => `
      <g class="tee__sleeve tee__sleeve--${side}" ${side === 'l' ? `transform="translate(400 0) scale(-1 1)"` : ''}>
        <g class="tee__sleeve-in">
          <path class="tee__fill" d="${p.sleeve}"/>
          ${heatherLayer(p.sleeve)}
          <path d="${p.sleeve}" fill="url(#sl${id})"/>
          <path d="${p.hemSleeve}" class="tee__stitch"/>
        </g>
      </g>`;

    const body = o.split
      ? `<g class="tee__lower"><g class="tee__lower-in"><g clip-path="url(#lo${id})">${bodyCore}<path class="tee__lower-shade" d="${p.body}"/></g></g></g>
         <g class="tee__upper" clip-path="url(#up${id})">${bodyCore}</g>
         <path class="tee__crease" d="M${g.cx - g.ah},${mid} L${g.cx + g.ah},${mid}"/>`
      : `<g class="tee__body">${bodyCore}</g>`;

    return `<svg class="tee ${o.cls}" viewBox="0 -70 400 ${g.hy + 120}" data-line="${o.line}" data-view="${o.view}" data-tone="${tone(o.hex)}" style="--tee:${o.hex}" role="img" aria-label="${o.title || 'Camiseta ' + o.line}" focusable="false">
      <defs>
        <linearGradient id="side${id}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".2" stop-color="#000" stop-opacity="0"/>
          <stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/>
        </linearGradient>
        <linearGradient id="hl${id}" x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
          <stop offset=".9" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/>
        </linearGradient>
        <linearGradient id="sl${id}" x1="0" y1="0" x2="1" y2=".6">
          <stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".3"/>
        </linearGradient>
        <clipPath id="sd${id}"><rect class="tee__side-rect" x="0" y="-80" width="400" height="700"/></clipPath>
        <clipPath id="cb${id}"><path d="${p.body}"/></clipPath>
        <clipPath id="up${id}"><rect x="0" y="-80" width="400" height="${mid + 80}"/></clipPath>
        <clipPath id="lo${id}"><rect x="0" y="${mid}" width="400" height="${g.hy}"/></clipPath>
        <filter id="blur${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
        <filter id="sh${id}" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
        ${heather}
      </defs>
      ${o.title ? `<title>${o.title}</title>` : ''}
      <ellipse class="tee__shadow" cx="200" cy="${g.hy + 24}" rx="${g.hh + 34}" ry="11" filter="url(#sh${id})"/>
      ${o.bust ? bust(g, id) : ''}
      <g class="tee__garment"${o.split ? ` clip-path="url(#sd${id})"` : ''}>
        ${sleeve('l')}${sleeve('r')}
        ${body}
      </g>
    </svg>`;
  }

  function setColor(el, hex, heather) {
    const s = el.matches && el.matches('svg.tee') ? [el] : el.querySelectorAll('svg.tee');
    s.forEach((t) => { t.style.setProperty('--tee', hex); t.dataset.tone = tone(hex); });
  }

  /* textura de malha (macro do tecido) - placeholder da foto macro */
  function knit(hex, heather) {
    const id = 'k' + (++uid);
    return `<svg class="knit" viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice" style="--tee:${hex}" data-tone="${tone(hex)}" role="img" aria-label="Detalhe da malha (ilustração)" focusable="false">
      <defs>
        <pattern id="p${id}" width="7" height="6" patternUnits="userSpaceOnUse">
          <rect width="7" height="6" class="knit__bg"/>
          <ellipse cx="2" cy="3" rx="1.25" ry="3.1" transform="rotate(-24 2 3)" class="knit__leg"/>
          <ellipse cx="5" cy="3" rx="1.25" ry="3.1" transform="rotate(24 5 3)" class="knit__leg"/>
          <ellipse cx="1.7" cy="2.2" rx=".45" ry="1.5" transform="rotate(-24 1.7 2.2)" class="knit__hi"/>
          <ellipse cx="4.7" cy="2.2" rx=".45" ry="1.5" transform="rotate(24 4.7 2.2)" class="knit__hi"/>
        </pattern>
        ${heather ? `<filter id="f${id}"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .5"/></feComponentTransfer></filter>` : ''}
        <radialGradient id="v${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
      </defs>
      <rect width="240" height="240" fill="url(#p${id})"/>
      ${heather ? `<rect width="240" height="240" fill="#fff" filter="url(#f${id})" opacity=".55"/>` : ''}
      <rect width="240" height="240" fill="url(#v${id})"/>
    </svg>`;
  }

  window.Tee = { svg, setColor, knit, tone, geo };
})();
