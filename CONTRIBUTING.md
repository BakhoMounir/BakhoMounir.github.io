# Contributing & Development Workflow

## Code Conventions

- **TypeScript:** Strict mode enabled (`astro/tsconfigs/strict`). Avoid `any`.
- **Styling:** Use CSS custom properties defined in `src/styles/global.css` (`--bg`, `--surface`, `--text-primary`, `--accent`, etc.) so both light and dark themes remain WCAG 2.2 AA compliant.
- **Single Source of Truth:** Never duplicate publication lists, benchmark numbers, or profile metadata across pages. Import from `src/data/`.
- **Draft & Privacy Safety:** Never commit private datasets, unpublished manuscripts, phone numbers, or API secrets. Keep unpublished articles marked `draft: true`.

## Verification Checklist Before Pushing

```bash
npm run check          # Astro diagnostics, TypeScript, content & benchmark validators
npm run test           # Vitest unit tests
npm run build          # Static production build + Pagefind indexing
npm run validate:links # Internal link check against dist/
npm run test:e2e       # Playwright E2E, mobile overflow, and axe-core accessibility
```
