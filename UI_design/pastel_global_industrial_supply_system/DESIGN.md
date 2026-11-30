---
name: Pastel Global Industrial Supply System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#44474d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#74777e'
  outline-variant: '#c4c6ce'
  surface-tint: '#4a5f7f'
  primary: '#001229'
  on-primary: '#ffffff'
  primary-container: '#0f2744'
  on-primary-container: '#798fb1'
  inverse-primary: '#b2c8ed'
  secondary: '#ad3217'
  on-secondary: '#ffffff'
  secondary-container: '#ff6d4d'
  on-secondary-container: '#681000'
  tertiary: '#000e36'
  on-tertiary: '#ffffff'
  tertiary-container: '#002162'
  on-tertiary-container: '#5b87ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d4e3ff'
  primary-fixed-dim: '#b2c8ed'
  on-primary-fixed: '#021c39'
  on-primary-fixed-variant: '#324866'
  secondary-fixed: '#ffdad3'
  secondary-fixed-dim: '#ffb4a4'
  on-secondary-fixed: '#3d0600'
  on-secondary-fixed-variant: '#8b1901'
  tertiary-fixed: '#dbe1ff'
  tertiary-fixed-dim: '#b4c5ff'
  on-tertiary-fixed: '#00174b'
  on-tertiary-fixed-variant: '#003ea8'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  headline-xl:
    fontFamily: Chivo
    fontSize: 44px
    fontWeight: '800'
    lineHeight: 52px
  headline-xl-mobile:
    fontFamily: Chivo
    fontSize: 30px
    fontWeight: '800'
    lineHeight: 38px
  headline-lg:
    fontFamily: Chivo
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-lg-mobile:
    fontFamily: Chivo
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Chivo
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  headline-sm:
    fontFamily: Chivo
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Space Grotesk
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  label-md:
    fontFamily: Space Grotesk
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 16px
  code-tech:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system establishes a high-trust, authoritative, and precision-driven industrial B2B aesthetic. Designed for procurement managers, marine engineers, fleet operators, and industrial plant directors, the interface projects operational reliability, technical rigor, and commercial transparency.

The stylistic direction fuses **Modern Corporate** reliability with **Precision Industrial Functionalism**. Rather than ornamental consumer-grade flourishes, the design prioritizes high legibility, structured specification matrices, high-contrast status signifiers, and purposeful density. Visual elements take cues from technical datasheets (TDS), maritime shipping manifestos, and industrial drum packaging—sharp informational layouts, crisp micro-borders, and high-visibility safety accents that command immediate action across both high-volume public quotation catalogs and demanding back-office ERP workflows.

## Colors

The palette is engineered around heavy maritime and heavy-machinery environments:

- **Primary (`#0F2744` / Deep Industrial Navy):** Anchors headers, primary brand structures, key structural navigation, and foundational typography. Supported by deep obsidian navy (`#0A192F`) for persistent navigation bars and admin sidebars.
- **Secondary (`#E05638` / Safety Amber Orange):** A high-visibility hazard/action accent reserved strictly for high-conversion quotation prompts ("Request Quotation", "Submit RFQ", "Download Batch TDS"), pending approval badges, and critical warning alerts.
- **Tertiary (`#2563EB` / Technical Signal Blue):** Represents active operational states, informational tabs, secondary links, and verified technical compliance badges.
- **Neutral (`#64748B` / Slate Charcoal):** Governs secondary metadata, table borders, and structural framing. Backgrounds rest on clean industrial whites (`#FFFFFF`) with cool slate-tinted canvas backdrops (`#F8FAFC`, `#F1F5F9`) to eliminate eye fatigue during extensive inventory and ERP audit sessions.

## Typography

The typographic hierarchy balances mechanical authority with high-speed data parsing:

- **Headlines (Chivo):** A crisp, industrial grotesque sans-serif with muscular geometry and high impact. It conveys institutional weight in catalog showcases, section breaks, and product categories.
- **Body Copy (Inter):** Highly legible, neutral, and structurally flawless across micro-copy, multi-paragraph technical disclosures, and chemical handling warnings.
- **Technical Labels & Data Points (Space Grotesk):** Applied systematically to part numbers, NATO stock numbers (NSN), chemical batch codes, viscosity ratings, and tabular data metrics to evoke an engineered, specification-grade standard.

