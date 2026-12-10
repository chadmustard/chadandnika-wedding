# DESIGN.md — Chad & Veronika Wedding Website (11 · 11 · 27)

Design system, typography, color tokens, and layout specifications for the **November 11, 2027** Save the Date site and wedding repository.

---

## 1. Concept & Event Details

- **Couple**: Chad & Veronika
- **Date**: November 11, 2027 (`11 · 11 · 27`)
- **Destination**: Cabo San Lucas, Baja California Sur, Mexico (`22.8905° N · 109.9167° W`)
- **Hero Philosophy**: Minimal, atmospheric typographic lockup focused strictly on **"Save the Date"** and **`11 · 11 · 27`**, paired with a subtle animated North America / Baja California coastline outline and breathing beacon at Land's End.

---

## 2. Typography (Figma Pairing 21: Parisienne + Spectral)

Chosen for classic, romantic script flourish paired with crisp, legible serif clarity.

- **Display / Date Lockup**: **Parisienne**
  - Weight: `400` (Regular)
  - Style: Romantic cursive handwriting script
  - CSS Stack: `"Parisienne", Georgia, cursive`
  - Usage: Hero date numbers (`11 · 11 · 27`), section headings, couple monogram accents
- **Body / Kicker / UI Copy**: **Spectral**
  - Weights: `300` (Light), `400` (Regular), `500` (Medium), plus italic `300`/`400`
  - CSS Stack: `"Spectral", Georgia, serif`
  - Usage: `SAVE THE DATE` kicker (`letter-spacing: 0.34em`), coordinates, body text, schedule & travel pages

### Loading the Fonts

In this repo, load fonts with `next/font/google` (self-hosted, no request to Google at runtime), as `src/app/save-the-date/page.tsx` does:

```ts
import { Parisienne, Spectral } from 'next/font/google';

const parisienne = Parisienne({ subsets: ['latin'], weight: '400', variable: '--font-parisienne', display: 'swap' });
const spectral = Spectral({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-spectral',
  display: 'swap',
});
```

The standalone reference file (`docs/design/save-the-date-11-11-27.html`) loads the same families from Google Fonts:

```html
<link
  href="https://fonts.googleapis.com/css2?family=Parisienne&family=Spectral:ital,wght@0,300;0,400;0,500;1,300;1,400&display=swap"
  rel="stylesheet"
/>
```

### Typographic Rules

- **Numeric Consistency**: Always apply `font-variant-numeric: tabular-nums` on the date lockup and coordinates.
- **No Wrapping on Desktop**: The horizontal date track (`11 · 11 · 27`) dynamically scales via a window `resize` listener and `document.fonts.ready` (`fitDateTrack`) so it never wraps onto two lines.
- **Vertical Stacking on Mobile**: Below `640px` or in portrait orientation, the interpunct dots (`·`) are hidden and `11`, `11`, `27` stack cleanly onto three lines.

---

## 3. Color System

### Active Export Configuration

