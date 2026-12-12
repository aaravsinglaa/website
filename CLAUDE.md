# CLAUDE.md: Aarav Singla's personal website

This file is the spec for a brand-new personal portfolio site. The folder starts empty. Build the site from this spec, keep this file up to date when decisions change, and ask before deviating from the design rules below.

## 1. Goal and feel

- A personal site for **Aarav Singla**: Computer Engineering student at McMaster, co-founder of Ordinum, builder of systems and testing tools.
- **Minimalist, basic but unique.** It should read like a classic essay or paper site written by a person, not a template.
- **Must NOT look AI-generated or like a SaaS landing page.** Hard bans:
  - No colour gradients, glassmorphism, blurred blobs, glow, neon, or drop-shadow-heavy cards.
  - No emoji in UI or headings. No icon-per-bullet lists. No "hero" sections with giant CTA buttons.
  - No stock illustrations, no Lottie, no scroll-jacking, no parallax, no fade-in-on-scroll for every block.
  - No rounded "pill" everything. Corners are square or at most 2px.
  - No marketing copy ("passionate", "innovative", "cutting-edge"). Plain, first-person, specific.
- No photo of Aarav for now. Do not add an avatar, illustration, or placeholder image.

## 2. Stack

- **Astro** (latest stable), static output (`output: 'static'`). Zero client JS by default; only the theme toggle and experiments ship JS.
- **TypeScript**, strict.
- **Plain CSS** with custom properties in `src/styles/global.css`. No Tailwind, no UI kit, no CSS-in-JS.
- **Content**: Astro content collections (`src/content/`) with Zod schemas, so a bad entry fails the build with a clear error.
- **Fonts**: self-hosted via `@fontsource` packages (no Google Fonts request at runtime).
- **Icons**: a handful of inline SVGs in `src/components/icons/` (github, demo, video, site, writeup, external, sun/moon). No icon library.
- **Deploy**: Vercel (static, zero config) from a GitHub repo. GitHub Pages is an acceptable fallback; keep the build host-agnostic (no Vercel-only APIs).
- Package manager: npm. Node 22+.

Commands to keep working:
```
npm run dev       # local dev
npm run build     # static build to dist/ (must pass with no warnings)
npm run preview   # serve dist/
npm run check     # astro check (types + content schemas)
```

## 3. Site structure

Separate pages, one simple text nav across the top of every page:

```
Aarav Singla      Home  Work  Projects  Impact  Writing  Experiments   [theme toggle]
```

- Name on the left links to `/`. Nav links are plain text; the current page is marked with an underline (not a pill or background).
- On narrow screens the nav wraps onto a second line under the name. No hamburger menu.
- Footer on every page: socials as text links, resume link, "© 2026 Aarav Singla", and a small "last updated" date from build time.

| Route | Content |
|---|---|
| `/` | Home: who he is, socials, short previews of recent work and writing |
| `/work` | Experience entries, newest first |
| `/projects` | GitHub and personal projects |
| `/impact` | Volunteering and community work |
| `/writing` | List of articles; `/writing/[slug]` for local posts |
| `/experiments` | Grid of cards; each opens `/experiments/[slug]` |
| `/404` | Short, plain not-found page in the same style |

### Home (`/`)
1. Name as the page heading: **Aarav Singla**.
2. A 2 to 4 sentence intro in first person. Starting draft (Aarav will edit):
   > I study Computer Engineering at McMaster University and co-founded Ordinum, where we build a testing platform that isolates failures, verifies fixes, and turns them into regression tests. I like systems that have to behave under pressure: controllers, telemetry pipelines, and AI agents.
3. Links row (text, separated by a middle dot): GitHub · LinkedIn · X · Email · Resume.
4. "Education" block, short and plain (no card):
   - **McMaster University**, B.Eng. Computer Engineering, expected 2030 · GPA 3.9/4.0 · Hamilton, ON
   - "Awards & scholarships", a small list under it (name, then amount in muted monospace when there is one):
     Queen's Chancellor Scholarship · $48K+; Dean's Engineering Scholarship · $10,000; McMaster Admission Award · $9,500; Top 3, McMaster Engineering Competition.
   Data comes from `education` in `site.ts`.
