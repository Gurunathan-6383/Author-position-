# Original Theme — Design & Color Report

**Project:** Author Position Booking — frontend
**Scope:** Backup of the current (pre-redesign) color theme
**Captured from:** `frontend/tailwind.config.js`, `frontend/src/index.css`, all `frontend/src/**/*.{js,jsx}`, `frontend/index.html`, `frontend/public/favicon.svg`
**Status:** Backup only. No source files, layouts, fonts, spacing, animations or functionality were changed.

---

## 1. Theme overview

The current site is a **dark editorial theme** built on three pillars:

1. **Near-black neutrals** (`#171717` → `#101012`) for the page, header, footer, admin sidebar and dark panels.
2. **Royal purple** (`#A66BFF`) as the primary accent for links, icons, primary secondary-buttons, focus rings, badges and the WhatsApp action.
3. **Signature yellow** (`#FFF21A`) as the high-energy action color for the main CTA, active navigation, highlights, live indicators and "available" states.

Surfaces are layered: page `#171717`, raised cards `#242229`, card default `#26232B`, hover `#302B38`, inputs `#19191D`. Typography is white / `#D1D1D1` / `#B8B8B8` on those surfaces, with borders in `#45404D`.

The theme is implemented with **Tailwind color tokens** plus **many direct arbitrary values** (`bg-[#242229]`, `text-[#C49BFF]`, etc.). Both are captured in this backup.

---

## 2. Primary and secondary colors

| Role | Color | HEX | RGB | Notes |
|---|---|---|---|---|
| Primary brand / accent | Royal purple | `#A66BFF` | `rgb(166, 107, 255)` | Links, icons, `.btn-navy`, `.btn-outline`, `.badge-royal`, footer CTA, WhatsApp, focus rings |
| Primary action | Signature yellow | `#FFF21A` | `rgb(255, 242, 26)` | `.btn-primary`, active nav, live dot, available states, highlights |
| Secondary dark | Near-black | `#171717` | `rgb(23, 23, 23)` | Header, footer, sidebar, dark sections |
| Secondary surface | Card charcoal | `#242229` | `rgb(36, 34, 41)` | Most raised cards/panels |
| Purple hover | Deep purple | `#8F4BEA` | `rgb(143, 75, 234)` | Hover for purple buttons/links/CTA |
| Yellow hover | Dull yellow | `#E6DA00` | `rgb(230, 218, 0)` | `.btn-primary:hover` |

Purple and yellow are intentionally paired: purple communicates brand/interaction, yellow communicates action/availability.

---

## 3. Background colors

| Surface | HEX | RGB | Where used |
|---|---|---|---|
| Page background | `#171717` | `rgb(23, 23, 23)` | `html`, `body`, `--bg-primary`, public/admin wrappers |
| Secondary background | `#1E1E23` | `rgb(30, 30, 35)` | `--bg-secondary` token |
| Header / footer / sidebar | `#171717` | `rgb(23, 23, 23)` | `bg-navy`, `bg-navy/95`, admin sidebar |
| Card default | `#26232B` | `rgb(38, 35, 43)` | `.card` via `--bg-card` |
| Card / panel (literal) | `#242229` | `rgb(36, 34, 41)` | `bg-[#242229]` across pages and admin |
| Card hover | `#302B38` | `rgb(48, 43, 56)` | `.card-hover`, admin active nav, position pills |
| Input background | `#19191D` | `rgb(25, 25, 29)` | `.input`, `.textarea`, unselected position cards |
| Table head | `#1E1C22` | `rgb(30, 28, 34)` | `.table thead th` |
| Neutral button hover | `#2E2B36` | `rgb(46, 43, 54)` | `.btn-white`, `.btn-outline-light`, `.icon-btn`, table rows |
| Skeleton / neutral badge | `#302D37` | `rgb(48, 45, 55)` | `.skeleton`, `.badge-navy`, `.badge-slate` |
| Hero gradient | `#171717 → #1E1B24 → #2B1E44` | — | `navy-fade` on Home, PageHero, Login |
| Scrim / overlay | `rgba(16, 16, 18, 0.50–0.60)` | — | Position board, modal backdrop, mobile admin overlay |

**Light surfaces:** the theme is dark-first, but a few utility panels use `bg-white/95` (admin top bar) and `bg-navy-50` / `bg-rose-50` for badges and error states. These are exceptions, not page backgrounds.

