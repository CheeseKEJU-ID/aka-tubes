---
version: "2.0.0"
name: "Editorial Engineering Interface — LCS Social Sequence Analyzer"
description: "Design system specification for the v2 redesign of LCS Social Sequence Analyzer, merging Swiss editorial typography, archival paper surfaces, and technical research workstation precision."
references:
  - "Design AI No Slop (anti-template layout discipline, intentional hierarchy, zero decorative filler)"
  - "skills.sh (frontend-design, web-design-guidelines)"
  - "ui.shadcn.com (composable accessible primitives, CVA-like variants, CSS variable theming)"
  - "tweakcn.com (stone/archival neutral palette & restrained semantic HSL tokens)"
  - "motion.dev (MotionConfig reducedMotion='user', purposeful state & layoutId transitions)"
  - "design.md specification (YAML token front matter + canonical design system prose)"

colors:
  background: "#F4F3EF"        # Warm archival paper canvas (45 18% 95%)
  surface: "#FFFFFF"           # Crisp white active workbench / matrix surface
  surface-subtle: "#EAE8E1"    # Warm stone recess for table headers, formulas & inset bands
  foreground: "#111214"        # Carbon ink primary typography
  foreground-muted: "#4B505B"  # Graphite secondary text
  foreground-subtle: "#747A86" # Pencil slate tertiary labels & indices
  border: "#DCDAD3"            # Editorial hairline divider
  border-strong: "#111214"     # Structural index rule (1.5px / 2px ink anchors)
  primary: "#163F9E"           # Prussian Cobalt (Iterative DP & primary actions)
  primary-hover: "#10317D"
  primary-soft: "#EEF3FC"
  secondary-accent: "#0E6B63"  # Deep Pine Teal (Recursive Memoized DP & SNAP markers)
  secondary-soft: "#EDF8F6"
  success: "#157347"           # Forest Ink Green (Matched LCS tokens & passed validation)
  success-soft: "#EEF8F2"
  warning: "#A16207"           # Ochre Amber (Dependency references & scientific notices)
  warning-soft: "#FEF9EC"
  error: "#B91C1C"             # Restrained Crimson (Stack limit & validation failure)
  error-soft: "#FEF2F2"

typography:
  display:
    fontFamily: "'Manrope', 'IBM Plex Sans', system-ui, sans-serif"
    weights: [600, 700, 800]
  sans:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    weights: [400, 500, 600, 700]
  mono:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace"
    weights: [400, 500, 600]
  scale:
    hero-display:
      fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
      fontWeight: 700
      lineHeight: 1.12
      letterSpacing: "-0.035em"
    page-title:
      fontSize: "clamp(1.375rem, 2vw, 1.75rem)"
      fontWeight: 700
      lineHeight: 1.2
      letterSpacing: "-0.025em"
    section-title:
      fontSize: "1rem"
      fontWeight: 600
      lineHeight: 1.35
      letterSpacing: "-0.015em"
    eyebrow:
      fontSize: "11px"
      fontWeight: 500
      lineHeight: 1.4
      letterSpacing: "0.08em"
      textTransform: "uppercase"
    body:
      fontSize: "14px"
      fontWeight: 400
      lineHeight: 1.6
    mono-data:
      fontSize: "13px"
      fontWeight: 500
      fontVariantNumeric: "tabular-nums"

spacing:
  unit: "4px"
  scale: [4, 8, 12, 16, 24, 32, 48, 64]
  containerMaxWidth: "1320px"

radius:
  none: "0px"
  sm: "2px"
  md: "3px"
  lg: "4px"

shadows:
  none: "none"
  popover: "0 4px 12px -2px rgba(17, 18, 20, 0.08), 0 0 0 1px rgba(17, 18, 20, 0.08)"

motion:
  reducedMotion: "user"
  durations:
    micro: "120ms"
    panel: "180ms"
    step: "160ms"
  easing: "[0.22, 1, 0.36, 1]"
---

# Design System v2 — Editorial Engineering Interface

## 1. Design Philosophy

**Editorial Engineering Interface** combines Swiss typographic discipline, technical publication structure, and precision algorithm instrumentation. Rather than wrapping every section in uniform white rounded cards on a gray canvas (a common SaaS-template pattern), the interface treats the page itself as an archival sheet (`#F4F3EF`) structured by crisp hairline rules (`#DCDAD3`), heavy carbon-ink section anchors (`#111214`), asymmetric editorial grids, and purposeful whitespace.

White surfaces (`#FFFFFF`) are reserved strictly for active instrumentation panes: sequence editors, DP/memoization matrices, benchmark charts, and print-ready manuscripts.

---

## 2. Color Palette & Semantic Rules

- **Canvas & Ink**:
  - `--background` (`#F4F3EF`): Global archival paper surface.
  - `--foreground` (`#111214`): Carbon ink for headlines, primary data, and index rules.
  - `--muted-foreground` (`#4B505B`): Graphite for prose and secondary descriptors.
  - `--subtle-foreground` (`#747A86`): Pencil slate for section numerals (`01`, `02`), metadata indices, and axis ticks.
