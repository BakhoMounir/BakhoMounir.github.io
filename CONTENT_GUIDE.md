# Content Maintenance Guide

This website separates structured factual data (`src/data/`) and long-form writing (`src/content/blog/`) from UI components so you can maintain it cleanly throughout graduate school and your research career.

## 1. Update Personal Biography, Graduation Status, or Availability

Edit `src/data/profile.ts`:

```ts
export const profile: ProfileConfig = {
  // ...
  headline: 'MSc Student & AI Researcher',
  expectedGraduation: '2027 (Completed)',
  lastUpdated: 'June 2027',
  availabilityNote: 'Available for Summer 2027 research internships.',
};
```

## 2. Update Professional & Academic Profile Links

Edit `src/data/social-links.ts`. Links with `includeInSameAs: true` are automatically propagated into the homepage JSON-LD `Person.sameAs` schema, header/footer links, and `/contact`.

## 3. Add a New Publication

Edit `src/data/publications.ts` and append a new `Publication` object:

```ts
{
  id: 'ramzy-2027-cloudpilot',
  slug: 'cloudpilot-selective-llm-routing',
  title: 'CloudPilot: Deterministic Cross-Layer Repository Analysis with Safe, Selective LLM Assistance',
  authors: ['Bakhom Ramzy', '...'],
  personalAuthorName: 'Bakhom Ramzy',
  year: 2027,
  venueShort: 'Venue 2027',
  venueFull: 'Full Proceedings Name',
  type: 'Conference Paper',
  status: 'published',
  publicDisplay: true,
  pages: '1–10',
  firstPage: '1',
  lastPage: '10',
  summary: 'Concise factual summary...',
  contribution: 'First author...',
  doi: '10.xxxx/xxxxx',
  officialUrl: 'https://...',
  caseStudyHref: '/research/cloudpilot',
  topics: ['Agentic AI', 'Software Engineering'],
  featured: true,
  plainCitation: '...',
  bibtex: `@inproceedings{...}`,
}
```

The homepage publication count, `/publications` filter list, BibTeX export, and JSON-LD `ScholarlyArticle` metadata update automatically.

## 4. Publish or Add a Technical Blog Article

Draft articles live in `src/content/blog/` with `draft: true`.

- To **publish** an existing draft after editorial review:
  1. Open the `.mdx` file in `src/content/blog/`.
  2. Set `draft: false` and add `publishedDate: 2027-01-15`.
  3. Run `npm run check && npm run build`.
- The article will automatically appear on `/blog`, on the homepage "Latest Writing" section, in `/search-index.json`, in `/rss.xml`, and in `sitemap-index.xml`.

## 5. Update Downloadable CV PDFs

Place verified PDF files inside `public/documents/`:

- `public/documents/Bakhom_Ramzy_Academic_CV.pdf`
- `public/documents/Bakhom_Ramzy_Technical_CV.pdf`

`src/utils/cv.ts` inspects `public/documents/` at build time. When `Bakhom_Ramzy_Technical_CV.pdf` is added, its file size, last-updated date, and download buttons automatically appear on `/cv`, the homepage, and the footer—no code edits required.

## 6. Add a New Project or Research Case Study

- **Engineering project:** Add an entry to `src/data/projects.ts` and create `src/pages/projects/<slug>.astro` using `ProjectLayout.astro`.
- **Research case study:** Add an entry to `src/data/research.ts` and create `src/pages/research/<slug>.astro` using `ResearchLayout.astro`.

## 7. Add Verified Benchmark Data & Charts

Add structured numbers to `src/data/benchmarks/index.ts`, add corresponding mathematical invariants to `scripts/validate-benchmarks/index.mjs` and `tests/unit/research-integrity.test.ts`, and render with `<MetricBarChart client:visible ... />`.

## 8. Add a Real Portrait Photo (Optional)

If you later choose to replace the homepage empirical research figure with a real portrait:
1. Optimize your portrait to WebP (`public/images/bakhom-ramzy-portrait.webp`, e.g. 640×640).
2. Update the right column of the hero in `src/pages/index.astro` with explicit `width`, `height`, and descriptive `alt` text.
