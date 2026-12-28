# Bakhom Ramzy — Personal Academic & AI Engineering Website

Production-ready static personal website for **Bakhom Hany Mounir Ramzy**, designed for university professors, graduate admissions committees, scholarship and research internship reviewers, AI engineering recruiters, and research collaborators.

## Technology Stack

- **Framework:** [Astro 5](https://astro.build/) (static site generation, zero runtime backend required)
- **Language:** TypeScript (`strict` mode)
- **Styling:** Tailwind CSS v4 + centralized CSS custom properties (light & dark themes)
- **Typography:** Self-hosted `Source Serif 4`, `Inter`, and `JetBrains Mono` via `@fontsource`
- **Interactivity:** Selective React 19 islands (`DistilBertExplorer`, `CloudPilotExplorer`, `MetricBarChart`, `PublicationFilterList`, `ProjectFilterGrid`)
- **Writing & Math:** Astro Content Collections + MDX + KaTeX (`remark-math`, `rehype-katex`)
- **Search:** Client-side search modal (`Ctrl+K` / `Cmd+K`) backed by static `/search-index.json` + Pagefind build indexing
- **Testing & QA:** Vitest, Playwright, `@axe-core/playwright` (WCAG 2.2 AA), custom content/benchmark/link validators
- **Deployment:** GitHub Pages via GitHub Actions (supports both root user site and repository subpath via `BASE_PATH`)

## Local Development & Verification Commands

```bash
npm ci                 # Install exact locked dependencies
npm run dev            # Start local dev server at http://localhost:4321
npm run check          # Astro check + TypeScript check + content & benchmark validation
npm run test           # Run Vitest unit tests
npm run build          # Build static production site to dist/ and index with Pagefind
npm run validate:links # Verify all internal links in dist/
npm run preview        # Preview the production build locally
npm run test:e2e       # Run Playwright E2E, responsive, and WCAG 2.2 AA axe-core tests
```

## Project Structure

```text
.
├── .github/workflows/       # CI and GitHub Pages deployment workflows
├── public/
│   ├── documents/           # Approved downloadable CV PDFs only
│   ├── favicon/             # Minimalist BR SVG favicon
│   ├── og-default.svg       # Default social preview graphic
│   └── robots.txt
├── scripts/
│   ├── validate-benchmarks/ # Mathematical & metric integrity checks
│   ├── validate-content/    # Publication, privacy, and draft leakage checks
│   └── validate-links/      # Built dist/ internal link verifier
├── src/
│   ├── components/          # Header, Footer, SearchModal, Charts, Filters, SEO
│   ├── content/blog/        # MDX technical articles (drafts excluded from production)
│   ├── data/                # Single source of truth for profile, pubs, projects, benchmarks
│   ├── layouts/             # BaseLayout, ResearchLayout, ProjectLayout, ArticleLayout
│   ├── pages/               # All routes, search-index.json.ts, rss.xml.ts
│   ├── styles/              # Centralized theme tokens and editorial CSS
│   └── utils/               # Base-path helpers, CV inspector, JSON-LD generators
└── tests/
    ├── unit/                # Vitest research integrity and hygiene tests
    └── e2e/                 # Playwright functional, responsive, and axe-core tests
```

## Documentation

- [CONTENT_GUIDE.md](CONTENT_GUIDE.md) — How to update bio, publications, projects, benchmarks, articles, and CVs
- [DEPLOYMENT.md](DEPLOYMENT.md) — Step-by-step GitHub Pages deployment (root or subpath)
- [CONTRIBUTING.md](CONTRIBUTING.md) — Code conventions, schemas, and testing workflow
- [QUALITY_REPORT.md](QUALITY_REPORT.md) — Actual measured build, test, accessibility, and responsiveness results
- [CONTENT_REVIEW.md](CONTENT_REVIEW.md) — Private editorial review notes (excluded from `dist/`)
