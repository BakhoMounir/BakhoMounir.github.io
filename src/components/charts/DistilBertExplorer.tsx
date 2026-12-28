import { useState } from 'react';
import { distilbertBenchmarks } from '@data/benchmarks/index';

type ViewMode = 'speedup' | 'throughput' | 'latency' | 'accuracy';

export default function DistilBertExplorer() {
  const [view, setView] = useState<ViewMode>('speedup');
  const [selectedBatch, setSelectedBatch] = useState<number>(16);

  const sweep = distilbertBenchmarks.fullSweep;
  const activePoint = sweep.find((p) => p.batchSize === selectedBatch) || sweep[0];

  const downloadCsv = () => {
    const header = 'batch_size,fp32_throughput_sps,int8_throughput_sps,relative_speedup,fp32_p95_ms,int8_p95_ms\n';
    const rows = sweep
      .map(
        (p) =>
          `${p.batchSize},${p.fp32Throughput},${p.int8Throughput},${p.relativeSpeedup},${p.fp32P95Ms},${p.int8P95Ms}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'distilbert_cpu_int8_vs_fp32_summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Interactive DistilBERT INT8 Benchmark Explorer"
      className="surface-card my-8 p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="eyebrow m-0">Interactive Benchmark Explorer</p>
          <h3 className="m-0 mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
            {distilbertBenchmarks.title}
          </h3>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
            {distilbertBenchmarks.hardware} · {distilbertBenchmarks.model}
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
        >
          Download CSV
        </button>
      </div>

      {/* View Mode Tabs */}
      <div
        role="tablist"
        aria-label="Select benchmark metric view"
        className="mt-4 flex flex-wrap gap-1.5"
      >
        {(
          [
            { id: 'speedup', label: 'Relative Speedup (INT8 / FP32)' },
            { id: 'throughput', label: 'Throughput (samples/s)' },
            { id: 'latency', label: 'p95 Latency (ms)' },
            { id: 'accuracy', label: 'IMDb Accuracy (%)' },
          ] as Array<{ id: ViewMode; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={view === tab.id}
            onClick={() => setView(tab.id)}
            className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
              view === tab.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Batch Size Selector (for sweep views) */}
      {view !== 'accuracy' && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-[var(--text-muted)]">Inspect batch size:</span>
          {sweep.map((p) => (
            <button
              key={p.batchSize}
              type="button"
              onClick={() => setSelectedBatch(p.batchSize)}
              aria-pressed={selectedBatch === p.batchSize}
              className={`tabular-nums rounded border px-2.5 py-1 font-mono text-xs transition-colors ${
                selectedBatch === p.batchSize
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {p.batchSize}
            </button>
          ))}
        </div>
      )}

      {/* Visualization Canvas */}
      <div className="mt-5">
        {view === 'speedup' && (
          <div>
            <svg
              viewBox="0 0 640 230"
              className="h-auto w-full"
              role="img"
              aria-label="Bar chart of INT8 relative throughput speedup over FP32 from batch size 1 (5.04x) to batch size 64 (0.86x), with a 1.0x reference line."
            >
              {/* Y-axis ticks */}
              {[0, 1, 2, 3, 4, 5].map((tick) => {
                const y = 190 - (tick / 5.5) * 160;
                const isBaseline = tick === 1;
                return (
                  <g key={tick}>
                    <line
                      x1="48"
                      x2="620"
                      y1={y}
                      y2={y}
                      stroke={isBaseline ? 'var(--chart-warn)' : 'var(--chart-grid)'}
                      strokeWidth={isBaseline ? 1.5 : 1}
                      strokeDasharray={isBaseline ? '5 4' : undefined}
                    />
                    <text
                      x="40"
                      y={y + 4}
                      textAnchor="end"
                      fill={isBaseline ? 'var(--chart-warn)' : 'var(--text-muted)'}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fontWeight={isBaseline ? '600' : '400'}
                    >
                      {tick}.0×
                    </text>
                  </g>
                );
              })}

              <text
                x="618"
                y={190 - (1 / 5.5) * 160 - 6}
                textAnchor="end"
                fill="var(--chart-warn)"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                FP32 Baseline (1.00×)
              </text>

              {sweep.map((p, idx) => {
                const barW = 46;
                const slotW = (620 - 60) / sweep.length;
                const x = 60 + idx * slotW + (slotW - barW) / 2;
                const h = (p.relativeSpeedup / 5.5) * 160;
                const y = 190 - h;
                const isSelected = p.batchSize === selectedBatch;
                const isRegression = p.relativeSpeedup < 1.0;

                return (
                  <g
                    key={p.batchSize}
                    className="cursor-pointer"
                    onClick={() => setSelectedBatch(p.batchSize)}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={h}
                      rx="3"
                      fill={isRegression ? 'var(--chart-warn)' : 'var(--chart-accent)'}
                      opacity={isSelected ? 1 : 0.72}
                      stroke={isSelected ? 'var(--text-primary)' : 'none'}
                      strokeWidth={isSelected ? 1.5 : 0}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="var(--font-mono)"
                    >
                      {p.relativeSpeedup.toFixed(2)}×
                    </text>
                    <text
                      x={x + barW / 2}
                      y="212"
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      B{p.batchSize}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {view === 'throughput' && (
          <div>
            <svg
              viewBox="0 0 640 230"
              className="h-auto w-full"
              role="img"
              aria-label="Grouped bar chart of CPU FP32 vs CPU dynamic INT8 throughput in samples per second across batch sizes 1 to 64."
            >
              {[0, 25, 50, 75, 100].map((tick) => {
                const y = 190 - (tick / 110) * 160;
                return (
                  <g key={tick}>
                    <line x1="48" x2="620" y1={y} y2={y} stroke="var(--chart-grid)" strokeWidth="1" />
                    <text x="40" y={y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="11" fontFamily="var(--font-mono)">
                      {tick}
                    </text>
                  </g>
                );
              })}
              {sweep.map((p, idx) => {
                const slotW = (620 - 60) / sweep.length;
                const center = 60 + idx * slotW + slotW / 2;
                const bw = 20;
                const hFp = (p.fp32Throughput / 110) * 160;
                const hInt = (p.int8Throughput / 110) * 160;
                const isSelected = p.batchSize === selectedBatch;
                return (
                  <g key={p.batchSize} className="cursor-pointer" onClick={() => setSelectedBatch(p.batchSize)}>
                    <rect
                      x={center - bw - 2}
                      y={190 - hFp}
                      width={bw}
                      height={hFp}
                      rx="2"
                      fill="var(--chart-neutral)"
                      opacity={isSelected ? 1 : 0.72}
                    />
                    <rect
                      x={center + 2}
                      y={190 - hInt}
                      width={bw}
                      height={hInt}
                      rx="2"
                      fill="var(--chart-accent)"
                      opacity={isSelected ? 1 : 0.78}
                    />
                    <text x={center} y="212" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="var(--font-mono)">
                      B{p.batchSize}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-1 flex gap-4 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[var(--chart-neutral)]" /> CPU FP32 (samples/s)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[var(--chart-accent)]" /> CPU Dynamic INT8 (samples/s)
              </span>
            </div>
          </div>
        )}

        {view === 'latency' && (
          <div>
            <svg
              viewBox="0 0 640 230"
              className="h-auto w-full"
              role="img"
              aria-label="Grouped bar chart of CPU FP32 vs CPU dynamic INT8 p95 latency in milliseconds across batch sizes 1 to 64."
            >
              {[0, 400, 800, 1200, 1600].map((tick) => {
                const y = 190 - (tick / 1600) * 160;
                return (
                  <g key={tick}>
                    <line x1="56" x2="620" y1={y} y2={y} stroke="var(--chart-grid)" strokeWidth="1" />
                    <text x="48" y={y + 4} textAnchor="end" fill="var(--text-muted)" fontSize="10" fontFamily="var(--font-mono)">
                      {tick}ms
                    </text>
                  </g>
                );
              })}
              {sweep.map((p, idx) => {
                const slotW = (620 - 66) / sweep.length;
                const center = 66 + idx * slotW + slotW / 2;
                const bw = 20;
                const hFp = (p.fp32P95Ms / 1600) * 160;
                const hInt = (p.int8P95Ms / 1600) * 160;
                const isSelected = p.batchSize === selectedBatch;
                return (
                  <g key={p.batchSize} className="cursor-pointer" onClick={() => setSelectedBatch(p.batchSize)}>
                    <rect x={center - bw - 2} y={190 - hFp} width={bw} height={hFp} rx="2" fill="var(--chart-neutral)" opacity={isSelected ? 1 : 0.72} />
                    <rect x={center + 2} y={190 - hInt} width={bw} height={hInt} rx="2" fill="var(--chart-secondary)" opacity={isSelected ? 1 : 0.78} />
                    <text x={center} y="212" textAnchor="middle" fill="var(--text-muted)" fontSize="11" fontFamily="var(--font-mono)">
                      B{p.batchSize}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-1 flex gap-4 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[var(--chart-neutral)]" /> CPU FP32 p95 (ms)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[var(--chart-secondary)]" /> CPU Dynamic INT8 p95 (ms)
              </span>
            </div>
          </div>
        )}

        {view === 'accuracy' && (
          <div className="space-y-4 py-2">
            <p className="m-0 text-xs text-[var(--text-muted)]">
              Full 0–100% scale used intentionally to avoid visually exaggerating a +0.14 percentage-point difference on {distilbertBenchmarks.accuracy.dataset}.
            </p>
            {[
              { label: 'CPU Dynamic INT8', val: distilbertBenchmarks.accuracy.int8Percent, color: 'var(--chart-accent)' },
              { label: 'FP32 Baseline', val: distilbertBenchmarks.accuracy.fp32Percent, color: 'var(--chart-neutral)' },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{row.label}</span>
                  <span className="tabular-nums font-mono font-semibold text-[var(--text-primary)]">
                    {row.val.toFixed(2)}%
                  </span>
                </div>
                <div className="h-5 w-full overflow-hidden rounded bg-[var(--surface-subtle)] border border-[var(--border)]">
                  <div
                    className="h-full transition-all"
                    style={{ width: `${row.val}%`, backgroundColor: row.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Batch Explanation Callout */}
      {view !== 'accuracy' && (
        <div
          aria-live="polite"
          className="mt-4 rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 text-xs"
        >
          <p className="m-0 font-mono font-semibold text-[var(--text-primary)]">
            Batch Size {activePoint.batchSize}: INT8 {activePoint.int8Throughput.toFixed(2)} samples/s vs. FP32{' '}
            {activePoint.fp32Throughput.toFixed(2)} samples/s ({activePoint.relativeSpeedup.toFixed(2)}×)
          </p>
          <p className="m-0 mt-1 text-[var(--text-secondary)]">
            {activePoint.relativeSpeedup >= 1.5
              ? `At batch size ${activePoint.batchSize}, dynamic INT8 substantially improves CPU throughput and reduces p95 latency (${activePoint.int8P95Ms.toFixed(1)} ms vs. ${activePoint.fp32P95Ms.toFixed(1)} ms).`
              : activePoint.relativeSpeedup >= 1.0
                ? `At batch size ${activePoint.batchSize}, dynamic INT8 remains faster than FP32, though relative gains narrow compared to batch size 1.`
                : `At batch size ${activePoint.batchSize}, dynamic INT8 becomes slower than FP32 (${activePoint.relativeSpeedup.toFixed(2)}× throughput, ${activePoint.int8P95Ms.toFixed(1)} ms vs. ${activePoint.fp32P95Ms.toFixed(1)} ms p95 latency), demonstrating that quantization gains are batch-conditional.`}
          </p>
        </div>
      )}

      {/* Accessible Data Table */}
      <details className="mt-5" open>
        <summary className="cursor-pointer font-mono text-xs font-medium text-[var(--text-primary)]">
          Underlying Verified Benchmark Table (Batch 1–64)
        </summary>
        <div className="data-table-wrap mt-2.5">
          <table className="data-table">
            <thead>
              <tr>
                <th>Batch Size</th>
                <th className="num">FP32 (samples/s)</th>
                <th className="num">INT8 (samples/s)</th>
                <th className="num">Speedup (INT8/FP32)</th>
                <th className="num">FP32 p95 (ms)</th>
                <th className="num">INT8 p95 (ms)</th>
              </tr>
            </thead>
            <tbody>
              {sweep.map((p) => (
                <tr key={p.batchSize}>
                  <td className="font-mono">{p.batchSize}</td>
                  <td className="num">{p.fp32Throughput.toFixed(2)}</td>
                  <td className="num">{p.int8Throughput.toFixed(2)}</td>
                  <td className="num font-semibold">{p.relativeSpeedup.toFixed(2)}×</td>
                  <td className="num">{p.fp32P95Ms.toFixed(2)}</td>
                  <td className="num">{p.int8P95Ms.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="mt-4 border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
        <p className="m-0">
          <strong>Source:</strong> {distilbertBenchmarks.source}
        </p>
        <p className="m-0 mt-1">
          <strong>Limitations:</strong> {distilbertBenchmarks.limitations}
        </p>
      </div>
    </section>
  );
}