---

## 4. Text colors

| Role | HEX | RGB | Tailwind / token | Where used |
|---|---|---|---|---|
| Headings / emphasis | `#FFFFFF` | `rgb(255, 255, 255)` | `text-white`, `--text-primary` | H1–H4, card titles, active labels |
| Body copy | `#D1D1D1` | `rgb(209, 209, 209)` | `text-ink`, `--text-secondary` | Paragraphs, detail text, table cells |
| Secondary / muted | `#B8B8B8` | `rgb(184, 184, 184)` | `text-muted`, `--text-muted` | Labels, captions, breadcrumbs, placeholders |
| Purple tinted | `#C49BFF` | `rgb(196, 155, 255)` | `text-[#C49BFF]` | Notice text, icon accents, hover text, selected states |
| Eyebrow lavender | `#D7BAFF` | `rgb(215, 186, 255)` | `.eyebrow` | Small uppercase eyebrow labels |
| Yellow highlight | `#FFF21A` | `rgb(255, 242, 26)` | `text-gold` | Open counts, live text, "See all" links |
| Error text | `#BE123C` / `#E11D48` | `rgb(190, 18, 60)` / `rgb(225, 29, 72)` | `text-rose-700` / `text-rose-600` | Error messages and destructive actions |
| Validation text | `#FB7185` | `rgb(251, 113, 133)` | `text-rose-400` (`.field-error`) | Field-level errors |
| Inverse text | `#171717` | `rgb(23, 23, 23)` | `text-[#171717]` | Text on yellow buttons/badges/highlights |

White/near-white text is always paired with dark surfaces; yellow surfaces always use dark `#171717` text for contrast.

---

## 5. Accent colors

| Accent | HEX | RGB | Usage |
|---|---|---|---|
| Royal purple | `#A66BFF` | `rgb(166, 107, 255)` | Primary accent (links, icons, buttons, badges, focus) |
| Light purple | `#C49BFF` | `rgb(196, 155, 255)` | Secondary purple text/icons on dark, hover text |
| Lavender | `#D7BAFF` | `rgb(215, 186, 255)` | Eyebrow label |
| Light logo accent | `#CBA8FF` | `rgb(203, 168, 255)` | Logo light mode |
| Deep purple | `#8F4BEA` | `rgb(143, 75, 234)` | Purple hover |
| Deepest purple | `#7736C9` / `#4E2583` | `rgb(119, 54, 201)` / `rgb(78, 37, 131)` | Gradients, cover art |
| Signature yellow | `#FFF21A` | `rgb(255, 242, 26)` | Primary CTA, highlights, live/available |
| Yellow hover | `#E6DA00` | `rgb(230, 218, 0)` | Primary button hover |
| Gradient yellow | `#FFD91A` | `rgb(255, 217, 26)` | `sun-fade` end |
| Success green | `#22C55E` | `rgb(34, 197, 94)` | `--success` token |
| Danger red | `#EF4444` | `rgb(239, 68, 68)` | `--danger` token |
| Warning amber | `#F59E0B` | `rgb(245, 158, 11)` | `--warning` token |

> In practice, success/danger/warning display states are realized mainly through the **rose** scale and the **gold** badge, not the raw semantic tokens.

---

## 6. Button colors

| Button class | Background | Text | Border | Hover | Where used |
|---|---|---|---|---|---|
| `.btn-primary` | `#FFF21A` | `#171717` | — | `#E6DA00` bg, lift + yellow shadow | Main "Start enquiry", primary CTAs |
| `.btn-navy` | `#A66BFF` | `#FFFFFF` | — | `#8F4BEA` | Purple primary actions |
| `.btn-outline` | `#A66BFF` | `#FFFFFF` | `#A66BFF` | `#8F4BEA` bg/border | Secondary purple actions |
| `.btn-outline-light` | `#242229` | `#FFFFFF` | `#45404D` | border `#A66BFF`, bg `#2E2B36` | Neutral outlined buttons |
| `.btn-white` | `#242229` | `#FFFFFF` | `#45404D` | bg `#2E2B36` | Neutral buttons |
| `.btn-ghost` | transparent | `#D1D1D1` | — | bg `rgba(255,255,255,0.10)`, text white | Tertiary/table row actions |
| `.btn-danger` | `#E11D48` | `#FFFFFF` | — | `#BE123C` | Delete / destructive actions |
| `.icon-btn` | `#242229` | `#D1D1D1` | `#45404D` | border `#A66BFF`, bg `#2E2B36`, text white | Icon-only actions |
| WhatsApp float | `#A66BFF` | `#FFFFFF` | — | `#8F4BEA`, purple shadow | Fixed WhatsApp CTA |

