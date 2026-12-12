# Original Theme — Color Reference

Backup of the **current** Author Position Booking frontend color theme, captured before any redesign work.

- **Source of truth:** `frontend/tailwind.config.js`, `frontend/src/index.css`, and all `frontend/src/**/*.{js,jsx}` files (plus `frontend/public/favicon.svg`, `frontend/index.html`).
- **RGB values** are exact conversions of the HEX values written in the source.
- **Alpha colors** are shown as `rgba(...)` with the opacity used in the source (e.g. Tailwind `bg-white/10` → `rgba(255, 255, 255, 0.10)`).
- Nothing in this file is invented; every value below appears in the current codebase.

---

## 1. Core semantic palette (Tailwind `theme.extend.colors`)

| Name | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| `navy` (DEFAULT) | `#171717` | `rgb(23, 23, 23)` | `Header` sticky bar (`bg-navy/95`, `bg-navy/90`), mobile menu, `Footer`, admin sidebar, `Home` "How it works", `ListingDetail` reserve card header, `EnquiryModal` reference header, `Login` panel, `Logo` tile | Primary dark background / dark surface |
| `light` | `#171717` | `rgb(23, 23, 23)` | `PublicLayout` page wrapper (`bg-light`), admin wrapper/loading screen, info sub-panels inside listing cards (`bg-light`), `Modal` footer | Page background alias |
| `card` | `#242229` | `rgb(36, 34, 41)` | Tailwind token for card surface (many components use the identical literal `bg-[#242229]`) | Card / raised surface |
| `ink` | `#D1D1D1` | `rgb(209, 209, 209)` | `text-ink` body copy, admin detail text, card meta values, toast message | Primary body text |
| `muted` | `#B8B8B8` | `rgb(184, 184, 184)` | `text-muted` labels, captions, helper text, placeholders, breadcrumbs | Secondary text |
| `line` | `#45404D` | `rgb(69, 64, 77)` | `border-line`, `divide-line`, `decoration-line`, table borders, modal borders | Borders / dividers |
| `gold` | `#FFF21A` | `rgb(255, 242, 26)` | Primary CTA (`btn-primary`), active nav, live dot, "available/new/pending" badges, footer accent line, icons, highlight text | Signature yellow accent |
| `sun` | `#FFF21A` | `rgb(255, 242, 26)` | Color alias (`shadow-sun` pairs with it) | Yellow alias |

---

## 2. Navy neutral scale (Tailwind `colors.navy`)

The neutral dark scale, built around `#171717`. Used for backgrounds, borders, book-cover gradients and dark overlays.

| Token | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| `navy-50` | `#F5F5F6` | `rgb(245, 245, 246)` | `ResearchPaperCard` SCIE badge background, admin Dashboard "navy" tone badge | Very light neutral |
| `navy-100` | `#E9E9EB` | `rgb(233, 233, 235)` | SCIE badge border, neutral filter badge border (`border-navy-100`) | Light neutral border |
| `navy-200` | `#D5D5D9` | `rgb(213, 213, 217)` | Filter chip hover border (`hover:border-navy-200`) | Neutral border hover |
| `navy-300` | `#B4B4BB` | `rgb(180, 180, 187)` | Scale token (available for neutral text) | Neutral |
| `navy-400` | `#8A8A93` | `rgb(138, 138, 147)` | Scale token | Neutral |
| `navy-500` | `#62626B` | `rgb(98, 98, 107)` | Scale token | Neutral |
| `navy-600` | `#45454C` | `rgb(69, 69, 76)` | Scale token | Neutral |
| `navy-700` | `#303035` | `rgb(48, 48, 53)` | Research paper cover gradient start; `BookCover` palette start | Dark neutral |
| `navy-800` | `#1F1F23` | `rgb(31, 31, 35)` | Research paper cover gradient middle; `BookCover` gradient end | Darker neutral |
| `navy-900` | `#101012` | `rgb(16, 16, 18)` | Cover gradient end; hero board `bg-navy-900/50`; modal/scrim `bg-navy-900/60`; admin mobile overlay `bg-navy-900/50` | Darkest neutral / overlay base |

---

