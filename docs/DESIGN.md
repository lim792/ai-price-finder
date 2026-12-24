# Shared design guide: light-mode redesign of the five lim792 sites

Version 1 · 24 December 2026 · Light mode only (no dark mode, no theme toggle)

This guide is the single source of truth for redesigning these five public data sites so they look like one family:

| Site | URL | What it shows |
|---|---|---|
| Grok Changelog Watch | https://lim792.github.io/grok-changelog-watch/ | Timeline of Grok product updates |
| Grok Polyglot Notes | https://lim792.github.io/grok-polyglot-notes/ | Multilingual voice notes: record/upload, transcribe, translate, speak |
| Grok Fact Check Desk | https://lim792.github.io/grok-fact-check-desk/ | Daily verdict cards with sources |
| AI Model Tracker | https://lim792.github.io/ai-model-tracker/ | New AI model cards, filters, compare table, RSS |
| AI Price Finder | https://lim792.github.io/ai-price-finder/ | Cheapest provider per model, rankings, cost calculator |

Stack target: **React + Vite + Tailwind CSS v4**, built by GitHub Actions and published to GitHub Pages. Every token is also given as a plain CSS variable, so the same system works in hand-written CSS.

---

## 1. What the current sites look like, and why they feel dated

Screenshots of all five live sites were taken at 1440 px wide on 24 December 2026.

Shared traits today:
- A warm beige/parchment page background (`#f3efe4`, `#f4f1ea`, `#efe6d4`) with tinted radial "glow" gradients in the corners.
- Serif display headings (Fraunces) with body text in Source Sans 3 or Outfit. Changelog Watch falls back to system "Segoe UI".
- Each site has its own accent (teal, copper, brick red, forest green, gold), so they do not read as one portfolio.
- Heavy, dark-outlined form controls (AI Model Tracker inputs and selects have near-black 1.5 px borders).
- Two sites (Fact Check Desk, AI Price Finder) use a dark forest-green header band above a beige page, which clashes with a light-mode look.
- Filter chips are plain outlined pills; selected chips are solid near-black.
- Changelog Watch is almost empty: a header, a filter box and a "First updates arrive soon" card, then a large blank area.
- Cards are fine but flat-looking: large radii (14–18 px), beige-on-beige surfaces with little separation, monospace dates, and lots of small uppercase labels.

What to keep: source links on every item, "Last checked" status, skip links, visible focus styles, reduced-motion handling, labelled demo/example banners, and the honest "not published" handling of unknown values.

---

## 2. Direction

**"Clean light product UI"**: a near-white, faintly warm canvas, white cards with hairline borders, near-black text, one indigo accent, and soft tinted badges for meaning. Think Vercel changelog, shadcn/ui, Cal.com, Artificial Analysis and OpenRouter: calm, spacious, typographic, with colour used only to carry information.

Principles:
1. **One family.** Same header, same tokens, same cards, same footer on all five sites. Each site is told apart only by its name, icon and a short tagline.
2. **Restraint.** Neutral greys do most of the work. The accent marks links, focus, primary buttons and the active filter. Semantic colours appear only in badges.
3. **Hierarchy through type and space, not boxes.** Fewer borders, more whitespace, clear size steps.
4. **Data first.** Prices, dates and counts are tabular and aligned. Unknown values are shown as a muted "Not published", never invented.
5. **Light only.** Set `color-scheme: light` and do not ship `prefers-color-scheme: dark` rules.

---

## 3. Colour palette

All text/background pairs below were checked for WCAG AA (4.5:1 or better for normal text). Ratios are listed where useful.

### 3.1 Neutrals

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#FAFAF8` | Page background (near-white, slightly warm) |
| `--surface` | `#FFFFFF` | Cards, panels, header, inputs |
| `--surface-muted` | `#F3F3F0` | Inset areas, table header, segmented-control track, code |
| `--surface-hover` | `#F7F7F4` | Row hover, ghost button hover |
| `--border` | `#E6E5E0` | Hairline borders and dividers |
| `--border-strong` | `#D4D3CD` | Input borders, hover borders |
| `--text` | `#18181B` | Primary text (17.7:1 on white) |
| `--text-secondary` | `#52525B` | Body copy, descriptions (7.7:1) |
| `--text-muted` | `#6B6B73` | Meta, dates, captions, placeholders (5.3:1 on white) |
| `--text-faint` | `#8A8A93` | Decorative only, icons, disabled (3.4:1, never for essential text) |

