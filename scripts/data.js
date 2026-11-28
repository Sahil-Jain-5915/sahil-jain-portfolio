/* data.js — shared schema, validation and storage helpers.
   Used by BOTH index.html and portfolio-admin.html.
   The last line embeds a snapshot of projects.json (PF.DEFAULT) used as the
   admin "reset" source and as the public site's fallback when projects.json
   cannot be fetched (for example when opened through file://). */
(function () {
  'use strict';
  const PF = (window.PF = window.PF || {});

  PF.VERSION = 1;
  PF.KEYS = { draft: 'pf.draft.v1', snaps: 'pf.snapshots.v1', exported: 'pf.lastExport.v1' };
  PF.STATUSES = ['Completed', 'In Development', 'Prototype', 'Shelved'];
  PF.PROJECT_CATEGORIES = [
    'Embedded Systems', 'Robotics and Mechatronics', 'Industrial Automation', 'Digital Twins',
    'AI and Reinforcement Learning', 'Mechanical Design and Prototyping', 'Software and Tools'
  ];
  PF.SKILL_CATEGORIES = [
    'Embedded Systems', 'Programming', 'Robotics and Control Systems', 'Industrial Automation',
    'Mechanical Design', 'Software and Interfaces', 'AI/ML', 'Manufacturing and Prototyping'
  ];
  PF.DEV_APPROACHES = ['Independent', 'AI-assisted', 'Collaborative', 'Other'];
  PF.MATURITY = ['Prototype', 'Production-ready', 'Learning project'];
  PF.LINK_TYPES = ['YouTube demonstration', 'GitHub repository', 'Research paper', 'Google Drive document', 'CAD files', 'Technical documentation', 'Other'];
  PF.EXP_TYPES = [
    'Competitions', 'Awards', 'Independent projects', 'Freelance work',
    'Manufacturing experience', 'Education'
  ];

  /* ---------- small utilities ---------- */
  const str = (v) => (typeof v === 'string' ? v.trim() : '');
  const list = (v) => (Array.isArray(v) ? v : []);
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

  PF.esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  PF.uid = (p) => (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  PF.slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  PF.clone = (o) => JSON.parse(JSON.stringify(o));
  PF.splitList = (s) => String(s || '').split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
  PF.lines = (s) => String(s || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  /* "Label | value" lines <-> [{label, value}] */
  PF.parsePairs = (s, a = 'label', b = 'value') => PF.lines(s).map((l) => {
    const i = l.indexOf('|');
    return i < 0 ? { [a]: l, [b]: l } : { [a]: l.slice(0, i).trim(), [b]: l.slice(i + 1).trim() };
  });
  PF.formatPairs = (arr, a = 'label', b = 'value') => list(arr).map((x) => `${x[a]} | ${x[b]}`).join('\n');

  /* External links: only http(s) and mailto. Paths: relative or http(s) only. */
  PF.safeUrl = (u) => { u = str(u); return /^(https?:\/\/|mailto:)/i.test(u) ? u : ''; };
  PF.safePath = (u) => { u = str(u); if (!u) return ''; return /^[a-z][a-z0-9+.-]*:/i.test(u) && !/^https?:/i.test(u) ? '' : u; };

  PF.fmtDate = (d) => {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(d || '');
    if (!m) return d || '';
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1];
    return (m[3] ? +m[3] + ' ' : '') + mon + ' ' + m[1];
  };
  PF.fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : 'never');

  /* ---------- normalisation ---------- */
  /* Photos may be plain path strings (older data) or { src, caption } objects. */
  PF.normalizePhoto = (x) => (typeof x === 'string' ? { src: str(x), caption: '' } : isObj(x) ? { src: str(x.src || x.path || x.url), caption: str(x.caption) } : { src: '', caption: '' });

  /* What the built-in viewer can do with a link/document: 'pdf' | 'image' | 'file' (download) | 'link' (web page) */
  PF.docKind = (u) => {
    const ext = ((str(u).split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i) || [])[1] || '').toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif'].includes(ext)) return 'image';
    return /^https?:/i.test(str(u)) ? 'link' : 'file';
  };

  /* ---------- sync identity ----------
     siteId   : random id created once, stored inside projects.json. Lets the admin tell "my site" from another copy.
     revision : integer bumped on every admin save. Higher revision of the same siteId = newer data.
     sig()    : content fingerprint that ignores updated/revision, to tell whether two versions really differ. */
  PF.newSiteId = () => 'site-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  PF.sig = (d) => JSON.stringify(Object.assign({}, d, { updated: 0, revision: 0 }));

  /* ---------- resources (custom links) ---------- */
  /* 'external' = full http(s) URL, 'local' = relative path inside the site, '' = not allowed (javascript:, data:, //host, absolute paths...) */
  PF.urlKind = (u) => {
    u = str(u);
    if (!u || /[<>"]/.test(u)) return '';
    if (/^https?:\/\//i.test(u)) return /^https?:\/\/(localhost|[^\s/?#.]+(\.[^\s/?#.]+)+)(:\d+)?([/?#]\S*)?$/i.test(u) ? 'external' : '';
    return /^[a-z][a-z0-9+.-]*:|^[\\/]/i.test(u) ? '' : 'local';
  };
  /* "www.example.com/x" or "youtube.com/..." typed without a scheme -> add https:// */
  PF.fixUrl = (u) => { u = str(u); return /^(www\.|youtube\.com|youtu\.be|github\.com|linkedin\.com|lnkd\.in|drive\.google\.com|docs\.google\.com)/i.test(u) ? 'https://' + u : u; };
  PF.guessLinkType = (url, label) => {
    const u = str(url).toLowerCase(), l = str(label).toLowerCase();
    if (/youtu\.be|youtube\.com/.test(u)) return 'YouTube demonstration';
    if (/github\.com/.test(u)) return 'GitHub repository';
    if (/paper|research/.test(l)) return 'Research paper';
    if (/drive\.google|docs\.google/.test(u)) return 'Google Drive document';
    if (/\.(step|stp|stl|f3d|f3z|dwg|dxf|iges|igs)(\?|#|$)|\bcad\b/.test(u + ' ' + l)) return 'CAD files';
    if (/docs?\b|documentation|datasheet|manual/.test(l)) return 'Technical documentation';
    return 'Other';
  };
  PF.normalizeResource = (r) => {
    const url = PF.fixUrl(r.url), type = PF.LINK_TYPES.includes(str(r.type)) ? str(r.type) : PF.guessLinkType(url, r.title || r.label);
    return { id: str(r.id) || PF.uid('r'), title: str(r.title) || str(r.label) || type, description: str(r.description), url, type };
  };

  PF.normalizeProject = (p, i) => {
    /* Backward-compatible migration: the older "links" array and "github" field become resources. */
    const res = list(p.resources).filter(isObj).map(PF.normalizeResource);
    list(p.links).filter(isObj).map((l) => ({ title: l.label || l.title, url: l.url, description: l.description }))
      .concat(str(p.github) ? [{ title: 'Explore the source code', url: p.github, type: 'GitHub repository' }] : [])
      .forEach((l) => { const r = PF.normalizeResource(l); if (r.url && !res.some((x) => x.url === r.url)) res.push(r); });
    return PF.normalizeProjectFields(p, i, res.filter((r) => PF.urlKind(r.url)));
  };

  PF.normalizeProjectFields = (p, i, resources) => ({
    id: str(p.id) || PF.uid('p'),
    order: Number.isFinite(+p.order) ? +p.order : i + 1,
    featured: !!p.featured,
    title: str(p.title),
    short: str(p.short),
    detail: str(p.detail),
    category: str(p.category),
    status: str(p.status),
    technologies: list(p.technologies).map(str).filter(Boolean),
    contributions: str(p.contributions),
    challenges: str(p.challenges),
    solutions: str(p.solutions),
    startDate: str(p.startDate),
    endDate: str(p.endDate),
    cover: str(p.cover),
    coverCaption: str(p.coverCaption),
    images: list(p.images).map(PF.normalizePhoto).filter((x) => x.src),
    video: str(p.video),
    resources,
    links: [],   /* legacy field, migrated into "resources"; kept empty so older readers still parse the file */
    github: '',  /* legacy field, migrated into "resources" */
    maturity: PF.MATURITY.includes(str(p.maturity)) ? str(p.maturity) : '',
    devApproach: PF.DEV_APPROACHES.includes(str(p.devApproach)) ? str(p.devApproach) : '',
    aiTools: str(p.aiTools),
    devNote: str(p.devNote),
    added: str(p.added) || new Date().toISOString()
  });

  PF.normalize = (raw) => {
    const pr = isObj(raw.profile) ? raw.profile : {};
    const pt = isObj(pr.printing) ? pr.printing : {};
    const profile = {};
    ['name', 'role', 'headline', 'positioning', 'intro', 'philosophy', 'email', 'github', 'linkedin', 'location', 'resume']
      .forEach((k) => (profile[k] = str(pr[k])));
    /* profile links typed without https:// (e.g. "github.com/name") get it added; they used to be silently hidden */
    ['github', 'linkedin'].forEach((k) => (profile[k] = PF.fixUrl(profile[k])));
    profile.printing = {
      summary: str(pt.summary),
      facts: list(pt.facts).filter(isObj).map((f) => ({ label: str(f.label), value: str(f.value) })).filter((f) => f.label || f.value)
    };
    return {
      schemaVersion: PF.VERSION,
      siteId: str(raw.siteId),
      revision: Math.max(0, parseInt(raw.revision, 10) || 0),
      updated: str(raw.updated) || new Date().toISOString(),
      profile,
      projects: list(raw.projects).map(PF.normalizeProject),
      skills: list(raw.skills).filter(isObj).map((s) => ({ id: str(s.id) || PF.uid('s'), name: str(s.name), category: str(s.category) })).filter((s) => s.name),
      experience: list(raw.experience).filter(isObj).map((e) => ({
        id: str(e.id) || PF.uid('e'), type: str(e.type), title: str(e.title), org: str(e.org),
        period: str(e.period), description: str(e.description), link: str(e.link), linkLabel: str(e.linkLabel), competitionId: str(e.competitionId)
      }))
    };
  };

  /* ---------- validation ---------- */
  PF.validate = (raw) => {
    const errors = [], warnings = [];
    if (!isObj(raw)) return { ok: false, errors: ['The file must contain a JSON object at the top level.'], warnings, data: null };
    if (!Array.isArray(raw.projects)) errors.push('"projects" is missing or is not an array.');
    ['skills', 'experience'].forEach((k) => { if (raw[k] !== undefined && !Array.isArray(raw[k])) errors.push(`"${k}" must be an array.`); });
    if (raw.schemaVersion > PF.VERSION) warnings.push(`File schemaVersion ${raw.schemaVersion} is newer than this app (${PF.VERSION}).`);
    if (raw.skills === undefined) warnings.push('No "skills" array found; skills will be empty.');
    if (raw.experience === undefined) warnings.push('No "experience" array found; it will be empty.');
    const ids = new Set();
    list(raw.projects).forEach((p, i) => {
      const n = `Project ${i + 1}`;
      if (!isObj(p)) return errors.push(`${n} is not an object.`);
      const label = `${n}${str(p.title) ? ` ("${str(p.title)}")` : ''}`;
      if (!str(p.title)) errors.push(`${n} has no title.`);
      if (!PF.STATUSES.includes(str(p.status))) errors.push(`${label}: status must be one of ${PF.STATUSES.join(', ')}.`);
      if (p.technologies !== undefined && !Array.isArray(p.technologies)) errors.push(`${label}: "technologies" must be an array.`);
      if (p.images !== undefined && !Array.isArray(p.images)) errors.push(`${label}: "images" must be an array.`);
      else if (list(p.images).some((x) => typeof x !== 'string' && !(isObj(x) && typeof (x.src || x.path || x.url) === 'string'))) errors.push(`${label}: each photograph must be a path string or an object with "src".`);
      if (str(p.devApproach) && !PF.DEV_APPROACHES.includes(str(p.devApproach))) errors.push(`${label}: devApproach must be one of ${PF.DEV_APPROACHES.join(', ')}.`);
      if (str(p.maturity) && !PF.MATURITY.includes(str(p.maturity))) errors.push(`${label}: maturity must be one of ${PF.MATURITY.join(', ')}.`);
      if (p.resources !== undefined && !Array.isArray(p.resources)) errors.push(`${label}: "resources" must be an array.`);
      list(p.resources).concat(list(p.links)).forEach((r, j) => {
        if (!isObj(r)) return errors.push(`${label}: link ${j + 1} is not an object.`);
        if (!str(r.url)) errors.push(`${label}: link ${j + 1} has no URL.`);
        else if (!PF.urlKind(PF.fixUrl(r.url))) errors.push(`${label}: link ${j + 1} has an invalid URL ("${str(r.url).slice(0, 60)}"). Use https://... or a relative path.`);
      });
      if (str(p.github) && !PF.urlKind(PF.fixUrl(p.github))) errors.push(`${label}: invalid GitHub URL.`);
      if (str(p.id)) { if (ids.has(str(p.id))) errors.push(`${label}: duplicate id "${str(p.id)}".`); ids.add(str(p.id)); }
    });
    ['github', 'linkedin'].forEach((k) => { const v = str((raw.profile || {})[k]); if (v && PF.urlKind(PF.fixUrl(v)) !== 'external') warnings.push(`Profile ${k} link "${v.slice(0, 50)}" is not a valid https:// address and will not be shown.`); });
    const compIds = new Set(list(raw.experience).filter((e) => isObj(e) && e.type === 'Competitions').map((e) => str(e.id)));
    list(raw.experience).forEach((e) => { if (isObj(e) && e.type === 'Awards' && str(e.competitionId) && !compIds.has(str(e.competitionId))) warnings.push(`Award "${str(e.title)}" links to a competition id that does not exist; it will be shown unlinked.`); });
    if (errors.length) return { ok: false, errors, warnings, data: null };
    const data = PF.normalize(raw);
    const seen = new Set();
    data.projects.forEach((p) => { while (seen.has(p.id)) p.id = PF.uid('p'); seen.add(p.id); });
    return { ok: true, errors, warnings, data };
  };

  /* ---------- derived values ---------- */
  PF.sortProjects = (arr) => arr.slice().sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  PF.achievements = (d) => d.experience.filter((e) => e.type === 'Competitions' || e.type === 'Awards');

  /* ---------- browser storage (drafts + snapshots) ---------- */
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };
  PF.page = () => String(location.href).split(/[?#]/)[0];
  PF.saveDraft = (data) => {
    const savedAt = new Date().toISOString();
    /* page = exact address of the admin page that wrote the draft: with file:// every copy of the folder shares one storage, this keeps them apart */
    return ls.set(PF.KEYS.draft, JSON.stringify({ savedAt, page: PF.page(), data })) ? savedAt : null;
  };
  PF.loadDraft = () => {
    try {
      const d = JSON.parse(ls.get(PF.KEYS.draft));
      const v = d && PF.validate(d.data);
      return v && v.ok ? { savedAt: d.savedAt, page: d.page || '', data: v.data } : null;
    } catch (e) { return null; }
  };
  PF.getSnapshots = () => { try { return JSON.parse(ls.get(PF.KEYS.snaps)) || []; } catch (e) { return []; } };
  PF.addSnapshot = (data, label) => {
    const s = PF.getSnapshots();
    s.unshift({ at: new Date().toISOString(), label, data });
    return ls.set(PF.KEYS.snaps, JSON.stringify(s.slice(0, 5)));
  };
  PF.markExported = () => ls.set(PF.KEYS.exported, new Date().toISOString());
  PF.lastExport = () => ls.get(PF.KEYS.exported);

  PF.download = (filename, text) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
})();

/* Snapshot of projects.json — regenerated from projects.json by README step "Refresh data.js". */
window.PF.DEFAULT = {
  "schemaVersion": 1,
  "updated": "2026-11-26T00:00:00.000Z",
  "profile": {
    "name": "Your Name",
    "role": "Fourth-year engineering student",
    "headline": "Building systems that connect hardware, software and the real world.",
    "positioning": "Embedded Systems | Robotics | Industrial Automation | Hardware Development",
    "intro": "Fourth-year engineering student working across firmware, robotics, industrial automation and digital twins. Hands-on experience with ESP32, Arduino, OpenPLC, LabVIEW, Fusion 360, MATLAB, Android Studio and 3D printing.",
    "philosophy": "A system works when its mechanics, electronics and software are designed together. I prototype early, record what fails, and treat each build as a documented lesson.",
    "email": "",
    "github": "",
    "linkedin": "",
    "location": "",
    "resume": "resume/resume.pdf",
    "printing": {
      "summary": "I own and operate a Bambu Lab P1S and use it for engineering prototypes, fixtures and enclosures. I have also earned money through 3D printing services.",
      "facts": [
        {
          "label": "Printer",
          "value": "Bambu Lab P1S"
        },
        {
          "label": "Logged print time",
          "value": "More than 700 hours"
        },
        {
          "label": "Paid work",
          "value": "3D printing services"
        },
        {
          "label": "Engineering use",
          "value": "Prototypes"
        }
      ]
    }
  },
  "projects": [
    {
      "id": "two-axis-servo-gimbal",
      "order": 1,
      "featured": true,
      "title": "Two-axis servo-actuated gimbal",
      "short": "A fully assembled two-axis gimbal, designed in Fusion 360 with 3D printed parts and servo actuation, intended for camera or object stabilisation.",
      "detail": "The gimbal was designed entirely in Fusion 360. The mechanical components were 3D printed and the axes are driven by servo motors. The mechanism is fully assembled. Integration with an Arduino Uno is planned as the control stage for camera or object stabilisation.",
      "category": "Robotics and Mechatronics",
      "status": "Prototype",
      "technologies": [
        "Fusion 360",
        "3D printing",
        "Servo motors",
        "Arduino Uno"
      ],
      "contributions": "Designed the complete mechanism in Fusion 360, 3D printed the components and assembled the gimbal.",
      "challenges": "The design did not adequately account for Arduino Uno connector clearance and insertion access.",
      "solutions": "Lesson learned: model the controller board, its connectors and cable access in CAD from the start, and check insertion clearance before printing.",
      "startDate": "",
      "endDate": "",
      "cover": "images/gimbal/cover.jpg",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "solder-paste-dispenser",
      "order": 2,
      "featured": true,
      "title": "Solder Paste Dispenser",
      "short": "A solder paste dispenser based on the open-source Lumen PnP project, currently in development.",
      "detail": "This project builds on the open-source Lumen PnP project. It is under active development: hardware integration is in progress, alongside a digital twin and a GUI.",
      "category": "Embedded Systems",
      "status": "In Development",
      "technologies": [
        "Lumen PnP (open source)",
        "Hardware integration",
        "Digital twin",
        "GUI"
      ],
      "contributions": "Working on hardware integration, the digital twin and the GUI.",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "images/dispenser/cover.jpg",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "bread-cutting-packaging-machine",
      "order": 3,
      "featured": true,
      "title": "Bread Cutting and Packaging Machine",
      "short": "An automated bread cutting and packaging machine controlled with OpenPLC, Arduino and LabVIEW.",
      "detail": "An industrial automation project that automates bread cutting and packaging. The control and supervision stack used OpenPLC, Arduino and LabVIEW.",
      "category": "Industrial Automation",
      "status": "Prototype",
      "technologies": [
        "OpenPLC",
        "Arduino",
        "LabVIEW"
      ],
      "contributions": "",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "images/packaging-machine/cover.jpg",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "ur-arm-digital-twin",
      "order": 4,
      "featured": false,
      "title": "UR Robotic Arm Digital Twin",
      "short": "A MATLAB-based digital twin for simulating and visualising a UR robotic arm.",
      "detail": "A digital twin of a UR robotic arm built in MATLAB, used for robotic arm simulation and visualisation.",
      "category": "Digital Twins",
      "status": "Prototype",
      "technologies": [
        "MATLAB",
        "Digital twin",
        "Robot simulation"
      ],
      "contributions": "",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "images/robotics/ur-digital-twin.jpg",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "esp32-android-wireless-app",
      "order": 5,
      "featured": false,
      "title": "ESP32 Wireless Communication Application",
      "short": "An Android app that reads data wirelessly over TCP/IP from an ESP32-based OpenPLC system.",
      "detail": "Developed an Android application in Android Studio that communicates over TCP/IP and reads data wirelessly. It was used with an ESP32-based OpenPLC system.",
      "category": "Embedded Systems",
      "status": "Completed",
      "technologies": [
        "Android Studio",
        "ESP32",
        "OpenPLC",
        "TCP/IP"
      ],
      "contributions": "Developed the Android application.",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "3d-printing-prototyping",
      "order": 6,
      "featured": false,
      "title": "3D Printing and Prototyping",
      "short": "More than 700 hours on a Bambu Lab P1S, used for engineering prototypes and paid printing services.",
      "detail": "I own a Bambu Lab P1S with more than 700 printing hours logged. I have used 3D printing for engineering prototypes and have earned money through 3D printing services.",
      "category": "Mechanical Design and Prototyping",
      "status": "Completed",
      "technologies": [
        "Bambu Lab P1S",
        "3D printing",
        "Rapid prototyping"
      ],
      "contributions": "Operate and maintain the printer, and produce parts for engineering prototypes and paid printing services.",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "local-3d-print-manager",
      "order": 7,
      "featured": false,
      "title": "Local 3D Printing Management Software",
      "short": "An HTML-based local application for managing 3D printing projects, with data storage and backup.",
      "detail": "A local, HTML-based application for managing 3D printing projects. It includes data storage and backup functionality.",
      "category": "Software and Tools",
      "status": "Prototype",
      "technologies": [
        "HTML",
        "CSS",
        "JavaScript"
      ],
      "contributions": "",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "solar-tracker",
      "order": 8,
      "featured": false,
      "title": "Solar Tracker",
      "short": "An early learning project from first year, built by following an online tutorial.",
      "detail": "A first-year engineering project built by following an online tutorial. It is included as an early learning project rather than original design work.",
      "category": "Embedded Systems",
      "status": "Completed",
      "technologies": [],
      "contributions": "Built the project by following a tutorial.",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "four-dof-acrylic-arm",
      "order": 9,
      "featured": false,
      "title": "Four-DOF Acrylic Robotic Arm",
      "short": "A four degree-of-freedom acrylic robotic arm from first year, controlled by an MIT App Inventor Android app.",
      "detail": "Built during first year. The arm is made of acrylic and has four degrees of freedom. It is controlled from an Android application made with MIT App Inventor.",
      "category": "Robotics and Mechatronics",
      "status": "Completed",
      "technologies": [
        "Acrylic fabrication",
        "MIT App Inventor",
        "Android"
      ],
      "contributions": "",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "images/robotics/acrylic-arm.jpg",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "rl-grid-navigation",
      "order": 10,
      "featured": false,
      "title": "Reinforcement Learning Grid Navigation",
      "short": "A reinforcement learning agent that navigates a two-dimensional grid with obstacles.",
      "detail": "Developed for an AI/ML subject. The environment is a two-dimensional grid with obstacles, and the agent is trained with reinforcement learning.",
      "category": "AI and Reinforcement Learning",
      "status": "Completed",
      "technologies": [
        "Reinforcement learning"
      ],
      "contributions": "",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "elsi-robotics-sprint-iit-bombay",
      "order": 11,
      "featured": true,
      "title": "ELSI Robotics Sprint \u2014 IIT Bombay",
      "short": "Took part in a robotics sprint at IIT Bombay working on line-following robots with Q-learning and PID control. Won a prize.",
      "detail": "Participated in the ELSI Robotics Sprint at IIT Bombay. Worked on line-following robots using Q-learning and PID-based control, and won a prize.",
      "category": "Robotics and Mechatronics",
      "status": "Completed",
      "technologies": [
        "Line-following robots",
        "Q-learning",
        "PID control"
      ],
      "contributions": "Worked on line-following robots using Q-learning and PID-based control.",
      "challenges": "",
      "solutions": "",
      "startDate": "",
      "endDate": "",
      "cover": "",
      "images": [],
      "video": "",
      "github": "",
      "links": [],
      "added": "2026-11-26T00:00:00.000Z"
    }
  ],
  "skills": [
    {
      "id": "s1",
      "name": "ESP32",
      "category": "Embedded Systems"
    },
    {
      "id": "s2",
      "name": "Arduino",
      "category": "Embedded Systems"
    },
    {
      "id": "s3",
      "name": "TCP/IP communication",
      "category": "Embedded Systems"
    },
    {
      "id": "s4",
      "name": "MATLAB",
      "category": "Programming"
    },
    {
      "id": "s5",
      "name": "HTML, CSS and JavaScript",
      "category": "Programming"
    },
    {
      "id": "s6",
      "name": "PID control",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s7",
      "name": "Line-following robots",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s8",
      "name": "OpenPLC",
      "category": "Industrial Automation"
    },
    {
      "id": "s9",
      "name": "LabVIEW",
      "category": "Industrial Automation"
    },
    {
      "id": "s10",
      "name": "Fusion 360",
      "category": "Mechanical Design"
    },
    {
      "id": "s11",
      "name": "Android Studio",
      "category": "Software and Interfaces"
    },
    {
      "id": "s12",
      "name": "MIT App Inventor",
      "category": "Software and Interfaces"
    },
    {
      "id": "s13",
      "name": "Digital twins",
      "category": "Software and Interfaces"
    },
    {
      "id": "s14",
      "name": "Reinforcement learning",
      "category": "AI/ML"
    },
    {
      "id": "s15",
      "name": "Q-learning",
      "category": "AI/ML"
    },
    {
      "id": "s16",
      "name": "3D printing (Bambu Lab P1S)",
      "category": "Manufacturing and Prototyping"
    },
    {
      "id": "s17",
      "name": "Rapid prototyping",
      "category": "Manufacturing and Prototyping"
    }
  ],
  "experience": [
    {
      "id": "e1",
      "type": "Competitions",
      "title": "ELSI Robotics Sprint",
      "org": "IIT Bombay",
      "period": "",
      "description": "Line-following robots using Q-learning and PID-based control. Won a prize.",
      "link": ""
    },
    {
      "id": "e2",
      "type": "Freelance work",
      "title": "3D printing services",
      "org": "Independent",
      "period": "",
      "description": "Paid 3D printing work for clients.",
      "link": ""
    },
    {
      "id": "e3",
      "type": "Manufacturing experience",
      "title": "Bambu Lab P1S operation",
      "org": "Personal workshop",
      "period": "",
      "description": "More than 700 printing hours, including parts for engineering prototypes.",
      "link": ""
    },
    {
      "id": "e4",
      "type": "Education",
      "title": "Engineering undergraduate, fourth year",
      "org": "",
      "period": "",
      "description": "",
      "link": ""
    }
  ]
};
