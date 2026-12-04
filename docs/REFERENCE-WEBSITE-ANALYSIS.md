# Reference Website Analysis: Raga Designers and Studio Sorted

Prepared for the Claxon Branding website redesign. Live inspection carried out on 3 December 2026.

**Re-checked 3 December 2026, later the same day**, when the hosting brief changed to GitHub Pages. Both sites
still respond with HTTP 200 (Raga 168 KB, Studio Sorted 75 KB). Spot checks against the live HTML match what is
recorded below: Raga loads Inter and Poppins from Google Fonts, carries two forms and ten direct contact links,
and points at `portfolio.ragadesigners.com`; Studio Sorted is a Webflow site whose work tiles are rendered by
script rather than present in the HTML. No new browser session was run, so nothing below has been changed or
added — the findings are the original ones.

**How to read this document.** Everything below comes from looking at the two live sites and measuring them in a browser. Where I did not observe something, it says not inspected. Anything a site says about itself (client counts, growth figures, awards, press, partnerships) is marked as their claim, unverified. All wording is mine; the only direct quotation in the whole file is one short headline in section 3.

**At a glance**

- Raga's campaign page is a conversion engine: five contact asks on the first screen, eight near-identical service cards, headline numbers that disagree with each other, and a portfolio where every card opens a lead form (the form is a prompt, not a lock: the portfolio's own address loads without it).
- Studio Sorted sells on the work itself: large art-directed images, one typeface, flat colour fields, almost no motion, and a case study (the one I opened) written as a long narrative with no statistics.
- The most transferable ideas: image-first portfolio with three-line captions, story-shaped case studies, a single-colour wall of the studio's own logos, project-colour panels, and a persistent WhatsApp action that carries context.
- The patterns to avoid: shaking or pulsing buttons, fear-based copy, unverifiable statistics, dead links, a gated portfolio, and floating items that cover text on phones.

---

## 1. Method and limitations

### 1.1 Pages inspected

| Site | Pages opened | Widths used |
|---|---|---|
| Raga campaign page | ragadesigners.com/campaign/index.php, scrolled top to bottom | 1440 and 390 (frames, see 1.3); timing at the real 1512 viewport |
| Raga portfolio site | portfolio.ragadesigners.com, opened directly from the address in the campaign page's own full-portfolio link; six areas glimpsed (hero, work list, websites feature, case-study list, contact block, footer) and one case-study overlay opened | 1512 only |
| Studio Sorted home | studiosorted.com, scrolled top to bottom | 1440 and 390 (frames); timing at 1512 |
| Studio Sorted project page | /work/fervor, sampled about every 3,000 to 6,000 px of a 35,171 px page; at 390 only the first 2,600 px | 1512 (real) and 390 (frame, top only) |
| Studio Sorted contact page | /contact, read and form fields listed (nothing typed) | 1512 |
| Studio Sorted second project | /work/smash-guys, watched only while it loaded after a tile click, to see whether a page transition exists | 1512 |

### 1.2 Tools and procedure

- Claude in Chrome (browser extension) driving desktop Chrome on macOS, display pixel ratio 2. A new tab was opened for the work and closed afterwards.
- Read-only scripts run in the page: computed styles for headings, body text, navigation and buttons; fonts from the browser's font registry; custom properties declared on the root element; presence of animation or scroll libraries (about 70 well-known global names checked, plus the hostnames of all script files); counts of images, alt text and lazy loading; the Performance API for timing and sizes; and the sites' own CSS rules for hover, animation and breakpoints.
- Studio Sorted is a Webflow site. Its interaction definitions were read from Webflow's runtime object to count event types (hover, scroll direction, click). Counts only.
- HEAD requests (headers only, no file bodies downloaded): one to Raga's own page address to read server, caching and framing headers, and 105 to Studio Sorted's asset CDN to read Content-Length, because the browser hides the size of those cross-origin files from the page.
- The network-requests tool lists address, method and status only. It was used once on Studio Sorted to see which font files and hosts load.
- Screenshots were looked at and not kept. None were saved into the repository. (The browser tool keeps its own temporary copies outside the project.)

### 1.3 Widths: what was real and what was emulated

- The browser window could not be resized. The resize tool reported success for 1440 by 900 and for 1000 by 700, but the page's inner width stayed at 1512 px (height 861) every time, which I verified by script. At the end I asked for 1512 by 861, the size the window had at the start.
- To cover the required 1440 px and 390 px widths I loaded each page in a same-origin frame of exactly that width inside the tab and walked the page through the frame. CSS media queries, viewport units and layout respond to the frame width as they would to a window, and scripts could read computed styles inside it.
- This is an emulation, not a phone. There was no touch input and no mobile user agent, the pixel ratio stayed at 2, and 100vh equals the frame height (861 or 844). Anything a server sends only to phones was not seen; Raga's server does send a vary-by-user-agent header, so a phone-specific variant is possible (not inspected).
- Raga's stylesheet has no breakpoint between 1440 and 1512 px (its largest is 1400), and heading sizes measured identical at both widths. Studio Sorted scales type with viewport width (its H1 is 50.4 px at 1440 and 52.9 px at 1512), so its values are quoted at the width measured.
- Timing and Studio Sorted's case-study desktop view used the real 1512 px viewport. Tablet widths were not inspected.

### 1.4 How to read the speed and weight figures

- Every timing is one measurement from one connection on one machine. None of it is a benchmark.
- Raga's first load recorded a first and largest paint of 4.54 s, but the load event had already fired at 0.32 s and the tab had just been opened in the background, so I treat that paint figure as an artefact and do not use it. The figures reported for Raga come from a second load (tab visible from time zero, most files served from cache). Studio Sorted's figures come from a first load. The two sets are therefore not comparable.
- Sizes: for Raga the Performance API reports encoded body size for same-origin files even when they came from cache, so those figures are used. For Studio Sorted the files are cross-origin, so the browser reports zero; sizes come from Content-Length headers. Third-party script weights, and Studio Sorted's own JavaScript and CSS sizes, were not available.
- Sizes are given in binary units (1 MB is 1,024 KB). Counts of images and requests were taken at the moment stated and can differ by a few between loads.

### 1.5 Rules followed

- Read-only. No form was submitted or typed into, no personal data was entered, nothing was downloaded, no video was played, and no call, WhatsApp, e-mail or booking link was clicked.
- Clicks that were made were limited to interface controls: portfolio filter tabs, the FAQ accordion, hamburger menus, opening and closing Raga's portfolio modal (from its link and from a card), one service link (it only jumped to the top of the page), one case-study card on Raga's sibling portfolio site, and one project tile on Studio Sorted.
- No cookie or consent banner appeared on any page opened, so there was nothing to decline.
- This file is the only file written.

