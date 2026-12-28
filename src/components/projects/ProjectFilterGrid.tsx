import { useEffect, useMemo, useState } from 'react';
import type { ProjectCategory, ProjectEntry } from '@data/projects';

interface Props {
  projects: ProjectEntry[];
  categories: ProjectCategory[];
  basePath: string;
}

export default function ProjectFilterGrid({ projects, categories, basePath }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    const q = params.get('q');
    if (cat && (cat === 'All' || categories.includes(cat as ProjectCategory))) {
      setSelectedCategory(cat);
    }
    if (q) setQuery(q);
  }, [categories]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    if (query.trim()) params.set('q', query.trim());
    const qs = params.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [selectedCategory, query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((proj) => {
      if (selectedCategory !== 'All' && !proj.categories.includes(selectedCategory as ProjectCategory)) {
        return false;
      }
      if (q) {
        const hay = `${proj.title} ${proj.problemStatement} ${proj.technologies.join(' ')} ${proj.categories.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, selectedCategory, query]);

  const resolveHref = (href: string) => {
    const cleanBase = basePath.replace(/\/+$/, '');
    const cleanHref = href.startsWith('/') ? href : `/${href}`;
    return cleanBase ? `${cleanBase}${cleanHref}` : cleanHref;
  };

  return (
    <div>
      {/* Search + Category Filter Bar */}
      <div className="surface-card mb-8 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="project-search" className="sr-only">
            Filter engineering projects by keyword or technology
          </label>
          <input
            id="project-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, problem, or technology (e.g., PyTorch, pgvector, Docker)..."
            className="w-full max-w-md rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Showing {filtered.length} of {projects.length} projects
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by domain">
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

      {/* Project Cards */}
      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <p className="m-0 text-sm text-[var(--text-secondary)]">
            No projects match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setQuery('');
            }}
            className="btn-secondary mt-3 text-xs"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((proj) => (
            <article key={proj.slug} className="surface-card surface-card-interactive flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="status-label">
                    {proj.status === 'ongoing' ? 'Ongoing' : 'Completed'} · {proj.year}
                  </span>
                  {proj.isCanonicalResearch && (
                    <span className="font-mono text-[11px] text-[var(--accent-secondary)]">
                      Canonical Research Case Study
                    </span>
                  )}
                </div>

                <h2 className="mt-3 font-serif text-lg font-semibold text-[var(--text-primary)]">
                  <a href={resolveHref(proj.canonicalHref)} className="text-[var(--text-primary)] hover:text-[var(--accent)]">
                    {proj.title}
                  </a>
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {proj.problemStatement}
                </p>

                <div className="mt-3 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3 text-xs">
                  <span className="font-mono font-semibold text-[var(--text-primary)]">Verified Result: </span>
                  <span className="text-[var(--text-secondary)]">{proj.keyResult}</span>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {proj.technologies.slice(0, 6).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--border)] pt-4 text-xs font-medium">
                <a href={resolveHref(proj.canonicalHref)} className="text-[var(--accent)] hover:underline">
                  Read Case Study →
                </a>
                {proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    GitHub ↗
                  </a>
                )}
                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--accent-secondary)] hover:underline"
                  >
                    Live Demo ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