## 3. Royal purple scale (Tailwind `colors.royal`)

The primary accent scale, built around `#A66BFF`. Drives buttons, links, icons, focus rings, badges and gradients.

| Token | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| `royal-50` | `#F7F1FF` | `rgb(247, 241, 255)` | Scale token | Lightest purple |
| `royal-100` | `#EFE3FF` | `rgb(239, 227, 255)` | `border-royal-100` on "What happens next" card and Scopus badge | Light purple border |
| `royal-200` | `#E0CBFF` | `rgb(224, 203, 255)` | `border-royal-200` on notice/error panels, login info, published badges, selected admin actions, SCI badge | Purple border |
| `royal-300` | `#CBA8FF` | `rgb(203, 168, 255)` | "On hold" dot in `BookChapters` (`bg-royal-300`); light `Logo` accent (`#CBA8FF`) | Soft purple accent |
| `royal-400` | `#B98AFF` | `rgb(185, 138, 255)` | Dashboard chart bar (`to-royal-400`), WhatsApp ping (`bg-royal-400/50`) | Light purple accent |
| `royal-500` / `royal` (DEFAULT) | `#A66BFF` | `rgb(166, 107, 255)` | `btn-navy`, `btn-outline`, `badge-royal`, `badge-emerald`, links, icons, footer CTA, WhatsApp button, focus ring (`ring-royal/25`), hero glow (`bg-royal-500/25`) | Primary accent |
| `royal-600` | `#8F4BEA` | `rgb(143, 75, 234)` | Hover state `hover:bg-royal-600` on footer CTA, WhatsApp button, purple buttons; `btn-navy`/`btn-outline` hover | Accent hover |
| `royal-700` | `#7736C9` | `rgb(119, 54, 201)` | `royal-fade` gradient end; 404 gradient via; `BookCover` palette via | Deep purple |
| `royal-800` | `#622DA5` | `rgb(98, 45, 165)` | Scale token | Deep purple |
| `royal-900` | `#4E2583` | `rgb(78, 37, 131)` | `BookCover` palette end/middle | Darkest purple |

---

## 4. CSS custom properties (`frontend/src/index.css` `:root`)

| Variable | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| `--bg-primary` | `#171717` | `rgb(23, 23, 23)` | `html`, `body` background | Global page background |
| `--bg-secondary` | `#1E1E23` | `rgb(30, 30, 35)` | Reserved secondary background token | Secondary background |
| `--bg-card` | `#26232B` | `rgb(38, 35, 43)` | `.card` background | Default card background |
| `--bg-card-hover` | `#302B38` | `rgb(48, 43, 56)` | Card hover background token (`.card-hover` also hardcodes `#302B38`) | Card hover |
| `--color-yellow` | `#FFF21A` | `rgb(255, 242, 26)` | Yellow theme token | Yellow accent |
| `--color-purple` | `#A66BFF` | `rgb(166, 107, 255)` | Purple theme token | Purple accent |
| `--text-primary` | `#FFFFFF` | `rgb(255, 255, 255)` | `.input`, `.textarea` text; headings via `text-white` | Primary text |
| `--text-secondary` | `#D1D1D1` | `rgb(209, 209, 209)` | `html`/`body` color | Body text |
| `--text-muted` | `#B8B8B8` | `rgb(184, 184, 184)` | Muted text token | Secondary text |
| `--border-color` | `#45404D` | `rgb(69, 64, 77)` | `.card`, `.input`, `.textarea` borders | Default border |
| `--input-bg` | `#19191D` | `rgb(25, 25, 29)` | `.input`, `.textarea`, unselected position cards | Input background |
| `--success` | `#22C55E` | `rgb(34, 197, 94)` | Success semantic token | Success |
| `--danger` | `#EF4444` | `rgb(239, 68, 68)` | Danger semantic token | Danger |
| `--warning` | `#F59E0B` | `rgb(245, 158, 11)` | Warning semantic token | Warning |

---

## 5. Hardcoded surface / neutral colors

These literals are used directly in JSX/CSS in addition to (or instead of) the tokens above.