5. "Recently" section: the 3 newest Work entries (title, org, dates, one line) and a "All work →" link.
6. "Writing" section: the 3 newest posts (date, title) and "All writing →". If there are no posts yet, hide the section instead of showing an empty state.
7. Optionally "Projects" preview with 3 pinned projects (`featured: true`).

### Work (`/work`)
- Each entry: role, organisation (linked if `url`), location, date range, 2 to 5 bullet points, optional tags in small monospace.
- Ordered by start date, newest first. "Present" for ongoing.

### Projects (`/projects`)
- A simple list (not a card grid): name, one-line description, tech tags, and a row of small link icons with text labels (code, demo, video, site, writeup). Only show the links that exist.
- Two kinds of project, same schema:
  - **GitHub project**: entry just names the repo (`repo: "aaravsinglaa/chargepoint"`). At build time, fetch description, stars, primary language, homepage and last push date from the GitHub REST API (`GET /repos/{owner}/{repo}`). Anything written in the data file overrides the fetched value.
  - **Personal project**: no repo; everything written by hand.
- GitHub fetch rules: run at build time only, cache responses to `.cache/github.json` during dev, use `GITHUB_TOKEN` from env if present (raises the rate limit), and **never fail the build** if the API is down or rate limited: fall back to the hand-written fields and log a warning.
- Show stars only if > 0. Show "updated Mon YYYY" from last push in muted text.
- Optional filter by tag is fine but not required; if built, it must work without JS (links to `/projects?tag=` are not allowed on a static site, so use simple anchor sections or skip it).

### Impact (`/impact`)
- Volunteering, community and leadership work, kept separate from paid/professional Work so both pages stay focused.
- Same entry layout as Work (role, organisation, dates, bullets), plus an optional one-line `highlight` stat shown in monospace (e.g. "5,000 people served").
- Ordered newest first. Home does not preview this page; it is reached from the nav.

### Writing (`/writing`)
- List of posts: date (monospace, `YYYY-MM-DD`), title, one-sentence summary.
- A post is either **external** (`href` to Substack/Medium/etc., shown with a small ↗) or **local** (Markdown/MDX file in `src/content/writing/`, rendered at `/writing/[slug]`).
- Local post layout: max ~68ch measure, title, date, reading time, then body. Good typography for headings, lists, blockquotes, code blocks (Shiki, theme matched to each palette), footnotes, and images with captions.
- RSS feed at `/rss.xml` (`@astrojs/rss`) including local and external posts.
- Starts empty. Do not invent posts.

### Experiments (`/experiments`)
- A grid of cards (the one place a grid is used): title, one-line description, date, and an optional small static thumbnail (`thumbnail` path, PNG/WebP). Cards are flat: 1px border in `--rule`, no shadow, square corners. Hover changes the border to `--link`.
- Each card opens `/experiments/[slug]`, a page that hosts a small live web toy.
- Each experiment lives in `src/experiments/<slug>/` as a self-contained Astro page or island (vanilla JS/canvas preferred; a framework island only if the toy needs it). JS for one experiment must not load on any other page.
- Experiment page chrome: same nav, a title, a short "what this is" line, the toy, and a "← all experiments" link.
- An entry may instead set `href` to an external URL or a standalone subsite in `public/experiments/<slug>/index.html`.
- Starts with one tiny example experiment so the pattern is clear (e.g. a canvas that draws on the grid background). Mark it clearly as an example to replace.

## 4. Design system

