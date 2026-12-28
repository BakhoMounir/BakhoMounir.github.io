import { describe, expect, it } from 'vitest';
import {
  cloudpilotBenchmarks,
  distilbertBenchmarks,
  enterpriseRetrievalBenchmarks,
  eurosatBenchmarks,
  reglatBenchmarks,
} from '@data/benchmarks/index';
import { publicPublications } from '@data/publications';
import { projects } from '@data/projects';
import { publicResearchEntries } from '@data/research';
import { formatBytes } from '@utils/url';

describe('Research & Benchmark Data Integrity', () => {
  it('verifies CloudPilot Study A LLM call reduction math', () => {
    const { baselineCalls, selectiveCalls, callReductionPercent, microF1Baseline, microF1Selective } =
      cloudpilotBenchmarks.studyA;
    const computedReduction = ((baselineCalls - selectiveCalls) / baselineCalls) * 100;
    expect(computedReduction).toBeCloseTo(callReductionPercent, 1);
    expect(microF1Baseline).toBe(0.9796);
    expect(microF1Selective).toBe(0.9796);
  });

  it('verifies CloudPilot Study F contract verification counts', () => {
    const { cleanPassBefore, cleanPassAfter, cleanTotal, mutationsDetected, mutationsTotal } =
      cloudpilotBenchmarks.studyF;
    expect((cleanPassBefore / cleanTotal) * 100).toBe(2);
    expect((cleanPassAfter / cleanTotal) * 100).toBe(100);
    expect((mutationsDetected / mutationsTotal) * 100).toBe(100);
  });

  it('verifies DistilBERT batch-assigned speedups and accuracy retention', () => {
    const b1 = distilbertBenchmarks.fullSweep.find((p) => p.batchSize === 1)!;
    const b16 = distilbertBenchmarks.fullSweep.find((p) => p.batchSize === 16)!;
    const b64 = distilbertBenchmarks.fullSweep.find((p) => p.batchSize === 64)!;

    expect(b1.int8Throughput / b1.fp32Throughput).toBeCloseTo(5.04, 2);
    expect(b16.int8Throughput).toBe(100.58);
    expect(b64.int8Throughput / b64.fp32Throughput).toBeCloseTo(0.86, 2);
    expect(distilbertBenchmarks.accuracy.int8Percent).toBe(87.16);
    expect(distilbertBenchmarks.accuracy.fp32Percent).toBe(87.02);
  });

  it('verifies REGLAT, EuroSAT, and Enterprise Policy metrics are accurately labeled', () => {
    expect(reglatBenchmarks.metrics[0].value).toBe(0.4021);
    expect(eurosatBenchmarks.models[0].macroF1).toBe(0.9613);
    expect(enterpriseRetrievalBenchmarks.primaryComparison[0].hitAt5Percent).toBe(74);
    expect(enterpriseRetrievalBenchmarks.primaryComparison[1].hitAt5Percent).toBe(58);
  });
});

describe('Publications & Content Hygiene', () => {
  it('lists only the two verified published papers', () => {
    expect(publicPublications).toHaveLength(2);
    const ids = publicPublications.map((p) => p.id);
    expect(ids).toContain('ramzy-2026-distilbert-int8');
    expect(ids).toContain('francies-2026-reglat');
  });

  it('has unique slugs across projects and research entries', () => {
    const projSlugs = projects.map((p) => p.slug);
    expect(new Set(projSlugs).size).toBe(projSlugs.length);

    const resSlugs = publicResearchEntries.map((r) => r.slug);
    expect(new Set(resSlugs).size).toBe(resSlugs.length);
  });

  it('formats byte sizes cleanly', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(118782)).toBe('116.0 KB');
  });
});
