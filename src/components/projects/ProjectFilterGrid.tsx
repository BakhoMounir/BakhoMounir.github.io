import { useEffect, useMemo, useState } from 'react';
import type { ProjectCategory, ProjectEntry } from '@data/projects';

interface Props {
  projects: ProjectEntry[];
  featured: ProjectEntry[];
  categories: ProjectCategory[];
  basePath: string;
}

export default function ProjectFilterGrid({ projects, featured, categories, basePath }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const years = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => String(p.sortYear)))).sort().reverse();
    return ['All', ...unique];
  }, [projects]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    const yr = params.get('year');
    const q = params.get('q');
    if (cat && (cat === 'All' || categories.includes(cat as ProjectCategory))) {
      setSelectedCategory(cat);
    }
    if (yr && years.includes(yr)) setSelectedYear(yr);
    if (q) setQuery(q);
  }, [categories, years]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (selectedYear !== 'All') params.set('year', selectedYear);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [selectedCategory, selectedYear, query]);

  const isFiltering =
    selectedCategory !== 'All' || selectedYear !== 'All' || query.trim().length > 0;

  const filteredArchive = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((proj) => {
        if (selectedCategory !== 'All' && !proj.categories.includes(selectedCategory as ProjectCategory)) {
          return false;
        }
        if (selectedYear !== 'All' && String(proj.sortYear) !== selectedYear) {
          return false;
        }
        if (q) {
          const hay = `${proj.title} ${proj.summary} ${proj.problemStatement} ${proj.technologies.join(' ')} ${proj.categories.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.sortYear - a.sortYear || (a.featuredOrder || 99) - (b.featuredOrder || 99));
  }, [projects, selectedCategory, selectedYear, query]);

  const resolveHref = (href: string) => {
    const cleanBase = basePath.replace(/\/+$/, '');
    const cleanHref = href.startsWith('/') ? href : `/${href}`;
    return cleanBase ? `${cleanBase}${cleanHref}` : cleanHref;
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedYear('All');
    setQuery('');
  };

  const leadFeatured = featured[0];
  const restFeatured = featured.slice(1);

  return (
    <div>
      {/* Search, Year & Category Filter Bar */}
      <div className="surface-card mb-8 p-4">
        <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-6">
            <label htmlFor="project-search" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Search Archive
            </label>
            <input
              id="project-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title, problem, or technology (e.g., PyTorch, pgvector, Docker)..."
              className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <label htmlFor="project-year" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Year
            </label>
            <select
              id="project-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y === 'All' ? 'All years' : y}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 sm:col-span-3 sm:justify-end">
            <span className="font-mono text-xs text-[var(--text-muted)]" aria-live="polite">
              {filteredArchive.length} of {projects.length}
            </span>
            {isFiltering && (
              <button type="button" onClick={resetFilters} className="btn-secondary px-2.5 py-1 text-xs">
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by domain">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`rounded border px-2.5 py-1 text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Section (Collapses cleanly while filtering) */}
      {!isFiltering && leadFeatured && (
        <section aria-label="Featured projects" className="mb-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-[var(--border)] pb-2.5">
            <h2 className="m-0 text-xl">Featured Research &amp; Engineering ({featured.length})</h2>
            <span className="font-mono text-xs text-[var(--text-muted)]">Ordered by primary impact</span>
          </div>

          {/* Lead Story */}
          <article className="surface-card surface-card-interactive mb-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="status-label status-label--prep">Lead Project · Manuscript in Preparation</span>
              <span className="font-mono text-xs text-[var(--text-muted)]">{leadFeatured.year}</span>
            </div>
            <h3 className="mt-3 font-serif text-2xl font-semibold text-[var(--text-primary)]">
              <a href={resolveHref(leadFeatured.canonicalHref || '/research/cloudpilot')} className="text-[var(--text-primary)] hover:text-[var(--accent)]">
                {leadFeatured.title}
              </a>
            </h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Question:</strong> {leadFeatured.problemStatement}
            </p>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Contribution:</strong> {leadFeatured.contribution}
            </p>
            <div className="mt-3 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Verified Result:</strong> {leadFeatured.keyResult}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
              {leadFeatured.canonicalHref && (
                <a href={resolveHref(leadFeatured.canonicalHref)} className="text-[var(--accent)] hover:underline">
                  Read Canonical Case Study →
                </a>
              )}
              {leadFeatured.githubUrl && (
                <a href={leadFeatured.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  Public Engineering Branch ↗
                </a>
              )}
            </div>
          </article>

          {/* Remaining 5 Featured Projects */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {restFeatured.map((proj) => (
              <article key={proj.slug} className="surface-card surface-card-interactive flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="status-label">
                      {proj.isCanonicalResearch ? 'Research' : 'Engineering'} · {proj.year}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-serif text-base font-semibold text-[var(--text-primary)]">
                    <a href={resolveHref(proj.canonicalHref || '/projects')} className="text-[var(--text-primary)] hover:text-[var(--accent)]">
                      {proj.shortTitle}
                    </a>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {proj.problemStatement}
                  </p>
                  <p className="mt-2 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5 text-xs text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">Result:</strong> {proj.keyResult}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-3 text-xs font-medium">
                  {proj.canonicalHref && (
                    <a href={resolveHref(proj.canonicalHref)} className="text-[var(--accent)] hover:underline">
                      Case Study →
                    </a>
                  )}
                  {proj.paperUrl && (
                    <a href={proj.paperUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      Paper ↗
                    </a>
                  )}
                  {proj.githubUrl && (
                    <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      Code ↗
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-secondary)] hover:underline">
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Complete Projects Archive (All Unique Projects, Newest-First) */}
      <section aria-label="Complete projects archive">
        <div className="mb-4 flex items-baseline justify-between border-b border-[var(--border)] pb-2.5">
          <h2 className="m-0 text-xl">
            {isFiltering
              ? `Matching Projects (${filteredArchive.length})`
              : `All Projects Archive (${projects.length})`}
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">Sorted newest first</span>
        </div>

        {filteredArchive.length === 0 ? (
          <div className="surface-card p-8 text-center">
            <p className="m-0 text-sm text-[var(--text-secondary)]">
              No projects match your current filters.
            </p>
            <button type="button" onClick={resetFilters} className="btn-secondary mt-3 text-xs">
              Reset Filters
            </button>
          </div>
        ) : (
          <ol className="m-0 space-y-3 p-0 list-none">
            {filteredArchive.map((proj) => (
              <li key={proj.slug} className="surface-card p-4 sm:p-5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                  <div className="min-w-0">
                    <h3 className="m-0 font-serif text-base font-semibold text-[var(--text-primary)]">
                      {proj.canonicalHref ? (
                        <a href={resolveHref(proj.canonicalHref)} className="text-[var(--text-primary)] hover:text-[var(--accent)]">
                          {proj.title}
                        </a>
                      ) : proj.githubUrl ? (
                        <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-primary)] hover:text-[var(--accent)]">
                          {proj.title} ↗
                        </a>
                      ) : (
                        proj.title
                      )}
                    </h3>
                    <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {proj.summary}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="status-label capitalize">{proj.status}</span>
                    <span className="font-mono text-xs text-[var(--text-muted)]">{proj.year}</span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {proj.technologies.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                    {proj.canonicalHref && (
                      <a href={resolveHref(proj.canonicalHref)} className="text-[var(--accent)] hover:underline">
                        Case Study →
                      </a>
                    )}
                    {proj.paperUrl && (
                      <a href={proj.paperUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        Paper ↗
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        GitHub ↗
                      </a>
                    )}
                    {proj.extraLinks?.map((ex) => (
                      <a key={ex.url} href={ex.url} target="_blank" rel="noopener noreferrer" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                        {ex.label} ↗
                      </a>
                    ))}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-secondary)] hover:underline">
                        Live Demo ↗
                      </a>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