### 1.6 Not inspected (consolidated)

- Both sites: tablet widths; real phones and touch gestures; keyboard and screen-reader use; any automated accessibility, SEO or performance audit; third-party script weights; what happens after a form is submitted (thank-you page, auto-reply, follow-up); video playback; behaviour under different consent or cookie settings.
- Raga: the mobile view of the sibling portfolio site; most of that site's sections (only its hero, work area, websites feature, case-study list, contact block and footer were glimpsed, plus one case-study overlay); whether the start-your-journey button does anything beyond a bare hash link; the footer logo on desktop (it did not show in my capture; not investigated).
- Studio Sorted: the work listing, about, features, insights, careers and sorted-daily pages; site-search results; what the two floating stickers link to; the external booking page behind the main call-to-action; where the short hidden looping video appears (it was zero-sized at 1512 and I did not check other widths); the testimonial slider's timing; the second project page beyond its loading frame; the rest of the Fervor page at 390 px.

---

## 2. Reference A: Raga Designers

Address: https://ragadesigners.com/campaign/index.php. A sibling portfolio site (https://portfolio.ragadesigners.com/) was also opened because the campaign page's portfolio link points to it.

### 2.1 Snapshot

| Item | What I found |
|---|---|
| Page type | One long campaign landing page for a Chennai branding and digital-marketing agency (its title describes it as a premium branding and growth agency: their claim, unverified). About 10,240 px tall at 1440 and 1512, about 17,100 px at 390. |
| Stack | Server header says Apache; page address and form target are PHP-style files; Bootstrap 5.x stylesheet (its custom properties are present) plus one custom stylesheet; all page scripts are inline (8 blocks, about 15.6 KB). No jQuery, GSAP, ScrollTrigger, Lenis, Swiper or AOS library found. Fonts from Google Fonts: Poppins and Inter. |
| Tags and trackers | Google Tag Manager and gtag, Google Ads conversion and call tracking, a Meta Pixel with a Meta conversion-parameter script, Microsoft Clarity, reCAPTCHA, and one script from an openai.com host (purpose not verified). No consent banner appeared. |
| HTML delivery | HTTP/2; 27 KB compressed (168 KB decoded); sent with no-store caching, same-origin framing allowed, and varying by user agent. |
| Sibling site | The full portfolio sits on a separate site with a different, calmer design language (Archivo type, paper, ink and gold). See topics 7 and 13. |

### 2.2 The fifteen topics

**1. Homepage layout and section order**

Order at desktop (offsets are approximate pixel positions at 1512 wide): fixed header, then hero (one full screen), services grid (about 861 to 2,310), black statistics band (to 2,449), client logo rows (to 3,069), portfolio (to 4,352), problem section with six pain-point cards and a stark callout (to 5,282), six reasons to choose them (to 5,912), two portrait video testimonials (to 7,012), results (eight figure cards and an eight-item benefit list, to 8,107), six written reviews (to 8,946), final call-to-action (to 9,284), a six-question FAQ (to 9,901) and the footer (to 10,242). Backgrounds alternate white, cream and pale grey with one black band, so sections are separated by tone rather than rules. It is the standard lead-page arc: offer, services, proof numbers, logos, work, problem, reasons, testimonials, results, ask, answers.

**2. Header, navigation, footer**

- Header: fixed, 78 px, white. Logo (monogram, wordmark, tagline) on the left, five in-page anchor links centred (services, why us, results, reviews, FAQ), and a call block on the right with a small label and the phone number whose icon blinks. It does not change on scroll (same height, no shadow, no colour change).
- Mobile: logo plus a gold hamburger. The dropdown holds the same five links and a gold call button. No WhatsApp entry and no contact page.
- Footer: black. A short company description, three link columns (explore, services, contact with a Chennai address and the phone number), a copyright line and a strip of keyword phrases. No social icons and no e-mail address were present.
- Always on screen: two stacked round floating buttons at the bottom right, WhatsApp (green) and call (blue), from the first viewport onward.

**3. Hero and headline positioning**

- Two columns at desktop. Left: an eyebrow pill claiming the top branding company in Chennai (their claim, unverified); a two-line headline whose second line is a gold gradient; an 18 px paragraph; a green call button showing the phone number; a gold-outline consultation button that scrolls to the form; then a caption and four partner badges (Google, Meta business partner, Zoho, Amazon) with no explanation of the relationship (their claim, unverified).
- Right: a white form card holding a small label, title, one-line promise, name, mobile and city fields, nine service chips, a wide gold submit button, a three-figure trust row and a privacy line.
- Backdrop: a pale, blurred city photograph under a white veil, so the dark text stays legible.
- The first screen carries five contact asks (header call, hero call, hero consultation button, the form, floating WhatsApp and call) before any work is shown. On a phone the hero is about 1,620 px tall, so the form starts below the first screen.

**4. Typography and hierarchy**

- Pairing: Poppins for headings and buttons, Inter for body text. Loaded cuts: Poppins 600 and 700, Inter 400, 500 and 600.
- H1: 52.8 px, line height 1.1, tracking minus 0.01 em. It asks for weight 900 although only 600 and 700 are loaded, so the browser substitutes the nearest loaded cut.
- Section headings: mostly 44.8 px at weight 800, with the second half of the phrase in gold gradient (a two-tone device used in almost every heading). The services heading is 41.6 px at weight 500, so weight and size are inconsistent between sections.
- Body 16 px on 26.4 px; hero paragraph 18 px on 32.4 px; service card title 24 px at 600; card text 14 px; navigation 15.2 px at 500; buttons 14.4 to 16.8 px at 700 in full pills.
- At 390 px the H1 falls to 21.6 px, only about 1.35 times the 16 px body size, and section headings to about 27 px. The hierarchy flattens and the hero headline loses presence on phones.

**5. Colour palette and backgrounds**

- Tokens on the root: near-black #0a0a0a (plus #141414 and #1c1c1c), cream #faf7f1 as the page colour, white, warm grey #b9b3a7, and a gold ramp #eabf07, #d4af37, #a07c2c used as a 135-degree gradient on buttons, highlighted words and icon tiles. Corner radius 16 px; gold-tinted shadows.
- Backgrounds: white (services, portfolio, results, FAQ), cream (problem, reasons, video, reviews), pale grey (logos), a near-black statistics band, black footer, and an image behind the final call-to-action.
- Colours outside the gold system: WhatsApp green, a second green on the hero call button and a bright blue on the call floater. They compete with the gold scheme.
- Contrast (my own arithmetic from the hex values, not a tool audit): the lighter gold #d4af37 on cream is about 2:1; the darkest gold #a07c2c on white is about 3.9:1.

**6. Image quality and presentation**

