# Figma design system (specification only)

**No Figma file has been created.** This is a build spec. Create the file in Figma, or ask for it to be built from this spec.

## Pages and frames
Home, Work, Case study, Brands, Services, Studio, Contact, 404. Each at 1440 (desktop), 768 (tablet), 390 (mobile).

## Variables
- Colour: bg `#0c0a12`, bg-2 `#13101c`, ink `#f3efe8`, muted `#a29cb4`, line `rgba(255,255,255,.13)`, violet `#5a508f`, lilac `#b4a9ee`, paper `#f4f5f6`, paper-ink `#151515`.
- Type: Cormorant Garamond (display, 300/400, italic for emphasis) and Jost (body 300/400). H1 clamp 46–128px, H2 34–68, H3 28–46, body 17/1.7, eyebrow 12px / .32em / uppercase.
- Spacing: 4-pt base; section spacing 80–180px; page gutter 20–72px. Grid: 12 columns, 1360px max.
- Radius: 0 for images, 0 for buttons (square). Motion: 400–1100ms, ease `cubic-bezier(.2,.7,.2,1)`.

## Components (with states)
Nav (transparent / solid / mobile menu open), Button (primary, ghost; hover, focus, disabled), AudienceSwitch (business / individual), Hero, FeatureCard, WorkRow (hover preview), CaseHero, LogoPlate, GalleryTile, Lightbox, BrandCell (case study / logo only; paper theme), ServiceRow, ProcessStep, FaqItem (open/closed), ContactStrip, EnquiryForm (default, focus, error, copied, opened-in-WhatsApp), BottomBar, FloatingWhatsApp.

## Prototype flows
1. Home → audience switch → CTA → Contact.
2. Work → filter → case study → next case study.
3. Gallery tile → lightbox → next / previous / close.
4. Contact: fill → validation errors → open WhatsApp / copy message.

## Canva (supplementary only)
Capability deck, Instagram posts (1080×1350), one-page studio profile. Fonts must be matched to what Canva offers.