### Typography
- **Body and headings**: `Source Serif 4` (variable, optical sizes) via `@fontsource-variable/source-serif-4`. Fallback stack: `"Source Serif 4", "Iowan Old Style", Georgia, serif`.
- **Monospace** (dates, tags, code, small labels): `IBM Plex Mono` via `@fontsource/ibm-plex-mono` (400, 500). Fallback: `ui-monospace, Menlo, monospace`.
- Base size 18px desktop / 17px mobile, line-height 1.6. Measure max 68ch for prose.
- Scale: h1 2.25rem (weight 600), h2 1.5rem (600), h3 1.15rem (600). Headings in sentence case. Use real small caps or letter-spaced mono for section labels, not all-caps sans.
- Links: underlined (text-decoration-thickness 1px, offset 3px), colour `--link`. Hover: thicker underline and `--link-hover`. No colour-only link signalling.

### Grid background
- A faint square grid behind the whole page, like graph paper: 24px cells, 1px lines in `--grid`.
- Implement with two `background-image` line patterns on `body` (`linear-gradient` is acceptable here purely to draw hard 1px lines; no colour gradients anywhere else). `background-attachment: fixed` is not required; keep it static and cheap.
- Content sits on the grid directly. No white card behind content. Spacing should loosely respect the 24px rhythm.

### Palettes (CSS custom properties)

Default is **Ink on paper**. Toggle switches to **Charcoal grid**.

| Token | Ink on paper (light, default) | Charcoal grid (dark) |
|---|---|---|
| `--bg` | `#F6F1E7` warm off-white | `#1E1C1A` warm charcoal |
| `--grid` | `#E6DFD1` | `#2B2825` |
| `--text` | `#1A1714` near-black | `#ECE4D4` cream |
| `--muted` | `#6B6258` | `#A0978A` |
| `--rule` | `#D6CDBC` | `#3A3531` |
| `--link` | `#9E1B1B` deep red | `#D9A441` muted amber |
| `--link-hover` | `#741212` | `#EBBE6A` |
| `--code-bg` | `#EFE8DA` | `#262320` |
| `--selection` | `#9E1B1B` at 18% | `#D9A441` at 25% |

All text/background pairs must meet WCAG AA (check `--muted` on `--bg` and `--link` on `--bg` in both themes; adjust by a few shades if one fails, and note the change here).
Checked 2026-12-01: every pair passes AA unchanged, including on grid lines and `--code-bg` (lowest: light `--muted` on `--grid`, 4.51:1). No palette changes were needed.

### Theme toggle
- Small text-or-icon button at the right of the nav ("dark" / "light", or sun/moon SVG with an `aria-label`).
- First visit: default to Ink on paper (light). Respect a saved choice in `localStorage` (`theme`). Do not auto-follow `prefers-color-scheme` unless Aarav asks; light is the identity.
- Set `data-theme` on `<html>` via a tiny inline script in `<head>` before paint, so there is no flash of the wrong theme.
- Theme change is instant (no colour transition animation longer than 150ms).

### Layout and motion
- Single column, max content width ~720px, centred, generous top margin. Experiments grid may widen to ~960px.
- Mobile-first; must look right at 360px wide. No horizontal scroll.
- Motion: none by default. Hover underline changes only. Respect `prefers-reduced-motion` in experiments.

## 5. Content data files

All content is in `src/content/`, one collection per section. Adding an item should be a few lines. Schemas live in `src/content.config.ts`.

```
src/content/
  site.ts              # name, intro, socials, resume path (single source for links)
  work.yaml            # array of work entries
  projects.yaml        # array of projects
  impact.yaml          # array of volunteering / community entries
  experiments.yaml     # array of experiments
  writing/             # one .md/.mdx per local post; external posts in writing.yaml
  writing.yaml         # external posts only
```

YAML is used for list data because it is the fewest keystrokes to add an entry. Use Astro's `file()` loader for the YAML files and `glob()` for `writing/`.

### Schemas (fields marked ? are optional)

**work**: `id`, `role`, `org`, `url?`, `location?`, `start` (YYYY-MM), `end?` (YYYY-MM, omit = Present), `bullets[]`, `tags[]?`, `featured?`

