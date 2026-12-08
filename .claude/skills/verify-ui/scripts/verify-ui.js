// Colado inteiro como `text` do javascript_tool na aba da porta 3000. Define window.__vu.
// Reload (HMR ou navigate) apaga: colar de novo.
window.__vu = {
  // Frame da mesma origem com viewport CSS = largura/zoom, escalado para ocupar a janela:
  // é o layout que o zoom do navegador produz, media queries incluídas.
  // open(1.5) → zoom 150%; open(1, 390) → largura 390 px sem zoom.
  async open(zoom, width, url = location.href) {
    this.close();
    const W = width ?? innerWidth, H = innerHeight;
    const wrap = Object.assign(document.createElement('div'), { id: '__vu' });
    wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#fff;overflow:hidden';
    const f = document.createElement('iframe');
    f.style.cssText = `border:0;width:${Math.round(W / zoom)}px;height:${Math.round(H / zoom)}px;` +
      `transform:scale(${zoom});transform-origin:0 0`;
    f.src = url;
    wrap.append(f);
    document.body.append(wrap);
    await new Promise((r) => { f.onload = r; setTimeout(r, 15000); });
    await this.settle();
    return this.measure();
  },
  doc() {
    const d = document.querySelector('#__vu iframe')?.contentDocument;
    if (!d?.body) throw new Error('frame vazio ou bloqueado (X-Frame-Options/CSP frame-ancestors?)');
    return d;
  },
  // Espera o texto da página parar de mudar (SPA carregando dados).
  async settle(ms = 600, max = 10000) {
    let last = -1;
    for (let t = 0; t < max; t += ms) {
      await new Promise((r) => setTimeout(r, ms));
      const len = this.doc().body.innerText.length;
      if (len === last && len > 0) return;
      last = len;
    }
  },
  // measure() lê o frame; measure(document) lê a aba normal (com o frame fechado).
  measure(d = this.doc()) {
    const w = d.defaultView, root = d.documentElement, vw = root.clientWidth, vh = root.clientHeight;
    const css = (e) => w.getComputedStyle(e);
    const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && css(e).visibility !== 'hidden'; };
    const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
      (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '') +
      ` "${(e.innerText || '').trim().slice(0, 30)}"`;
    const clips = (e) => ['hidden', 'auto', 'scroll', 'clip'].includes(w.getComputedStyle(e).overflowX);
    const past = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > vw + 1; };
    // Passa da viewport sem um ancestral que role ou corte dentro dela; só o mais externo.
    const overflowing = [...d.body.querySelectorAll('*')].filter((e) => {
      if (!past(e) || (e.parentElement !== d.body && past(e.parentElement))) return false;
      for (let a = e.parentElement; a && a !== d.body; a = a.parentElement)
        if (clips(a) && a.getBoundingClientRect().right <= vw + 1) return false;
      return true;
    }).slice(0, 10).map((e) => `${name(e)} right=${Math.round(e.getBoundingClientRect().right)}`);
    const clipped = [...d.body.querySelectorAll('*')].filter((e) =>
      e.children.length === 0 && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && clips(e)
    ).slice(0, 10).map((e) => `${name(e)} ellipsis=${w.getComputedStyle(e).textOverflow === 'ellipsis'} title=${!!e.title}`);
    // Texto que não devia chegar à tela: chave de i18n, interpolação crua, valor JS vazado.
    const junk = [];
    const tw = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode()) && junk.length < 10;) {
      const t = n.textContent.trim(), p = n.parentElement;
      if (!t || !p || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE'].includes(p.tagName) || !shown(p)) continue;
      const key = /^[a-z][\w-]*(\.[a-z_][\w-]*)+$/i.test(t) &&
        !/\.(com|br|net|org|io|pdf|png|jpe?g|svg|xlsx?|docx?|csv|dwg|ifc|zip)$/i.test(t);
      if (key || /\{\{.*?\}\}|\bundefined\b|\bNaN\b|\[object Object\]|Invalid Date/.test(t)) junk.push(`"${t.slice(0, 60)}" em ${name(p)}`);
    }
    const brokenImages = [...d.images].filter((i) => i.complete && i.naturalWidth === 0 && shown(i))
      .slice(0, 10).map((i) => i.currentSrc || i.src || name(i));

    // Controle fora da tela que nenhuma rolagem alcança (ex.: botão do rodapé de um modal no zoom 200%).
    const scrolls = (e, axis) => {
      const o = axis === 'y' ? css(e).overflowY : css(e).overflowX;
      return ['auto', 'scroll'].includes(o) &&
        (axis === 'y' ? e.scrollHeight > e.clientHeight : e.scrollWidth > e.clientWidth);
    };
    const controls = 'button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=menuitem],[role=checkbox],[role=switch]';
    const unreachable = [...d.querySelectorAll(controls)].filter((e) => {
      if (!shown(e)) return false;
      const r = e.getBoundingClientRect();
      const axis = r.bottom > vh + 1 || r.top < -1 ? 'y' : r.right > vw + 1 || r.left < -1 ? 'x' : null;
      if (!axis) return false;
      for (let a = e; a && a !== root; a = a.parentElement) {
        if (a !== e && scrolls(a, axis)) return false;
        // Escondido de propósito por um ancestral que corta (carrossel, painel recolhido).
        const ar = a.getBoundingClientRect();
        if (a !== e && ['hidden', 'clip'].includes(axis === 'y' ? css(a).overflowY : css(a).overflowX) &&
          (axis === 'y' ? r.top >= ar.bottom || r.bottom <= ar.top : r.left >= ar.right || r.right <= ar.left)) return false;
        if (css(a).position === 'fixed') return true;
      }
      return axis === 'y' ? root.scrollHeight <= vh : root.scrollWidth <= vw;
    }).slice(0, 10).map((e) => `${name(e)} top=${Math.round(e.getBoundingClientRect().top)} viewport=${vw}x${vh}`);

    // Elemento visível cujo centro está coberto por outro. Com modal aberto, só olha dentro dele.
    const dialog = [...d.querySelectorAll('[role=dialog],[role=alertdialog],[aria-modal=true],dialog[open]')].filter(shown).pop();
    const scope = dialog ?? d.body;
    const covered = [];
    for (const e of [...scope.querySelectorAll('*')].slice(0, 3000)) {
      if (covered.length >= 10) break;
      const leafText = e.children.length === 0 && (e.innerText || '').trim();
      if (!(e.matches(controls) || leafText) || !shown(e)) continue;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (x < 0 || y < 0 || x > vw || y > vh) continue;
      const top = d.elementFromPoint(x, y);
      // `shown(top)`: a extensão do Claude in Chrome injeta uma div 0×0 que intercepta o hit-test.
      if (top && shown(top) && top !== e && !e.contains(top) && !top.contains(e)) covered.push(`${name(e)} coberto por ${name(top)}`);
    }

    return JSON.stringify({
      cssViewport: [w.innerWidth, w.innerHeight],
      hScroll: root.scrollWidth > vw,
      overflowing,
      clipped,
      unreachable,
      covered: [...new Set(covered)],
      junk,
      brokenImages,
    });
  },
  // Clique dentro do frame. Ref e coordenada erram o alvo no frame escalado.
  click(selectorOrText) {
    const d = this.doc();
    const el = d.querySelector(selectorOrText) ??
      [...d.querySelectorAll('button,a,[role=button],[role=tab],[role=menuitem],label,li')]
        .find((e) => e.innerText?.trim() === selectorOrText);
    if (!el) throw new Error('não achei: ' + selectorOrText);
    el.click();
    return name(el);
    function name(e) { return e.tagName.toLowerCase() + ' "' + (e.innerText || '').trim().slice(0, 30) + '"'; }
  },
  close() { document.getElementById('__vu')?.remove(); return 'closed'; },
  // Stub de rede na janela da aba: net('/api/projetos', 'delay', 8000) | net('/api/projetos', 'error') | net(null, 'off').
  // fetch volta 500; XHR (axios) dispara erro de rede. Vale para requests feitos depois,
  // então chegue na tela por navegação da própria app (clique no menu), não por navigate.
  net(pattern, mode, ms = 8000) {
    const o = (window.__vuOrig ??= {
      fetch: window.fetch, open: XMLHttpRequest.prototype.open, send: XMLHttpRequest.prototype.send,
    });
    window.fetch = o.fetch;
    XMLHttpRequest.prototype.open = o.open;
    XMLHttpRequest.prototype.send = o.send;
    if (mode === 'off') return 'off';
    const re = new RegExp(pattern);
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input.url;
      if (re.test(url)) {
        if (mode === 'error') return new Response('{"message":"verify-ui stub"}', { status: 500, headers: { 'content-type': 'application/json' } });
        await new Promise((r) => setTimeout(r, ms));
      }
      return o.fetch.call(window, input, init);
    };
    XMLHttpRequest.prototype.open = function (m, u, ...rest) { this.__vuUrl = String(u); return o.open.call(this, m, u, ...rest); };
    XMLHttpRequest.prototype.send = function (body) {
      if (!re.test(this.__vuUrl)) return o.send.call(this, body);
      if (mode === 'error') {
        setTimeout(() => { this.dispatchEvent(new ProgressEvent('error')); this.dispatchEvent(new ProgressEvent('loadend')); }, 50);
        return;
      }
      setTimeout(() => o.send.call(this, body), ms);
    };
    return `${mode} em /${pattern}/`;
  },
};
'__vu pronto';
