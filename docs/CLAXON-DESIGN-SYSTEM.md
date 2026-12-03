# Claxon Branding design system

## Concept

The tagline is the brief: **where creativity meets market impact.** The interface says it twice.

- *Creativity* is expressive: a serif italic for the emphasised word of every headline, large real images, one violet shape behind the hero.
- *Market impact* is structured: a strict 12-column grid, bold grotesk headlines, hard hairline rules, counted facts.
- They meet in violet, the colour of the Claxon wordmark.

Rhythm of every page: **ink → paper → ink → paper → violet → ink.** Dark sections hold the work, paper sections hold reading and logos, the violet band carries the call to action. The brands carry the colour: each case study is painted in that brand's own colour.

## Colour

| Token | Hex | Use | Contrast (checked in `npm test`) |
|---|---|---|---|
| `--ink` | `#0b0a0f` | page background, hero, footer | text `#f3f0ea` on it 17.3:1 |
| `--night` | `#14121c` | image placeholders | |
| `--paper` | `#f5f2ed` | reading sections | ink on paper 17.7:1 |
| `--paper-2` | `#ece7de` | logo wall, FAQ | ink on paper-2 16.0:1 |
| `--violet` | `#7546d8` | buttons, ticker, call-to-action band, filters (pressed) | white on violet 5.8:1; violet on paper 5.2:1; violet on ink 3.4:1, so never body text on ink |
| `--violet-deep` | `#5a508f` | the colour sampled from the logo (wordmark asset) | |
| `--lavender` | `#bba5f4` | italic accents and links on ink | 9.2:1 on ink |
| `--grey` / `--mute-ink` | `#a5a5a5` | secondary text on ink | 8.0:1 |
| `--mute-paper` | `#5d5a66` | secondary text on paper | 6.0:1 on paper, 5.5:1 on paper-2 |

The violet is the brief's `#7546D8`. The logo itself samples as `#5a508f`; both are kept (the wordmark file keeps its own colour).

### Case-study colours (each page: `--b-stage`, `--b-ink`, `--b-accent`)

Picked from the artwork (approximate). Every stage/ink pair passes 4.5:1 and every accent 3:1 (the accent is only used on large type); the test fails if one drifts.

| Brand | Stage | Ink | Accent | Text / accent contrast | Logo drawn |
|---|---|---|---|---|---|
| Dear Kozhii | `#D31A20` | `#FFFFFF` | `#FFFFFF` | 5.3 / 5.3 | white |
| Cam-brush | `#343537` | `#EEEAE7` | `#D7D1CE` | 10.3 / 8.1 | white |
| SANFX | `#151515` | `#F4F6E8` | `#D1E23F` | 16.7 / 12.7 | white |
| Eat,and Happy | `#19392E` | `#ECD5AE` | `#ECD5AE` | 8.8 / 8.8 | white |
| Hiyara Foods | `#0D0D0D` | `#F2E9D6` | `#C28E20` | 16.1 / 6.6 | white |
| Cow Nest | `#115740` | `#FBF8E7` | `#FBF8E7` | 8.0 / 8.0 | logo card |
| Unique Framezz | `#202C40` | `#EAF0F5` | `#7FB0CE` | 12.2 / 6.0 | white |
| Jayaram Caterers | `#6C222B` | `#F5E9D2` | `#C5A15C` | 9.2 / 4.5 | white |
| Dabba Daily Kitchen | `#334C2E` | `#FFFCE9` | `#FFFCE9` | 9.2 / 9.2 | white |
| FDA Fine Dine Academy | `#254543` | `#F3F0E4` | `#C1A652` | 9.1 / 4.4 | white |
| Basil Town | `#839377` | `#141A12` | `#141A12` | 5.4 / 5.4 | black, dark header |
| Cibo Craft Academy | `#2C2C2C` | `#EDE7DF` | `#A58368` | 11.4 / 4.0 | white |
| Trove | `#2B2B2B` | `#FFFFFF` | `#FFFFFF` | 14.2 / 14.2 | white |
| Ashwanth Home Foods | `#0B4654` | `#F4EFD8` | `#C2A33A` | 9.0 / 4.3 | white |

