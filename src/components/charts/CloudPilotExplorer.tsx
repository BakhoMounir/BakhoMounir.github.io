import { useState } from 'react';
import { cloudpilotBenchmarks } from '@data/benchmarks/index';

type PanelId = 'routing' | 'ablations' | 'retrieval' | 'contracts' | 'reproducibility';

export default function CloudPilotExplorer() {
  const [activePanel, setActivePanel] = useState<PanelId>('routing');

  const tabs: Array<{ id: PanelId; label: string }> = [
    { id: 'routing', label: 'A. LLM Routing' },
    { id: 'ablations', label: 'B. Cross-Layer Ablations' },
    { id: 'retrieval', label: 'C. Policy Retrieval' },
    { id: 'contracts', label: 'F. Contract Verification' },
    { id: 'reproducibility', label: 'E & G. Baseline & Reproducibility' },
  ];

  const { studyA, studyB, studyC, studyE, studyF, studyG } = cloudpilotBenchmarks;

  const downloadPanelCsv = () => {
    let csv = '';
    let filename = 'cloudpilot_results.csv';
    if (activePanel === 'routing') {
      filename = 'cloudpilot_study_a_routing.csv';
      csv = `configuration,llm_calls,micro_f1,cases\nFixed Multi-Agent Baseline,${studyA.baselineCalls},${studyA.microF1Baseline},180\nSelective Routing,${studyA.selectiveCalls},${studyA.microF1Selective},180\n`;
    } else if (activePanel === 'ablations') {
      filename = 'cloudpilot_study_b_ablations.csv';
      csv = `dataset,cross_layer_macro_f1,layer_local_macro_f1,holm_p_value\nInitial (54 families / 324 snapshots),${studyB.initial.crossLayerMacroF1},${studyB.initial.layerLocalMacroF1},${studyB.initial.pValue}\nHeld-Out (30 families / 120 cases),${studyB.heldOut.crossLayerMacroF1},${studyB.heldOut.layerLocalMacroF1},${studyB.heldOut.pValue}\n`;
    } else if (activePanel === 'retrieval') {
      filename = 'cloudpilot_study_c_retrieval.csv';
      csv = 'method,ndcg_at_10\n' + studyC.methods.map((m) => `"${m.name}",${m.ndcg10}`).join('\n') + '\n';
    } else if (activePanel === 'contracts') {
      filename = 'cloudpilot_study_f_contracts.csv';
      csv = `check,passed,total\nClean Binding (Before Fix),${studyF.cleanPassBefore},${studyF.cleanTotal}\nClean Binding (After Fix),${studyF.cleanPassAfter},${studyF.cleanTotal}\nField Mutations Detected,${studyF.mutationsDetected},${studyF.mutationsTotal}\n`;
    } else {
      filename = 'cloudpilot_study_g_reproducibility.csv';
      csv = `suite,count\nCore Automated Tests,${studyG.coreTests}\nResearch Integrity Tests,${studyG.researchIntegrityTests}\nTotal Documented Tests,${studyG.totalTests}\n`;
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="CloudPilot Interactive Research Results Explorer"
      className="surface-card my-8 p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="eyebrow m-0">Experimental Evaluation Explorer</p>
          <h3 className="m-0 mt-1 font-serif text-lg font-semibold text-[var(--text-primary)]">
            CloudPilot Study-by-Study Results
          </h3>
          <p className="m-0 mt-1 text-xs text-[var(--text-muted)]">
            Each panel reports an independent study on its own dataset and metric. Results are never pooled across unrelated benchmarks.
          </p>
        </div>
        <button type="button" onClick={downloadPanelCsv} className="btn-secondary shrink-0 px-3 py-1.5 text-xs">
          Download Panel CSV
        </button>
      </div>

      {/* Panel Selector */}
      <div role="tablist" aria-label="CloudPilot evaluation studies" className="mt-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={activePanel === tab.id}
            onClick={() => setActivePanel(tab.id)}
            className={`rounded border px-3 py-1.5 text-xs font-medium transition-colors ${
              activePanel === tab.id
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel A: Selective Routing */}
      {activePanel === 'routing' && (
        <div role="tabpanel" className="mt-5 space-y-4">
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Dataset</span>
              <p className="m-0 mt-1 font-medium text-[var(--text-primary)]">{studyA.dataset}</p>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Baseline</span>
              <p className="m-0 mt-1 font-medium text-[var(--text-primary)]">{studyA.baseline}</p>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-3">
              <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Observed Micro-F1</span>
              <p className="tabular-nums m-0 mt-1 font-mono font-semibold text-[var(--accent-secondary)]">
                0.9796 (Both)
              </p>
            </div>
          </div>

          <div className="space-y-3 py-2">
            {[
              { label: 'Fixed Multi-Agent Baseline', calls: studyA.baselineCalls, pct: 100, color: 'var(--chart-neutral)' },
              { label: 'Selective LLM Routing (−87.8%)', calls: studyA.selectiveCalls, pct: (studyA.selectiveCalls / studyA.baselineCalls) * 100, color: 'var(--chart-accent)' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                  <span className="tabular-nums font-mono font-semibold text-[var(--text-primary)]">
                    {item.calls} calls
                  </span>
                </div>
                <div className="h-6 w-full overflow-hidden rounded border border-[var(--border)] bg-[var(--surface-subtle)]">
                  <div className="h-full" style={{ width: `${item.pct}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th className="num">LLM Calls</th>
                  <th className="num">Relative Change</th>
                  <th className="num">Micro-F1</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Fixed Multi-Agent Baseline</td>
                  <td className="num">296</td>
                  <td className="num">—</td>
                  <td className="num">0.9796</td>
                </tr>
                <tr>
                  <td>Selective Routing</td>
                  <td className="num font-semibold">36</td>
                  <td className="num font-semibold">−87.8%</td>
                  <td className="num">0.9796</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="m-0 text-xs text-[var(--text-muted)]">
            <strong>Limitations:</strong> {studyA.limitations}
          </p>
        </div>
      )}

      {/* Panel B: Cross-Layer Ablations */}
      {activePanel === 'ablations' && (
        <div role="tabpanel" className="mt-5 space-y-4">
          <p className="m-0 text-xs text-[var(--text-secondary)]">
            <strong>Dataset:</strong> {studyB.dataset}. Exact one-to-one matching, cluster bootstrapping, paired permutation tests with Holm correction.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {[studyB.initial, studyB.heldOut].map((split) => (
              <div key={split.label} className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
                <p className="m-0 font-mono text-xs font-semibold text-[var(--text-primary)]">{split.label}</p>
                <div className="mt-3 space-y-2.5">
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span>Cross-Layer Macro-F1</span>
                      <span className="tabular-nums font-mono font-semibold">{split.crossLayerMacroF1.toFixed(3)}</span>
                    </div>
                    <div className="h-4 w-full rounded bg-[var(--surface)] border border-[var(--border)]">
                      <div className="h-full rounded-l bg-[var(--chart-accent)]" style={{ width: `${split.crossLayerMacroF1 * 100}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span>Layer-Local Macro-F1</span>
                      <span className="tabular-nums font-mono">{split.layerLocalMacroF1.toFixed(3)}</span>
                    </div>
                    <div className="h-4 w-full rounded bg-[var(--surface)] border border-[var(--border)]">
                      <div className="h-full rounded-l bg-[var(--chart-neutral)]" style={{ width: `${split.layerLocalMacroF1 * 100}%` }} />
                    </div>
                  </div>
                </div>
                <p className="m-0 mt-2.5 font-mono text-[11px] text-[var(--accent-secondary)]">
                  Holm-adjusted p = {split.pValue}
                </p>
              </div>
            ))}
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Evaluation Set</th>
                  <th className="num">Cross-Layer Macro-F1</th>
                  <th className="num">Layer-Local Macro-F1</th>
                  <th className="num">p-value</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Initial Controlled (54 families, 324 snapshots)</td>
                  <td className="num font-semibold">0.708</td>
                  <td className="num">0.400</td>
                  <td className="num">0.0003</td>
                </tr>
                <tr>
                  <td>Held-Out Confirmatory (30 families, 120 cases)</td>
                  <td className="num font-semibold">0.667</td>
                  <td className="num">0.500</td>
                  <td className="num">0.0001</td>
                </tr>
                <tr>
                  <td>Single-Hop vs. Flat-Fact Relational Baseline</td>
                  <td className="num" colSpan={2}>No detectable difference</td>
                  <td className="num">1.0</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="m-0 text-xs text-[var(--text-muted)]">
            <strong>Limitations:</strong> {studyB.limitations}
          </p>
        </div>
      )}

      {/* Panel C: Policy Retrieval */}
      {activePanel === 'retrieval' && (
        <div role="tabpanel" className="mt-5 space-y-4">
          <p className="m-0 text-xs text-[var(--text-secondary)]">
            <strong>Dataset:</strong> {studyC.dataset}. <strong>Metric:</strong> {studyC.metric}.
          </p>
          <div className="space-y-3 py-1">
            {studyC.methods.map((m, idx) => (
              <div key={m.name}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{m.name}</span>
                  <span className="tabular-nums font-mono font-semibold">{m.ndcg10.toFixed(3)} nDCG@10</span>
                </div>
                <div className="h-5 w-full rounded border border-[var(--border)] bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-l"
                    style={{
                      width: `${m.ndcg10 * 100}%`,
                      backgroundColor: idx === 0 ? 'var(--chart-accent)' : idx === 1 ? 'var(--chart-secondary)' : 'var(--chart-neutral)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Retrieval Method</th>
                  <th className="num">nDCG@10</th>
                  <th className="num">Queries</th>
                </tr>
              </thead>
              <tbody>
                {studyC.methods.map((m) => (
                  <tr key={m.name}>
                    <td>{m.name}</td>
                    <td className="num font-semibold">{m.ndcg10.toFixed(3)}</td>
                    <td className="num">200</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 text-xs text-[var(--text-muted)]">
            <strong>Limitations:</strong> {studyC.limitations}
          </p>
        </div>
      )}

      {/* Panel F: Contract Verification */}
      {activePanel === 'contracts' && (
        <div role="tabpanel" className="mt-5 space-y-4">
          <p className="m-0 text-xs text-[var(--text-secondary)]">
            <strong>Dataset:</strong> {studyF.dataset}.
          </p>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Verification Check</th>
                  <th className="num">Count</th>
                  <th className="num">Rate</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Clean Configuration Binding Pass Rate (Before Defect Fix)</td>
                  <td className="num">1 / 50</td>
                  <td className="num">2.0%</td>
                </tr>
                <tr>
                  <td>Clean Configuration Binding Pass Rate (After Fix)</td>
                  <td className="num font-semibold">50 / 50</td>
                  <td className="num font-semibold">100.0%</td>
                </tr>
                <tr>
                  <td>Field Mutations Detected (Terraform, CloudFormation, CI/CD)</td>
                  <td className="num font-semibold">250 / 250</td>
                  <td className="num font-semibold">100.0%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="m-0 text-xs text-[var(--text-muted)]">
            <strong>Limitations:</strong> {studyF.limitations}
          </p>
        </div>
      )}

      {/* Panel E & G: External Baseline & Reproducibility */}
      {activePanel === 'reproducibility' && (
        <div role="tabpanel" className="mt-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <p className="m-0 font-mono text-xs font-semibold text-[var(--text-primary)]">
                {studyE.title}
              </p>
              <ul className="mt-2 mb-0 space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                <li>Shared container checks: {studyE.truePositives}/{studyE.totalPositives} true positives, {studyE.falsePositives}/{studyE.totalNegatives} false positives.</li>
                <li>Observed per-repository latency: ~{studyE.cloudpilotLatencyMs} ms vs. ~{studyE.trivyLatencyMs / 1000} s for Trivy 0.77.0 on those 8 cases.</li>
              </ul>
              <p className="m-0 mt-2 text-[11px] text-[var(--text-muted)]">{studyE.limitations}</p>
            </div>
            <div className="rounded border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
              <p className="m-0 font-mono text-xs font-semibold text-[var(--text-primary)]">
                {studyG.title}
              </p>
              <ul className="mt-2 mb-0 space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                <li>{studyG.totalTests} documented automated tests ({studyG.coreTests} core + {studyG.researchIntegrityTests} research integrity).</li>
                <li>{studyG.hashVerification}.</li>
                <li>{studyG.humanEvalStatus}.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