Disabled buttons keep their color but reduce opacity (`0.60` for `.btn`, `0.40` for `.icon-btn`).

---

## 7. Borders, cards and surfaces

| Element | Color | HEX / RGBA |
|---|---|---|
| Default border / divider | `--border-color` / `line` | `#45404D` |
| Card background | `--bg-card` | `#26232B` |
| Card literal background | `#242229` | `rgb(36, 34, 41)` |
| Card border | `line` | `#45404D` |
| Card hover border | Purple @ 60% | `rgba(166, 107, 255, 0.60)` |
| Card hover background | `#302B38` | `rgb(48, 43, 56)` |
| Card shadow | `shadow-card` | `rgba(23,23,23,0.04)` + `rgba(166,107,255,0.32)` |
| Raised/lift shadow | `shadow-lift` | `rgba(23,23,23,0.05)` + `rgba(166,107,255,0.45)` |
| Input border | `--border-color` | `#45404D` |
| Input focus border | `#A66BFF` | `rgb(166, 107, 255)` |
| Input focus ring | Purple @ 20% | `rgba(166, 107, 255, 0.20)` |
| Error border | `#F43F5E` | `rgb(244, 63, 94)` |
| Table border | `#45404D` | `rgb(69, 64, 77)` |
| Table header bg | `#1E1C22` | `rgb(30, 28, 34)` |
| Modal panel | `#242229` | border `#45404D`, `shadow-lift` |
| Modal backdrop | Navy-900 @ 60% | `rgba(16, 16, 18, 0.60)` |

---

## 8. Gradients

| Gradient | Colors | Where used |
|---|---|---|
| `navy-fade` | `#171717 0% → #1E1B24 50% → #2B1E44 100%` (135°) | Home hero, PageHero, Login brand panel |
| `royal-fade` | `#A66BFF 0% → #7736C9 100%` (135°) | Tailwind token |
| `sun-fade` | `#FFF21A 0% → #FFD91A 100%` (135°) | Tailwind token |
| Footer accent strip | `#FFF21A → #A66BFF → #FFF21A` (90°) | Footer top 1px line |
| 404 numeral | `#A66BFF → #7736C9 → #171717` clipped to text | NotFound |
| Research cover | `#303035 → #1F1F23 → #101012` (135°) | ResearchPaperCard thumbnail |
| Dashboard volume bars | `#A66BFF → #B98AFF` upward; hover `#171717 → #A66BFF` | Dashboard chart |
| Dashboard occupancy bar | `#FFF21A → #B98AFF → #A66BFF` | Dashboard |
| BookCover palettes | `navy-700→800→900`; `royal-500→700→navy-800`; `#2A1E3D→#1D1926→#101012`; `#7B38D6→#4E2583→#171717`; `#3B2A55→#2B1E44→#171717` | Generated book covers |
| Hero grid | `rgba(255,255,255,0.05)` lines, 48px tiles | `.hero-grid` |
| Dot grid | `rgba(23,23,23,0.10)` dots, 18px tiles | `.dot-grid` |

---

## 9. Hover, active, selected, disabled and focus states

