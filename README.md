# Sahil Jain: Engineering Portfolio

A static engineering portfolio (plain HTML, CSS and JavaScript, no build step, no server) plus a private admin dashboard for managing it without editing JSON by hand.

| Path | What it is | Published online? |
|---|---|---|
| `index.html` | The public portfolio | Yes |
| `projects.json` | The portfolio database (projects, skills, experience, profile) | Yes |
| `scripts/portfolio.js`, `viewer.js`, `data.js`, `snapshot.js` | Public site code; `snapshot.js` is an offline copy of `projects.json` | Yes |
| `styles/main.css` | Public site styling | Yes |
| `images/`, `documents/`, `resume/Sahil-Jain-Resume.pdf` | Photos, project documents, resume | Yes |
| `portfolio-admin.html`, `scripts/admin.js`, `styles/admin.css` | Private admin dashboard | **No (local only)** |
| `serve.py`, `build-data.py` | Local helper scripts | No |
| `resume/Sahil-Jain-Resume.docx` | Editable Word resume | No (local) |
| `resume/archive/` | Old college-format resume (contains personal details) | No (local) |

## Run it locally
1. Install Python 3 (only to run the tiny local server).
2. In this folder run `python3 serve.py`. It opens the admin at `http://localhost:8000/portfolio-admin.html`. The public site is at `http://localhost:8000/`.
3. In the admin click **Connect website folder** and choose this folder (Chrome, Edge or another Chromium browser). From then on every change is written straight into `projects.json` and `scripts/snapshot.js`, and **Choose file** copies photos and documents into `images/` and `documents/`.
4. Refresh the public site to see the result.

Without a connected folder (or in Firefox/Safari) the admin still works: edits are kept in a browser draft and you use **Export projects.json** and replace the file by hand.

## How saving and syncing work (the data-safety model)
- **`projects.json` in the website folder is the single source of truth.** The browser draft is only a crash-recovery cache.
- Every save increases a `revision` number, and the data carries a fixed `siteId`. "Newer" is decided by revision, never by whichever copy loaded first.
- On open, the admin reads the newest trustworthy copy (website folder, else `projects.json` over a server, else the offline snapshot) and compares it with the browser draft. An older draft can never replace newer saved data; it is kept as a **browser snapshot** instead (Data and backup, Browser snapshots).
- Before every write the folder is re-read. If something else changed it (another tab, window or program) nothing is overwritten until you choose.
- The only time you are asked anything is when two versions genuinely differ and the app cannot tell which is newer. A dialog then names both versions (project counts, last-changed time, revision), marks the newer one, and offers two clearly labelled buttons. The version you do not pick is always saved as a snapshot. Closing the dialog changes nothing and pauses saving until you resolve it (**Resolve sync**).
- A remembered folder that is an **older copy** than the page you opened is refused, so changes are never written into a stale duplicate folder. Keep one working copy of the project, and connect the folder that contains the admin page you opened.
- Drafts are tied to the exact page that wrote them (this matters when several copies of the folder are opened from `file://`).
- Importing a backup or restoring a snapshot is a deliberate action: it becomes the newest revision and the data it replaces is snapshotted first.

## Publish with GitHub Pages
**Repository name (recommended):** `YOUR-USERNAME.github.io` gives the cleanest address, `https://YOUR-USERNAME.github.io/`. Any other name also works, for example `sahil-jain-portfolio`, giving `https://YOUR-USERNAME.github.io/sahil-jain-portfolio/` (all paths in the site are relative, so both work).

**What to upload:** the contents of `Engineering-Portfolio-GITHUB-UPLOAD.zip` (already free of the admin files), or this folder with the `.gitignore` honoured. Upload the *contents*, so `index.html` sits at the top level of the repository.

**Option A: GitHub Desktop (recommended; handles the 85 MB of media and honours `.gitignore`)**
1. Create a free GitHub account, install GitHub Desktop and sign in.
2. File, Add local repository, choose this folder (accept "create a repository" if asked).
3. Enter a commit summary such as "Initial portfolio", click **Commit to main**, then **Publish repository**. Untick "Keep this code private" (Pages on a free account needs a public repository).

