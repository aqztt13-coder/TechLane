---
name: "AQUALANE — Athletic & Swimwear Mobile Commerce"
description: "Clean, airy iOS-inspired mobile e-commerce design system with Royal Blue, pure white cards, soft slate surfaces, and vibrant yellow accents on an 8pt grid."
---

## Overview

AQUALANE is a modern athletic and swimwear mobile commerce experience built for swimmers, triathletes, and active lifestyle shoppers. The visual direction pairs a crisp, airy light-mode canvas with high-contrast Royal Blue actions and energetic yellow highlights—evoking sunlit poolside clarity, hydrodynamic precision, and effortless shopping speed.

The interface follows iOS Human Interface Guidelines and a strict 8pt grid system: generous whitespace, soft elevation shadows, rounded pill controls, and clean product-first photography on neutral studio backgrounds.

## Colors

The palette anchors on **Royal Blue** (`#2563EB`) for primary actions, active states, price badges, and the sticky checkout bar, set against a **Soft Slate** (`#F5F7FA`) app background and **Pure White** (`#FFFFFF`) elevated product cards. **Vibrant Yellow** (`#FACC15`) is reserved for high-visibility promotional CTAs and star ratings.

- **Primary (`#2563EB`):** Active category chips, price badges, primary "Add to Cart" / "Express Checkout" buttons, and sticky cart bar. Paired with `#FFFFFF` (`on-primary`) for crisp 4.5:1+ contrast.
- **Accent (`#FACC15`):** Promotional CTA pills ("Shop Now") and 5-star review icons, always paired with deep dark text (`#231B00`, `on-accent`) or used as a graphical icon fill.
- **Surface Hierarchy:** Soft slate `#F5F7FA` (`surface`) forms the airy page canvas; pure white `#FFFFFF` (`surface-container-lowest`) lifts product cards, top bars, and bottom sheets; cool light gray `#EFF1F4` (`surface-container-low`) frames studio product photography.

```yaml
colors:
  royal-blue: "#2563EB"
  royal-blue-deep: "#003EA8"
  vibrant-yellow: "#FACC15"
  on-accent: "#231B00"
  soft-slate: "#F5F7FA"
  pure-white: "#FFFFFF"
  primary: "#2563EB"
  on-primary: "#FFFFFF"
  primary-container: "#DBE1FF"
  on-primary-container: "#00174B"
  secondary: "#31447B"
  on-secondary: "#FFFFFF"
  accent: "#FACC15"
  surface: "#F5F7FA"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#EFF1F4"
  surface-container: "#E0E3E6"
  on-surface: "#191C1E"
  on-surface-variant: "#5B5F61"
  outline: "#C4C7CA"
  outline-variant: "#E0E3E6"
  error: "#DE3730"
  on-error: "#070707"
  success: "#16A34A"
  on-success: "#272727"
```

## Typography

AQUALANE pairs **Alatsi** for bold, geometric athletic headlines with **Instrument Sans** for clean, legible iOS-style UI labels, product titles, and body copy, plus **Red Hat Mono** for tabular SKU, promo code, and numeric precision.

```yaml
typography:
  display-lg:
    fontFamily: "Alatsi"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alatsi"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alatsi"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alatsi"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The mobile experience is designed for a **390px iOS viewport** using a fluid single-column container with **16px horizontal page margins** and **12px–16px gutters** in 2-column product grids. All spacing strictly adheres to an **8pt grid system** (with a 4px half-step for micro-alignments such as icon-to-label gaps and badge offsets).

- Floating bottom navigation and sticky checkout bars sit with `16px` horizontal inset and `16px` bottom safe-area clearance, with `96px` bottom scroll padding on main content so no card is ever obscured.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 24px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy is achieved through **tonal surface contrast** (pure white `#FFFFFF` cards over `#F5F7FA` soft slate canvas) paired with **soft, diffused ambient shadows** (`0 4px 16px rgba(25, 28, 30, 0.06)` for cards, `0 8px 24px rgba(37, 99, 235, 0.22)` for floating royal blue action bars, and `0 10px 30px rgba(25, 28, 30, 0.10)` for the floating bottom navigation pill). Hairline borders (`outline-variant`) are used sparingly on unselected filter pills and input fields—never combined with heavy shadows.

## Shapes

The shape language is friendly, athletic, and unmistakably iOS-modern:

- **Cards & Promo Banners:** `20px` (`xl`) to `24px` (`2xl`) outer corner radius, with inner image boxes stepped down to `16px` (`lg`).
- **Inputs & Filter Buttons:** `12px` (`md`) to `16px` (`lg`) for square filter icon buttons and text inputs.
- **Chips, Badges, Steppers & Floating Bars:** Full pill (`9999px`) for category chips, price tags, size pills, and floating bottom navigation.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and immediate, matching iOS spring responsiveness. Interactive taps (chips, size pills, heart favorites, quantity steppers) transition color and scale within `120ms`. Sheet entrances (slide-up cart) decelerate smoothly over `260ms`. Nothing loops or animates layout properties.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Energetic, concise, and performance-focused. Short scannable labels, zero fluff.
- **Capitalization:** Title Case for navigation, category chips, and primary CTAs ("Shop Now", "Add to Cart", "View your cart"); Sentence case for greetings and review quotes.
- **Numbers & Currency:** Tabular numerals (`tabular-nums`) for all prices (`$135.00`), stock counts (`15 Stocks Left`), ratings (`4.5`), and item counters (`3x`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