### 3.2 Accent

| Token | Hex | Use |
|---|---|---|
| `--accent` | `#4F46E5` | Links, focus ring, active tab underline, primary accent button (6.3:1 on white; white on it 6.3:1) |
| `--accent-hover` | `#4338CA` | Hover/active accent |
| `--accent-soft` | `#EEF0FF` | Selected chip tint, "New" badge background, highlight row tint |
| `--accent-soft-text` | `#4338CA` | Text on `--accent-soft` (7.0:1) |
| `--primary` | `#18181B` | Primary buttons (near-black, white label), as on Cal.com and shadcn |
| `--primary-hover` | `#2E2E33` | Primary button hover |

### 3.3 Semantic colours (verdicts, states)

| Meaning | Text / icon | Background | Contrast on its background |
|---|---|---|---|
| True / success / cheapest | `#166534` | `#E8F6EC` | 6.4:1 |
| False / error | `#B42318` | `#FDECEA` | 5.8:1 |
| Misleading / warning / stale | `#B45309` | `#FEF3E2` | 4.6:1 |
| Unproven / neutral | `#475569` | `#EEF1F5` | 6.7:1 |
| Info / demo notice | `#1E40AF` | `#EFF4FF` | 7.9:1 |

### 3.4 Category colours (model types, products, topics)

| Category | Text | Background | Contrast |
|---|---|---|---|
| Text models | `#1D4ED8` | `#EAF0FE` | 5.9:1 |
| Voice / audio models | `#7E22CE` | `#F5ECFE` | 6.1:1 |
| Image models | `#C2410C` | `#FFF1E8` | 4.7:1 |
| Video models | `#0F766E` | `#E6F6F4` | 4.9:1 |
| Multimodal | `#BE185D` | `#FDECF3` | 5.3:1 |

Changelog Watch products: **Grok** uses neutral (`#3F3F46` on `#F3F3F0`), **Grok Build** uses the text-blue pair, **Grok Bot** uses the voice-purple pair.
Fact Check topics and Price Finder modalities reuse the same five pairs (Science = teal, Health = pink, Tech = blue, World = purple, Economy = orange, Other = neutral) so colours mean the same thing across sites.

### 3.5 CSS variables

```css
:root {
  color-scheme: light;

  --bg: #FAFAF8;
  --surface: #FFFFFF;
  --surface-muted: #F3F3F0;
  --surface-hover: #F7F7F4;
  --border: #E6E5E0;
  --border-strong: #D4D3CD;

  --text: #18181B;
  --text-secondary: #52525B;
  --text-muted: #6B6B73;
  --text-faint: #8A8A93;

  --accent: #4F46E5;
  --accent-hover: #4338CA;
  --accent-soft: #EEF0FF;
  --accent-soft-text: #4338CA;
  --primary: #18181B;
  --primary-hover: #2E2E33;

  --true: #166534;        --true-bg: #E8F6EC;
  --false: #B42318;       --false-bg: #FDECEA;
  --warning: #B45309;     --warning-bg: #FEF3E2;
  --neutral: #475569;     --neutral-bg: #EEF1F5;
  --info: #1E40AF;        --info-bg: #EFF4FF;

  --cat-text: #1D4ED8;    --cat-text-bg: #EAF0FE;
  --cat-voice: #7E22CE;   --cat-voice-bg: #F5ECFE;
  --cat-image: #C2410C;   --cat-image-bg: #FFF1E8;
  --cat-video: #0F766E;   --cat-video-bg: #E6F6F4;
  --cat-multi: #BE185D;   --cat-multi-bg: #FDECF3;

  --focus-ring: 0 0 0 2px var(--surface), 0 0 0 4px var(--accent);
}
```

### 3.6 Tailwind CSS v4 `@theme` mapping

