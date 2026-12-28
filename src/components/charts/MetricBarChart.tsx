import { useState } from 'react';

export interface BarDatum {
  label: string;
  value: number;
  displayValue: string;
  secondaryInfo?: string;
  highlight?: boolean;
}

export interface MetricBarChartProps {
  title: string;
  subtitle?: string;
  dataset: string;
  metricName: string;
  maxValue: number;
  unit?: string;
  data: BarDatum[];
  source: string;
  limitations: string;
  csvFilename?: string;
}

export default function MetricBarChart({
  title,
  subtitle,
  dataset,
  metricName,
  maxValue,
  unit = '',
  data,
  source,
  limitations,
  csvFilename,
}: MetricBarChartProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const downloadCsv = () => {
    const header = `method,${metricName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}\n`;
    const rows = data.map((d) => `"${d.label}",${d.value}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvFilename || 'benchmark_metrics.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <figure className="surface-card my-6 p-5" aria-label={title}>
      <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-3.5 sm:flex-row sm:items-start">
        <div>
          <p className="eyebrow m-0">{metricName}</p>
          <h3 className="m-0 mt-1 font-serif text-base font-semibold text-[var(--text-primary)] sm:text-lg">
            {title}
          </h3>
          {subtitle && <p className="m-0 mt-0.5 text-xs text-[var(--text-muted)]">{subtitle}</p>}
        </div>
        {csvFilename && (
          <button type="button" onClick={downloadCsv} className="btn-secondary shrink-0 px-2.5 py-1 text-xs">
            CSV
          </button>
        )}
      </div>

      <p className="m-0 mt-3 text-xs text-[var(--text-muted)]">
        <strong>Dataset:</strong> {dataset}
      </p>

      {/* Accessible Horizontal Bars */}
      <div className="mt-4 space-y-3" role="list" aria-label={`${title} bar values`}>
        {data.map((item, idx) => {
          const pct = Math.min(100, Math.max(0, (item.value / maxValue) * 100));
          const isFocused = focusedIndex === idx;
          return (
            <div
              key={item.label}
              role="listitem"
              tabIndex={0}
              onFocus={() => setFocusedIndex(idx)}
              onBlur={() => setFocusedIndex(null)}
              onMouseEnter={() => setFocusedIndex(idx)}
              onMouseLeave={() => setFocusedIndex(null)}
              className={`rounded p-1.5 transition-colors ${
                isFocused ? 'bg-[var(--surface-subtle)]' : ''
              }`}
            >
              <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                <span className="tabular-nums shrink-0 font-mono font-semibold text-[var(--text-primary)]">
                  {item.displayValue}
                  {unit}
                </span>
              </div>
              <div className="h-5 w-full overflow-hidden rounded border border-[var(--border)] bg-[var(--surface-subtle)]">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: item.highlight ? 'var(--chart-accent)' : 'var(--chart-neutral)',
                  }}
                />
              </div>
              {item.secondaryInfo && (
                <p className="m-0 mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                  {item.secondaryInfo}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Accessible Data Table */}
      <details className="mt-4">
        <summary className="cursor-pointer font-mono text-xs font-medium text-[var(--text-primary)]">
          View Data Table
        </summary>
        <div className="data-table-wrap mt-2">
          <table className="data-table">
            <thead>
              <tr>
                <th>Method / Condition</th>
                <th className="num">{metricName}</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.label}>
                  <td>{d.label}</td>
                  <td className="num font-semibold">
                    {d.displayValue}
                    {unit}
                  </td>
                  <td className="text-xs text-[var(--text-muted)]">{d.secondaryInfo || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <figcaption className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
        <p className="m-0">
          <strong>Source:</strong> {source}
        </p>
        <p className="m-0 mt-1">
          <strong>Limitations:</strong> {limitations}
        </p>
      </figcaption>
    </figure>
  );
}