## Layout & Spacing

The layout is built on an adaptable 12-column grid designed for dense information architecture:

- **Public Catalog:** Uses a fixed-fluid container model with a maximum width of `1320px` to maintain structured alignment across high-resolution displays while providing generous lateral padding on tablets and mobile screens.
- **Back-Office ERP / Console:** Switches to an edge-to-edge fluid dashboard grid with a persistent 260px collapsible command sidebar, 16px column gutters, and structured content wells.
- **Breakpoints:**
  - *Mobile (< 768px):* Single-column reflow, full-width quotation actions, sticky bottom sheet RFQ drawer.
  - *Tablet (768px – 1024px):* 2 to 3-column product matrix, side-by-side spec sheets.
  - *Desktop (> 1024px):* Full 12-column layouts; technical specs and quotation summary sidebars remain pinned on scroll.

## Elevation & Depth

Visual hierarchy avoids excessive drop shadows in favor of functional industrial delineation:

- **Crisp Structural Borders:** Surfaces utilize 1px solid borders (`#CBD5E1` in light mode, `#334155` in dark modules) to frame items precisely like technical datasheets.
- **Restrained Ambient Shadows:** Elevation is subtle, low-spread, and cool-toned. For example, interactive cards use `0 1px 3px rgba(15, 39, 68, 0.08), 0 4px 12px rgba(15, 39, 68, 0.04)`.
- **Active / Drag / Modal Elevation:** Floating quotation sheets, chemical hazard warnings, and RFQ dialogues lift using a high-contrast industrial shadow: `0 12px 32px -4px rgba(10, 25, 47, 0.22), 0 0 0 1px rgba(15, 39, 68, 0.08)`.
- **Tonal Inset Depth:** Data-table header rows and search/filter toolbars employ inset tone fills (`#F1F5F9`) with no shadow, keeping screen real estate distraction-free.

## Shapes

The design system enforces a **Soft (`1`)** shape language (subtle 4px / `0.25rem` baseline radius). This subtle corner rounding creates a dependable, engineered feel reminiscent of metal instrumentation plates, packaging labels, and industrial hardware.

- Standard buttons, form fields, and table headers feature `0.25rem` corners.
- Large interactive cards and modal dialogues use `rounded-lg` (`0.5rem`).
- Pills and circles are strictly forbidden for buttons or containers; only status indicators and numeric inventory counters use circular dots.

## Components

### Buttons & Quotation CTAs
- **Primary Safety CTA ("Request a Quotation", "Submit Order"):** Filled Safety Amber (`#E05638`) with stark white text, bold Chivo typography, and an icon right chevron. Hover shifts to `#C8462B`.
- **Secondary Industrial Action ("Download Technical Datasheet / SDS"):** Deep Navy (`#0F2744`) outline or solid fill with high-contrast white text.
- **Tertiary Utility ("Filter Results", "Export CSV"):** Ghost style with `#1E293B` text and `#E2E8F0` border.

### Badges & Technical Chips
- **Specification Badges:** Formatted in `Space Grotesk` uppercase. Neutral grey background (`#F1F5F9`) with charcoal borders (`#CBD5E1`).
- **Hazard & Compliance Badges:** High-contrast bordered chips (e.g., IMO-approved, Flammable, Marine Grade) featuring safety icon prefixes.

### Specification & Inventory Data Tables
- **Grid Density:** Compact row heights (`40px` for dense admin, `48px` for public spec sheets).
- **Header:** Background `#F8FAFC` with bold uppercase tracking, separated by a crisp 1px `#CBD5E1` border.
- **Zebra Striping:** Alternating white and `#FBFDFF` for rapid scanning across 20+ row matrices.

### Form Inputs & Search Fields
- Crisp `#CBD5E1` borders with a 2px `#0F2744` focus ring (or `#2563EB` signal focus).
- Integrated unit adornments (e.g., "Liters", "KG", "Pails", "Barrels") locked inside light slate right-hand container wells.

### Quotation Modal & RFQ Drawer
- Multi-step procurement modal with clean batch listing, delivery logistics input (Port/Facility ID), and instant dynamic PDF requisition preview.