- Portfolio tiles are clean and consistent: website work shown as a monitor-plus-phone mockup, logos and packaging centred on a cream tile, same frame height, thin border, rounded corners, images contained rather than cropped. Tiles can show briefly empty while lazy images load after a filter change.
- Service thumbnails are illustrative composites in a stock-illustration style (designer desk, devices, charts, social icons). They read as less credible than the portfolio mockups. Origin not verified.
- Client logos sit on white tiles in two scrolling rows at uneven scale and mixed colours; some source files are far larger than needed.
- Video testimonials use portrait posters in a branded gold frame with native player controls.
- Weight: 111 image elements, 105 lazy-loaded, none with responsive source sets, 36 with missing or empty alt text. After a full scroll the page had loaded 66 same-origin image files, about 4.3 MB (38 WebP about 1.2 MB, 20 JPEG about 2.0 MB, 5 PNG about 1.0 MB, 1 JPG, 2 SVG). The largest single file was a client-logo PNG of about 765 KB that is 7,487 px wide and is shown 122 px wide. The first screen alone loaded 17 site images, about 0.85 MB.

**7. Portfolio grid and case-study layout**

- On the campaign page: a grid of six cards (three columns, two rows). Each card has a cream media area with a mockup or logo, then a text strip with a small gold category label, the project name, a short descriptor and a round arrow chip. Five filter pills sit above (all, websites, logos, graphic design, content). The page holds 15 cards (six websites, three each of logo, graphic design and content); the default view shows six. Hover lifts a card about 6 px with a gold-toned shadow, grows the image about 4 percent and fills the arrow chip with gold.
- Cards are buttons, not links. Clicking a card, or the link under the grid, opens an in-page modal that asks for full name, mobile number and city (interests optional) before sending the visitor to the full portfolio. No project detail exists on this page and there are no case-study pages here.
- What sits behind the gate: the link's own target is a separate portfolio site. Opened directly by its address it loaded with no form at all. So the form is lead capture, not access control. I did not submit it, so I do not know what happens after submission.
- The sibling portfolio site (single page): a sidebar of filters with counts (for example 40 websites, 31 logos and branding, 27 graphic design), a feature block of government and international websites, and case-study overlays that open on a hash address so each can be linked. An overlay (Orange Interior) is tinted in the client's colour and has a sticky bar with the client logo and previous, next and close buttons; then a label, client name, outcome headline, short story, three or four key figures, a hero mockup, numbered blocks (challenge, what we set out to do, how we did it in five steps, result), chips listing what was delivered, and a call-to-action. Figures inside are their claims, unverified.

**8. Service presentation**

- Eight equal cards (logo, website, e-commerce, SEO, digital marketing, social media, end-to-end branding, brand strategy). Each has a thumbnail, a numeral 01 to 08, a title, a short gold rule, one sentence and an explore link. All eight links carry a bare hash target; the first one I clicked just jumped back to the top of the page. This page links to no service pages.
- A strip under the grid restates the end-to-end promise with another button. The breadth (identity through SEO and ads) positions the company as a growth agency, not a design studio.

**9. Scroll animations and hover interactions**

- Reveal on scroll: hand-written code (it reuses AOS-style attribute names but is not the library) uses an IntersectionObserver that adds a class once. Elements start transparent and 100 px lower, then ease in over roughly a third of a second (the rule was cut short in my read, so the transform may take slightly longer) with small stagger delays.
- Smooth anchor scrolling is plain CSS. There is no smooth-scroll library, no parallax, no pinning, and the statistic numbers do not count up.
- Hover, observed live: nav links turn dark gold (0.15 s); service cards lift 8 px, gain a gold border and warm shadow and their image grows 6 percent (0.35 to 0.5 s); portfolio cards lift 6 px, image grows 4 percent, arrow chip fills with gold. Hover, read from the stylesheet only: gold buttons lift 2 px with a larger glow; the WhatsApp button lifts and scales; pain, reason and result cards lift 4 to 6 px.
- Constant motion: the hero call button and both floating buttons shake every 2.4 s, the floaters also pulse, the header phone icon blinks, and logo rows scroll continuously (40 to 60 s loops). A reduced-motion rule switches off two of the scrolling tracks; of the rules I could list, none switches off the shaking and pulsing.

**10. Page transitions and micro-interactions**

- It is a single page, so there are no page transitions and no preloader. Anchor jumps scroll smoothly.
- Micro-interactions: the lead modal (first field focused, closes with the cross or Escape, page scroll locked, address unchanged); a one-at-a-time FAQ accordion with a pale gold tint on the open item and a flipping chevron; selectable service chips; form validation in script; the shaking, pulsing and blinking noted above.

**11. Responsive design and mobile experience**

- Bootstrap breakpoints plus custom ones at 1100, 991, 767, 650, 575, 400 and 340 px.
- At 390 px: no horizontal overflow; cards become a single column; the portfolio grid becomes a swipe carousel with scroll snap (verified in its styles) and the reviews also scroll sideways; statistics become a 2 by 2 block; the final section stacks three full-width buttons (call, WhatsApp, consultation); the lead form appears after the hero, below the first screen.
- Weak points: the page is about 20 screens long on a phone because of long card stacks; the hamburger button is 39 px (below the usual 44 px touch guideline); the two 50 px floating buttons cover text in several places (a service card, the copyright line) and one partner badge; the H1 is small (see topic 4).

**12. Contact and lead-generation flow (fields and channels only)**

- Phone: six call links (header, hero button, final call-to-action, footer, the floating button, and a call button inside the mobile menu that is hidden on desktop). On desktop the number is therefore shown in four places in the content plus the floating call button.
- WhatsApp: two links, both to the same address with no pre-filled message: the floating button (visible from the first screen) and one button in the final call-to-action about 90 percent down the page. None in the header, hero, footer or mobile menu.
- Consultation button: appears twice (hero and final) and both scroll to the form.
- Form: appears twice with the same fields (hero card and portfolio modal): full name, mobile number and city (all required), nine optional service checkboxes with a free-text box for other, a submit button. It posts to a server script; the code has reCAPTCHA hooks. No e-mail field and no e-mail address anywhere on the page.

**13. Testimonials and client logos** (all their claims, unverified)

- Two portrait video testimonials from named partners of two businesses (about 1.5 and 1.8 minutes long), in branded gold frames; only metadata loads until played.
- Six written reviews in a 3 by 2 grid (a carousel on phones), each with a five-star row, a quote mark, text, name, role and a logo or initial. Some quote outcomes such as doubled admissions enquiries within a month and a return on investment within 60 days.
- Two scrolling rows of client logos at mixed colours and scales (not counted) and four partner badges in the hero. The sibling portfolio site adds links to Google reviews.