```css
@import "tailwindcss";

@theme {
  --color-bg: #FAFAF8;
  --color-surface: #FFFFFF;
  --color-surface-muted: #F3F3F0;
  --color-surface-hover: #F7F7F4;
  --color-border: #E6E5E0;
  --color-border-strong: #D4D3CD;

  --color-ink: #18181B;
  --color-ink-2: #52525B;
  --color-ink-3: #6B6B73;

  --color-accent: #4F46E5;
  --color-accent-hover: #4338CA;
  --color-accent-soft: #EEF0FF;

  --color-true: #166534;     --color-true-bg: #E8F6EC;
  --color-false: #B42318;    --color-false-bg: #FDECEA;
  --color-warning: #B45309;  --color-warning-bg: #FEF3E2;
  --color-neutral: #475569;  --color-neutral-bg: #EEF1F5;
  --color-info: #1E40AF;     --color-info-bg: #EFF4FF;

  --color-cat-text: #1D4ED8;   --color-cat-text-bg: #EAF0FE;
  --color-cat-voice: #7E22CE;  --color-cat-voice-bg: #F5ECFE;
  --color-cat-image: #C2410C;  --color-cat-image-bg: #FFF1E8;
  --color-cat-video: #0F766E;  --color-cat-video-bg: #E6F6F4;
  --color-cat-multi: #BE185D;  --color-cat-multi-bg: #FDECF3;

  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --font-mono: "Geist Mono", "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;

  --shadow-xs: 0 1px 2px rgb(24 24 27 / 0.04);
  --shadow-sm: 0 1px 2px rgb(24 24 27 / 0.05), 0 2px 8px rgb(24 24 27 / 0.04);
  --shadow-md: 0 4px 12px rgb(24 24 27 / 0.06), 0 12px 32px rgb(24 24 27 / 0.06);
}

html { background: var(--color-bg); color: var(--color-ink); }
```

Put the shared tokens in one file (for example `src/styles/tokens.css`) and copy it unchanged into each repo, or publish it from one repo. Do not fork the values per site.

---

## 4. Typography

- **Sans (everything):** Inter (Google Fonts, variable). Load weights 400, 500, 600, 700 with `display=swap`. Turn on Inter's optical features: `font-feature-settings: "cv11", "ss01";` is optional; `letter-spacing: -0.011em` on body is optional.
- **Mono (prices, IDs, code only):** Geist Mono or JetBrains Mono. Do not use mono for dates or labels.
- **Numbers:** apply `font-variant-numeric: tabular-nums` (Tailwind `tabular-nums`) to every price, count, rank and date so columns line up.
- **No serif display face.** The current Fraunces headings are the main reason the sites look editorial/old rather than modern.

| Role | Size / line height | Weight | Tracking | Notes |
|---|---|---|---|---|
| Display (hero title) | 40 / 44 px (mobile 30 / 36) | 650–700 | -0.025em | One per page |
| H1 (page title in header) | 32 / 38 px (mobile 26 / 32) | 650 | -0.02em | |
| H2 (section) | 22 / 28 px | 600 | -0.015em | |
| H3 (card title) | 17 / 24 px | 600 | -0.01em | |
| Body | 15 / 24 px | 400 | 0 | Card descriptions in `--text-secondary` |
| Small | 13 / 20 px | 400–500 | 0 | Meta rows, table cells secondary |
| Label / eyebrow | 12 / 16 px | 600 | 0.06em, uppercase | Use sparingly, colour `--text-muted` |
| Big number (stat, price) | 28 / 32 px | 650 | -0.02em | `tabular-nums` |
| Table cell | 14 / 20 px | 400–500 | 0 | Numbers `tabular-nums`, right-aligned |

Line length for prose: max 70 characters (`max-w-[68ch]`).

