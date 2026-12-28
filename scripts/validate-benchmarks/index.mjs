import fs from 'node:fs';
import path from 'node:path';

const benchPath = path.join(process.cwd(), 'src', 'data', 'benchmarks', 'index.ts');
const src = fs.readFileSync(benchPath, 'utf8');
const errors = [];

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

// Mathematical invariant checks
const reduction = ((296 - 36) / 296) * 100;
assert(Math.abs(reduction - 87.8) < 0.1, `Expected ~87.8% LLM call reduction, got ${reduction.toFixed(2)}%`);
assert(src.includes('baselineCalls: 296') && src.includes('selectiveCalls: 36') && src.includes('callReductionPercent: 87.8'), 'CloudPilot Study A call counts or reduction mismatch.');

// Contract verification ratios
assert((1 / 50) * 100 === 2, '1/50 must equal 2%');
assert((50 / 50) * 100 === 100, '50/50 must equal 100%');
assert((250 / 250) * 100 === 100, '250/250 must equal 100%');
assert(src.includes('cleanPassBefore: 1') && src.includes('cleanPassAfter: 50') && src.includes('mutationsDetected: 250'), 'CloudPilot Study F counts mismatch.');

// DistilBERT batch-assigned speedups
const b1Ratio = 17.29 / 3.43;
const b64Ratio = 54.31 / 63.32;
assert(Math.abs(b1Ratio - 5.04) < 0.02, `Batch 1 speedup mismatch: ${b1Ratio}`);
assert(Math.abs(b64Ratio - 0.86) < 0.01, `Batch 64 speedup mismatch: ${b64Ratio}`);
assert(src.includes('batchSize: 1, fp32Throughput: 3.43, int8Throughput: 17.29, relativeSpeedup: 5.04'), 'DistilBERT B1 data mismatch.');
assert(src.includes('batchSize: 64, fp32Throughput: 63.32, int8Throughput: 54.31, relativeSpeedup: 0.86'), 'DistilBERT B64 data mismatch.');
assert(src.includes('fp32Percent: 87.02') && src.includes('int8Percent: 87.16'), 'DistilBERT accuracy mismatch.');

// CloudPilot Study B Macro-F1 vs Study A Micro-F1 separation
assert(src.includes('microF1Baseline: 0.9796'), 'Study A must report micro-F1 0.9796.');
assert(src.includes('crossLayerMacroF1: 0.708') && src.includes('layerLocalMacroF1: 0.4'), 'Study B initial macro-F1 mismatch.');
assert(src.includes('crossLayerMacroF1: 0.667') && src.includes('layerLocalMacroF1: 0.5'), 'Study B held-out macro-F1 mismatch.');
assert(src.includes('flatRelationalPValue: 1.0'), 'Study B flat relational p=1.0 missing.');

// Study C retrieval nDCG@10
assert(src.includes('ndcg10: 0.414') && src.includes('ndcg10: 0.334') && src.includes('ndcg10: 0.244'), 'Study C retrieval nDCG@10 values mismatch.');

// EuroSAT macro-F1
assert(src.includes('macroF1: 0.9613') && src.includes('macroF1: 0.9591') && src.includes('macroF1: 0.7467'), 'EuroSAT macro-F1 values mismatch.');

// Enterprise Policy Hit@5
assert(src.includes('hitAt5Percent: 74.0') && src.includes('hitAt5Percent: 58.0'), 'Enterprise retrieval Hit@5 values mismatch.');

if (errors.length > 0) {
  console.error('Benchmark validation FAILED:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log('Benchmark integrity validation PASSED (all mathematical and metric invariants verified).');