**14. Loading speed and user experience** (one measurement, one connection; see 1.4)

- Second load, warm cache, tab visible: first byte 185 ms; DOM ready 227 ms; load event 244 ms; first and largest contentful paint both about 240 ms (the largest element is the hero paragraph, which is text); layout shift 0; 26 requests. First load: first byte 170 ms, load event 320 ms, about 50 requests (its paint figure is not trusted, see 1.4).
- Weight after a full scroll: about 4.3 MB of same-origin files (66 images). Document 27 KB compressed. Third-party tag weights not available.
- UX: there is no preloader and the largest element is plain text, so the page appears quickly once the document arrives; the weight comes from unoptimised images, and the first screen competes with five asks. The sibling portfolio site was slower in one measurement (first byte 775 ms, load event 7.9 s, 14,254 px tall).

**15. Overall creative direction**

A conversion-first landing page wearing black-and-gold luxury cues. The voice is urgent, problem-led and number-heavy; the structure follows a paid-ads page (form beside the headline, repeated calls, proof statistics, fear-based problem section). The sibling portfolio site is the opposite in temperament: large tight type, a quiet paper, ink and gold palette, filterable work and deep-linkable case studies.

### 2.3 Claims register (all their claim, unverified)

| Claim as shown | Where it appears | Observation |
|---|---|---|
| 2000+ clients or brands launched | hero trust row, statistics band, portfolio modal, a results card | the most repeated figure, under two different labels |
| 2300+ projects | hero trust row, modal; the sibling site says 2,300+ brands | different noun for the same figure |
| 500+ companies or brands | heading above the logo rows, a reasons card | contradicts the figures above |
| 1000+ clients served | results introduction | a third client count |
| 15+ years; since 2010 | footer and statistics band | the sibling site says since 2011 |
| Full launch in one day (24 hours) | statistics band, results card, FAQ | the FAQ adds that larger builds may take a few days and terms apply |
| 3x brand visibility, 2x leads, 4.2x ad return, 68 percent conversion lift, 96 percent retention, 3x average lead growth | statistics band and results cards | no method, period or source shown |
| Top branding company in Chennai; best branding company | eyebrow pill, one review | superlatives with no source |
| Partnership with Google, Meta, Zoho, Amazon | hero badges | relationship not explained |

### 2.4 Checking the earlier text-only read

- Repeats phone and consultation contact: confirmed. Six call links (one only in the mobile menu), two consultation buttons, the form twice.
- Puts WhatsApp late: partly right. The only in-content WhatsApp button is in the final section, but a floating WhatsApp button is present from the first screen. It is absent from header, hero, footer and mobile menu, and has no pre-filled message.
- Hides its full portfolio behind a form: confirmed for this page, since every card and the view-all link open the lead form. Nuance: the link's target loads directly without any form, so the gate is a prompt rather than a lock.
- Client counts that disagree: confirmed (500+, 1000+, 2000+ and 2300+ used for similar things, and 2010 versus 2011 as the start year).

### 2.5 Assessment

**What works well**

- One audience, one promise, one action: a visitor knows within a screen what is offered and what to do.
- The form is visible on the first desktop screen with only three required fields.
- Plain-language problem framing and an FAQ that answers real objections (speed, scope, ongoing support).
- A very consistent component system (cards, pills, icon tiles, radius, shadows) holds the long page together.
- Uniform mockup presentation in the portfolio tiles.
- Quick, tactile hover behaviour built with simple CSS, and short reveals.
- Persistent contact buttons mean WhatsApp or a call is always one tap away.
- The sibling site's case-study overlay is a good model: deep-linkable, a clear challenge, plan, steps and result, delivered-items chips and previous and next controls.

**What looks premium**

- The black, cream and gold palette with the gradient kept to a few key items; soft shadows and rounded cards; the mockups; two-tone headings; generous space in the problem and reasons sections.
- The sibling portfolio site feels more premium than the campaign page: large, tightly tracked type and a quiet paper, ink and gold palette.

**What should be improved**

- Make the numbers agree, or remove them; show how each figure was measured.
- Cut the repeated asks. One primary action per screen.
- Stop the shaking, pulsing and blinking; it reads as pressure, not premium.
- Do not route every portfolio card into a lead form. Show the work first.
- Make the explore-service links real pages, or remove them (they currently throw the visitor to the top).
- Fix the mobile hero headline size, and keep floating buttons from covering text.
- Keep image weight in check (a 765 KB logo shown at 122 px), add responsive image sets and alt text on all 36 images that lack it.
- Unify heading weights and sizes; reduce the number of competing accent colours (two greens and a blue beside the gold).
- Lift the contrast of gold text on cream.
- Add a consent banner if the tag stack stays, add e-mail and social links to the footer, and explain the partner badges or drop them.

**Ideas that suit Claxon**

- A visible, always-reachable WhatsApp action (without the motion), ideally with a pre-filled message that names the page.
- Three-field lead capture as a backup, never in front of the portfolio.
- Mockup-on-neutral-tile presentation for packaging, menus and signage, which suits Claxon's food, hospitality and academy work.
- Case-study overlay or page structure: challenge, intent, steps, outcome, delivered items, previous and next, shareable address.
- A quiet reveal on scroll (much shorter than 100 px) and lift-on-hover for cards, with reduced-motion respected.
- A plain FAQ that answers price, timeline, what the client provides and how WhatsApp enquiries work.
- Numbered cards for process steps.

**Must not be replicated**

- Their statistics, partner badges, superlatives and fear-based problem copy.
- Shaking or pulsing buttons and blinking icons.
- The portfolio gate, dead links, five asks on one screen.
- The hero composition of headline, partner badges and form card, and the black-and-gold gradient button look as a recognisable identity.
- The keyword strip in the footer and the Chennai-in-every-heading habit.

---

## 3. Reference B: Studio Sorted

Address: https://www.studiosorted.com/ (home), one project page (/work/fervor) and the contact page.

### 3.1 Snapshot

| Item | What I found |
|---|---|
| Site type | A branding studio's portfolio-led home page that is part brand world (illustrations, stickers, sister ventures). Home page 14,858 px tall at 1512, 14,204 to 16,837 px at 1440 (it grows as lazy media loads), 14,284 px at 390. The page title calls the studio award-winning (their claim, unverified). |
| Stack | Built on Webflow (generator tag and its runtime classes), jQuery 3.5.1 and Webflow script chunks, plus Cloudflare Turnstile. No GSAP, ScrollTrigger, Lenis or similar found. No analytics globals found (not proof that none exist). 7 external and 3 inline scripts. |
| Fonts | Satoshi for all text (300, 400, 500, 700, with italics) and Apfel Grotezk Fett only for giant numerals; 8 font files, about 326 KB, self-hosted on Webflow's CDN, Satoshi supplied as OTF. |
| Breakpoints | Webflow defaults at 991, 767 and 479 px, plus up-scaling rules at 1440 and 1920 px. No reduced-motion rule found. |
| HTML | HTTP/2; 20 KB compressed (75 KB decoded). |

