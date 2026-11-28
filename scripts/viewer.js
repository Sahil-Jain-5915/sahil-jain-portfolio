/* viewer.js — built-in photo lightbox and document (PDF) viewer for the public site.
   API: PF.viewer.photos(list, index)   list = [{src, caption}]
        PF.viewer.doc({label, url})     pdf -> embedded viewer, image -> lightbox
   PDFs are rendered with pdf.js, loaded on demand from cdnjs. If pdf.js cannot load or the
   file cannot be fetched (e.g. file://), the browser's own PDF viewer is used instead. */
(function () {
  'use strict';
  const esc = PF.esc;
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  const PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const $ = (el, s) => el.querySelector(s);
  let opener = null;

  function make(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; document.body.appendChild(el); return el; }
  function lock(on) { document.documentElement.classList.toggle('vw-lock', on); }
  function trap(root, e) {
    if (e.key !== 'Tab') return;
    const f = [...root.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  function show(el, focusSel) { opener = document.activeElement; el.hidden = false; lock(true); (el.querySelector(focusSel) || el).focus(); }
  function hide(el) { el.hidden = true; lock(false); if (opener && opener.focus) opener.focus(); }

  /* ================= photo lightbox ================= */
  let lb, items = [], at = 0, tx = null;
  function buildLightbox() {
    lb = make(`<div class="vw lb" hidden role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button type="button" class="vw-btn vw-close" aria-label="Close viewer">&times;</button>
      <button type="button" class="vw-btn vw-nav prev" aria-label="Previous photo">&#8249;</button>
      <button type="button" class="vw-btn vw-nav next" aria-label="Next photo">&#8250;</button>
      <figure class="lb-fig"><div class="lb-stage"><img alt=""><p class="lb-err" hidden>This image could not be loaded.</p></div>
        <figcaption><span class="lb-cap"></span><span class="lb-count mono"></span></figcaption></figure></div>`);
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.vw-close') || e.target === lb || e.target.classList.contains('lb-fig') || e.target.classList.contains('lb-stage')) hide(lb);
      else if (e.target.closest('.prev')) step(-1); else if (e.target.closest('.next')) step(1);
    });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hide(lb); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else trap(lb, e);
    });
    lb.addEventListener('touchstart', (e) => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
    });
    const im = $(lb, 'img');
    im.addEventListener('error', () => { im.hidden = true; $(lb, '.lb-err').hidden = false; });
    im.addEventListener('load', () => { im.hidden = false; $(lb, '.lb-err').hidden = true; });
  }
  function paint() {
    const it = items[at], im = $(lb, 'img');
    $(lb, '.lb-err').hidden = true; im.hidden = false; im.src = it.src; im.alt = it.caption || '';
    const cap = $(lb, '.lb-cap'); cap.textContent = it.caption || ''; cap.hidden = !it.caption;
    $(lb, '.lb-count').textContent = items.length > 1 ? `${at + 1} / ${items.length}` : '';
    lb.querySelectorAll('.vw-nav').forEach((b) => (b.hidden = items.length < 2));
  }
  function step(d) { at = (at + d + items.length) % items.length; paint(); }
  function photos(list, index) {
    items = list.filter((x) => x && x.src); if (!items.length) return;
    if (!lb) buildLightbox();
    at = Math.min(Math.max(index || 0, 0), items.length - 1); paint(); show(lb, '.vw-close');
  }

  /* ================= document viewer ================= */
  let dv, pdf = null, pages = [], zoom = 1, token = 0, io = null, tasks = [], pdfLoad = null;
  function buildDoc() {
    dv = make(`<div class="vw dv" hidden role="dialog" aria-modal="true" aria-label="Document viewer">
      <div class="dv-bar"><span class="dv-title"></span>
        <div class="dv-tools">
          <span class="dv-zoomctl"><button type="button" class="vw-btn sm" data-z="out" aria-label="Zoom out">&minus;</button><span class="dv-zoom mono" aria-live="polite">100%</span><button type="button" class="vw-btn sm" data-z="in" aria-label="Zoom in">+</button><button type="button" class="vw-btn sm" data-z="fit">Fit width</button></span>
          <span class="dv-pages mono"></span>
          <a class="vw-btn sm dv-dl" download>Download</a>
          <button type="button" class="vw-btn sm dv-close">Close</button>
        </div></div>
      <div class="dv-body" tabindex="0"></div></div>`);
    dv.addEventListener('click', (e) => {
      if (e.target.closest('.dv-close')) return closeDoc();
      const z = e.target.closest('[data-z]'); if (!z) return;
      setZoom(z.dataset.z === 'in' ? zoom + .25 : z.dataset.z === 'out' ? zoom - .25 : 1);
    });
    dv.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDoc();
      else if ((e.key === '+' || e.key === '=') && pdf) setZoom(zoom + .25);
      else if (e.key === '-' && pdf) setZoom(zoom - .25);
      else trap(dv, e);
    });
    const body = $(dv, '.dv-body'); let raf;
    body.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updatePageNo); }, { passive: true });
    window.addEventListener('resize', () => { if (!dv.hidden && pdf) layout(); });
  }
  function closeDoc() {
    token++; tasks.forEach((t) => { try { t.cancel(); } catch (e) { /* ignore */ } }); tasks = [];
    if (io) io.disconnect(); if (pdf) { try { pdf.destroy(); } catch (e) { /* ignore */ } } pdf = null; pages = [];
    $(dv, '.dv-body').innerHTML = ''; hide(dv);
  }
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve();
    return pdfLoad || (pdfLoad = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = PDFJS; s.async = true;
      s.onload = () => { window.pdfjsLib ? (pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER, res()) : rej(new Error('pdf.js missing')); };
      s.onerror = () => { pdfLoad = null; rej(new Error('pdf.js could not be loaded')); };
      document.head.appendChild(s);
    }));
  }
  function fallback(url, why) {
    const body = $(dv, '.dv-body'); $(dv, '.dv-zoomctl').hidden = true; $(dv, '.dv-pages').textContent = '';
    body.innerHTML = `<div class="dv-fallback"><p class="mono">${esc(why)} Showing your browser's built-in PDF viewer. <a href="${esc(url)}" target="_blank" rel="noopener">Open in a new tab</a></p><iframe src="${esc(url)}" title="PDF document"></iframe></div>`;
  }
  async function pdfDoc(item) {
    if (!dv) buildDoc();
    const url = PF.safePath(item.url); if (!url) return;
    const my = ++token; zoom = 1;
    $(dv, '.dv-title').textContent = item.label || 'Document';
    const dl = $(dv, '.dv-dl'); dl.href = url; dl.setAttribute('download', '');
    $(dv, '.dv-zoomctl').hidden = false; $(dv, '.dv-zoom').textContent = '100%';
    $(dv, '.dv-body').innerHTML = '<p class="dv-msg mono">Loading document…</p>';
    show(dv, '.dv-close');
    try {
      await loadPdfJs();
      const doc = await pdfjsLib.getDocument({ url }).promise;
      if (my !== token) { doc.destroy(); return; }
      pdf = doc; pages = await Promise.all(Array.from({ length: doc.numPages }, (_, i) => doc.getPage(i + 1)));
      if (my !== token) return;
      layout();
    } catch (err) {
      if (my !== token) return;
      console.warn('pdf.js viewer unavailable, using native viewer:', err);
      fallback(url, location.protocol === 'file:' ? 'Browsers restrict reading files from file://.' : 'The enhanced viewer could not be loaded.');
    }
  }
  function setZoom(z) { zoom = Math.min(4, Math.max(.5, Math.round(z * 100) / 100)); $(dv, '.dv-zoom').textContent = Math.round(zoom * 100) + '%'; layout(); }
  function layout() {
    const body = $(dv, '.dv-body'), my = token;
    tasks.forEach((t) => { try { t.cancel(); } catch (e) { /* ignore */ } }); tasks = [];
    if (io) io.disconnect();
    const prevTop = body.scrollHeight ? body.scrollTop / body.scrollHeight : 0;
    const avail = Math.max(200, body.clientWidth - 24), base = avail / pages[0].getViewport({ scale: 1 }).width;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    body.innerHTML = '<div class="dv-stack"></div>';
    const stack = body.firstChild;
    io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); draw(en.target, my, dpr); } }), { root: body, rootMargin: '800px 0px' });
    pages.forEach((pg, i) => {
      const vp = pg.getViewport({ scale: base * zoom }), w = document.createElement('div');
      w.className = 'dv-page'; w.style.width = vp.width + 'px'; w.style.height = vp.height + 'px';
      w._pg = pg; w._vp = vp; w.dataset.n = i + 1; stack.appendChild(w); io.observe(w);
    });
    body.scrollTop = prevTop * body.scrollHeight; updatePageNo();
  }
  function draw(w, my, dpr) {
    if (my !== token) return;
    const vp = w._pg.getViewport({ scale: w._vp.scale * dpr }), c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height; c.setAttribute('aria-label', 'Page ' + w.dataset.n);
    const t = w._pg.render({ canvasContext: c.getContext('2d'), viewport: vp }); tasks.push(t);
    t.promise.then(() => { if (my === token) w.appendChild(c); }, () => { /* cancelled */ });
  }
  function updatePageNo() {
    if (!pdf) return; const body = $(dv, '.dv-body'), mid = body.scrollTop + body.clientHeight / 3; let cur = 1;
    body.querySelectorAll('.dv-page').forEach((p) => { if (p.offsetTop <= mid) cur = +p.dataset.n; });
    $(dv, '.dv-pages').textContent = `Page ${cur} of ${pages.length}`;
  }

  function doc(item) {
    const kind = PF.docKind(item.url);
    if (kind === 'pdf') pdfDoc(item); else if (kind === 'image') photos([{ src: PF.safePath(item.url), caption: item.label }], 0);
    else window.open(PF.safePath(item.url) || PF.safeUrl(item.url), '_blank', 'noopener');
  }

  PF.viewer = { photos, doc };
})();