- **Selected Palette**: **Ominous Obsidian** (`ominous-obsidian`)
- **Background Mode**: Solid Flat (`#0C0D10`)
- **Map Coastline Graphic**: Enabled
- **Background Motion**: The map holds still (no drift, tilt sway or pointer parallax). Only the coastline dashes flow, the particles drift and shimmer, and the Cabo beacon pulses.
- **Outline Subtlety (Veil)**: `48%` (the reference's `.vignette` layer is not rendered, so this has no effect)
- **Show "Save the Date" Kicker**: Yes
- **Show Coordinates (`22.8905° N · 109.9167° W`)**: No

### Ready-to-Use CSS Tokens (Active Palette: Ominous Obsidian)

```css
:root {
  --color-bg-page: #070708;
  --color-bg-solid: #0C0D10;
  --color-bg-surface: #101114;
  --color-radial-center: #16171B;
  --color-radial-outer: #050506;
  --color-glow-a: rgba(196, 160, 92, 0.14);
  --color-glow-b: rgba(72, 82, 94, 0.16);
  --color-text-primary: #F7F1E4;
  --color-text-accent: #D4B370;
  --color-text-kicker: rgba(228, 214, 184, 0.88);
  --coast-primary-rgb: 242, 234, 216;
  --coast-secondary-rgb: 204, 168, 98;
  --coast-warm-echo-rgb: 214, 176, 102;
  --font-display: "Parisienne", Georgia, cursive;
  --font-body: "Spectral", Georgia, serif;
}
```

### Curated Theme Reference

| Theme | Page Base | Solid Flat | Radial Gradient | Primary Text | Accent / Dots |
| --- | --- | --- | --- | --- | --- |
| Royal Blue | `#08163E` | `#1238A3` | `#1847B8` → `#071336` | `#FFFFFF` | `#C9DCFF` |
| Electric Blue | `#2733CC` | `#3D4BFF` | `#4E5CFF` → `#2A36D1` | `#FFFFFF` | `#D6DCFF` |
| Cobalt Ocean | `#061834` | `#0E438C` | `#124D9E` → `#05142C` | `#FFFFFF` | `#BAE0FF` |
| Sapphire & Gold | `#060F2E` | `#0E2466` | `#173688` → `#050C26` | `#FFF9EC` | `#E4C47E` |
| Deep Adriatic | `#051A24` | `#0B465C` | `#0F526B` → `#041620` | `#FFFFFF` | `#B4E8EF` |
| Ominous Obsidian *(Active)* | `#070708` | `#0C0D10` | `#16171B` → `#050506` | `#F7F1E4` | `#D4B370` |

---

## 4. Responsive Layout & Framing

### Desktop / Landscape
- **Date Lockup**: Centered horizontally (`11 · 11 · 27`) with `Save the Date` centered above.
- **Coastline Framing**: Full seamless North America coastline (Pacific coast extending north through California/Oregon/Washington/BC/Alaska, Baja Peninsula, mainland Sonora/Sinaloa coast, and Gulf/Atlantic coastline) tilted `-0.21 rad`. No artificial northern border cutoff.

### Mobile / Portrait (`max-width: 639px` or `orientation: portrait`)

The text layout switches on that media query. The canvas switches its framing when the viewport is taller than it is wide, so a short landscape window under 640px gets the stacked date with the desktop coastline (same as the reference).

- **"Save the Date" Kicker**: Horizontally centered across the viewport. Lifted most of the way from its natural spot above the centered date toward the top of the screen (`translateY`, `- 31vh` in the formula), so it sits on the green land above the coast once the map is revealed.
- **Date Numbers**: Left-aligned and stacked vertically across three lines (`11` / `11` / `27`), `line-height: 0.94`, `clamp(4.6rem, 23vw, 7.2rem)`. Dropped to the bottom of the visible screen (`translateY`, measured with `svh` so it clears mobile browser toolbars) so the gap under `27` matches the visible gap to the left of the numbers (about 42px on a 375px-wide phone).
- **Coastline Framing**: Zoomed tightly onto the Baja California Peninsula and Sea of Cortez, connecting seamlessly at the Colorado River Delta and continuing down the mainland coast off the right edge.
- **Cabo Beacon Placement**: Pinned to `(74% width, 72% of the visible height)` in the lower right-hand corner. The height is measured with `svh`, so the beacon and its *Cabo San Lucas* label clear mobile browser toolbars (iPhone Chrome's bottom bar), and the pinging location stays clearly visible opposite the left-aligned date.

### Scratch-to-Reveal Map

Guests can scratch the dark page away to see where the dots and lines are: a painted map of Baja California under the coastline.

- **What's underneath**: night-blue ocean (`#0A2433` → `#0E3446`) with lighter teal shallows along the coast, muted sage-to-sand land (`#3C4A33` → `#6B6040`) and one label: **CABO SAN LUCAS** / *Baja California Sur* beside the beacon. All drawn on the canvas in the coastline's coordinates (`revealMap.ts`), so it moves with the outline and needs no image files.
- **Scratching**: finger or pen while pressed; a mouse just by moving over the page (only on devices with a real mouse). The brush is about a fingertip wide (`19–36px` radius). Nothing fades in on its own: guests uncover the whole map by scratching.
- **Legibility**: the coastline, beacon and lettering stay on top. Once the hint plays or the guest scratches, "Save the Date" and the date get a soft dark text shadow.
- **Hint**: about **2.6s** after load, a cream outline hand swipes across the upper coast (`30%` down on mobile, `22%` on desktop), scratching a strip of sea and land, and *Scratch to reveal* (Spectral italic) appears under it, breathing softly until the guest scratches. With reduced motion, the strip and caption appear without the swipe.
- **Canvas sizing**: the canvas is sized to the stage's own box (`100vh`), not `window.innerHeight`. On iPhone Chrome, `100vh` is taller than `innerHeight`, and a window-sized canvas gets stretched, so the hint strip, scratches and Cabo land below the page's own elements.
- **Touch**: the stage sets `touch-action: none` and disables text selection, so dragging scratches instead of scrolling.

---

## 5. Motion & Accessibility

- **Reduced Motion**: Respects `@media (prefers-reduced-motion: reduce)` and `window.matchMedia('(prefers-reduced-motion: reduce)')`, disabling rise-in animations, the flowing coastline dashes, particle drift and shimmer, and the beacon pulse.
- **Scratch-off**: decorative only. The hint hand and caption are `aria-hidden`; nothing in the map is needed to read the date.
- **Screen Readers**: The hero `<h1>` carries `aria-label="November 11, 2027 — 11 11 27"`, while decorative `·` separators and the `<canvas>` layer are hidden from assistive technology.

---

## 6. Messaging & RCS Brand Asset Specs

- **Minimal RCS Monogram**: `C & V` in **Parisienne** centered on a dark midnight navy (`#071422`) or matching Royal Blue ground.
- **Recommended Export Specs**: `1024 × 1024 px` square PNG/SVG with centered circular safe-zone padding so carrier messaging apps crop cleanly to a circle.
- **Link Preview (iMessage, Open Graph)**: Title is just `Save the Date`, description `Chad & Veronika`. Never put the date or the place in a preview: guests open the page to find out. The share image is `public/og-save-the-date.png` (1200 × 630): `Save the Date` kicker in Spectral, a thin gold rule, and `Chad & Veronika` in Parisienne on the obsidian ground. No date, no map, no beacon. It is the one public image the save-the-date middleware lets through.

---

## 7. Where This Lives in the Repo

- **Source of truth**: this file, plus the standalone reference design at [`docs/design/save-the-date-11-11-27.html`](./docs/design/save-the-date-11-11-27.html). Open it in a browser to see the intended result.
- **Save-the-date page**: `src/app/save-the-date/page.tsx` (fonts, metadata), `src/app/save-the-date/save-the-date.css` (styles), `src/components/save-the-date/SaveTheDate.tsx` (markup, canvas animation and scratch-off), `src/components/save-the-date/revealMap.ts` (the hidden map) and `src/components/save-the-date/coastline.ts` (coastline points). The port matches the reference design element for element; change both together.
- **Gate**: `SAVE_THE_DATE_MODE` (see `src/lib/flags.ts`) is **on by default**. While it is on, middleware shows this page at every page URL and nothing else on the site is reachable. Only `SAVE_THE_DATE_MODE=false` turns it off. After that, the page stays public at `/save-the-date` so it can still be shared.
- **Intentional differences from the reference**: a `theme-color` / `color-scheme: dark` meta tag to tint mobile browser bars, and `aria-hidden` on the canvas.
- **The rest of the site** (gate, event pages, RSVP, Travel, Registry, Schedule, History) shares **Parisienne + Spectral** and the **Ominous Obsidian** tokens:
  - Fonts load once in `src/lib/fonts.ts` (used by the root layout and this page). Tailwind's `font-display` is Parisienne and `font-sans` is Spectral.
  - Colors are Tailwind's `ob-*` palette (`tailwind.config.cjs`), mirroring the tokens above: `ob-bg` ground, `ob-surface` / `ob-raised` panels, `ob-ink` text, `ob-kicker`, `ob-muted`, `ob-gold` accent.
  - Section headings use `SectionHeading` (`src/components/ui`): a spaced Spectral kicker (`.kicker`), a Parisienne title and a thin gold flourish (`.flourish`). Sections alternate `ob-bg` / `ob-surface`.
  - Buttons: `.btn-solid` (gold fill) for the one main action, `.btn-gold` (gold outline) for the rest. Both in `globals.css`.
  - Parisienne is never tracked tight or set in synthetic italic; use it at `text-3xl` and up.