### 3.2 The fifteen topics

**1. Homepage layout and section order**

1. Hero on a flat yellow field with headline, short paragraph, one button and a large line illustration.
2. A full-width embedded video.
3. A one-sentence statement plus a line listing well-known clients and a press mention (their claims, unverified).
4. The work: eight project tiles in two columns, a see-all link and a small site-search field.
5. A full-bleed pink panel with three numbered services in a staggered layout.
6. A press feature block: a portrait of two people with an under-30 Asia 2025 badge (their claim, unverified) and a read-the-article button.
7. A yellow statement block with a wall of roughly 45 monochrome client and built-brand logos (counted by eye).
8. A tall full-bleed composite of packaged products on shelves.
9. A full-bleed illustrated world with a bordered text strip beneath.
10. Press logos (roughly a dozen) and recognition logos (roughly eight).
11. A testimonial slider (eight slides).
12. A full-width embedded interview video.
13. A full-bleed photo with a strip linking to a daily-content collection.
14. Three sister ventures (an events space, a screen-printing press and a type foundry).
15. A closing statement, a large connect heading, contact details, social links, newsletter box and legal links.

Colour changes carry the rhythm: yellow, beige, pink, beige, yellow, beige, yellow footer.

**2. Header, navigation, footer**

- Header: a sticky 69 px bar (78 px at 390) with a hand-lettered pink wordmark and small descriptor on the left, six plain text links (about, work, features, contact, careers, insights) on the right, and no button. Yellow on the home page; cream on project and contact pages.
- Behaviour: it slides out of view when scrolling down (it sat 288 px above the top at the bottom of the page) and returns on scrolling up. I confirmed this with real wheel scrolling in both directions.
- Mobile: wordmark plus a hamburger; the dropdown is a cream panel with the six links centred in capitals.
- Footer (also the contact block): a closing statement, a large connect heading, the wordmark, e-mail and phone as plain text, a map link, four social links (Instagram, Behance, YouTube, LinkedIn), a newsletter field with an arrow, the studio logo, copyright 2019 to 2026 and legal links. Small green underlined links.

**3. Hero and headline positioning**

- A flat full-bleed yellow screen with no photograph. Text sits left, vertically centred: the single quoted line of this document, "Branding for the Seriously Fun.", with the first line regular and the second bold; two short paragraphs; one outlined pill button. On the right, a large black line drawing of a waiter dog on roller skates carrying a tray (an SVG, and the largest contentful element).
- Two small sticker images are fixed to the bottom right of the screen at every width. On a phone the drawing moves above the headline.
- Lots of empty space; one idea; nothing competes with the headline.

**4. Typography and hierarchy**

- One family for nearly everything: Satoshi. The only exception on the home page is three giant numerals set in Apfel Grotezk Fett (about 130 px).
- Measured at 1440: H1 50.4 px, weight 500 (second line bold), line height 1.2; H2 40.3 px; hero paragraph 17.3 px; navigation 15.8 px; project titles 20.2 px at 500; captions 15.1 px; hashtags italic at weight 300; button text 17.3 px at 500.
- Sizes are tied to viewport width (H1 is 3.5 percent of the width), so the layout scales smoothly. At 390: H1 39 px, H2 27.3 px, hero paragraph 16.4 px, captions 14.6 px.
- Hierarchy is clear but quiet: size and weight do the work, there are no gradients, and capitals appear only on small labels and buttons. Small body text (about 15 px) is common.
- On the project page, paragraphs run in a column about 1,130 px wide at 15.9 px, which is roughly 130 or more characters per line (my estimate); long for comfortable reading.

**5. Colour palette and backgrounds**

- Tokens: yellow #fccb00, pink #e75673, beige #f4f1dd (page base), two greens (#4fab04 and #448d09) for links, near-black #2c2c2c and an Indian-red #cf4e6f. Flat colour fields only: no gradients, no shadows.
- Full-bleed fields change by section (yellow hero, pink services, beige base, yellow client wall and footer). Project pages borrow the project's own palette for panels (deep green and blush on the Fervor page).
- Contrast (my arithmetic, not a tool audit): black on yellow is very high; cream text on the pink panel is about 3.1:1, borderline for small paragraphs; the stylesheet's bright green on the yellow footer is about 1.9:1 and on beige about 2.6:1 (I did not confirm which green each link uses).

**6. Image quality and presentation**

- Work tiles are square, art-directed images: colour-backdrop product shots, packaging, interiors, posters, set-design photography. The tile I measured was a 1,440 px square AVIF shown at about 634 px at the 1440 width, and 15 images on the page carry responsive source sets. Crisp and saturated.
- Presentation is bare: image, then title, one-line description and italic hashtags beneath. No card, border or shadow.
- Client, press and recognition logos are all rendered in a single colour (black) so very different marks sit as a family.
- Large composite images (product shelf, illustrated world) act as proof of volume and of personality.
- Weight: 90 image elements on the home page, 56 lazy and 32 eager, every one with alt text (quality of the text not reviewed). By format: 46 SVG, 22 PNG, 20 AVIF, 2 WebP. About 89 image files (roughly 1.6 MB) were requested within about ten seconds without scrolling; the largest were about 120 to 185 KB each. A short looping video clip (about 77 KB) exists but was hidden at 1512.

**7. Portfolio grid and case-study layout**

- Home grid: eight tiles in two columns, each with a square image, title, one-line description and hashtags; the subject matter is mostly food, drink, hospitality and packaging. A see-all link and a small search field follow.
- Case study (Fervor, a restaurant): opens with a full-width film (an embedded player; its controls and captions were visible at 390), then a three-column intro (title and descriptor, four scope pills, year plus a paragraph about the project), a large photograph, an editorial headline with a paragraph, and then a long scroll of alternating full-bleed photographs, split screens and colour-block panels using the project's palette (identity system, menus, uniforms, interiors, details, signage). The ending is a narrative result with no numbers, a credits list by role, six related projects in a 3 by 2 grid of wide thumbnails, and the shared footer.
- Length: 35,171 px at 1512 and 16,609 px at 390. Text is a minority of the page; images and film carry it.
- A small content slip on that page (the location given in the subtitle differs from the one in the body) is a reminder to proofread case studies.

**8. Service presentation**