- **Restrained Semantic Accents** (90% monochrome ink & paper, 10% surgical semantic color):
  - **Prussian Cobalt (`#163F9E`)**: Iterative Bottom-Up DP algorithm series, primary execution triggers, active navigation underline.
  - **Deep Pine Teal (`#0E6B63`)**: Recursive Top-Down Memoized series, cache hit cells, Stanford SNAP reference markers.
  - **Forest Ink Green (`#157347`)**: Matched LCS subsequence tokens, diagonal backtrack matches, passing validation checks.
  - **Ochre Amber (`#A16207`)**: DP dependency reference cells (`diag`, `up`, `left`), Naive Recursive bounds, scientific limitation notices.
  - **Restrained Crimson (`#B91C1C`)**: Stack overflow / runtime error states and abort actions.
- **Prohibited**: Purple-blue gradients, neon glows, glassmorphism, decorative blobs, and rainbow pill badge clutter.

---

## 3. Typography

Three complementary font families with strict functional separation:
1. **`Manrope` (Display)**: Used exclusively for major hero headlines, page mastheads, and large numeric readouts with tight negative tracking (`-0.025em` to `-0.035em`).
2. **`IBM Plex Sans` (Body & UI)**: Used for editorial prose, form labels, navigation, and academic explanations.
3. **`IBM Plex Mono` (Technical & Data)**: Used with `tabular-nums` for section index prefixes (`01 /`), Big-O expressions, activity tokens (`POST`, `LIKE`, `COMMENT`, `SHARE`, `FOLLOW`, `REACT`), DP cells, and millisecond timings.

---

## 4. Layout Principles & Page Differentiation

Every page adopts a layout tailored to its analytical role rather than repeating one generic dashboard grid:
- **Dashboard**: Asymmetric 12-column editorial monograph — bold display headline paired with specification rail, a hairline-ruled 4-column telemetry ledger (no card boxes), a side-by-side specification comparison table, and an asymmetric benchmark ledger + numbered module directory.
- **Analyzer**: Two-pane engineering workbench — integrated sequence input workbench on white surface, diagnostic LCS alignment readout, comparative execution ledger, and unboxed numbered validation suite below a `2px` structural rule.
- **Benchmark**: Experimental laboratory split — sticky left control rail (`4 cols`) paired with right telemetry & Recharts/table stage (`8 cols`).
- **Visualizer**: Full-focus algorithm studio — compact top transport bar (playback, speed, scrubber, keyboard hints) feeding a dominant sticky-header DP matrix or Call Stack + Memoization split view.
- **Analysis**: Two-part academic paper — theoretical Big-O prose with left ink rules and comparative matrix, followed by empirical growth analysis strictly bound to real benchmark measurements.
- **Case Study & Report**: Research dossier & print-ready academic manuscript (`.print-surface`) with Stanford SNAP edge-list transformer and exportable `.md` / PDF layout.

---

## 5. Border System & Component Styles (shadcn/ui Architecture)

- **Sharp Architectural Geometry**: `--radius: 0.25rem` (`4px` max, `2px`–`3px` on inputs/chips, `0px` on structural tables and ledgers).
- **Hairline Rules over Boxed Cards**: Group related content using `border-t`, `border-b`, and `divide-x`/`divide-y` hairlines (`#DCDAD3`) or `2px solid #111214` top section anchors instead of nested bordered boxes.
- **Zero Decorative Shadows**: `shadow: none` across resting surfaces; subtle `1px` ring + soft shadow strictly on floating chart tooltips.
- **Accessible Primitives (`src/components/ui/`)**: `Button`, `Input`, `Textarea`, `Select`, `SectionHeader`, `Badge` built with consistent `focus-visible:ring-2` states and `44px`-friendly touch targets on mobile.

---

## 6. Interaction States & Motion (Motion.dev)

- Root wrapped in `<MotionConfig reducedMotion="user">`.
- Motion used strictly for:
  - Active navigation indicator (`layoutId="nav-active-underline"`).
  - Subtle page crossfade (`opacity: 0 -> 1`, `y: 4 -> 0`, `160ms`).
  - Result panel reveal and mobile navigation drawer.
- All interactive elements expose crisp hover ink shifts, `disabled:opacity-45`, and keyboard focus rings (`focus-visible:ring-2`).

---

## 7. Responsive Rules

- **Breakpoints**: Mobile (`<640px`), Tablet (`640px–1023px`), Desktop (`>=1024px`).
- Zero horizontal page overflow (`overflow-x-hidden` on root shell; `overflow-x-auto` scoped strictly to matrices, code blocks, and data tables).
- Multi-column asymmetric grids collapse gracefully into single-column editorial reading order on mobile, converting vertical hairline dividers into horizontal dividers (`divide-y lg:divide-y-0 lg:divide-x`).
- Print media (`@media print`) strips all navigation chrome (`.no-print`) and renders `.print-surface` at full page width in pure black/white ink.