**Option B: GitHub website upload**
1. github.com, New repository, name it, set it **Public**, Create.
2. Click **uploading an existing file**, unzip `Engineering-Portfolio-GITHUB-UPLOAD.zip` and drag its contents in. The website accepts up to 100 files per batch and 25 MB per file; the project has about 70 files, and the largest is just under 25 MB. If it refuses, use Option A.
3. Commit directly to `main`.

**Option C: command line** (inside this folder)
```
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/REPO-NAME.git
git push -u origin main
```

**Enable Pages:** repository Settings, Pages, Source: **Deploy from a branch**, Branch: **main**, folder **/ (root)**, Save. After a minute or two the live address appears at the top of that page.

**Live address:** `https://YOUR-USERNAME.github.io/` (repo named `YOUR-USERNAME.github.io`) or `https://YOUR-USERNAME.github.io/REPO-NAME/`.

**Check after publishing:** hard-refresh (Ctrl+Shift+R); photos load; a photo opens in the lightbox; the PDF viewer opens a document; YouTube videos play (they need the `https` address, which Pages provides); Download resume works; GitHub and LinkedIn buttons open the right profiles.

**Updating later:** run `python3 serve.py`, edit in the admin (folder connected), then in GitHub Desktop write a summary, **Commit**, **Push origin**. The live site updates in 1-2 minutes.

## Will the admin dashboard work after deployment?
**No, and it should not be published.** GitHub Pages hosts static files only; it cannot receive writes. The admin's folder access (File System Access API) can only write to a folder on *your own computer*, never to the GitHub repository or the hosted copy, so a published admin could not update the live site and would just be an unprotected edit screen. The admin is therefore kept local: `.gitignore` and the `-GITHUB-UPLOAD.zip` leave it out, and the public site never references it. Nothing on the live site requires a backend; everything public (cards, filters, lightbox, PDF viewer, videos, resume) works from static files.

Recommended workflow: edit locally with the admin, then push with GitHub Desktop. Alternatives if you ever want editing from any device: edit `projects.json` in GitHub's web editor (error-prone), or adopt a git-based CMS such as Decap CMS (needs OAuth setup). Do not put a GitHub access token into a static page; anyone could read it.

## Opening index.html directly (file://)
Browsers block `fetch()` of local files, so from `file://` the site shows `scripts/snapshot.js` (an up-to-date copy of `projects.json`) and one short dismissible note. Over `http://localhost` or GitHub Pages it loads `projects.json` directly. `snapshot.js` is rewritten automatically when the admin saves to a connected folder; if you edit `projects.json` by hand run `python3 build-data.py`.

## Resume
`resume/Sahil-Jain-Resume.docx` is the editable Word source (single column, standard headings, no tables or graphics, so ATS systems read it correctly). `resume/Sahil-Jain-Resume.pdf` is what the website's **Download resume** button serves. After editing the Word file, use File, Save As, PDF and overwrite the PDF. Add your phone number, LinkedIn, GitHub and portfolio URL to the contact line under your name when you want them shown.

## Portfolio features
Project resources (unlimited titled links; local PDFs open in the built-in viewer), photos with captions and a lightbox, optional AI-assisted development disclosure per project, status plus maturity, competitions with linked awards, GitHub/LinkedIn links (typed without `https://` are fixed automatically and open in a new tab), backups, snapshots, import/export and validation of every URL.

## Troubleshooting
- **Admin shows "reconnect needed":** click **Reconnect website folder** (the browser asks permission again after a restart).
- **"Resolve sync" appears:** you dismissed a dialog about two differing versions; click it and choose a version.
- **404 on the live address:** `index.html` must be at the top level of the repository, and Pages must be set to main / root.
- **A photo is missing online but works locally:** file names are case-sensitive on GitHub. Match the path exactly.
- **Slow page:** several phone photos are 3-6 MB; resize them to about 1600 px wide.