- One full-bleed pink panel with a short statement and three numbered offers in a staggered layout: brand strategy, identity, implementation. Each has a title, a paragraph and an italic line of deliverables; the numerals are large cream figures. A link leads to a fuller offerings section on the about page (not inspected).
- No pricing, no packages and no audience split. On phones the three offers stack with the numeral above each.

**9. Scroll animations and hover interactions**

- Scroll: there is no scroll-reveal at all. Webflow's interaction data lists 41 events in total: 28 scroll-direction events (their action lists are named for the navigation entering and leaving), 10 click events (modal and accordion), one hover pair and one page-start colour change of 0.5 s. No scroll-into-view events.
- Hover, observed live: navigation links shift from black to a very dark grey; project tiles and the main button show no visible change (the pointer was verified over them and their computed styles stayed the same), only a pointer cursor.
- The testimonial slider uses Webflow's slider component (its dot styles are in the stylesheet). The interaction data also holds open and close actions for a modal and an accordion; I did not locate the accordion on the pages I viewed.
- The impression of richness comes from imagery, colour and type, not from motion.

**10. Page transitions and micro-interactions**

- No page transition: clicking a tile loaded the project page as an ordinary page load, with the first area black (an embedded video with a loading spinner) for a couple of seconds.
- Micro-interactions: the hiding navigation, a testimonial slider with arrows and dots, a site-search field, a newsletter field, and the fixed sticker images. Nothing else.

**11. Responsive design and mobile experience**

- At 390: no horizontal overflow; single column; the hero puts the illustration above the headline; tiles stack as full-width squares; services stack with numerals above; the logo wall becomes four columns; the hamburger opens a simple dropdown.
- Weak points: the two floating stickers cover body text, captions and footer lines; one testimonial capture showed neighbouring slide text faintly through the current quote (a crossfade in progress; not investigated further); small text on the pink panel.
- The Fervor project page stacks cleanly at 390 (film, title, scope pills, about, large image, headline, text, 2 by 2 mosaics) and is much shorter (16,609 px versus 35,171 px).

**12. Contact and lead-generation flow (fields and channels only)**

- Primary call-to-action: the hero button links to an external calendar booking page (not opened). A hidden contact link in the markup points to an e-mail address.
- Contact page: four columns (office with address and weekday hours; new business via the form or e-mail; careers with a note not to send direct messages; vendors by e-mail), a team photograph, and a form with name, e-mail, phone and message, all required.
- Newsletter: one e-mail field that posts to an external mailing-list service.
- Phone and e-mail are plain text on the home page (no call link and no WhatsApp link found on the home and contact pages). Socials: Instagram, Behance, YouTube, LinkedIn. A Turnstile bot-check script loads.

**13. Testimonials and client logos** (all their claims, unverified)

- Testimonials: a slider of eight slides with arrows and dots, one quote at a time in plain type under a large pink quote mark, with name and company. No photos, no star ratings.
- Logo walls: about 45 clients and built brands, a dozen-odd press logos and about eight recognition logos, all single-colour. A Forbes under-30 Asia feature block and an interview video from a media outlet add press weight.

**14. Loading speed and user experience** (one measurement, one connection; see 1.4)

- First load, tab visible from time zero: first byte 341 ms; DOM ready 658 ms; load event 1,329 ms; first and largest contentful paint both 636 ms (the largest element is the hero illustration); layout shift 0.001; 56 requests in the first measurement.
- Weight: about 105 asset files in the first ten seconds without scrolling, about 2.0 MB by Content-Length (roughly 1.6 MB images, 0.32 MB fonts, 0.08 MB video). JavaScript and CSS sizes not available. Document 20 KB compressed.
- Case-study page: first byte 516 ms, load event 9.5 s (heavy media and embeds), 47 image elements, 2 videos, 1 embedded frame; one measurement.
- UX: the home page paints fast and feels light: AVIF images and only a handful of scripts. Embedded videos and long image sequences make project pages heavy.

**15. Overall creative direction**

Personality-led and work-led. A flat-colour, hand-drawn, humorous brand world (mascot illustration, stickers, sister ventures) is balanced by serious proof: large art-directed photography, a wall of single-colour logos, press and recognition marks. Restraint in type and motion is what keeps it premium.

### 3.3 Claims register (all their claim, unverified)

- The page title describes the studio as award-winning.
- Clients named in the intro line, and about 45 client and built-brand logos.
- A feature in a business magazine's under-30 Asia list, shown with a badge.
- Roughly a dozen press logos and about eight recognition logos.
- Eight testimonials in the slider.
- Case-study outcomes are narrative only (for example, one restaurant described as widely talked about); no statistics were given on the pages I opened.

### 3.4 Assessment

**What works well**

- Work first: images appear immediately after the hero and carry the argument.
- One typeface, one tight colour system, big whitespace: a confident, recognisable look.
- Consistent caption system (title, one line, tags) under every image.
- A single-colour logo wall that unifies many identities.
- The case study I opened is built as a story with scope tags, a year, credits and related projects.
- Fast first paint and sensible image formats; all images carry alt text.
- A header that gets out of the way on scroll.
- A human touch: a team photograph on the contact page, sister ventures, a tone that stays friendly.

**What looks premium**

- Flat saturated colour fields, no decoration; full-bleed photography with a consistent crop; the restraint of motion; the absence of discount-style urgency; press and recognition shown quietly in one colour.

**What should be improved**

- Floating stickers cover text on phones and on desktop captions.
- No hover feedback on tiles or the main button, so links feel inert.
- Very long text lines and small body text on case-study pages; short, dense captions in italics at about 15 px.
- Contrast on small green links and on small cream text over pink.
- No reduced-motion handling in the stylesheet.
- Heavy, very long project pages with embedded video and long load times.
- The primary call-to-action goes to an external booking page; there is no WhatsApp and no tap-to-call link, which is a poor fit for a market where messaging is the main channel.
- Proofread details (inconsistent location text on one project page).
- Fonts delivered mostly as OTF rather than a compressed web format (about 326 KB for eight files).

**Ideas that suit Claxon**

- Work directly under the hero, as large images with a three-line caption.
- A single-colour wall made from Claxon's own logos.
- Story-shaped case studies with a scope strip, year, credits and related work.
- Flat colour fields as occasional full-bleed moments, project palettes for case-study panels.
- Large numerals for a three-step process.
- A header that hides on scroll down and returns on scroll up.
- AVIF or WebP with source sets, explicit dimensions and lazy loading below the fold.
- An invitation to describe the project in the visitor's own words as the main prompt (Claxon's own wording, in English and Tamil).
- Food and hospitality as a flagship set, shown with packaging, menus, uniforms and signage in context.

**Must not be replicated**