Font loading (in `index.html`):
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```
For multilingual transcript text in Polyglot Notes, keep the system fallback stack so CJK, Arabic, Devanagari and other scripts render with native fonts; set `dir="auto"` on transcript blocks.

---

## 5. Spacing, layout grid, radii, shadows

**Spacing scale (4 px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.

| Use | Value |
|---|---|
| Icon to label gap | 6–8 px |
| Gap between badges | 8 px |
| Card inner padding | 20 px (mobile 16 px) |
| Gap between cards in a grid | 16 px (mobile 12 px) |
| Gap between sections | 40–48 px (mobile 32 px) |
| Header to content | 32 px |
| Content to footer | 64 px |

**Container:** `max-width: 1120px`, side padding 24 px (mobile 16 px). Timeline pages (Changelog Watch) may use a narrower 880 px reading column. Polyglot Notes and tracker grids may go to 1200 px.

**Radii:**
- 6 px: small badges' inner elements, checkboxes
- 10 px: buttons, inputs, selects
- 14 px: cards, panels, tables' outer wrapper
- 18 px: large feature panels (hero highlight cards)
- 999 px: pills and chips
- Nested rule: inner radius = outer radius − padding (for example a 14 px card with 8 px padding holds 6 px inner blocks).

**Shadows (soft, low-contrast; borders do most of the separation):**
```css
--shadow-xs: 0 1px 2px rgb(24 24 27 / 0.04);
--shadow-sm: 0 1px 2px rgb(24 24 27 / 0.05), 0 2px 8px rgb(24 24 27 / 0.04);
--shadow-md: 0 4px 12px rgb(24 24 27 / 0.06), 0 12px 32px rgb(24 24 27 / 0.06);
```
Cards at rest: `--shadow-xs`. Cards on hover: `--shadow-md`. Sticky header when scrolled: `--shadow-xs` plus bottom border.

---

## 6. Components

### 6.1 Site header and hero
- **Top bar (sticky, 60 px):** white background at 85 % opacity with `backdrop-filter: blur(10px)`, bottom hairline `--border`. Left: 28 px rounded-square logo mark (near-black background, white glyph) + site name in 15 px/600. Right: small nav links to the other four projects (hidden on mobile behind a "Projects" menu), and a GitHub icon link to the repo.
- **Hero (below the top bar, not a coloured band):** left-aligned. Optional eyebrow pill ("Updated daily"), the page title (Display), a one-line subtitle in `--text-secondary`, and a meta row: a green dot + "Last checked 24 Dec 2026, 07:43 IST" + "N items" in 13 px muted. Optional right-aligned actions (RSS button, API key button).
- Optional **stat strip** under the hero: 3–4 small white stat cards (label 12 px muted, value 28 px tabular), e.g. "Models tracked", "Providers", "Checks today".
- Background: plain `--bg`. At most one very subtle accent wash behind the hero: `radial-gradient(600px 240px at 0% 0%, rgb(79 70 229 / 0.06), transparent 70%)`. No beige gradients.
- Remove the dark green header bands on Fact Check Desk and AI Price Finder.

### 6.2 Cards
```css
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 20px;
  box-shadow: var(--shadow-xs);
  transition: box-shadow 180ms ease, transform 180ms ease, border-color 180ms ease;
}
.card--interactive:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--border-strong);
}
```
Card anatomy, top to bottom: badge row (category + status + date right-aligned) → title → description (2–4 lines, `--text-secondary`) → key facts as a definition grid (label 12 px muted above value 14 px/500) → footer row with source links ("Source ↗") separated by a top hairline.
Only lift cards that are clickable or contain links. Static panels do not move on hover.
Remove the coloured 4 px top borders currently on AI Model Tracker cards; show the type as a tinted badge instead.

### 6.3 Badges and pills
```css
.badge {
  display: inline-flex; align-items: center; gap: 6px;
  height: 24px; padding: 0 8px;
  border-radius: 999px;
  font-size: 12px; font-weight: 600; line-height: 1;
  background: var(--neutral-bg); color: var(--neutral);
  white-space: nowrap;
}
.badge .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
```
- Tinted background + matching dark text, no border. Verdict badges add an icon (✓ True, ✕ False, ! Misleading, ? Unproven) so meaning is never carried by colour alone.
- "New" badge: `--accent-soft` background, `--accent-soft-text` text.
- "Stale" / "Possibly out of date": warning pair.
- "Example data" / "Demo": info pair, with a short explanation.

### 6.4 Buttons
- **Primary:** near-black `--primary`, white text, 10 px radius, height 40 px (36 px compact), padding 0 16 px, 14 px/600. Hover `--primary-hover`.
- **Secondary:** white background, `--border-strong` border, `--text` label. Hover `--surface-hover`.
- **Ghost / link:** no border, `--accent` text, underline on hover.
- **Icon button:** 36 × 36 px, 10 px radius.
- Focus for all: `box-shadow: var(--focus-ring)`, never remove outlines without a replacement.
- Touch targets at least 40 × 40 px on mobile.

### 6.5 Inputs and selects
- Height 40 px, white background, 1 px `--border-strong` border (not black), 10 px radius, 14 px text, placeholder `--text-muted`.
- Search input has a leading magnifier icon (16 px, `--text-faint`) and a clear (×) button when filled.
- Focus: accent border + focus ring.
- Selects: native `<select>` styled with a custom chevron, or a listbox; keep keyboard support.

### 6.6 Filter bar and segmented controls
- Put all filters in one white toolbar card (or a sticky strip under the top bar) with 12–16 px padding, wrapping on small screens.
- **Segmented control** (for 2–5 mutually exclusive options such as Cards/Table, blend ratio 1:1 / 3:1 / 10:1, verdict filters): track `--surface-muted`, 10 px radius, 4 px padding; items 32 px tall, 13 px/500, `--text-secondary`; selected item white with `--shadow-xs`, `--text`, 8 px radius. Implement with `role="radiogroup"` or tabs with arrow-key support.
- **Chips** (multi-select categories): pill, 32 px tall, white with `--border` border; selected = `--accent-soft` background, `--accent-soft-text` text, 1 px `#C7CCFB` border.
- Show an active-filter summary line: "6 of 6 models shown" in 13 px muted, plus a "Reset filters" ghost button when any filter is active.
- On mobile, filters collapse into a single row: search + a "Filters" button that opens a bottom sheet.

