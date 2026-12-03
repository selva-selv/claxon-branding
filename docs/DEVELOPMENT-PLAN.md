# Development plan

Stack decision: keep Node.js and Express. A React and TypeScript rewrite was considered and rejected: the site is content-led, server-rendered pages are fast, the stack has one dependency and a growing test suite, and a rewrite would add risk for no visitor benefit.

## Done

- Premium redesign: new identity, hero composition, editorial project grid, filters, branded case-study pages, evidence-based services, studio philosophy and FAQ, enquiry form with every requested field, motion and page transitions with reduced-motion support.
- Image pipeline: responsive WebP sets, captions for all 104 images, share images, favicon, JSON-LD.
- Production: strict CSP, content-hashed assets, proxy-aware rate limit, inbox cap, graceful shutdown, `render.yaml`, environment settings.
- 36 automated checks (`npm test`), browser checks of every page on desktop and a 375 px phone, a DOM accessibility audit, keyboard and lightbox checks.

## Not done / needs the owner

1. **Confirm** the three spellings, the contact details, the budget ranges, which of the four hidden services are offered (brand guidelines, website design, UI/UX design, digital marketing), and whether the Cow Nest mockups that show other companies' packaging may stay.
2. **Real text** for each case study's challenge and approach (`STORY` in `src/content.js`), and real client feedback (`TESTIMONIALS`) if there is any. Both stay hidden until filled.
3. **Social links** (`SOCIALS`), when they exist.
4. **Deploy** on Render and check the live address. Nothing has been deployed yet.
5. **Not run:** Lighthouse, an automated axe scan, or a cross-browser pass (Safari, Firefox). Only a Chromium-based browser was used.
6. **Enquiry delivery:** enquiries are only stored on the server's disk. Add email or chat delivery, or a persistent disk, if the form should be relied on.
7. **Figma and Canva files** are specified in `FIGMA-DESIGN-SYSTEM.md`, not created.
