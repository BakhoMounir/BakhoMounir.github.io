# Quality Assurance & Verification Report

This report documents **actual measured verification results** executed against the built static site (`dist/`). No scores or metrics are estimated or fabricated.

## 1. Build & Static Type Checking

| Check | Command | Actual Result |
| :--- | :--- | :--- |
| Astro diagnostics | `npx astro check` | **PASSED** — 0 errors, 0 warnings, 0 hints across 56 files |
| TypeScript strict check | `npx tsc --noEmit` | **PASSED** — 0 errors |
| Static production build | `npm run build` | **PASSED** — 21 static pages built in ~3.0s; `sitemap-index.xml`, `rss.xml`, `search-index.json` generated |
| Pagefind static search indexing | `npx pagefind --site dist` | **PASSED** — 21 pages, 2,265 words indexed in 0.041s |

## 2. Content, Benchmark & Link Integrity

| Check | Command | Actual Result |
| :--- | :--- | :--- |
| Content & privacy validation | `node scripts/validate-content/index.mjs` | **PASSED** — Academic CV PDF verified (118,782 bytes), zero forbidden papers (`ICHSSAI-26`), zero exposed phone numbers, zero `TODO`/placeholders, zero draft blog posts leaked into `dist/blog/` |
| Benchmark mathematical invariants | `node scripts/validate-benchmarks/index.mjs` | **PASSED** — Verified 296→36 = 87.8% reduction, 1/50 = 2%, 50/50 = 100%, 250/250 = 100%, DistilBERT batch 1 (5.04×) & batch 64 (0.86×), Macro-F1 vs. Micro-F1 separation, Hit@5 vs. Precision@5/Recall@5 separation |
| Internal link verification | `npm run validate:links` | **PASSED** — 0 broken internal links across all 21 built HTML pages |

## 3. Unit Tests (Vitest)

- **Command:** `npm run test`
- **Actual Result:** **7 / 7 tests passed** (`tests/unit/research-integrity.test.ts`, 387 ms).

## 4. End-to-End, Responsive & Accessibility Tests (Playwright + axe-core)

- **Command:** `npm run test:e2e` (Chromium against `astro preview` production build)
- **Actual Result:** **34 / 34 tests passed** (11.4 s):
  - **18 core routes** loaded with HTTP `< 400`, zero console errors, visible `<h1>`, and zero desktop horizontal overflow.
  - **Mobile viewports (320px and 375px)** verified with zero horizontal overflow across `/`, `/research/efficient-transformer-inference`, `/research/cloudpilot`, `/publications`, and `/projects`.
  - **Interactive features verified:** theme toggle persistence across navigation, global search dialog (`Ctrl+K` / button) with filtering and Escape close, DistilBERT interactive benchmark explorer (batch selector & tabs), CloudPilot 5-panel results explorer, Publications search + BibTeX toggle, Projects category filter, Academic CV PDF download (`HTTP 200`, `application/pdf`, `>50 KB`), and `/404` status handling.
  - **WCAG 2.2 AA accessibility (`@axe-core/playwright`):** **0 violations** in both **Light** and **Dark** themes across `/`, `/research/efficient-transformer-inference`, `/research/cloudpilot`, `/publications`, `/projects`, `/cv`, and `/contact` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`).

## 5. Issues Caught & Fixed During QA

1. **Search trigger accessible name (`label-content-name-mismatch`):** Removed mismatched `aria-label` in favor of `<span class="sr-only sm:not-sr-only">Search</span>` + `title="Search site (Ctrl+K)"`.
2. **Inline link differentiation (`link-in-text-block`, WCAG 1.4.1):** Added explicit underline styling to prose links (`main p a`, `.prose-academic li a`) so links never rely on color alone.
3. **Scrollable code block keyboard access (`scrollable-region-focusable`):** Added `tabindex="0"` to scrollable `<pre>` BibTeX blocks.
4. **Dark-mode active batch button contrast:** Replaced Tailwind `dark:` class with `[data-theme="dark"]`-aware CSS variables (`bg-[var(--accent-soft)] text-[var(--accent)]`) for >7:1 contrast in both themes.
5. **320px mobile overflow on homepage:** Switched the hero metric strip to `grid-cols-1 sm:grid-cols-2` and added `overflow-x: clip` on `html`.
6. **Interactive chart hydration timing:** Upgraded `DistilBertExplorer` and `CloudPilotExplorer` to `client:load` (~3.0 KB gzipped each) for immediate interactivity.

## 6. Visual Review & Known Limitations

- **Visual Screenshots Inspected:** Desktop Light (1440×900), Desktop Dark (1440×900), Mobile (375×812), Publications, Projects, DistilBERT Case Study, and CloudPilot Case Study.
- **Lighthouse CLI:** Not installed in the local test environment; therefore, no Lighthouse scores are claimed here. Run `npx lighthouse http://127.0.0.1:4321` locally after `npm run preview` to record lab Lighthouse scores.
- **Cross-browser E2E:** Executed in Chromium; Firefox and WebKit Playwright binaries were not downloaded to avoid unnecessary bandwidth, and can be added to `playwright.config.ts` in CI or locally via `npx playwright install firefox webkit`.
- **Missing Technical CV PDF:** `Bakhom_Ramzy_Technical_CV.pdf` was not present in the workspace; its download link is hidden automatically until the file is placed in `public/documents/`.
