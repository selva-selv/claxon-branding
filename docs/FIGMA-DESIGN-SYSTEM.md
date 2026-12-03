# Figma design system (specification only)

**No Figma file has been created.** Creating one means uploading the brand images to a third-party account, so it was not done without a go-ahead. This file is the plan a Figma file (or a Figma-capable session) can be built from. Tokens, type, colour pairs and component rules live in `CLAXON-DESIGN-SYSTEM.md`; the built site is the source of truth.

## Frames

| Page | Desktop 1440 | Tablet 768 | Mobile 390 |
|---|---|---|---|
| Home (hero, ticker, selected work, services, process, brands, studio intro, call to action, footer) | yes | yes | yes |
| Work (filters, grid, hover state) | yes | yes | yes |
| Case study (hero in brand colour, overview and identity, gallery, final presentation, related, previous/next) | yes ×3 (a dark stage, a light stage, the Cow Nest logo card) | yes | yes |
| Brands (filters, wall, filtered state with 2 results) | yes | yes | yes |
| Services (chapters, "Seen in", business and individual order) | yes | yes | yes |
| Studio (about, philosophy, process, FAQ open and closed) | yes | yes | yes |
| Contact (empty, errors, filled, success, error) | yes | yes | yes |
| 404 | yes | | yes |
| Mobile menu open, lightbox open, mobile contact bar | | | yes |

Grid: 12 columns, max 1440, gutter 20 to 80 (scales with width), 16 px column gap.

## Variables

- **Primitives:** the colours and spacing scale in `CLAXON-DESIGN-SYSTEM.md`.
- **Semantic collection with modes** `Ink`, `Paper`, `Violet`, `Brand`: `surface`, `text`, `text-muted`, `line`, `accent`. In `Brand` mode the values are the case study's stage, ink and accent (14 variants listed in the design system).
- **Type styles:** Display, H2, H3, Lead, Body, Eyebrow, Caption (Instrument Serif italic), Button.
- **Motion tokens:** ease `cubic-bezier(.2,.7,.2,1)`; durations 300 ms (hover), 900 to 1150 ms (reveal), 1200 ms (image scale).

## Components and states

Header (top, solid, hidden, mobile open) · Button (solid, ghost, on-violet; default, hover, focus, disabled) · AudienceSwitch (business, individual) · HeroFrames · Stat · Ticker · ProjectCard (large, small, half, third; hover) · WorkCard (default, hover preview) · FilterBar (default, pressed, with counts) · ServiceRow · ServiceChapter · ProcessStep · LogoCell (case study, logo only, hover) · IdentityBlock (logo plate, swatch, facts) · GalleryTile (with caption) · FinalPresentation · FaqItem (closed, open) · ContactMethod (with copy button, copied) · FormField (default, focus, error) · FormStatus (info, success, error) · CtaBand · Footer · MobileBar · FloatingWhatsApp · Lightbox (open, caption, first/last image).

Auto-layout notes: cards are vertical stacks (media, then meta); the filter bar and tag lists wrap; the wall is a grid with a hairline border on each cell; chapters are two columns that stack under 1000 px.

## Prototype flows (the six requested)

1. **Homepage navigation:** header links to every page; hero frames to their case studies; "All case studies".
2. **Business / individual:** the switch changes the hero line, the two call-to-action labels, the service order and the WhatsApp message.
3. **Portfolio filtering:** filter chips on Work and Brands, live status line, empty-safe.
4. **Project detail navigation:** Work card, case study, related project, previous and next.
5. **Lightbox:** gallery tile, open, next and previous, close, focus returns.
6. **Contact enquiry journey:** empty submit shows errors, valid input enables "Open WhatsApp with this message" and "Copy message", "Send through the site" shows success or an honest error.

## Canva (supplementary, not a substitute for the site)

Capability presentation, Instagram portfolio posts (1080×1350), a one-page studio profile and a brand-identity presentation, using the colours and the two fonts above. Canva's font list differs: check that Bricolage Grotesque and Instrument Serif exist there before relying on them.