- The mascot illustration, stickers, sister-venture concept, and the playful voice; these are their identity.
- The hero headline quoted above and the way their copy puns on the studio name.
- Press, award and client claims; the Forbes-style badge presentation.
- Floating stickers over content; low-contrast small text; hidden hover feedback.
- Booking-link-only calls to action with no WhatsApp.
- The yellow, pink and beige combination as a palette and the staggered numbered pink panel as a layout.

---

## 4. Comparison of both sites across the 15 topics

| # | Topic | Raga Designers | Studio Sorted | Lesson for Claxon |
|---|---|---|---|---|
| 1 | Layout and section order | Hero with form card, services, statistics, logos, portfolio, problem, reasons, video reviews, results, reviews, ask, FAQ, footer (about 10,240 px) | Hero, video, work grid, search, three services, press, logo wall, shelf image, world image, press logos, testimonials, interview video, sister ventures, connect footer (about 14,900 px) | Put the work right after the hero; keep proof lean |
| 2 | Header, nav, footer | Fixed 78 px white header with call block; five anchors; black footer; floating WhatsApp and call | Sticky 69 px yellow bar that hides on scroll down; six links; footer doubles as contact block with socials and newsletter | Hide-on-scroll header; footer with contact, socials and WhatsApp |
| 3 | Hero and headline | Left headline with gold second line plus two buttons and badges; form card on the right; blurred city photo | Left headline, short copy, one outline button; line illustration on flat yellow; no photograph | One headline, one action, lots of space |
| 4 | Typography | Poppins and Inter; H1 52.8 px; gold two-tone headings; inconsistent heading weights; H1 21.6 px on phones | Satoshi throughout, giant numerals in a bold grotesque; H1 50.4 px at 1440; type scales with width | Keep Cormorant and Jost; scale fluidly; keep phone H1 large |
| 5 | Colour | Black, cream, gold gradient; extra greens and blue; gold on cream about 2:1 | Yellow, pink, beige, near-black; flat fields; small green links low contrast | One accent colour; use project palettes as panels |
| 6 | Images | Mockups on cream tiles (good); stock-style service images; oversized logo files; 4.3 MB after full scroll | Large art-directed squares in AVIF; single-colour logos; about 1.6 MB of images in the first ten seconds | Fewer, larger, better-cropped images; modern formats |
| 7 | Portfolio and case studies | Six cards, filters, every card opens a lead form; sibling site has filterable list and overlay case studies | Eight tiles; case page is a long visual story with scope, credits, related work | Open, ungated case studies with a story structure |
| 8 | Services | Eight identical cards; dead links | Three numbered offers on a pink panel; no audience split | Three or four offers, split by audience |
| 9 | Scroll and hover | Short reveal plus lift and zoom on hover; constant shaking and pulsing | No reveals; nav hide and show; almost no hover feedback | Quiet reveal, subtle hover, reduced-motion respected |
| 10 | Transitions and micro-interactions | None; modal, accordion, blinking icons | None; slider, hiding nav, stickers | Keep to a few purposeful details |
| 11 | Responsive and mobile | Clean stacking, swipe carousels; small H1; floaters cover text; about 20 screens | Clean stacking; stickers cover text; shorter case study on phones | Large H1, one bottom action bar, nothing floating over copy |
| 12 | Contact and leads | Six call links; WhatsApp floating and once late; three-field form twice; no e-mail | External booking link; e-mail and phone as text; four-field form on contact page; no WhatsApp | WhatsApp first, short form second, plain details third |
| 13 | Testimonials and logos | Two video testimonials, six starred reviews, mixed-colour logo rows, partner badges | Eight-slide quote slider, single-colour logo and press walls | Named quotes plus a single-colour wall of Claxon's own logos |
| 14 | Speed and UX | Warm-cache load 244 ms, paint 240 ms; about 4.3 MB of images over a full scroll | First load 1,329 ms, paint 636 ms; about 2.0 MB of assets in ten seconds; case page loads in 9.5 s | Budget image weight; avoid heavy embeds |
| 15 | Creative direction | Conversion-first landing page with luxury cues; sibling portfolio is editorial | Personality-led, work-led, restrained motion | Gallery calm of the portfolio site with Studio Sorted's work-first order |

---

## 5. Ideas to adapt for Claxon, and what not to copy

Context kept in mind: a one-designer studio in Vellore with 14 case studies and 25 brand logos (mostly food, hospitality and academies, plus a fitness brand, a photo-framing studio and a creative-media brand); business and individual customers; WhatsApp as the main enquiry channel; a current dark gallery look with Cormorant Garamond, Jost and a violet accent. Both references are light-background sites, so the ideas below are about structure, captions, behaviour and craft rather than their palettes. Dark is a differentiator worth keeping.

### 5.1 Prioritised ideas

**Priority A: do first**

1. **WhatsApp as the primary action, quiet and contextual.** A small persistent button from the first screen, a pre-filled message that names the page or project, and one in-page prompt after each case study. Reason: it is the main channel; Raga shows the persistent-contact pattern (its effect is unmeasured) but adds noise and no context, and Studio Sorted has no messaging channel.
2. **Show the work right after the hero and never gate it.** Large, consistently cropped images with a three-line caption (name, what was done, two tags). Reason: both sites win on imagery and Raga's lead-form gate hides its best proof.
3. **Case studies written as short stories, not statistics.** Scope tags, year, the brief, the idea, the identity system, the work in use (packaging, menu, signage, uniform), a qualitative outcome, credits, and next project. Reason: shows thinking for a one-designer studio without unprovable numbers.
4. **A proof system that can be verified.** Named client quotes with business and role, real logos Claxon made, optional short portrait clips if clients agree, and no figure that cannot be shown. Reason: Raga's disagreeing counts show how quickly numbers undermine trust.

**Priority B: build next**

5. **A single-colour wall of Claxon's own 25 logos.** One colour treatment (ivory on dark), name on hover or focus, each linking to its case study where one exists. Reason: Studio Sorted shows unlike marks reading as a family, and these are logos Claxon owns.
6. **Project-colour panels on a dark base.** Each case study borrows its palette for a few full-bleed panels while the site stays dark with one violet accent. Reason: both references tint pages per client; it makes each project feel bespoke inside a gallery frame.
7. **A three-step service story with large numerals and an audience split.** For example, discover, design, roll out; with two short paths (for businesses, for individuals starting out) stating what they get, typical timing and a single WhatsApp button. Reason: neither reference speaks to two audiences, and eight cards is too diffuse for one designer.
8. **Lead with food and hospitality.** A flagship set showing identity applied to packaging, menus, uniforms and signage. Reason: Studio Sorted shows this niche can look premium, and it matches most of Claxon's work.
9. **Image and font hygiene.** AVIF or WebP with source sets and explicit dimensions, lazy loading below the fold, logos exported at display size, no more than two self-hosted font families in WOFF2. Reason: about 1.6 MB for roughly 89 image files (the heaviest ones AVIF) versus about 4.3 MB for 66 mixed-format images, and mobile data is a real cost for many visitors.
10. **Phone rules.** Keep the H1 large, one bottom action bar (WhatsApp and call), touch targets of at least 44 px, nothing floating over text. Reason: both references have floating items covering copy and Raga's phone headline shrinks to about 1.35 times body text.