## Typography

| Role | Font | Where |
|---|---|---|
| Display and UI | **Bricolage Grotesque** (variable, 300 to 800, optical size) | headlines 650 to 700 with tight tracking, body 400 |
| Accent | **Instrument Serif** (regular and italic) | the italic word in each headline, taglines, step numerals, captions |

Loaded from Google Fonts with `display=swap` (the only external host the CSP allows). Both have system fallbacks.

| Style | Size | Notes |
|---|---|---|
| Display (H1) | `clamp(46px, 7.4vw, 118px)`, 700, line 0.95, tracking −0.045em | one per page; words rise out of a mask |
| H2 | `clamp(34px, 5.4vw, 84px)`, 650 | |
| H3 | `clamp(28px, 3.4vw, 52px)`, 650 | |
| Lead | `clamp(18px, 1.7vw, 24px)`, line 1.5 | max 46 characters per line |
| Body | 17px, line 1.65 | |
| Eyebrow | 14px, 500, with a small violet dot | sentence case, never all caps |

Rules: no all-caps labels, no monospace, numerals only where order is real (the four process steps, the case-study index on the Work page).

## Layout and spacing

12-column grid, max width 1440, gutter `clamp(20px, 5vw, 80px)` (never under 20px, plus the phone's safe-area inset). Section spacing `clamp(80px, 11vw, 170px)`. Images have square corners; cards have no shadows and no fill; structure is made with 1px rules. Breakpoints: 1000px (two-column layouts stack), 860px (full-screen menu, bottom contact bar), 560px.

## Components

Header (transparent over the top, solid after scrolling, hides on scroll down) · full-screen mobile menu · button (solid, ghost, on-violet) · audience switch · hero composition (three framed projects, parallax on desktop) · stats strip · ticker · project card (large, small, half, third) · work card with hover preview and tags · filter bar (counts, `aria-pressed`, live status) · service row · service chapter with "Seen in" evidence · process steps · logo wall cell (case study / logo only) · case-study hero, identity block (logo plate, swatches that copy, facts), gallery with captions, final presentation, related, previous/next · FAQ (`details`) · contact methods with copy buttons · enquiry form (validation, success and error states) · call-to-action band · footer with wordmark · mobile contact bar · floating WhatsApp button · lightbox.

## Images

- Every image: responsive WebP (640, 1200 and 1920 px where the source allows, never upscaled), explicit `width` and `height`, `srcset` and `sizes`, lazy loading below the fold, the first screen eager with `fetchpriority="high"`, an average-colour placeholder behind each image.
- Cards crop to fixed ratios (4:3, 4:5, 5:4); gallery images keep their natural ratio, two columns, with one full-width image now and then.
- Logos are transparent WebP: drawn black on paper, white on dark, or as the original card where the sheet logo disagrees with the artwork (Cow Nest).
- Alt text and caption are the same plain description. Every gallery carries the line "Signs, packs and scenes are design mockups."
- Share image 1200×630 per case study and one for the site.

## Motion

Slow, sparing, easing `cubic-bezier(.2,.7,.2,1)`. Headline words rise from a mask (1 s, 55 ms stagger); sections and images reveal once on scroll (0.9 to 1.15 s); project images scale to 1.05 on hover (1.2 s); the ticker drifts and pauses on hover; pages crossfade with the View Transitions API where supported; filters fade between states. No custom cursor, no scroll-jacking, no motion library. With `prefers-reduced-motion` everything is visible and still. Without JavaScript the page is complete (reveals are only hidden when the `js` flag is set).

## Voice and content rules

Plain, warm, specific. Site-wide copy is neutral third person; the About, process, contact and FAQ text keep the owner's own first-person wording. Nothing is invented: no client results, testimonials, awards, social links or services that are not confirmed. Each of these is a data flag, hidden until real content exists: `TESTIMONIALS`, `SOCIALS`, `STORY` (per-project challenge and approach) and `confirmed` on a service.

Call-to-action wording: businesses "Build Your Brand" and "Book a Brand Consultation"; individuals "Start Your Brand" and "Chat on WhatsApp".
