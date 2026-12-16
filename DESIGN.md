# DESIGN.md — Noorak (`نُورَك`) Official Landing Design System

> **Visual Direction:** *Nocturnal Illuminated Sanctuary*
> A calm, architectural, manuscript-inspired dark interface designed for **Noorak (`نُورَك`)** — a free, open-source, ad-free Islamic companion app built as an ongoing charity (*Sadaqah Jariyah*).

---

## 1. Visual Theme & Aesthetic Philosophy

- **Atmosphere:** Quiet nocturnal serenity inspired by illuminated Islamic manuscripts and mosque architecture at Fajr/Tahajjud — deep obsidian surfaces, understated emerald depth, warm manuscript gold hairlines, and crisp parchment typography.
- **Craft over Noise:** Avoid flashy neon SaaS tropes, heavy frosted glassmorphism, or decorative clutter. Hierarchy is established through **scale, typography contrast, crisp `1px` gold hairlines, asymmetric editorial spacing, and subtle geometric framing**.
- **Trust & Restraint:** Every visual element serves clarity, reading comfort, and authentic utility (prayer times, Quran, Azkar, Hadith, reliable native Adhan, verified APK downloads with `SHA-256`).
- **Dark-First System:** `color-scheme: dark` is enforced globally across `<html>` and `:root`.

---

## 2. Color Palette & Semantic Tokens