**Priority C: refine**

11. **A small motion kit.** Header hides on scroll down and returns on scroll up; one reveal (movement under 24 px, under 400 ms); image hover under 4 percent; respect reduced-motion fully. Reason: Raga's reveal and hover vocabulary work at lower intensity; Studio Sorted shows that little motion can still feel premium.
12. **Local relevance without keyword stuffing.** Vellore and Tamil Nadu in the page title, one hero line and the contact block; Tamil and English given equal weight on a few brand moments. Reason: Raga overuses its city in headings and footer; Studio Sorted's English and Kannada signage on a case study shows how local script adds identity.
13. **A light industry filter.** Chips such as food, hospitality, education, fitness on the work page, no sidebar. Reason: Raga's sibling site filters well, but with 14 case studies and 25 logos a chip row is enough.
14. **A short backup form on the contact page only.** Name, WhatsApp number, one-line need, plus a stated reply time. Reason: Raga's three required fields convert, and Studio Sorted's four-field form is the only text path.
15. **Accessibility basics.** Alt text on every image, 4.5:1 contrast for small text, visible focus states. Reason: Raga lacks alt text on 36 images and its gold text is low contrast; Studio Sorted has alt on all images but low-contrast small green text.
16. **Shareable case-study addresses and previous or next controls.** Reason: Raga's sibling site makes each case study linkable, which suits WhatsApp sharing.

### 5.2 Do not copy (explicit list)

- **Their text.** All headlines, taglines, paragraphs, FAQ answers, testimonial wording and button labels, including the headline quoted in section 3, the fear-based problem section on Raga and the playful puns on Studio Sorted.
- **Their images.** Photographs, hand-drawn illustrations and mascots, stickers, product and packaging shots, device mockups, video testimonials and every piece of client work shown (these belong to the studios and their clients), and Raga's stock-style service thumbnails.
- **Their logos and marks.** Both wordmarks, Raga's partner badges (Google, Meta, Zoho, Amazon), every client, press and recognition logo, and the Forbes-style badge.
- **Their layouts.** Raga's hero of headline, partner badges and form card; Raga's eight-card service grid; Studio Sorted's staggered numbered pink services panel with giant numerals; its yellow logo-wall arrangement with a label column on the left; the fixed sticker pair; the sister-ventures block.
- **Their proprietary graphics.** The line-illustrated mascot world, the gold gradient button and highlighted-word styling as a recognisable system, and each studio's colour combination taken as a whole (yellow, pink and beige; black, cream and gold gradient).
- **Their statistics and claims.** Every client count, project count, year, growth multiple, retention rate, one-day launch promise, award, press mention and partnership. Any Claxon figure must come from Claxon's own records.
- **Their typefaces unless licensed.** Satoshi and Apfel Grotezk in particular; licences were not checked, and Claxon already has its own pairing.

### 5.3 Patterns to avoid (not copying, but not repeating either)

- Shaking, pulsing or blinking calls to action; repeated phone and consultation buttons on one screen.
- Gating the portfolio behind a form; links that go nowhere; unexplained partner badges.
- Numbers that disagree across the page; fear-based urgency.
- Floating elements that cover text; a tiny phone headline; very long text lines; low-contrast small text.
- Heavy images (a logo file thousands of pixels wide shown at 122 px) and very long pages with heavy embeds.
- No consent handling alongside a heavy tracker stack.

---

## 6. How the redesign used these findings (added after the build, not part of the inspection)

The "Lesson for Claxon" column in section 4 was written against the earlier dark look (Cormorant Garamond and Jost). That look was replaced: the site now uses Bricolage Grotesque and Instrument Serif, ink and paper sections, and one violet. Two measurements in sections 2 and 3 (fonts, heading size, alt-text counts, image counts) were spot-checked again by the builder on the same day and matched.

| Idea (section 5.1) | What was built | Gap or difference |
|---|---|---|
| 1. WhatsApp first, with context | Header button, floating button on desktop, bottom bar on phones (the floating one is hidden there), a prefilled message on every page that carries the audience, the service or the project name; "Start a project like this" ends every case study | none |
| 2. Work right after the hero, never gated, captions | A text ticker, then selected work; every image has a plain caption | captions are one description, not the three-line name, scope and tags (kind and tags are on the cards) |
| 3. Case studies as stories | Overview, identity (logo, palette, facts), what the project shows, captioned gallery, final presentation, related work, previous and next | **brief, idea, outcome, year and credits are not written**: no verified text exists, so the `STORY` data hook stays empty and hidden |
| 4. Proof that can be verified | Only counts that can be shown (14 case studies, 25 brands, "3 years" from the owner's own text); no testimonials until real ones exist | nothing invented |
| 5. Wall of Claxon's own logos | All 25, sector filters, links to case studies | shown as black logos on paper, not ivory on dark, so the originals stay unaltered |
| 6. Project-colour panels | Every case study is painted in its own brand colour; all 14 colour pairs pass a contrast test | the site as a whole alternates ink and paper rather than staying dark throughout |
| 7. Service story with an audience split | Six services, each with the real work it is seen in; the order changes for businesses and individuals | no three-step story, timings or prices (none were supplied) |
| 8. Lead with food and hospitality | Copy, filters and the logo wall (17 of 25 logos) | |
| 9. Image and font hygiene | Responsive WebP sets with dimensions, lazy loading, logos at display size; home page images fell from 2.0 MB to 322 KB | fonts load from Google Fonts, not self-hosted |
| 10. Phone rules | Large headline, one bottom action bar, nothing floating over text | primary buttons and the bar are 52 to 54 px tall; smaller secondary links meet only the 24 px minimum |
| 11. Motion kit | Header hides on scroll down, one reveal, small image hover, reduced motion honoured | reveal (0.9 s, 26 px) and hover (5 percent) are a little stronger than suggested |
| 12. Local relevance | Vellore and Tamil Nadu in the hero line, description and footer | Tamil appears only inside client artwork |
| 13. Industry filter chips | On Work and Brands, with counts | |
| 14. Backup form on the contact page only | Yes; no reply time is promised because none was supplied | |
| 15. Accessibility basics | Alt text on every image, AA contrast tested, visible focus, DOM audit | no axe or Lighthouse run |
| 16. Shareable addresses, previous and next | `/work/<slug>`, with previous and next | |