| Name | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| Surface card | `#242229` | `rgb(36, 34, 41)` | `bg-[#242229]` across `ContentListPage`, `EnquiryModal`, `ListingDetail`, `PageHero`, `EmptyState`, `ToastContext`, admin `Enquiries`/`Messages`/`Login`, `BookChapters`, `ResearchPapers`, `Contact`, `Home` | Main raised card / panel surface |
| CSS card surface | `#26232B` | `rgb(38, 35, 43)` | `.card` background (`--bg-card`) | Default card surface |
| Card hover | `#302B38` | `rgb(48, 43, 56)` | `.card-hover`, `.badge`? (no) — admin active nav (`bg-[#302B38]`), position status pill, EnquiryModal unselected hover | Hover / active surface |
| Skeleton / pill | `#302D37` | `rgb(48, 45, 55)` | `.skeleton`, `.badge-navy`, `.badge-slate` background | Skeleton + neutral badge |
| Button hover surface | `#2E2B36` | `rgb(46, 43, 54)` | `.btn-white`, `.btn-outline-light`, `.icon-btn` hover, `.table tbody tr` hover | Neutral hover surface |
| Input background | `#19191D` | `rgb(25, 25, 29)` | `--input-bg`, `.input`, `.textarea`, EnquiryModal unselected position | Form field background |
| Table head | `#1E1C22` | `rgb(30, 28, 34)` | `.table thead th` background | Table header |
| Secondary surface | `#1E1E23` | `rgb(30, 30, 35)` | `--bg-secondary` | Secondary background |
| Hero gradient mid | `#1E1B24` | `rgb(30, 27, 36)` | `navy-fade` gradient 50% stop | Gradient stop |
| Purple-black gradient | `#2B1E44` | `rgb(43, 30, 68)` | `navy-fade` gradient 100% stop; `BookCover` palette | Gradient stop |
| Hero gradient end | `#2A1E3D` | `rgb(42, 30, 61)` | `BookCover` palette start | Book cover gradient |
| Deep violet gradient | `#3B2A55` | `rgb(59, 42, 85)` | `BookCover` palette start | Book cover gradient |
| Book cover shadow | `#1D1926` | `rgb(29, 25, 38)` | `BookCover` palette middle | Book cover gradient |
| Darkest cover | `#101012` | `rgb(16, 16, 18)` | `BookCover` palette end; `navy-900` | Book cover gradient |
| Bright violet cover | `#7B38D6` | `rgb(123, 56, 214)` | `BookCover` palette start | Book cover gradient |
| Deep violet cover | `#4E2583` | `rgb(78, 37, 131)` | `BookCover` palette middle (also `royal-900`) | Book cover gradient |

---

## 6. Purple tint / highlight text colors

| Name | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| Light purple text | `#C49BFF` | `rgb(196, 155, 255)` | `text-[#C49BFF]` — notice/error text, icon accents, hover text, selected states, dashboard "on hold", published badges, WhatsApp labels | Purple-tinted text / icon |
| Eyebrow lavender | `#D7BAFF` | `rgb(215, 186, 255)` | `.eyebrow` text | Eyebrow label |
| Logo light accent | `#CBA8FF` | `rgb(203, 168, 255)` | `Logo` when `light` (`#CBA8FF`) | Light logo accent |
| Scrollbar lilac | `#C9B8E6` | `rgb(201, 184, 230)` | `.scrollbar-thin` scrollbar thumb | Thin scrollbar |
| Modal scrollbar | `#D8CCEC` | `rgb(216, 204, 236)` | `.modal-scroll::-webkit-scrollbar-thumb` | Modal scrollbar |
| Yellow hover | `#E6DA00` | `rgb(230, 218, 0)` | `.btn-primary:hover` background | Primary button hover |
| Sun-fade end | `#FFD91A` | `rgb(255, 217, 26)` | `sun-fade` gradient end | Yellow gradient |

---

## 7. Danger / rose scale (Tailwind defaults)