| State | Styling |
|---|---|
| **Nav link hover** | bg `rgba(255,255,255,0.10)`, text `#FFFFFF` |
| **Nav link active** | bg `#FFF21A`, text `#171717` (`.nav-link-active`) |
| **Header mobile active** | bg `rgba(255,255,255,0.10)`, text `#FFF21A` |
| **Admin nav active** | bg `#302B38`, text `#FFF21A`, ring `rgba(255,242,26,0.40)` |
| **Card hover** | translate-y, border `rgba(166,107,255,0.60)`, bg `#302B38`, `shadow-lift` |
| **Purple link/icon hover** | text `#C49BFF` or bg `#8F4BEA` |
| **Primary button hover** | bg `#E6DA00`, lift, shadow `rgba(255,242,26,0.95)` |
| **Purple button hover** | bg `#8F4BEA` |
| **Neutral button hover** | bg `#2E2B36`, border `#A66BFF` |
| **Input hover** | border `rgba(166,107,255,0.60)` |
| **Input focus** | border `#A66BFF`, ring `rgba(166,107,255,0.20)` |
| **Selected position card** | border `#FFF21A`, bg `#FFF21A`, text `#171717`, ring `rgba(255,242,26,0.40)` |
| **Unselected position card** | border `rgba(166,107,255,0.60)`, bg `#19191D`, text `#FFFFFF`, hover border `#FFF21A` / bg `#302B38` |
| **Table row hover** | bg `#2E2B36`, border `rgba(69,64,77,0.70)` |
| **Filter chip hover** | border `#A66BFF`, text `#FFFFFF` |
| **Disabled** | opacity `0.60` (buttons) / `0.40` (icon buttons); cursor not-allowed |
| **Focus-visible ring** | `rgba(166,107,255,0.25)` (buttons), `rgba(166,107,255,0.20)` (inputs) |
| **Text selection** | bg `#FFF21A`, text `#171717` |

---

## 10. Component-specific colors

### Header & navigation
- Top utility bar: `#171717` background, `#D1D1D1` text, `text-gold` shield icon, white hover.
- Sticky header: `bg-navy/95` (≈ `rgba(23,23,23,0.95)`), `border-white/10`, white logo text, purple `#A66BFF` WhatsApp icon.
- Mobile menu panel: `bg-navy`, links `text-white/75`, active `bg-white/10 text-gold`.

### Footer
- Background `#171717`, text white/`#D1D1D1`/`#B8B8B8`.
- Top accent: gold → purple → gold gradient.
- Icon accents `text-gold`; CTA `bg-royal` → `hover:bg-royal-600`; bottom border `border-white/10`.
- Badge pills: `bg-white/5`, `ring-white/10`.

### Home page
- Hero: `navy-fade`, purple glow `bg-royal-500/25`, gold glow `bg-gold/10`.
- Board frame: `border-white/15 bg-white/[0.06]`; inner `bg-navy-900/50`.
- Book chapters card: border `rgba(166,107,255,0.40)`, bg `rgba(166,107,255,0.10)`, label `#C49BFF`, count `#FFF21A`.
- Research papers card: `gold/30` border, `gold/10` bg, label `text-gold`, count `#FFF21A`.
- "How it works": `bg-navy`, purple glow `bg-royal-500/20`, check icons `#FFF21A`.

### Book/paper cards
- Card: `bg-[#242229]` (or `.card`), border `line`, `shadow-card`.
- Meta box: `bg-light` with `border-line/70`; icons `text-royal`; values `text-ink`; labels `text-muted`.
- Available status pill: `bg-[#A66BFF] text-white`; filled/held pill: `bg-[#302B38] text-[#B8B8B8] border-[#45404D]`.
- Price: white; "From" label muted.
- Level badges (research paper): SCI `bg-royal-100 text-[#C49BFF] border-royal-200`; SCIE `bg-navy-50 text-white border-navy-100`; Scopus `bg-[#A66BFF]/15 text-[#C49BFF] border-royal-100`; EI `bg-gold/20 text-navy border-gold/40`.

### Title details pages (shared `ListingDetail.jsx`)
- `PageHero` gradient header; breadcrumb `#B8B8B8` with `#45404D` separators.
- Overview/sidebar cards `bg-[#242229]` / `.card`, borders `line`.
- Position rows: available `bg-light`/hover purple border; booked disabled/muted.
- Reserve card header `bg-navy text-white`, muted caption `#B8B8B8`, "From" label `#B8B8B8`.
- Start enquiry primary (yellow); WhatsApp outline with purple icon.
- Error/empty state: `bg-[#242229]`, `bg-rose-50 text-rose-500` icon tile.

### Enquiry modal
- Purple icon tile `bg-[#A66BFF]/15 text-[#C49BFF]`.
- Reference header `bg-navy text-white`, label `#B8B8B8`, copy icon `text-gold`.
- "What happens next" panel: `border-royal-100 bg-[#A66BFF]/15`, icon `text-royal`.
- Position selector: selected yellow (`#FFF21A` bg, `#171717` text); unselected `#19191D` bg with `rgba(166,107,255,0.60)` border, white text.
- Required asterisk `text-rose-500`.

