/* portfolio.js — renders the public site from projects.json.
   Loading order: (1) fetch ./projects.json over HTTP(S); (2) if that is impossible or fails, use the
   snapshot in scripts/snapshot.js (kept in sync by the admin panel / build-data.py).
   Browsers never let a page opened from file:// read other local files with fetch(), so on file://
   the snapshot is used directly and a short dismissible note explains why.
   Add ?preview=draft to preview the admin panel's browser draft. */
(function () {
  'use strict';
  const { esc, safeUrl, safePath, fmtDate } = PF;
  const $ = (s) => document.querySelector(s);
  const filters = { cat: 'All', status: 'All' };
  let DATA;

  const stClass = (s) => 'st-' + PF.slug(s);
  const ICON = '<svg class="ext-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M9 2h5v5M14 2 7.5 8.5M12 9.5V13a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* visible, clearly clickable link that opens safely in a new tab */
  const extLink = (url, label) => PF.urlKind(url) ? `<a class="ext-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${ICON}<span class="sr"> (opens in a new tab)</span></a>` : '';
  const tag = (s) => `<span class="tag ${stClass(s)}">${esc(s)}</span>`;
  const chips = (a, max) => a.length ? `<ul class="chips">${a.slice(0, max || 99).map((t) => `<li class="chip">${esc(t)}</li>`).join('')}${max && a.length > max ? `<li class="chip">+${a.length - max}</li>` : ''}</ul>` : '';
  const img = (src, alt, cat) => {
    const s = safePath(src);
    return s ? `<img src="${esc(s)}" alt="${esc(alt)}" loading="lazy" data-fb="${esc(cat || 'No photo yet')}">` : `<div class="ph">${esc(cat || 'No photo yet')}</div>`;
  };
  // Replace broken images with a labelled placeholder (file not added yet / wrong path).
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t.tagName === 'IMG' && t.dataset.fb !== undefined) {
      const b = t.closest('.photo-btn'); if (b) { b.disabled = true; b.classList.add('missing'); }
      const d = document.createElement('div'); d.className = 'ph'; d.textContent = t.dataset.fb; t.replaceWith(d);
    }
  }, true);

  function notice(msg, dismissKey) {
    try { if (dismissKey && sessionStorage.getItem(dismissKey)) return; } catch (e) { /* storage blocked: just show the note */ }
    const n = $('#notice'); n.textContent = msg + ' ';
    if (dismissKey) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'notice-x'; b.textContent = 'Dismiss';
      b.onclick = () => { n.hidden = true; try { sessionStorage.setItem(dismissKey, '1'); } catch (e) { /* ignore */ } };
      n.appendChild(b);
    }
    n.hidden = false;
  }

  async function fetchJson(url, ms) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(url, { cache: 'no-store', signal: ctl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const snapshot = () => PF.validate(PF.SNAPSHOT || PF.DEFAULT).data;

  async function load() {
    if (/[?&]preview=draft\b/.test(location.search)) {
      const d = PF.loadDraft();
      if (d) { notice('Previewing the unsaved admin draft stored in this browser. Visitors will not see this.'); return d.data; }
    }
    // file:// pages cannot fetch() local files (the browser treats every file as its own origin),
    // so don't even try: use the snapshot and say so once, quietly.
    if (location.protocol === 'file:') {
      const d = snapshot();
      notice(`Offline copy: browsers block reading projects.json from file://, so this page shows the snapshot saved in scripts/snapshot.js (updated ${PF.fmtTime(d.updated).split(',')[0]}). Open it through a local server (python3 serve.py) or GitHub Pages for live data.`, 'pf.note.file');
      return d;
    }
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const v = PF.validate(await fetchJson('projects.json' + (attempt ? '?r=' + Date.now() : ''), 8000));
        if (!v.ok) throw new Error(v.errors[0]);
        return v.data;
      } catch (err) { console.warn('projects.json attempt ' + (attempt + 1) + ' failed:', err); }
    }
    console.warn('Using the embedded snapshot because projects.json could not be loaded.');
    return snapshot();
  }

  /* ---------- cards ---------- */
  function card(p) {
    return `<a class="card" href="#/project/${encodeURIComponent(p.id)}">
      <div class="media">${img(p.cover, p.title, p.category)}</div>
      <div class="card-body">
        <div class="card-meta mono"><span>${esc(p.category)}</span>${tag(p.status)}</div>
        <h3>${esc(p.title)}</h3><p>${esc(p.short)}</p>${p.devApproach === 'AI-assisted' ? '<p class="ai-note mono">AI-assisted development</p>' : ''}${chips(p.technologies, 5)}
      </div></a>`;
  }

  function renderGrid() {
    const all = PF.sortProjects(DATA.projects);
    const shown = all.filter((p) => (filters.cat === 'All' || p.category === filters.cat) && (filters.status === 'All' || p.status === filters.status));
    $('#project-cards').innerHTML = shown.length ? shown.map(card).join('') : '<p class="empty">No projects match these filters.</p>';
    $('#projects-count').textContent = `${shown.length} of ${all.length}`;
    $$('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(filters[b.dataset.f] === b.dataset.v)));
  }
  const $$ = (s) => [...document.querySelectorAll(s)];

  function renderFilters() {
    const cats = [...new Set(DATA.projects.map((p) => p.category).filter(Boolean))];
    const sts = PF.STATUSES.filter((s) => DATA.projects.some((p) => p.status === s));
    const row = (label, key, vals) => `<div class="filter-row"><span class="mono">${label}</span>${['All', ...vals].map((v) => `<button type="button" class="fbtn" data-f="${key}" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('')}</div>`;
    $('#filters').innerHTML = (cats.length > 1 ? row('Category', 'cat', cats) : '') + (sts.length > 1 ? row('Status', 'status', sts) : '');
  }

  const profileLink = (url) => { const u = PF.fixUrl(url); return PF.urlKind(u) === 'external' ? `<a class="ext-link" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}${ICON}<span class="sr"> (opens in a new tab)</span></a>` : ''; };

  /* ---------- home ---------- */
  function renderHome() {
    const d = DATA, pr = d.profile, ps = PF.sortProjects(d.projects);
    document.title = pr.name && pr.name !== 'Your Name' ? `${pr.name} — Engineering Portfolio` : 'Engineering Portfolio';
    $('#brand').textContent = pr.name || 'Portfolio';
    $('#h-pos').textContent = pr.positioning;
    $('#h-headline').textContent = pr.headline;
    $('#h-intro').textContent = pr.intro;
    // GitHub / LinkedIn: accept addresses typed without https://, open in a new tab, hide only if truly invalid
    [['#h-github', pr.github, 'GitHub'], ['#h-linkedin', pr.linkedin, 'LinkedIn']].forEach(([sel, url, name]) => {
      const a = $(sel), u = PF.fixUrl(url);
      if (PF.urlKind(u) === 'external') { a.href = u; a.innerHTML = esc(name) + ICON; a.hidden = false; } else a.hidden = true;
    });
    const resume = safePath(pr.resume);
    ['#h-resume', '#c-resume'].forEach((s) => { const a = $(s); if (resume) { a.href = resume; a.setAttribute('download', ''); a.hidden = false; } });

    const count = (st) => d.projects.filter((p) => p.status === st).length;
    const rows = [['Name', pr.name], ['Level', pr.role], ['Projects', String(d.projects.length)], ['Completed', String(count('Completed'))], ['In development', count('In Development') ? String(count('In Development')) : '']]
      .filter((r) => r[1]);
    $('#h-block').innerHTML = `<div class="tb-head">Engineer profile</div><dl>${rows.map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>`;

    $('#philosophy-text').textContent = pr.philosophy;
    $('#featured-strip').innerHTML = chips(pr.positioning.split('|').map((x) => x.trim()).filter(Boolean));

    const cats = PF.SKILL_CATEGORIES.concat(d.skills.map((s) => s.category)).filter((c, i, a) => c && a.indexOf(c) === i);
    $('#skills-grid').innerHTML = cats.map((c) => {
      const items = d.skills.filter((s) => s.category === c);
      return items.length ? `<div class="skill-cell"><h3>${esc(c)}</h3>${chips(items.map((s) => s.name))}</div>` : '';
    }).join('');
    $('#skills-count').textContent = `${d.skills.length} skills`;

    const feat = ps.filter((p) => p.featured);
    $('#featured-cards').innerHTML = feat.map(card).join('');
    $('#featured').hidden = !feat.length;

    $('#achievements-list').innerHTML = achievements(d);

    const pt = pr.printing;
    $('#printing-text').innerHTML = pt.summary ? `<p class="prose">${esc(pt.summary)}</p>` : '';
    $('#printing-facts').innerHTML = pt.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('');
    $('#printing').hidden = !pt.summary && !pt.facts.length;

    const rest = d.experience.filter((e) => !(e.type === 'Competitions' || e.type === 'Awards'));
    const types = PF.EXP_TYPES.concat(rest.map((e) => e.type)).filter((t, i, a) => a.indexOf(t) === i);
    $('#experience-list').innerHTML = types.map((t) => {
      const items = rest.filter((e) => e.type === t);
      return items.length ? `<h3 class="group-title">${esc(t)}</h3><div class="rows">${items.map((e) => expRow(e)).join('')}</div>` : '';
    }).join('') || '<p class="empty">No entries yet.</p>';

    const c = [['Email', pr.email && `<a href="mailto:${esc(pr.email)}">${esc(pr.email)}</a>`],
      ['GitHub', profileLink(pr.github)],
      ['LinkedIn', profileLink(pr.linkedin)],
      ['Location', esc(pr.location)]].filter((r) => r[1]);
    $('#contact-list').innerHTML = c.length ? c.map((r) => `<li><span class="mono">${r[0]}</span><span>${r[1]}</span></li>`).join('') : '<li>Contact details have not been added yet.</li>';
    $('#footer').textContent = `Data updated ${PF.fmtTime(d.updated).split(',')[0]} · rendered from projects.json`;
  }

  const defaultLinkLabel = (u) => (/youtu\.be|youtube\.com/i.test(u) ? 'Watch the video' : /drive\.google|docs\.google/i.test(u) ? 'View the document' : 'Open link');
  const expLink = (e) => e.link ? `<p>${extLink(e.link, e.linkLabel || defaultLinkLabel(e.link))}</p>` : '';

  function expRow(e, fallbackLeft) {
    return `<div class="row"><div class="mono">${esc(e.period || fallbackLeft || '')}</div><div><h3>${esc(e.title)}${e.org ? ` — ${esc(e.org)}` : ''}</h3>${e.description ? `<p>${esc(e.description)}</p>` : ''}${expLink(e)}</div></div>`;
  }

  /* Competitions and awards stay separate records; an award that references a competition
     (competitionId) is presented together with it, unlinked awards are listed under "Awards". */
  function achievements(d) {
    const comps = d.experience.filter((e) => e.type === 'Competitions'), awards = d.experience.filter((e) => e.type === 'Awards'), used = new Set();
    const compRow = (c) => {
      const mine = awards.filter((a) => a.competitionId === c.id); mine.forEach((a) => used.add(a.id));
      const aw = mine.map((a) => `<div class="award"><span class="award-mark mono">Award</span><div>${a.title && a.title !== c.title ? `<strong>${esc(a.title)}</strong> ` : ''}${a.description ? `<span class="award-text">${esc(a.description)}</span>` : ''}${a.link ? ` ${extLink(a.link, a.linkLabel || defaultLinkLabel(a.link))}` : ''}</div></div>`).join('');
      return `<div class="row"><div class="mono">${esc(c.period || 'Competition')}</div><div><h3>${esc(c.title)}${c.org ? ` — ${esc(c.org)}` : ''}</h3>${c.description ? `<p>${esc(c.description)}</p>` : ''}${expLink(c)}${aw ? `<div class="awards">${aw}</div>` : ''}</div></div>`;
    };
    const compHtml = comps.map(compRow).join('');
    const loose = awards.filter((a) => !used.has(a.id));
    return (compHtml ? `<h3 class="group-title first">Competitions</h3><div class="rows">${compHtml}</div>` : '')
      + (loose.length ? `<h3 class="group-title">Awards</h3><div class="rows">${loose.map((a) => expRow(a, 'Award')).join('')}</div>` : '')
      || '<p class="empty">No entries yet.</p>';
  }

  /* ---------- project detail ---------- */
  function embed(url) {
    const u = safeUrl(url); if (!u) return '';
    const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/.exec(u);
    if (m) {
      const watch = `https://www.youtube.com/watch?v=${m[1]}`, link = `<p class="video-link"><a href="${watch}" target="_blank" rel="noopener">Watch on YouTube</a></p>`;
      return `<iframe class="video" src="https://www.youtube.com/embed/${m[1]}?rel=0" title="Video demonstration" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>${link}`;
    }
    return `<p><a href="${esc(u)}" rel="noopener">Watch the video demonstration</a></p>`;
  }

  const photoFig = (ph, i, alt) => `<figure class="photo"><button type="button" class="photo-btn" data-ph="${i}" aria-label="View larger${ph.caption ? ': ' + esc(ph.caption) : ''}">${img(ph.src, alt, 'Photo not found')}<span class="zoom-ico" aria-hidden="true">+</span></button>${ph.caption ? `<figcaption>${esc(ph.caption)}</figcaption>` : ''}</figure>`;
  let current = null, viewerPhotos = [], viewerDocs = [];

  function renderDetail(p) {
    document.title = `${p.title} — Engineering Portfolio`;
    current = p;
    const block = (h, t) => t ? `<div class="block"><h2>${h}</h2><p>${esc(t)}</p></div>` : '';
    const dates = [p.startDate && fmtDate(p.startDate), p.endDate && fmtDate(p.endDate)];
    const when = dates[0] || dates[1] ? `${dates[0] || '—'} to ${dates[1] || (p.status === 'In Development' ? 'ongoing' : '—')}` : '';
    // photographs shown on this page, in lightbox order: cover first, then the gallery
    viewerPhotos = []; if (safePath(p.cover)) viewerPhotos.push({ src: safePath(p.cover), caption: p.coverCaption });
    const imgs = p.images.filter((x) => safePath(x.src));
    imgs.forEach((x) => viewerPhotos.push({ src: safePath(x.src), caption: x.caption }));
    const hasCover = !!safePath(p.cover);
    // project resources: unlimited custom links; external ones open in a new tab, local PDFs/images open in the built-in viewer
    viewerDocs = p.resources.map((r) => ({ label: r.title, url: r.url }));
    const resRow = (r, idx) => {
      const kind = PF.urlKind(r.url); if (!kind) return '';
      const text = `<span class="res-text"><span class="res-type mono">${esc(r.type)}</span><span class="res-title">${esc(r.title)}${kind === 'external' ? ICON : ''}</span>${r.description ? `<span class="res-desc">${esc(r.description)}</span>` : ''}</span>`;
      if (kind === 'external') return `<li><a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${text}<span class="sr">(opens in a new tab)</span></a></li>`;
      const k = PF.docKind(r.url);
      return `<li><div class="res res-local">${text}<span class="doc-actions">${k === 'pdf' || k === 'image' ? `<button type="button" class="btn sm" data-doc="${idx}">View</button>` : ''}<a class="btn sm" href="${esc(r.url)}" download>Download</a></span></div></li>`;
    };
    const resHtml = p.resources.map(resRow).join('');
    const devHead = { 'AI-assisted': 'AI-assisted development', Independent: 'Independent development', Collaborative: 'Collaborative development' }[p.devApproach] || 'Development approach';
    const dev = p.devApproach || p.aiTools || p.devNote ? `<div class="block dev"><h2>${devHead}</h2>${p.devApproach === 'AI-assisted' ? '<p>This project was developed with the help of AI tools.</p>' : ''}${p.aiTools ? `<p><span class="mono dev-k">AI tools used</span> ${esc(p.aiTools)}</p>` : ''}${p.devNote ? `<p>${esc(p.devNote)}</p>` : ''}</div>` : '';
    const side = [['Status', tag(p.status) + (p.maturity ? ` <span class="mono maturity">· ${esc(p.maturity)}</span>` : '')], ['Category', esc(p.category)], p.devApproach && ['Development', esc(p.devApproach === 'AI-assisted' ? 'AI-assisted' : p.devApproach)], when && ['Timeline', esc(when)]].filter(Boolean)
      .map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
    $('#detail').innerHTML = `<div class="wrap detail">
      <a class="back" href="#projects">Back to projects</a>
      <p class="mono kicker">${esc(p.category)}${p.devApproach === 'AI-assisted' ? ' <span class="ai-badge">AI-assisted development</span>' : ''}</p><h1>${esc(p.title)}</h1><p class="lede">${esc(p.short)}</p>
      <div class="detail-grid"><div>
        ${hasCover ? `<div class="cover-fig">${photoFig({ src: p.cover, caption: p.coverCaption }, 0, p.title)}</div>` : `<div class="hero-img">${img('', p.title, p.category)}</div>`}
        ${block('Overview', p.detail)}${dev}${block('My role and contributions', p.contributions)}${block('Engineering challenges', p.challenges)}${block('Solutions and lessons learned', p.solutions)}
        ${p.technologies.length ? `<div class="block"><h2>Technologies</h2>${chips(p.technologies)}</div>` : ''}
        ${resHtml ? `<div class="block"><h2>Project resources</h2><ul class="resources">${resHtml}</ul></div>` : ''}
        ${imgs.length ? `<div class="block"><h2>Photographs</h2><div class="gallery">${imgs.map((x, i) => photoFig(x, i + (hasCover ? 1 : 0), `${p.title} photo ${i + 1}`)).join('')}</div></div>` : ''}
        ${p.video ? `<div class="block"><h2>Video demonstration</h2>${embed(p.video)}</div>` : ''}
      </div>
      <aside class="side"><dl>${side}</dl></aside></div></div>`;
  }

  /* ---------- routing ---------- */
  function route() {
    const m = /^#\/project\/(.+)$/.exec(location.hash);
    const p = m && DATA.projects.find((x) => x.id === decodeURIComponent(m[1]));
    $('#detail').hidden = !p; $('#home').hidden = !!p;
    if (p) { renderDetail(p); window.scrollTo(0, 0); return; }
    document.title = $('#brand').textContent && DATA.profile.name !== 'Your Name' ? `${DATA.profile.name} — Engineering Portfolio` : 'Engineering Portfolio';
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (el) el.scrollIntoView(); else if (m) window.scrollTo(0, 0);
  }

  document.addEventListener('click', (e) => {
    const ph = e.target.closest('[data-ph]');
    if (ph && !ph.disabled) return PF.viewer.photos(viewerPhotos, +ph.dataset.ph);
    const dc = e.target.closest('[data-doc]');
    if (dc) return PF.viewer.doc(viewerDocs[+dc.dataset.doc]);
    const b = e.target.closest('[data-f]'); if (!b) return;
    filters[b.dataset.f] = b.dataset.v; renderGrid();
  });
  window.addEventListener('hashchange', route);

  load().then((d) => { DATA = d; renderHome(); renderFilters(); renderGrid(); route(); });
})();