### 6.7 Tables
```css
.table-wrap { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 14px; }
thead th {
  background: var(--surface-muted); color: var(--text-muted);
  font-size: 12px; font-weight: 600; text-align: left;
  padding: 10px 16px; border-bottom: 1px solid var(--border);
  position: sticky; top: 60px;
}
tbody td { padding: 12px 16px; border-bottom: 1px solid var(--border); vertical-align: top; }
tbody tr:last-child td { border-bottom: 0; }
tbody tr:hover td { background: var(--surface-hover); }
td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
```
- No vertical gridlines, no zebra striping.
- Sortable headers show a small ↑/↓ icon and `aria-sort`.
- Rank column: 24 px muted number; rank 1 gets a small "Cheapest" success badge.
- Winning/cheapest row: very light `--true-bg` tint at 50 % or a 3 px left accent in `--true`.
- On screens under 720 px, tables either scroll horizontally inside the wrapper with a fade hint on the right edge, or turn into stacked cards (label/value pairs). Prefer stacked cards for the price rankings.

### 6.8 Timeline (changelog)
- Group entries by date. Date label on the left (120 px column, 13 px/500 muted, sticky while its group scrolls on desktop); entries on the right.
- A 1 px vertical line `--border` runs down the left of the entries column, with an 8 px dot per entry (accent for new, muted otherwise).
- Each entry: product badge + time, title (H3), summary, source link. Entries can be plain rows separated by hairlines instead of boxed cards, as on the Vercel changelog.
- On mobile the date moves above its group.

### 6.9 Notices and banners
- Inline notice: 12 px radius, tinted background + icon + text, 12–16 px padding. Demo/example data uses the info pair; errors use the false pair; stale uses the warning pair.
- Never use dashed red borders (currently on the tracker example banner).

### 6.10 Empty, loading and error states
- **Empty (no results):** centred in a white card, 48 px vertical padding; a 40 px muted line icon in a `--surface-muted` circle; title 16 px/600 ("No models match these filters"); one line of help in muted; a secondary "Reset filters" button.
- **Empty (no data yet):** same layout, text like "The first daily check runs tomorrow morning." Do not show made-up example items unless clearly labelled as demo.
- **Loading:** skeleton blocks in `--surface-muted` with a gentle shimmer (disabled under reduced motion), matching the card layout to avoid jumps.
- **Error:** notice in the false pair with a "Try again" button.

### 6.11 Disclosures
"Sources (2)" and similar expanders: a 13 px/500 row with a chevron that rotates 180° over 160 ms; content fades/slides in. Use native `<details>`/`<summary>` where possible.

---

## 7. Motion