| Token | HEX | RGB | Where used | Purpose |
|---|---|---|---|---|
| `rose-50` | `#FFF1F2` | `rgb(255, 241, 242)` | `bg-rose-50` error/alert panels (`ContentListPage`, `Dashboard`, `Login`, `BookChapters`, `ResearchPapers`, `Settings`, `Enquiries`, `Messages`, admin modals), toast error icon bg | Error surface |
| `rose-200` | `#FECDD3` | `rgb(254, 205, 211)` | `border-rose-200` error panels and hover borders; `.badge-rose` text | Error border / soft text |
| `rose-400` | `#FB7185` | `rgb(251, 113, 133)` | `.field-error` text | Validation text |
| `rose-500` | `#F43F5E` | `rgb(244, 63, 94)` | `.input-error`, toast error bar, required asterisk, error icons | Error accent |
| `rose-600` | `#E11D48` | `rgb(225, 29, 72)` | `.btn-danger` background, delete/clear buttons (`text-rose-600`), toast error icon | Danger button |
| `rose-700` | `#BE123C` | `rgb(190, 18, 60)` | `.btn-danger:hover`, error text `text-rose-700`, `.badge-rose` border | Danger hover / text |
| `rose-950` | `#4C0519` | `rgb(76, 5, 25)` | `.badge-rose` background at 90% (`rgba(76, 5, 25, 0.90)`) | Rejected badge |

---

## 8. White / black / overlay alpha values

These are the exact RGBA values produced by the Tailwind opacity utilities used in the UI.

| Usage | RGBA | Where used |
|---|---|---|
| `white/5` | `rgba(255, 255, 255, 0.05)` | Pills/footers on dark surfaces, footer badges, filter chips |
| `white/10` | `rgba(255, 255, 255, 0.10)` | Header/nav borders, hover backgrounds, hero board borders, grid lines |
| `white/15` | `rgba(255, 255, 255, 0.15)` | Header separator, hero frame border, floating badge border |
| `white/20` | `rgba(255, 255, 255, 0.20)` | Mobile menu button border, BookCover rules |
| `white/25` | `rgba(255, 255, 255, 0.25)` | BookCover spine highlight |
| `white/30` | `rgba(255, 255, 255, 0.30)` | `BookCover` / decorative |
| `white/35` | `rgba(255, 255, 255, 0.35)` | Admin sidebar section label |
| `white/40` | `rgba(255, 255, 255, 0.40)` | Muted `/` denominators on Home board |
| `white/75` | `rgba(255, 255, 255, 0.75)` | Mobile nav links |
| `white/80` | `rgba(255, 255, 255, 0.80)` | Light section labels |
| `white/85` | `rgba(255, 255, 255, 0.85)` | Light text variants |
| `white/90` | `rgba(255, 255, 255, 0.90)` | Sticky header via `bg-navy/90` (navy, not white) — white/90 used in light copy |
| `white/95` | `rgba(255, 255, 255, 0.95)` | Admin header `bg-white/95`, logo mark opacity |
| `black/25` | `rgba(0, 0, 0, 0.25)` | `BookCover` spine shadow |
| `navy/5` | `rgba(23, 23, 23, 0.05)` | Admin filter badge backgrounds |
| `navy/20` | `rgba(23, 23, 23, 0.20)` | Read-message dot |
| `navy/90` | `rgba(23, 23, 23, 0.90)` | Sticky header backdrop |
| `navy/95` | `rgba(23, 23, 23, 0.95)` | Sticky header |
| `navy-900/50` | `rgba(16, 16, 18, 0.50)` | Hero position board, admin mobile scrim |
| `navy-900/60` | `rgba(16, 16, 18, 0.60)` | Modal backdrop |
| `royal-400/20` | `rgba(185, 138, 255, 0.20)` | Page hero glow |
| `royal-400/50` | `rgba(185, 138, 255, 0.50)` | WhatsApp ping |
| `royal-500/20` | `rgba(166, 107, 255, 0.20)` | Home "How it works" glow |
| `royal-500/25` | `rgba(166, 107, 255, 0.25)` | Home / Login hero glow |
| `royal/25` | `rgba(166, 107, 255, 0.25)` | `.btn` focus ring |
| `royal/30` | `rgba(166, 107, 255, 0.30)` | Hover borders on purple-tinted controls |
| `royal/40` | `rgba(166, 107, 255, 0.40)` | Purple accent borders |
| `gold/10` | `rgba(255, 242, 26, 0.10)` | Live badge and hero glow |
| `gold/20` | `rgba(255, 242, 26, 0.20)` | Available metric tile, gold badges |
| `gold/25` | `rgba(255, 242, 26, 0.25)` | Toast success icon background |
| `gold/30` | `rgba(255, 242, 26, 0.30)` | Live badge border |
| `gold/40` | `rgba(255, 242, 26, 0.40)` | EI badge border |
| `gold/50` | `rgba(255, 242, 26, 0.50)` | Published filter badge border |
| `rose-500/20` | `rgba(244, 63, 94, 0.20)` | `.input-error` focus ring |
| `rose-700/60` | `rgba(190, 18, 60, 0.60)` | `.badge-rose` border |
| `rose-950/90` | `rgba(76, 5, 25, 0.90)` | `.badge-rose` background |

