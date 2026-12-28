import React, { useEffect, useMemo, useState } from 'react';
import type { Publication } from '@data/publications';

interface Props {
  publications: Publication[];
  basePath: string;
}

export default function PublicationFilterList({ publications, basePath }: Props) {
  const [query, setQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState('All');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openBibtexId, setOpenBibtexId] = useState<string | null>(null);

  const years = useMemo(
    () => ['All', ...Array.from(new Set(publications.map((p) => String(p.year)))).sort().reverse()],
    [publications]
  );
  const topics = useMemo(
    () => ['All', ...Array.from(new Set(publications.flatMap((p) => p.topics))).sort()],
    [publications]
  );
  const types = useMemo(
    () => ['All', ...Array.from(new Set(publications.map((p) => p.type))).sort()],
    [publications]
  );

  // Sync from URL query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const y = params.get('year');
    const t = params.get('topic');
    const ty = params.get('type');
    if (q) setQuery(q);
    if (y && years.includes(y)) setSelectedYear(y);
    if (t && topics.includes(t)) setSelectedTopic(t);
    if (ty && types.includes(ty)) setSelectedType(ty);
  }, [years, topics, types]);

  // Update URL query params cleanly
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedYear !== 'All') params.set('year', selectedYear);
    if (selectedTopic !== 'All') params.set('topic', selectedTopic);
    if (selectedType !== 'All') params.set('type', selectedType);
    const qs = params.toString();
    const newUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [query, selectedYear, selectedTopic, selectedType]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((pub) => {
      if (selectedYear !== 'All' && String(pub.year) !== selectedYear) return false;
      if (selectedTopic !== 'All' && !pub.topics.includes(selectedTopic)) return false;
      if (selectedType !== 'All' && pub.type !== selectedType) return false;
      if (q) {
        const hay = `${pub.title} ${pub.authors.join(' ')} ${pub.venueFull} ${pub.topics.join(' ')} ${pub.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [publications, query, selectedYear, selectedTopic, selectedType]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Fallback
    }
  };

  const downloadBibtex = (pub: Publication) => {
    const blob = new Blob([pub.bibtex + '\n'], { type: 'application/x-bibtex;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pub.slug}.bib`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resolveHref = (href: string) => {
    const cleanBase = basePath.replace(/\/+$/, '');
    const cleanHref = href.startsWith('/') ? href : `/${href}`;
    return cleanBase ? `${cleanBase}${cleanHref}` : cleanHref;
  };

  return (
    <div>
      {/* Filter Controls */}
      <div className="surface-card mb-8 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="pub-search" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Search
          </label>
          <input
            id="pub-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, author, venue..."
            className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="pub-year" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Year
          </label>
          <select
            id="pub-year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pub-topic" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Research Topic
          </label>
          <select
            id="pub-topic"
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {topics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pub-type" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Publication Type
          </label>
          <select
            id="pub-type"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="mt-1 w-full rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            {types.map((ty) => (
              <option key={ty} value={ty}>{ty}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <p className="m-0 text-sm text-[var(--text-secondary)]">
            No publications match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedYear('All');
              setSelectedTopic('All');
              setSelectedType('All');
            }}
            className="btn-secondary mt-3 text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <ol className="m-0 space-y-6 p-0 list-none">
          {filtered.map((pub) => (
            <li key={pub.id} id={pub.slug} className="surface-card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="status-label status-label--published">Published</span>
                <span className="status-label">{pub.type}</span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {pub.venueShort} · {pub.year} · pp. {pub.pages}
                </span>
              </div>

              <h2 className="mt-3 font-serif text-xl font-semibold text-[var(--text-primary)]">
                {pub.title}
              </h2>

              <p className="mt-2 mb-0 text-sm text-[var(--text-secondary)]">
                {pub.authors.map((author, idx) => (
                  <React.Fragment key={author}>
                    {idx > 0 && ', '}
                    {author === pub.personalAuthorName ? (
                      <strong className="font-semibold text-[var(--text-primary)] underline decoration-[var(--accent)]/50 underline-offset-2">
                        {author}
                      </strong>
                    ) : (
                      author
                    )}
                  </React.Fragment>
                ))}
              </p>

              <p className="mt-1 mb-0 text-xs text-[var(--text-muted)]">
                {pub.venueFull}
                {pub.location ? `, ${pub.location}` : ''}
                {pub.publisher ? ` · ${pub.publisher}` : ''}
                {pub.doi ? ` · DOI: ${pub.doi}` : ''}
              </p>

              <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {pub.summary}
              </p>

              <p className="mt-2 text-xs text-[var(--text-muted)]">
                <strong className="text-[var(--text-primary)]">Role &amp; Contribution:</strong> {pub.contribution}
              </p>

              {/* Actions */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
                <a
                  href={pub.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  Official Publication ↗
                </a>
                <a href={resolveHref(pub.caseStudyHref)} className="btn-secondary px-3 py-1.5 text-xs">
                  Research Case Study
                </a>
                {pub.codeUrl && (
                  <a
                    href={pub.codeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Code ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => copyText(pub.bibtex, `bib-${pub.id}`)}
                  className="btn-ghost border border-[var(--border)] px-2.5 py-1.5 text-xs"
                >
                  {copiedId === `bib-${pub.id}` ? 'BibTeX Copied ✓' : 'Copy BibTeX'}
                </button>
                <button
                  type="button"
                  onClick={() => downloadBibtex(pub)}
                  className="btn-ghost border border-[var(--border)] px-2.5 py-1.5 text-xs"
                >
                  Download .bib
                </button>
                <button
                  type="button"
                  onClick={() => copyText(pub.plainCitation, `plain-${pub.id}`)}
                  className="btn-ghost border border-[var(--border)] px-2.5 py-1.5 text-xs"
                >
                  {copiedId === `plain-${pub.id}` ? 'Citation Copied ✓' : 'Copy Citation'}
                </button>
                <button
                  type="button"
                  onClick={() => setOpenBibtexId((prev) => (prev === pub.id ? null : pub.id))}
                  aria-expanded={openBibtexId === pub.id}
                  className="btn-ghost px-2 py-1.5 font-mono text-xs"
                >
                  {openBibtexId === pub.id ? 'Hide BibTeX' : 'Show BibTeX'}
                </button>
              </div>

              {openBibtexId === pub.id && (
                <pre tabIndex={0} className="mt-3 overflow-x-auto rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 font-mono text-xs text-[var(--text-primary)]">
                  <code>{pub.bibtex}</code>
                </pre>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
