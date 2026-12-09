# AIM Lab — Website

The official website of **AIM Lab**, led by Prof. Sooyeon Ji in the Division of Computer Engineering at **Hankuk University of Foreign Studies (HUFS)**, Yongin, Republic of Korea.

It is a static website built with [Astro](https://astro.build). There is no server, database or paid service: content lives in plain text files, and the site is published for free on GitHub Pages.

---

## Contents

1. [Prerequisites](#1-prerequisites)
2. [Install dependencies](#2-install-dependencies)
3. [Run the website locally](#3-run-the-website-locally)
4. [Edit the content](#4-edit-the-content)
5. [Add publications and conference posters](#5-add-publications-and-conference-posters)
6. [Add team members and photos](#6-add-team-members-and-photos)
7. [Add news](#7-add-news)
8. [Activate recruitment](#8-activate-recruitment)
9. [Deploy to GitHub Pages](#9-deploy-to-github-pages)
10. [Project structure](#project-structure)
11. [Information still to confirm](#information-still-to-confirm)

---

## 1. Prerequisites

- **Node.js 20 or 22** (LTS). Download it from <https://nodejs.org>. Check your version with `node -v`.
  The project also builds on Node 18.17+, but the optional type checker (`npm run check`) needs Node 20+.
- **Git** and a **GitHub account** (for publishing).
- Any text editor. [VS Code](https://code.visualstudio.com) with the *Astro* extension is recommended.

## 2. Install dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

This only needs to be done once (and again after pulling changes that modify `package.json`).

## 3. Run the website locally

```bash
npm run dev
```

Then open <http://localhost:4321>. The page reloads automatically whenever you save a file.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the production website into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally |
| `npm run check` | Type-checks the project (Node 20+) |

If a content file has a mistake (missing field, wrong date format…), `npm run dev` and `npm run build` print an error naming the file and the field.

## 4. Edit the content

All content is in **`src/content/`** and **`src/data/`**. You never need to edit components (`src/components/`) or styles (`src/styles/`) to update the website.

| What | Where |
| --- | --- |
| Lab name, contact details, address, links, navigation, recruitment banner | `src/data/site-config.json` |
| Research areas | `src/content/research/*.md` (one file per area) |
| People (including the professor's biography) | `src/content/people/*.md` (one file per person) |
| Conference posters & presentations | `src/content/posters.yaml` (one list) |
| Publications (and the PI's prior work) | `src/content/publications.yaml` (one list) |
| News | `src/content/news/*.md` (one file per item) |
| Join Us page text | `src/content/pages/join-us.md` |
| Images | `public/images/…` (student photos: `public/images/people/`, poster thumbnails: `public/images/posters/`) |

### A few rules that apply everywhere

- Markdown files begin with a **front-matter** block between two `---` lines. This block holds structured fields (`title: …`, `date: …`). Everything below the second `---` is regular Markdown text.
- **Indentation matters** in front matter and YAML. Use spaces, not tabs.
- Put text containing a colon (`:`) in quotes: `title: "Synthetic MRI: a review"`.
- Use `null` for "no value". Anything set to `null` is simply hidden on the website.
- Files whose name starts with `_` (such as `_template.md`) are **ignored**. Copy them to start a new entry.
- Images go into `public/images/…` and are referenced **from `/images/`**, e.g. `photo: /images/people/gildong-hong.jpg`.
- Dates use the format `YYYY-MM-DD`.

### Update the professor's profile

Edit `src/content/people/sooyeon-ji.md` (photo, links) and `contact.piTitle` / `lab.department` in `site-config.json` (title, department).

### Add or edit a research area

Create or edit a file in `src/content/research/`. The file name becomes the URL (`microstructural-imaging.md` → `/research/microstructural-imaging/`).

```yaml
---
title: In-vivo Microstructural Imaging
order: 3                       # position in the list
summary: One or two sentences shown on cards.
keywords: [Microstructure, Quantitative MRI]
visual: fibers                 # generated illustration: kspace | relaxation | fibers | network | voxels
image: null                    # or /images/research/my-figure.jpg to use a real figure
imageAlt: null                 # describe the image if you set one
priorPublications: [ji-2021-quad-contrast]   # the PI's pre-AIM Lab papers, shown as background
projects:
  - title: Project name
    description: Short description.
    status: Ongoing
    url: null
---

Longer description in Markdown.
```

AIM Lab outputs are attached to a research area from the other side: list the area's file name in `researchAreas` of a poster (or of a confirmed publication). The area page then shows them under "AIM Lab outputs", and the Research overview counts them.

## 5. Add publications and conference posters

### What counts as AIM Lab work

Only outputs whose **AIM Lab contribution is confirmed** are presented as the lab's work (Publication page, Research pages and all counts). Publication year alone is not enough. Prof. Ji's work as a student, at previous institutions or before AIM Lab is not presented as lab work; visitors reach it through her Google Scholar and personal website links.

### Conference posters & presentations — `src/content/posters.yaml`

AIM Lab's posters and talks, shown on the **Publication** page: `type: poster` entries under "Conference Posters", `oral` / `presentation` entries under "Presentations". Empty sections are hidden. A commented template is in the file.

```yaml
- id: 2026-kosmrm-microstructure      # unique, never change once used
  title: "Exact poster title"          # as submitted
  authors: [이효원, 최성준, 지수연]       # original order, spelled as on the poster
  conference: Annual Meeting of …
  year: 2026
  type: poster                         # poster | oral | presentation
  format: Printed Poster               # optional, as printed in the programme
  abstractId: 2026_KA-079              # optional
  location: null                       # optional, e.g. "Seoul, Korea"
  thumbnail: /images/posters/2026-kosmrm.jpg   # optional, file in public/images/posters/
  pdf: /posters/2026-kosmrm.pdf        # optional, file in public/posters/ (or a full URL) → "View poster (PDF)"
  researchAreas: [microstructural-imaging]     # optional, links it to research areas
```

### Publications — `src/content/publications.yaml`

Every entry has a `lab:` status:

| `lab:` | Meaning | Where it appears |
| --- | --- | --- |
| `confirmed` | AIM Lab output, contribution confirmed | Publication page, Research, counts |
| `prior` | Prof. Ji's work before AIM Lab | Only as "Background" on a Research page that lists it in `priorPublications`; her full history is linked via Google Scholar |
| `review` *(default)* | Connection to AIM Lab unclear | Hidden; listed as a warning when you run `npm run dev` / `npm run build` |

```yaml
- id: kim-2027-microstructure
  lab: confirmed
  title: "Paper title"
  authors: [Gildong Hong, Sooyeon Ji]
  venue: Magnetic Resonance in Medicine
  year: 2027
  doi: 10.1002/mrm.xxxxx               # optional, without https://doi.org/
  url: https://doi.org/10.1002/mrm.xxxxx
  pdf: /papers/kim-2027.pdf            # optional: put the file in public/papers/
  category: journal                    # journal | conference | review | preprint | book | other
  researchAreas: [microstructural-imaging]
```

Lab members' names are shown in **bold** in author lists. The names are listed in `publications.highlightAuthors` in `src/data/site-config.json`; spell them exactly as they appear in author lists (Korean and/or English) and add new members there.

## 6. Add team members and photos

The People page is a compact directory with three sections: **Principal Investigator**, **Current Students** and **Alumni**. Each person is one file in `src/content/people/`.

- **Add a person**: copy `src/content/people/_template.md`, rename it (e.g. `홍길동.md`) and set `name`, `group` (`student` or `alumni`) and `order` (lower numbers first).
- **A student graduates**: change `group: student` to `group: alumni`.
- **Remove a person**: delete the file, or set `draft: true` to hide it.
- **Names**: put the English spelling in `name` and the Korean name in `nameNative` (both are shown). Also update `highlightAuthors` in `site-config.json` if author lists use that spelling.

**Links and details (optional)**: each member file has `position`, `email`, `website`, `scholar` (Google Scholar), `github` and `linkedin`. They are `null` by default and hidden; fill one in and it appears under the name on the card, e.g.

```yaml
position: M.S. Student
email: name@hufs.ac.kr
github: https://github.com/username
```

Web links must be full URLs starting with `https://`. Only add details the person has agreed to publish.

Every card shows a portrait and the name. Without a photo, a neutral silhouette on light grey is shown in the same frame, so photos can be added later without layout changes.

**Adding a photo**

1. Put a portrait image in `public/images/people/`, e.g. `public/images/people/이효원.jpg`. Frames are **4:5 (portrait)**; images are cropped to fill it, so a 4:5 photo of at least 400 × 500 px works best.
2. In the person's file, set `photo: /images/people/이효원.jpg`.

The professor's card (`sooyeon-ji.md`) shows her photo, name, title, department and icon links (personal website, email, Google Scholar, CV — set in her file). Her title and department come from `contact.piTitle` and `lab.department` in `site-config.json`. The biography and CV lists in her file are kept for reference but are not displayed.

## 7. Add news

1. Copy `src/content/news/_template.md` to a new file, e.g. `src/content/news/2027-03-new-paper.md`.
2. Fill in `title`, `date`, `category` and `description`. `date` is `YYYY-MM-DD`; the site shows month and year (e.g. "Sep 2024"). If the exact day is unknown, use the month in quotes (`date: "2025-12"`, shown as "Dec 2025") or just the year (`date: 2025`).
   Categories: `publication`, `award`, `conference`, `member`, `announcement`, `activity`, `achievement`.
3. Optional: `image` (in `public/images/news/`), `link` and `linkText` for an external page.
4. If you write text below the front matter, the item gets its own page; otherwise it is shown only in the list.

The newest two items appear on the homepage automatically as compact rows (month and year, category, headline).

## 8. Activate recruitment

The recruitment banner (shown directly under the navigation) is controlled entirely by the `recruitment` block in **`src/data/site-config.json`**:

```json
"recruitment": {
  "enabled": false,
  "showOnAllPages": true,
  "badge": "NOW RECRUITING",
  "intake": "2027 INTAKE",
  "title": "Interested in joining AIM Lab?",
  "description": "We welcome motivated undergraduate and graduate students…",
  "buttonText": "Explore opportunities",
  "buttonUrl": "/join-us/"
}
```

- `"enabled": true` shows the banner; `"enabled": false` removes it completely.
- `"showOnAllPages": false` shows it on the homepage only.
- Change any text, the intake year or the button destination (`buttonUrl`) here. Internal links start with `/`; external links use the full `https://…` address.
- When enabled, the Join Us page also displays the badge and intake.

> Recruitment is **disabled by default**. Enable it only after the professor confirms that positions are open.

The descriptions of each opportunity (undergraduate / M.S. / Ph.D.), expected skills and application steps are in `src/content/pages/join-us.md`.

## 9. Deploy to GitHub Pages

The repository already contains a workflow (`.github/workflows/deploy.yml`) that builds and publishes the site every time you push to the `main` branch.

**One-time setup**

1. Create a repository on GitHub (e.g. `aimlab-website`) and push this project:

   ```bash
   git init
   git add .
   git commit -m "Initial website"
   git branch -M main
   git remote add origin https://github.com/<account>/<repository>.git
   git push -u origin main
   ```

2. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and wait for "Deploy to GitHub Pages" to finish (about one minute). The site address is shown in the workflow summary and under Settings → Pages.

The website address and sub-path are detected automatically, so all links work whether the site is served at

- `https://<account>.github.io/<repository>/` (project page),
- `https://<account>.github.io/` (repository named `<account>.github.io`), or
- a custom domain configured under Settings → Pages.

**Updating the site**: edit content, then commit and push. The site rebuilds automatically.

**Editing directly on GitHub**: you can also edit any content file in the GitHub web interface (pencil icon) and commit; the site redeploys on its own.

**Building for another host**: `npm run build` produces a fully static `dist/` folder that can be uploaded to any web server. Set the environment variables `SITE_URL` (e.g. `https://aim.hufs.ac.kr`) and `BASE_PATH` (e.g. `/`) before building.

---

## Project structure

```
.github/workflows/deploy.yml   GitHub Pages build & deploy
astro.config.mjs               Site URL / base path (read from environment)
public/                        Files served as-is
  favicon.svg, og-image.png    Icon and social-media preview image
  logo/                        AIM Lab mark (SVG)
  images/people|posters|research|news  Your images
  posters/, papers/            Optional PDFs (create when needed)
src/
  data/site-config.json        ★ Global settings & recruitment banner
  content/                     ★ All website content
    research/*.md
    people/*.md                PI, current students, alumni (_template.md to copy)
    news/*.md                  (_template.md to copy)
    posters.yaml               AIM Lab conference posters & presentations
    publications.yaml          Papers, each with lab: confirmed | prior | review
    pages/join-us.md
  content.config.ts            Field definitions for each content type
  components/                  Reusable interface pieces (Header, Footer,
                               RecruitmentBanner, Hero, PublicationItem,
                               PosterItem, PersonCard, NewsCard, …)
  layouts/BaseLayout.astro     Page shell, SEO & Open Graph metadata
  lib/                         Helpers (links, dates, generated figures)
  pages/                       One file per page / URL
  styles/variables.css         Design tokens: colours, type, spacing
  styles/global.css            Base styles
```

### Design system in brief

- **Colours** (`src/styles/variables.css`): deep navy `#0B1F3A` (identity), warm off-white `#FAF9F6` (background), light grey `#F2F1ED` (secondary sections), desaturated teal `#3B7781` and muted steel blue `#56769C` (accents), near-black `#12161C` (text).
- **Typography**: Inter (text & headings) and IBM Plex Mono (labels, dates, metadata), self-hosted — no external font requests.
- **Mark**: a neural network drawn in the shape of the brain (two hemispheres seen from above), with the two midline nodes in teal: brain imaging and deep learning in one symbol (`src/components/Logo.astro`, `public/logo/aim-lab-mark.svg`, `public/favicon.svg`, `public/og-image.png`).
- **Imagery**: until real figures are available, the site uses figures generated at build time from simple imaging models (`src/lib/visuals.ts`): a synthetic brain phantom, radial k-space sampling, relaxation curves, fibre streamlines and a network feeding a signal model. They are labelled as illustrative. Replace any of them by setting `image:` in the content files.

## Information still to confirm

The following were not available from verified sources and are left as editable placeholders (hidden or marked on the site until filled in):

- [ ] What "AIM" stands for → `lab.fullName` in `site-config.json`
- [ ] Lab email address (the professor's public email is used meanwhile) → `contact.email`
- [ ] Office / room number and phone → `contact.office`, `contact.phone`
- [ ] Professor's portrait → `photo` in `src/content/people/sooyeon-ji.md`
- [ ] Student and alumni photos → `src/content/people/`
- [ ] Further conference poster records → `src/content/posters.yaml`
- [ ] Recipient names for the 2025 Grand Prize news item → `src/content/news/2025-grand-prize.md`
- [ ] Wording of the fourth research area ("Quantitative & Synthetic MRI", derived from the PI's prior publications) → `src/content/research/quantitative-synthetic-mri.md`
- [ ] Current projects for each research area
- [ ] Open positions, funding and admission details → `src/content/pages/join-us.md` (then enable recruitment)
- [ ] Founding date of AIM Lab (the 2024 appointment news item deliberately does not claim it) → `src/content/news/2024-09-appointment.md`
- [ ] Department web page link → `lab.departmentUrl`

**Sources used**: Prof. Sooyeon Ji's personal website (<https://sites.google.com/view/sooyeonji/home>) for biography, appointments, education, awards and selected publications; Crossref for DOI, volume and page numbers of each publication.