- Durations: 120 ms (colour/hover), 180 ms (lift, shadow), 240 ms (enter/fade). Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Card hover: `translateY(-2px)` + shadow.
- Page load: cards fade in and rise 6 px, staggered by 30 ms, capped at the first 12 items.
- Filter changes: list items cross-fade; no layout jumps.
- Respect reduced motion:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .card--interactive:hover { transform: none; }
}
```
- No parallax, no auto-playing animation, no animated gradient backgrounds.

---

## 8. Mobile layout rules

- Breakpoints: mobile < 640 px, tablet 640–1023 px, desktop ≥ 1024 px.
- Side padding 16 px on mobile. Card padding 16 px.
- Card grids: 1 column on mobile, 2 on tablet, 3 on desktop (`grid-template-columns: repeat(auto-fill, minmax(300px, 1fr))`).
- Top bar: logo + name on the left, GitHub icon and "Projects" menu button on the right.
- Hero title 30 px; stat strip becomes a horizontally scrollable row or 2 × 2 grid.
- Filter toolbar: search full width on top; segmented controls scroll horizontally if needed; other filters behind a "Filters" button opening a bottom sheet.
- Tables become stacked cards (see 6.7).
- Footer project links stack in two columns.
- No horizontal page scroll at 320 px width. Test at 360, 390 and 768 px.

---

## 9. Shared footer (all five sites)

White or `--bg` band with a top hairline, 48 px top padding.

Layout (desktop): four columns.
1. **About this site:** site name, one-line description, "Data collected by a Grok Bot routine. Site built with Grok Build." and a "View the repository" link.
2. **Projects:** links to all five sites, with the current site shown in `--text` and marked "(you are here)" for screen readers.
3. **Data:** "Last checked …", RSS link where one exists, "Report an issue" link to the repo's issues.
4. **Links:** GitHub profile https://github.com/lim792.

Project links:
- Grok Changelog Watch: https://lim792.github.io/grok-changelog-watch/
- Grok Polyglot Notes: https://lim792.github.io/grok-polyglot-notes/
- Grok Fact Check Desk: https://lim792.github.io/grok-fact-check-desk/
- AI Model Tracker: https://lim792.github.io/ai-model-tracker/
- AI Price Finder: https://lim792.github.io/ai-price-finder/

Bottom line: 13 px muted, "© 2026 lim792 · Made with care" and nothing else. Column headings are 12 px uppercase labels in `--text-muted`; links 14 px `--text-secondary`, accent on hover.

---

## 10. Per-site layout notes

**Grok Changelog Watch.** Use the Vercel changelog pattern: a narrow 880 px column, entries grouped by date with the date in a left rail and a thin vertical timeline line. Each entry shows the product badge (Grok / Grok Build / Grok Bot), title, summary and source link, with a "New" badge on items added in the latest check. Put search and product chips in one compact toolbar under the hero, plus a small stat strip ("Updates", "Last checked", "Products"). Because the feed can be empty for days, design a friendly empty state that explains the daily check and links to the other projects, so the page never looks abandoned. Remove the beige background and system font.

**Grok Polyglot Notes.** A two-column app layout on desktop: left column (about 360 px) holds "Capture" (a large circular record button in the accent colour, a timer in tabular figures, a simple waveform while recording, and an upload drop zone with dashed `--border-strong` border) and the list of sample notes as selectable rows; right column shows the note as stacked sections (Original transcript, Translation, Summary, Action items as a checklist) in white cards, followed by "Hear it in another language" with language and voice selects and Play / Stop / Download buttons. History sits below as a compact list. The API key control becomes a secondary button in the top bar that opens a small dialog; the demo notice becomes an info-tinted inline notice. On mobile the columns stack with Capture first. Transcript blocks use `dir="auto"`.

**Grok Fact Check Desk.** Replace the dark green header with the shared light hero. Verdict summary strip under the hero: four small stat cards (True, False, Misleading, Unproven) with counts, each in its semantic colour, which also act as filter shortcuts. Filters (search, verdict segmented control, topic chips) in one toolbar. Each check is a white card: verdict badge with icon at top left, topic badge, date at right; the claim as the 17–18 px/600 title; the explanation in secondary text; "View the original post ↗"; and a "Sources (n)" disclosure listing source links with domain names. Keep the line "This desk checks claims, not people." in the footer.

**AI Model Tracker.** Shared light hero with an RSS secondary button on the right and a stat strip (models, makers, this week, open weights). Toolbar with search, type segmented control (All / Text / Voice / Image / Video / Multimodal), maker and openness selects, sort select, "This week" toggle and a Cards/Table view switch. Cards in a 3-column grid: type badge, date, model name (H3), maker, one-line summary, a 2 × 3 facts grid (inputs, outputs, context, max output, price, licence), availability badges, and Announcement / Pricing links. Remove black input borders and coloured top stripes. Table view uses the shared table style with tabular prices. Keep "Not published" in muted text for unknown values, and keep the example-data banner in the info style until real data arrives.

**AI Price Finder.** Shared light hero. "Cheapest right now" becomes a bento-style row of three highlight cards (DeepSeek, Kimi, GLM): family label, provider logo/name in 18 px/600, big tabular blended price with unit, model name, and a green "Lowest" badge; optionally a small "checked …" date. Below, the toolbar holds modality segmented control, family select, search and the blend-ratio segmented control, with a short "How prices are compared" disclosure. Each model family is a section card: title + modality badges, then the ranking table (rank, provider, compared price, listed price, context, quantisation, notes, checked, source) with the rank-1 row tinted and badged "Cheapest", followed by the cost calculator as an inset `--surface-muted` panel with a numeric input and one result row per provider, cheapest first, with proportional horizontal bars in the accent colour. Audio, image and video offers keep their unit labels and are never mixed across units. Stale offers get the warning badge.

---

## 11. Do / Don't

**Do**
- Use the same tokens, header, cards and footer on all five sites.
- Use a near-white background, white cards and hairline borders.
- Use Inter for all text and tabular numbers for prices, counts and dates.
- Use one accent (indigo) and keep semantic colours inside badges and notices.
- Keep source links visible on every data item.
- Keep visible focus rings, skip links, 4.5:1 contrast and reduced-motion support.
- Label demo or example data clearly with the info style.
- Show before/after screenshots at desktop (1440 px) and mobile (390 px) in each redesign pull request.
- Check every page at 320–390 px width.

**Don't**
- Don't add dark mode or a theme toggle.
- Don't use beige/parchment backgrounds, dark coloured header bands or tinted corner glows.
- Don't use serif display fonts or monospace for dates and labels.
- Don't use thick or near-black borders on inputs, selects or cards.
- Don't use dashed red borders, heavy drop shadows or glassmorphism.
- Don't rely on colour alone for verdicts or statuses; add icons or text.
- Don't invent data to fill empty states; use a designed empty state.
- Don't mix prices with different units in one ranking.
- Don't add large animations, parallax or auto-playing media.
- Don't mention any programme or competition names in public site text.

---

## 12. Implementation checklist for each repo

1. Scaffold Vite + React + TypeScript; add Tailwind v4 via `@tailwindcss/vite`.
2. Set `base: "/<repo-name>/"` in `vite.config.ts`.
3. Add `src/styles/tokens.css` with the `@theme` block above; import it from the main stylesheet.
4. Build shared components: `SiteHeader`, `Hero`, `StatStrip`, `Card`, `Badge`, `Button`, `SearchInput`, `SegmentedControl`, `Chip`, `DataTable`, `EmptyState`, `Notice`, `SiteFooter`.
5. Load JSON from the existing `data/` files in `public/` (keep file names and shapes so the daily routines keep working).
6. Add a GitHub Actions workflow that builds on pushes to `main` and deploys to Pages; switch Pages source to "GitHub Actions" (the owner's step).
7. Keep `lang="en-GB"`, meta description, favicon, RSS link where present, and existing URLs/anchors.
8. Run Lighthouse: aim for Accessibility ≥ 95 and no layout shift from fonts (`display=swap`, reserved skeleton sizes).
9. Open a pull request with before/after screenshots; merge only after approval.

---

## 13. Sources

### The five current sites (reviewed via HTML/CSS and 1440 px screenshots)
- https://lim792.github.io/grok-changelog-watch/
- https://lim792.github.io/grok-polyglot-notes/
- https://lim792.github.io/grok-fact-check-desk/
- https://lim792.github.io/ai-model-tracker/
- https://lim792.github.io/ai-price-finder/

### Dribbble (shot images viewed)
- Minimal & Clean Light Mode Dashboard UI, Sohail Ahmed: https://dribbble.com/shots/25666156-Minimal-Clean-Light-Mode-Dashboard-UI (white panels on a pale blue-grey canvas, pastel tinted stat tiles, soft shadows, activity feed on the right)
- UX Research Metrics, Light Mode Dashboard, Dmitry Sergushkin: https://dribbble.com/shots/26451233-UX-Research-Metrics-Light-Mode-Dashboard (modular white cards, uppercase micro-labels above big numbers, friendly colour coding)
- Modern Analytics Dashboard, Minimal & Clean UI, MD Shihab: https://dribbble.com/shots/26747122-Modern-Analytics-Dashboard-Minimal-Clean-UI (tinted status pills with dots for Completed / Pending / Cancelled, segmented time-range control, clean list rows)
- Live Monitoring Analytics dashboard (Light), Hesam Sanei: https://dribbble.com/shots/26459545-Live-Monitoring-Analytics-dashboard-Light (dense light data panels, key/value lists, ranked table)
- Changelog page, Bia, Cristian Luchian: https://dribbble.com/shots/22662400-Changelog-page-Bia (warm off-white page, status pills on timeline items, dated update entries)
- Bento Grids, Light Mode, Arda C. Mete: https://dribbble.com/shots/23124721-Bento-Grids-Light-Mode (equal-gap bento tiles, illustration on top, title + short text below)
- Bento Grids search: https://dribbble.com/search/bento-grid-landing-page
- Changelog tag: https://dribbble.com/tags/changelog

### Behance (project images viewed through a public reader, because direct fetches returned 403)
- SAAS Dashboard Web App, Vantara, Dude Studios: https://www.behance.net/gallery/256144931/SAAS-Dashboard-Web-App-Vantara (light hero, small tinted eyebrow pill, bold centred headline, dashboard preview in a browser frame)
- Pricing Table UI Design, Bhavya Rathi: https://www.behance.net/gallery/245008175/Pricing-Table-UI-Design (three plan cards, highlighted middle plan, monthly/annual segmented toggle)
- Conversational AI & LLM Benchmarking Platform UI/UX: https://www.behance.net/gallery/253533739/Conversational-AI-LLM-Benchmarking-Platform-UIUX (light leaderboard with filter sidebar, rank column, model logos, price columns)
- Making The Truth Louder, Marley Jenkins: https://www.behance.net/gallery/153044017/Making-The-Truth-Louder (fact-check panel beside a claim: "Fact checked / Data from …" with source attribution)
- Hear AI, AI Voice Recorder UI/UX Case: https://www.behance.net/gallery/253426373/Hear-AI-AI-Voice-Recorder-UIUX-Case (dark; used only for transcript/action-item structure, not colour)
- Behance fact-checking search: https://www.behance.net/search/projects/fact-checking

### Mobbin
- Mobbin's public pages load without sign-in but show only collection names and short descriptions; full screens need an account. Public pages checked: https://mobbin.com/explore/web and https://mobbin.com/explore/screens/0ed74fa9-c189-4b0a-b3f4-6850c513939e (Midday web landing page listing). No paid access was used, and no Mobbin screens were inspected in detail.

### X (posts found through X search)
- Emil Kowalski, "Every design looks better in light mode" (24 Sep 2025): https://x.com/emilkowalski/status/1970819817042252002
- Emil Kowalski on using as little variation as possible (one font size, monochrome colours) to limit design mistakes (1 Jul 2026): https://x.com/emilkowalski/status/2072301069271552363
- Emil Kowalski, "A decent looking design means nothing anymore, it's the baseline" (7 Nov 2026): https://x.com/emilkowalski/status/2119031260404183158
- Guillermo Rauch (Vercel), design systems as Markdown (DESIGN.md) to avoid generic AI "slop" (31 Aug 2026): https://x.com/rauchg/status/2094541309579235680
- Guillermo Rauch, "progressive disclosure of sophistication" (5 Jun 2025): https://x.com/rauchg/status/1930686914929230022
- Adham Dannaway, UI tip: adjust for optical balance (12 Jun 2025): https://x.com/AdhamDannaway/status/1933169669323772125
- Adham Dannaway sharing quick UI design tips (10 Jan 2026): https://x.com/AdhamDannaway/status/2010013261572243678
- Nested / complementary border-radius tip (4 Jul 2026): https://x.com/uipoweranger/status/2073497280586371514
- Whitespace as an active element (23 Sep 2025): https://x.com/StudioAppScreen/status/1970534387469910306
- Bento grid examples posted by designers in 2026: https://x.com/Rizvi_Creative/status/2065988653139296602 and https://x.com/Shih29261Sheikh/status/2082887608712253561
- Note: general X searches for "landing page design tips", "UI tips light mode" and "shadcn tailwind design" mostly returned low-engagement promotional posts, so the concrete techniques above come mainly from the named designers and the reference sites.

### Reference sites (screenshots viewed in light mode where available)
- Vercel changelog: https://vercel.com/changelog (light; date rail on the left, large titles, hairline dividers, category tabs + search)
- Vercel Geist design system: https://vercel.com/geist/introduction (light; neutral greys, hairline borders, left navigation)
- shadcn/ui: https://ui.shadcn.com (light; near-black primary buttons, white cards, tinted neutral surfaces, bento of components)
- Cal.com: https://cal.com (light; near-black bold headline, pill buttons, white product frame)
- Stripe docs: https://docs.stripe.com (light; blue accent links, card grid of products, subtle dotted background)
- Artificial Analysis LLM leaderboard: https://artificialanalysis.ai/leaderboards/models (light grey canvas, summary cards row, compact filter dropdowns, dense sortable table)
- OpenRouter models: https://openrouter.ai/models (light; modality tabs with counts, list/table toggle, model rows with small tinted capability icons)
- Linear changelog: https://linear.app/changelog (renders dark; noted only for its dated left-rail timeline structure)
- Resend: https://resend.com (renders dark; not used for colour)