---

## 9. Gradients

| Name / usage | Definition | Where used |
|---|---|---|
| `navy-fade` | `linear-gradient(135deg, #171717 0%, #1E1B24 50%, #2B1E44 100%)` | `PageHero`, `Home` hero, `Login` brand panel |
| `royal-fade` | `linear-gradient(135deg, #A66BFF 0%, #7736C9 100%)` | Tailwind background image token |
| `sun-fade` | `linear-gradient(135deg, #FFF21A 0%, #FFD91A 100%)` | Tailwind background image token |
| Footer accent line | `bg-gradient-to-r from-gold via-royal to-gold` | 1px top strip of `Footer` |
| 404 numeral | `bg-gradient-to-r from-royal via-royal-700 to-navy` + `bg-clip-text` | `NotFound` |
| Research cover | `bg-gradient-to-br from-navy-700 via-navy-800 to-navy-900` | `ResearchPaperCard` journal thumbnail |
| Dashboard volume bars | `bg-gradient-to-t from-royal to-royal-400`, hover `from-navy to-royal-500` | `Dashboard` chart |
| Dashboard occupancy bar | `bg-gradient-to-r from-gold via-royal-400 to-royal` | `Dashboard` occupancy |
| BookCover palettes | `from-navy-700 via-navy-800 to-navy-900`; `from-royal-500 via-royal-700 to-navy-800`; `from-[#2A1E3D] via-[#1D1926] to-[#101012]`; `from-[#7B38D6] via-[#4E2583] to-[#171717]`; `from-[#3B2A55] via-[#2B1E44] to-[#171717]` | `BookCover` generated covers |
| Hero grid overlay | `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)` + 90° repeat, 48px tiles | `.hero-grid` |
| Dot grid | `radial-gradient(rgba(23,23,23,0.1) 1px, transparent 1px)`, 18px tiles | `.dot-grid` |

---

## 10. Shadows (exact colors)

| Token / usage | Value |
|---|---|
| `shadow-card` | `0 1px 2px rgba(23, 23, 23, 0.04), 0 18px 40px -24px rgba(166, 107, 255, 0.32)` |
| `shadow-lift` | `0 4px 10px rgba(23, 23, 23, 0.05), 0 30px 60px -28px rgba(166, 107, 255, 0.45)` |
| `shadow-ring` | `0 0 0 4px rgba(166, 107, 255, 0.18)` |
| `shadow-sun` | `0 12px 28px -14px rgba(255, 242, 26, 0.85)` |
| `btn-primary:hover` | `0 16px 34px -14px rgba(255, 242, 26, 0.95)` |
| WhatsApp float | `0 12px 30px -8px rgba(166, 107, 255, 0.75)` |

---

## 11. Focus, selection and other states

| State | Value | Where used |
|---|---|---|
| Text selection | background `#FFF21A`, text `#171717` | `::selection` |
| Focus ring (buttons) | `rgba(166, 107, 255, 0.25)` | `.btn` `focus-visible:ring-royal/25` |
| Focus ring (inputs) | `rgba(166, 107, 255, 0.20)` | `.input`, `.textarea`, `.checkbox` focus |
| Input hover border | `rgba(166, 107, 255, 0.60)` | `.input`, `.textarea` hover |
| Active position card | border/background `#FFF21A`, text `#171717`, ring `rgba(255, 242, 26, 0.40)` | `EnquiryModal` selected position |
| Active nav link | `#FFF21A` background, `#171717` text | `.nav-link-active`, TopBar active |
| Admin active nav | `#302B38` background, `#FFF21A` text, ring `rgba(255, 242, 26, 0.40)` | `AdminLayout` |
| Disabled controls | opacity `0.60` (buttons) / `0.40` (icon buttons), no color change | `.btn`, `.icon-btn` |