**projects**: `id`, `name`, `repo?` ("owner/name"), `description?`, `tags[]?`, `links?` { `code?`, `demo?`, `video?`, `site?`, `writeup?` }, `date?` (YYYY-MM), `featured?`, `hidden?`
(Rule: needs either `repo` or `description`. If `repo` is set, `links.code` defaults to the repo URL.)

**impact**: `id`, `role`, `org`, `url?`, `location?`, `start` (YYYY-MM), `end?`, `bullets[]`, `highlight?`, `tags[]?`

**writing** (external, in writing.yaml): `id`, `title`, `date` (YYYY-MM-DD), `summary`, `href`
**writing** (local, frontmatter): `title`, `date`, `summary`, `draft?` (drafts excluded from build and RSS)

**experiments**: `id`, `title`, `description`, `date`, `thumbnail?`, `href?` (external or `/experiments/<slug>/` subsite), `tags[]?`

### `site.ts` (seed exactly)

```ts
export const site = {
  name: "Aarav Singla",
  title: "Aarav Singla",
  description: "Computer Engineering at McMaster. Co-founder of Ordinum.",
  email: "aaravvsingla@gmail.com",
  resume: "/resume.pdf",
  socials: {
    github: "https://github.com/aaravsinglaa",
    linkedin: "https://www.linkedin.com/in/aaravsinglaa/",
    x: "https://x.com/Aarav2Cool",
  },
  education: {
    school: "McMaster University",
    degree: "B.Eng. Computer Engineering",
    location: "Hamilton, ON",
    expected: "2030",
    gpa: "3.9/4.0",
    awards: [
      { name: "Queen's Chancellor Scholarship", amount: "$48K+" },
      { name: "Dean's Engineering Scholarship", amount: "$10,000" },
      { name: "McMaster Admission Award", amount: "$9,500" },
      { name: "Top 3, McMaster Engineering Competition" },
    ],
  },
};
```

### Resume
- Link to `/resume.pdf` from the nav-adjacent links row on Home and from the footer. Opens in a new tab.
- The PDF goes in `public/resume.pdf`. Aarav will drop it in; if it is missing, the build should warn (not fail).

### Seed data (from Aarav's resume, Dec 2026)

All seed values below were confirmed by Aarav on 2026-12-01.

`work.yaml`
```yaml
- id: ordinum
  role: Co-Founder
  org: Ordinum
  url: https://ordinum.org
  location: Toronto, ON
  start: 2026-07
  bullets:
    - Building a software testing platform that isolates failures, verifies fixes, and captures regression tests across APIs, AI agents, messaging systems, and robotics simulation.
    - Led product design and customer development for the workflow, from first failure report through fix verification and regression coverage.
    - Built the prototype around working integrations with PocketBase, Mosquitto and NanoMQ, and ROS 2 Nav2.
    - Example result: a reference AI agent kept doing delegated work after cancellation; we turned that failure into a regression test.
  tags: [testing, ai-agents, mqtt, ros2]
  featured: true

- id: options-research
  role: Self-directed options trader
  org: Personal options portfolio
  location: Toronto, ON
  start: 2026-09
  bullets:
    - Built five AI research agents to investigate options trades, combining current and historical news with an independent review of the case for and against each position.
    - Paired a thesis agent that builds the case for a trade with a skeptical agent that explains how it could fail.
    - Combine historical earnings reactions with weekly and monthly chart levels, and review charts personally before any trade.
    # NOTE: the resume's dollar figure (trading gains) is intentionally NOT published. Aarav decided this; do not add it.
  tags: [ai-agents, research]
```

`projects.yaml`
```yaml
- id: chargepoint
  name: ChargePoint
  repo: aaravsinglaa/chargepoint
  description: A five-state EV charging controller in C++20 that checks voltage before enabling power, derates output as temperature rises, and latches faults to block unsafe restarts. 14 behaviours verified with CTest in CI; 10M state evaluations in 42.2 ms median.
  tags: [C++20, CMake, CTest, embedded]
  featured: true

- id: fleetpulse
  name: FleetPulse
  repo: aaravsinglaa/fleetpulse
  description: A telemetry pipeline and dashboard that tells overheating vehicles apart from vehicles that stopped reporting, with a 10-vehicle simulator and CSV replay. Indexed SQLite handles 10K readings in 9.7 ms median; 24 tests, CI on Python 3.11 and 3.12.
  tags: [Python, FastAPI, SQLite, JavaScript]
  featured: true
```

