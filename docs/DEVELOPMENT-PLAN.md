# Development plan

Stack: keep the existing Node/Express + server-rendered pages. A React/TypeScript rewrite was considered and rejected: the current stack is small, tested and fast, and a rewrite would add risk and dependencies for no user benefit.

## Done
Pages, API, B2B/B2C paths, WhatsApp flows, 25-logo wall, 14 case studies, static export, 14 smoke tests.

## Next (priority order)
1. Browser QA at 390 / 768 / 1440 px, light and dark OS settings; fix anything cropped or cramped.
2. Playwright tests (nav links, filters, lightbox keyboard, form validation) and axe accessibility checks.
3. Lighthouse pass; tune image sizes.
4. Real case-study text (background, challenge, direction) from Dilli; nothing invented.
5. Confirm spellings, brand violet, budget ranges, social links, contact details.
6. Email/Slack delivery for enquiries; deploy (Render/Railway/Fly), set `SITE_URL`, `ADMIN_TOKEN`.