---

## 12. Logo and favicon colors

| Element | Color | HEX | RGB |
|---|---|---|---|
| Logo tile / favicon background | Dark | `#171717` | `rgb(23, 23, 23)` |
| Logo left page | Purple | `#A66BFF` | `rgb(166, 107, 255)` |
| Logo right page | White | `#FFFFFF` | `rgb(255, 255, 255)` |
| Logo spine / check circle | Yellow | `#FFF21A` | `rgb(255, 242, 26)` |
| Logo check mark / favicon detail stroke | Dark | `#171717` | `rgb(23, 23, 23)` |
| Favicon detail stroke | Dark @ 38% | `rgba(23, 23, 23, 0.38)` | — |
| Browser theme color | Dark | `#171717` | `rgb(23, 23, 23)` |

---

## 13. Quick RGB index (all captured HEX values)

```
#101012  rgb(16, 16, 18)     #171717  rgb(23, 23, 23)     #19191D  rgb(25, 25, 29)
#1D1926  rgb(29, 25, 38)     #1E1B24  rgb(30, 27, 36)     #1E1C22  rgb(30, 28, 34)
#1E1E23  rgb(30, 30, 35)     #1F1F23  rgb(31, 31, 35)     #22C55E  rgb(34, 197, 94)
#242229  rgb(36, 34, 41)     #26232B  rgb(38, 35, 43)     #2A1E3D  rgb(42, 30, 61)
#2B1E44  rgb(43, 30, 68)     #2E2B36  rgb(46, 43, 54)     #302B38  rgb(48, 43, 56)
#302D37  rgb(48, 45, 55)     #303035  rgb(48, 48, 53)     #3B2A55  rgb(59, 42, 85)
#45404D  rgb(69, 64, 77)     #45454C  rgb(69, 69, 76)     #4C0519  rgb(76, 5, 25)
#4E2583  rgb(78, 37, 131)    #622DA5  rgb(98, 45, 165)    #62626B  rgb(98, 98, 107)
#7736C9  rgb(119, 54, 201)   #7B38D6  rgb(123, 56, 214)   #8A8A93  rgb(138, 138, 147)
#8F4BEA  rgb(143, 75, 234)   #A66BFF  rgb(166, 107, 255)  #B4B4BB  rgb(180, 180, 187)
#B8B8B8  rgb(184, 184, 184)  #B98AFF  rgb(185, 138, 255)  #BE123C  rgb(190, 18, 60)
#C49BFF  rgb(196, 155, 255)  #C9B8E6  rgb(201, 184, 230)  #CBA8FF  rgb(203, 168, 255)
#D1D1D1  rgb(209, 209, 209)  #D5D5D9  rgb(213, 213, 217)  #D7BAFF  rgb(215, 186, 255)
#D8CCEC  rgb(216, 204, 236)  #E0CBFF  rgb(224, 203, 255)  #E11D48  rgb(225, 29, 72)
#E6DA00  rgb(230, 218, 0)    #E9E9EB  rgb(233, 233, 235)  #EF4444  rgb(239, 68, 68)
#EFE3FF  rgb(239, 227, 255)  #F43F5E  rgb(244, 63, 94)    #F59E0B  rgb(245, 158, 11)
#F5F5F6  rgb(245, 245, 246)  #F7F1FF  rgb(247, 241, 255)  #FB7185  rgb(251, 113, 133)
#FECDD3  rgb(254, 205, 211)  #FFD91A  rgb(255, 217, 26)   #FFF1F2  rgb(255, 241, 242)
#FFF21A  rgb(255, 242, 26)   #FFFFFF  rgb(255, 255, 255)
```