`impact.yaml`
```yaml
- id: special-olympics
  role: Volunteer & Unified Athlete
  org: Special Olympics
  start: "2024"         # Aarav confirmed 2024 to present; month unknown, shown as year only
  bullets:
    - Taught basketball, soccer, and volleyball to athletes with intellectual disabilities through community sports programs, helping them practise skills they use in games.
    - Helped organize events serving 5,000 people.
    - Competed alongside athletes with intellectual disabilities on Unified teams at Queen's, Western, and Carleton universities.
  highlight: 5,000 people served
  tags: [community, sport]
```
Display dates on Work and Impact as "Mon YYYY" when the month is known; for Special Olympics show "2024 – Present".
Implementation note: `start`/`end` accept `YYYY` as well as `YYYY-MM`; a bare year means "month unknown" and is displayed as the year alone. This avoids recording a made-up January.

`writing.yaml`: empty list `[]`.
`experiments.yaml`: one example entry, clearly labelled as an example.

Education, GPA, and awards & scholarships appear in the Home "Education" block (see section 3), not on the Work page.

## 6. Quality bar

- **Accessibility**: semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, skip-to-content link, visible focus styles (2px outline in `--link`), `aria-current="page"` on the active nav link, icon-only links get `aria-label`, external links say so to screen readers. Keyboard-usable experiments where possible.
- **Performance**: Lighthouse 100 / 100 / 100 / 100 target on Home. No layout shift from fonts (`font-display: swap` with size-adjusted fallbacks). Total JS on content pages under 2 KB (just the theme script). Images through `astro:assets` with width/height.
- **SEO/meta**: per-page `<title>` ("Projects · Aarav Singla"), description, canonical URL, Open Graph and Twitter tags, a plain static OG image (name on the grid background), `sitemap` (`@astrojs/sitemap`), `robots.txt`, favicon (a simple serif "A" on the paper colour, SVG + PNG).
- **Content safety**: never invent achievements, posts, or links. If data is missing, leave the field out and add a `# TODO` comment.
- Run `npm run build` and `npm run check` before calling any change done.

## 7. How to add things (keep this section current)

- **New job**: add an entry to `src/content/work.yaml`.
- **New volunteering / community role**: add an entry to `src/content/impact.yaml`.
- **New scholarship or award**: add to `education.awards` in `src/content/site.ts`.
- **New GitHub project**: add `- id: x` / `name: X` / `repo: aaravsinglaa/x` to `projects.yaml`. Description and stars come from GitHub.
- **New personal project**: same, without `repo`, with `description` and `links`.
- **New external article**: add to `writing.yaml`.
- **New local article**: create `src/content/writing/my-post.md` with frontmatter.
- **New experiment**: add to `experiments.yaml` and create `src/experiments/<id>/Toy.astro` (the page at `/experiments/<id>/` renders it; its `<script>` ships only on that page). Thumbnails go in `src/assets/experiments/` and are referenced relative to the YAML file (`thumbnail: ../assets/experiments/x.webp`).
- **Regenerate OG image / PNG favicons**: `node scripts/make-images.mjs`.
- **Site URL**: set `SITE_URL` in the deploy environment (used for canonical, OG, sitemap, RSS). Default in `astro.config.mjs` is a placeholder.
- **Update resume**: replace `public/resume.pdf`.
- **Deploy**: live at https://aaravsingla.vercel.app (Vercel project `website`, team `singla5`, linked to GitHub `aaravsinglaa/website`). Every push to `main` redeploys production; `SITE_URL` is set in Vercel for production and preview.