### Forms
- `.input` / `.textarea`: bg `#19191D`, border `#45404D`, text `#FFFFFF`, placeholder `#B8B8B8`.
- Hover purple border @ 60%; focus purple border + purple ring @ 20%.
- Error border `#F43F5E`, error ring `rgba(244,63,94,0.20)`.
- Labels white; hints `#B8B8B8`; field errors `#FB7185`.

### Admin
- Sidebar `bg-navy text-white`; section labels `#B8B8B8`; active nav `#302B38` + `#FFF21A` + ring.
- Gold notification/count pill `bg-gold text-navy`; avatar `bg-royal text-white`.
- Top bar `bg-white/95`, `border-line`, text white on dark? (labels `text-muted`).
- Stat cards use tone map: gold `bg-gold/20 text-navy`; purple `bg-[#A66BFF]/15 text-[#C49BFF]` / `text-royal`; navy `bg-navy-50 text-white`; rose `bg-rose-50 text-rose-600`.
- Dashboard chart: purple gradient bars; occupancy bar gold→purple; headings `text-royal`; "On hold" `#C49BFF`/`royal-700/70`.
- Tables: `bg-[#242229]`, head `#1E1C22`/`#B8B8B8`, borders `#45404D`, row hover `#2E2B36`.
- Error panels: `bg-rose-50`, `border-rose-200`, `text-rose-700`.
- Delete/clear actions: `text-rose-600`, hover `text-rose-700` / border `rose-200`.

### Admin login
- Brand panel `navy-fade`, purple blob `bg-royal-500/25`, gold blob `bg-gold/10`.
- Info pill `border-white/15 bg-white/10 text-[#D1D1D1]`, shield `text-gold`.
- Purple icon tile `bg-[#A66BFF]/15 text-royal`; info callout `border-royal-200 bg-[#A66BFF]/15 text-[#C49BFF]`.
- Error callout `border-rose-200 bg-rose-50 text-rose-700`.
- Card surface `bg-[#242229]`, border `line`.

### Status badges (`.badge-*`)
| Badge | Background | Text | Border |
|---|---|---|---|
| `badge-navy` | `#302D37` | `#FFFFFF` | `#45404D` |
| `badge-royal` | `#A66BFF` | `#FFFFFF` | — |
| `badge-gold` | `#FFF21A` | `#171717` | — |
| `badge-emerald` | `#A66BFF` | `#FFFFFF` | — |
| `badge-rose` | `rgba(76,5,25,0.90)` | `#FECDD3` | `rgba(190,18,60,0.60)` |
| `badge-slate` | `#302D37` | `#D1D1D1` | `#45404D` |

Status mapping: available/pending/new → gold; approved/read/replied/published/on_hold → purple; rejected → rose; booked → purple (`badge-emerald` alias); draft/filled → slate.

### Modals, dropdowns, toasts
- Modal panel `bg-[#242229]`, border `line`, `shadow-lift`, backdrop `rgba(16,16,18,0.60)`.
- Modal close icon `text-muted` → hover `bg-[#A66BFF]/15 text-[#C49BFF]`.
- Dropdown/select surfaces reuse `#242229`/`#19191D` with `line` borders and purple focus.
- Toast success bar `bg-gold`, icon `text-navy bg-gold/25`; error bar `bg-rose-500`, icon `text-rose-600 bg-rose-50`; info bar `bg-royal`, icon `text-royal bg-[#A66BFF]/15`.
- Toast panel `bg-[#242229]`, border `line`, `shadow-lift`.

---

## 11. Accessibility / contrast notes (as-is)

- Yellow `#FFF21A` and purple `#A66BFF` are both paired with dark text (`#171717`) on solid fills, or used as text/icon accents on dark surfaces.
- Body copy uses `#D1D1D1` on `#171717`/`#242229` for strong contrast; muted `#B8B8B8` is reserved for secondary text.
- Borders `#45404D` are intentionally low-contrast and decorative.
- No color changes were made during this backup.

---

## 12. Files in this backup

| File | Contents |
|---|---|
| `frontend/theme-backup/original-theme/original-theme-colors.md` | Full color inventory with HEX, RGB, usage location and purpose |
| `frontend/theme-backup/original-theme/original-theme.css` | Reusable original CSS variables, gradients, shadows and component tokens |
| `frontend/theme-backup/original-theme/original-theme-report.md` | This overview and category-by-category report |

**Backup location:** `frontend/theme-backup/original-theme/`