Defined in [src/app/globals.css](file:///e:/Islamic_Project/islamic_app_landing/src/app/globals.css):

### Core Surface & Ink Tokens

| Token / Hex | Role | Usage |
| :--- | :--- | :--- |
| `--sanctuary-paper` (`#07100D`) | Primary Canvas | Global page background, deep inset badges, code wells |
| `#040907` / `#060D0B` | Deepened Obsidian | Header Basmala frieze (`#040A08`), footer canvas (`#060D0B`), covenant plinth (`#040907`) |
| `--sanctuary-surface` (`#0D1915`) | Elevated Card Surface | Primary cards, containers, sticky docks |
| `#0A1511` / `#0A1410` | Quiet Ledger Surface | Reading index cards, QR pedestal, architecture matrix, timeline cards |
| `--sanctuary-surface-alt` (`#12231D`) | Subtle Interactive Fill | Secondary badges, hover/active card surface lift (`#10201A`) |
| `--sanctuary-ink` (`#F2EFE9`) | Primary Body Ink | Main readable body copy |
| `#F4EFE4` / `#F7F1E3` / `#FBF7EE` | Illuminated Parchment | Display headlines (`Amiri`), verses, brand title |
| `--sanctuary-muted` (`#92A49B`) | Secondary Copy | Subtitles, captions, helper hints (`#A3B5AC` / `#9DB0A7` for longer lists) |

### Brand Accent Ladder (Emerald & Manuscript Gold)

| Token / Hex | Role | Usage |
| :--- | :--- | :--- |
| `--sanctuary-emerald` (`#1B5E4F`) | Core Emerald | Flagship gradients, primary CTA base (`from-[#216E5C] to-[#13473B]`) |
| `--sanctuary-emerald-bright` (`#2A8772`) | Active Emerald | Checkmarks, progress beam start, `ShieldCheck`, passed scroll ticks |
| `--sanctuary-emerald-deep` (`#091713`) | Deep Emerald | Ambient vignette & dark card anchor |
| `--sanctuary-gold` (`#D8B467`) | Manuscript Gold | Hairline dividers, active borders, `RubElHizbMark`, focus rings, spine beam |
| `--sanctuary-gold-soft` (`#E0B866`) | Warm Highlight Gold | Eyebrow pills, equalizer bars, active underline accents |
| `#F5DFA4` / `#F6E2A8` | Illuminated Gold Ink | Active nav text, version plaques, step numerals, hovered links |
| `--sanctuary-border` (`rgba(216, 180, 103, 0.16)`) | Default Structural Rule | Subtle `1px` borders across cards and ruled lists |

### Semantic Status & Changelog Badges

All status indicators must stay harmonized inside the Obsidian + Emerald + Gold spectrum:

- **Success / Copied:** `#10B981` checkmark icon on dark obsidian pill
- **Feature (`feature`):** `border-[#D8B467]/45 bg-[#D8B467]/12 text-[#F5DFA4]`
- **Improvement (`improvement`):** `border-[#D8B467]/40 bg-[#1B3128]/70 text-[#E5C67E]`
- **Fix (`fix`):** `border-[#2A8772]/50 bg-[#112E25] text-[#8CD9C3]` *(never use generic sky-blue `#38BDF8`)*

---

## 3. Typography & Script Hierarchy

Loaded via `next/font/google` in [src/lib/fonts.ts](file:///e:/Islamic_Project/islamic_app_landing/src/lib/fonts.ts) with `display: "swap"`:

| Font Family | CSS Variable / Class | Weights | Role |
| :--- | :--- | :--- | :--- |
| **Amiri** | `--font-amiri` / `.font-sacred` | `400`, `700` | Display headlines (`h1`, `h2`, `h3` on feature/chapter cards), Quranic verses, Basmala, brand wordmark |
| **Cairo** | `--font-cairo` (default `body`) | `400`, `500`, `600`, `700`, `800` | Primary Arabic & bilingual UI copy, navigation, buttons, body paragraphs, lists |
| **Inter** | `--font-inter` / `.font-latin` | `400`, `500`, `600`, `700` | Latin metadata: version tags (`v1.1.0`), step indices (`01 / 06`), CPU ABIs (`arm64-v8a`), file sizes (`MB`), `SHA-256` hashes, numeric counters |

### Typographic Rules

1. **Numeric Stability:** Always pair numeric counters, progress ratios, sizes, and versions with `.font-latin` and `tabular-nums`.
2. **Fluid Hero Scaling:** Hero `<h1>` uses `text-[clamp(1.75rem,3.1vw,3.1rem)] leading-[1.28]` so Arabic calligraphy never clips or wraps awkwardly across laptop and 2K viewports.
3. **Line Height:** Maintain generous line-height (`leading-[1.28]`–`leading-[1.35]` for Arabic display headings; `leading-relaxed` for body paragraphs) to preserve Arabic diacritics (*tashkeel*).
4. **OpenGraph Rendering:** Bilingual OG images in [opengraph-image.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/app/%5Blocale%5D/opengraph-image.tsx) use bundled OFL `Cairo-Bold.ttf` & `Cairo-SemiBold.ttf` from `src/assets/fonts/` with RTL word reversal (`RtlTextFlow`) and avoid unsupported ligature glyphs like `U+FDFA`.

---

## 4. Layout, Breakpoints & Page Architecture

### Responsive Container & Spacing System ([globals.css](file:///e:/Islamic_Project/islamic_app_landing/src/app/globals.css))

- **`.sanctuary-container`:**
  - `< 640px`: `padding-inline: 1rem`
  - `640px+`: `padding-inline: 1.5rem`
  - `768px+`: `padding-inline: 2rem`
  - `1280px+`: `max-width: 1160px; padding-inline: 2.5rem`
  - `1536px+`: `max-width: 1320px; padding-inline: 3rem`
- **`.sanctuary-section-y`:** Vertical section rhythm scaling cleanly (`3rem` → `4rem` → `5rem` → `6rem`).
- **Short-Height Laptop Fit (`.sanctuary-hero-phone-fit`):** Media queries for `1024px+` with `max-height: 820px` (`scale(0.84)`) and `821px–920px` (`scale(0.93)`) guarantee the Hero copy, CTAs, and complete phone mockup remain visible above the fold on `1366×768` and `1280×720` screens.

### Signature Editorial Layout Patterns

Avoid uniform 3-column Bento clichés. Pages alternate rhythm using these architectural structures:

1. **Asymmetric `38/62` Sticky Narrative (`lg:col-span-5 lg:sticky` + `lg:col-span-7`):**
   - Used in Home `#features`, `/features` chapters, `/about` story & pillars, and `/privacy` clauses.
2. **Sticky Scroll-Synced Showcase (`lg:col-span-6` Chapters + `lg:col-span-6 lg:sticky` Stage):**
   - Used in Home `#tour` on desktop (`lg+`) with compact horizontal tab fallback on `< lg`.
3. **Asymmetric `7/5` Monumental Page Hero (`lg:col-span-7` + `lg:col-span-5`):**
   - Used across `/`, `/guide`, `/about`, and `/privacy`.
4. **3-Zone Sanctuary Download Vault (`#download`):**
   - Zone 1: Split Command Deck (`8/4` Primary Download Card + QR Vault Pedestal).
   - Zone 2: Ruled 4-Column CPU Architecture Matrix (`arm64-v8a`, `armeabi-v7a`, `x86_64`, `universal`).
   - Zone 3: Dedicated `SHA-256` Cryptographic Integrity Ribbon.
5. **Asymmetric `28/72` Scroll-Lit Changelog (`#timeline`):**
   - Vertical `ScrollProgressSpine` + `md:col-span-4` Version/Date Rail + `md:col-span-8` Release Ledger, topped by a Latest Release Spotlight card.

---

## 5. Geometry, Radii & Islamic Motifs

Reusable primitives live in [src/components/GeometricMotifs.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/components/GeometricMotifs.tsx):

### Border Radius Vocabulary

- **Micro-badges, step numbers, ABI tags, metadata chips:** `rounded-sm` (sharp architectural precision)
- **Primary cards, buttons, nav items, inputs:** `rounded-xl`
- **Major architectural vessels (Hero plaques, Download Command Deck, Tour Stage, Timeline Spotlight):** `rounded-2xl`
- **Phone bezels only:** `rounded-3xl` (to match real smartphone hardware)
- **Avoid:** Over-rounded `rounded-full` status pills or `rounded-[32px]` generic SaaS cards.

### Signature Motifs

- **`RubElHizbMark`:** Crisp 8-point Islamic star SVG (`h-2.5` to `h-3.5`) used in eyebrows, active nav tabs, timeline/feature spine nodes, and header keystone.
- **`ManuscriptCorners`:** Four delicate `border-2` corner brackets framing flagship plaques, Quranic verses, QR pedestals, and the footer covenant plinth.
- **`OctagramPatternOverlay`:** Subtle (`opacity-[0.045]`) repeating geometric SVG lattice used in the Hero and Footer background.
- **`OctagonalIconFrame`:** Rotated 45° diamond halo behind a crisp `rounded-xl` icon container (`active` switches to emerald gradient + illuminated gold).
- **`GoldHairlineDivider`:** Tapered `1px` gold divider with central triple-diamond ornament separating major sections.
- **`BreathingRosette` & `EqualizerBars`:** Purposeful audio feedback indicators for the interactive Adhan lockscreen & native engine flagship card.
- **`SectionSanctuaryHeader`:** Consistent eyebrow (`RubElHizbMark`) + `Amiri` title + muted subtitle header block.

---

## 6. Core UI Components & States

### Buttons & Interactive Controls

- **Primary CTA (`SANCTUARY_PRIMARY_CTA`):**
  `border border-[#D8B467]/45 bg-gradient-to-b from-[#216E5C] to-[#13473B] text-[#FBF7ED] shadow-[inset_0_1px_0_rgba(245,223,164,0.22)] hover:brightness-110 active:scale-[0.98]`
- **Secondary Action (`SANCTUARY_SECONDARY_BTN`):**
  `border border-[#D8B467]/25 bg-[#0B1813] text-[#F2EFE9] hover:border-[#D8B467]/55 hover:bg-[#10221C]`
- **Focus Ring (Mandatory Everywhere):**
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B467]`
- **Minimum Touch Target:** `min-h-11` (`44px`) on all nav controls, tabs, and action buttons; `min-h-13` / `min-h-14` on primary download CTAs.

### Navigation & Chrome

- **Header ([SiteHeader.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/components/SiteHeader.tsx)):**
  - Collapsible top Basmala frieze (`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ`) that retracts on scroll (`window.scrollY > 28`).
  - Solid high-opacity obsidian bar (`bg-[#060E0B]/96`) — no heavy backdrop blur.
  - Strictly **5 top-level pages** (`Home`, `Features`, `Guide`, `Blog`, `About`) inside a framed nav ribbon using a **gold bottom underline + `RubElHizbMark`** for the active page (keeping the emerald Download CTA visually distinct and `Privacy` cleanly anchored in the Footer).
  - Clicking the brand logo on Home smoothly scrolls to `#top`; on subpages navigates to `/#top`.
  - Mobile drawer supports Escape key, backdrop click-outside dismiss, and auto-close at `lg` (`1024px`).
- **Footer ([FooterSection.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/components/FooterSection.tsx)):**
  - `38/62` Sanctuary Colophon: brand monument + `1px`-ruled status strip + final actions on start; numbered `01 / 02 / 03` hairline directory (`On This Page`, `Pages & Support`, `Islamic Topic Hubs`) on end; closing Sacred Covenant Plinth at bottom.
  - No duplicate locale switcher or external GitHub repository clutter in the footer.
- **Home Section Rail ([SectionScrollRail.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/components/SectionScrollRail.tsx)):**
  - Desktop-only (`xl:flex`) minimalist Islamic geometric vertical tracker syncing with Home anchors.

---

## 7. Motion & Scroll Choreography

Implemented with **zero external animation dependencies** in [src/components/MotionSanctuary.tsx](file:///e:/Islamic_Project/islamic_app_landing/src/components/MotionSanctuary.tsx) and [src/app/globals.css](file:///e:/Islamic_Project/islamic_app_landing/src/app/globals.css):

| Primitive | Mechanism | Usage |
| :--- | :--- | :--- |
| **`ScrollProgressThread`** | `requestAnimationFrame` + GPU `scaleX` | `2px` gold reading thread pinned at viewport top (`origin-right` in AR, `origin-left` in EN) |
| **`ScrollProgressSpine`** | Direct DOM ref mutation in `rAF` (`scaleY` + `translate3d` tip glow, **0 React re-renders**) | Vertical scroll-lit gold beams in `#features` and `#timeline` |
| **`ScrollReveal`** | One-shot `IntersectionObserver` (`up` / `side` / `line`) | Progressive entrance of below-the-fold elements |
| **`ParallaxWatermark`** | Clamped `±28px` GPU `translate3d` drift | Subtle depth on Hero ambient glow & Footer geometric lattice |
| **`CountUpMetric`** | `rAF` cubic ease-out counter | Live download count animation |
| **`.animate-sanctuary-rise`** | `560ms` `cubic-bezier(0.22, 1, 0.36, 1)` | Crisp entrance for above-the-fold accents & drawers |
| **`.animate-sanctuary-stage`** | `320ms` `opacity + translate3d + scale(0.992→1)` | Smooth phone screen crossfade in `#tour` |

### Non-Negotiable Motion Rules

1. **GPU-Only Properties:** Animate strictly `transform` and `opacity`. Never animate `width`, `height`, `top`, `left`, or `margin` on scroll.
2. **100% SSR Visibility (`ssrHidden = 0`):** Every `ScrollReveal` mounts with `data-reveal="visible"` in SSR HTML so search engines and no-JS users read full content instantly. Only elements genuinely below `94vh` on client mount stage to hidden before animating in.
3. **Sticky Ancestor Integrity:** Never place `overflow-hidden` on `<main>`, `<section>`, or grid wrappers that contain `lg:sticky` columns (`#features`, `#tour`, `/features`, `/about`, `/privacy`). Use `overflow-hidden` only inside leaf cards.
4. **Reduced Motion Compliance:** `@media (prefers-reduced-motion: reduce)` disables all CSS animations/transitions and renders `ScrollProgressSpine` statically at `scaleY(1)`.

---

## 8. Internationalization (RTL-First) & Accessibility

- **Primary Locale:** Arabic (`ar`, `dir="rtl"`) served on clean root URLs (`/`, `/features`, `/guide`, `/about`, `/privacy`, and topic hubs); English (`en`, `dir="ltr"`) served under `/en/*` via [src/proxy.ts](file:///e:/Islamic_Project/islamic_app_landing/src/proxy.ts).
- **Logical CSS Properties Only:** Always use Tailwind logical utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `border-s`, `border-e`, `rtl:divide-x-reverse`, `rtl:bg-gradient-to-l`) so RTL and LTR mirror automatically without layout breaks.
- **Icon Directionality:** Directional arrows flip explicitly (`ArrowLeft` for AR, `ArrowRight` for EN).
- **Translation Symmetry Gate:** All UI copy lives in modular `src/locales/{ar,en}/*.json` namespaces and must pass `npm test` ([tests/localization-keys.test.ts](file:///e:/Islamic_Project/islamic_app_landing/tests/localization-keys.test.ts)). Never leave untranslated English words inside Arabic UI.
- **Accessibility:** Semantic landmarks (`<header>`, `<main id="main-content">`, `<footer>`, `<nav>`), skip-to-content link, `aria-current="page"`, `aria-pressed`, `aria-expanded`, `role="tablist"`/`role="tab"`, and WCAG AA+ contrast across all ink/surface pairs.

---

## 9. Design Guardrails (Strict Don'ts)

- **NO `Sparkles` (`✨`) icons anywhere** in the UI — use `RubElHizbMark`, `LayoutGrid`, `Compass`, `BookOpen`, `Clock`, `ShieldCheck`, or `CircleDot` instead.
- **NO purple, indigo, violet, or generic sky-blue (`#38BDF8`) accents** — stay strictly within Nocturnal Obsidian, Emerald, Manuscript Gold, and Parchment.
- **NO heavy `backdrop-blur-*` glass cards** on dark backgrounds (degrades GPU performance and muddies contrast).
- **NO generic equal-width 3-column Bento grids** or over-rounded `rounded-3xl` content boxes.
- **NO third-party animation libraries** (`framer-motion`, `gsap`) — keep bundle lean with native `IntersectionObserver` + `requestAnimationFrame`.
- **NO unverified copy or hidden SSR text** — verify every change with `npm test`, `npm run lint`, and `npm run build`.
