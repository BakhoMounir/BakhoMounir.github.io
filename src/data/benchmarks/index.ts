/**
 * Verified experimental benchmark data stored separately from UI components.
 * Every number here is sourced from published papers, the Academic CV,
 * the prompt's explicit verified findings, or verified public GitHub READMEs.
 * Never interpolate missing values or fabricate unobserved measurements.
 */

export interface DistilBertBatchPoint {
  batchSize: number;
  fp32Throughput: number; // samples/s
  int8Throughput: number; // samples/s
  relativeSpeedup: number; // INT8 / FP32
  fp32P95Ms: number;
  int8P95Ms: number;
  inPublishedPaperSummary: boolean;
}

export const distilbertBenchmarks = {
  title: 'DistilBERT Dynamic INT8 vs. FP32 on a 96-Core CPU',
  dataset: 'Synthetic fixed-shape inputs (seq_len=128) for timing; IMDb test set (25,000 reviews) for accuracy',
  hardware: 'Intel Xeon Gold 6348H @ 2.30 GHz (96 CPUs, 3 TB RAM)',
  model: 'DistilBERT (distilbert-base-uncased, ~66M parameters)',
  protocol: '10 warm-up iterations and 50 timed iterations per batch size; PyTorch 2.0.1 dynamic INT8 on nn.Linear layers',
  source: 'ICAAD 2026 paper (pp. 158–162) & public benchmark repository (distilbert-inference-optimization)',
  limitations:
    'Findings are specific to the evaluated 96-core CPU, PyTorch 2.0.1 dynamic quantization, DistilBERT (~66M parameters), and fixed-length (128-token) inputs. Single sweep per configuration; roofline mechanisms are inferred from curves rather than hardware performance counters.',
  accuracy: {
    dataset: 'IMDb Movie Reviews test set (25,000 samples)',
    fp32Percent: 87.02,
    int8Percent: 87.16,
    deltaPercentagePoints: 0.14,
  },
  headlineSpeedups: [
    { batchSize: 1, speedup: 5.04, label: 'Batch 1 (5.04×)', fp32: 3.43, int8: 17.29 },
    { batchSize: 16, speedup: 1.67, label: 'Batch 16 (Peak INT8: 100.58 s/s)', fp32: 60.11, int8: 100.58 },
    { batchSize: 64, speedup: 0.86, label: 'Batch 64 (0.86× regression)', fp32: 63.32, int8: 54.31 },
  ],
  fullSweep: [
    { batchSize: 1, fp32Throughput: 3.43, int8Throughput: 17.29, relativeSpeedup: 5.04, fp32P95Ms: 765.46, int8P95Ms: 139.01, inPublishedPaperSummary: true },
    { batchSize: 2, fp32Throughput: 15.7, int8Throughput: 25.18, relativeSpeedup: 1.6, fp32P95Ms: 312.64, int8P95Ms: 188.64, inPublishedPaperSummary: false },
    { batchSize: 4, fp32Throughput: 40.49, int8Throughput: 51.76, relativeSpeedup: 1.28, fp32P95Ms: 203.55, int8P95Ms: 148.1, inPublishedPaperSummary: false },
    { batchSize: 8, fp32Throughput: 61.45, int8Throughput: 74.32, relativeSpeedup: 1.21, fp32P95Ms: 232.13, int8P95Ms: 179.5, inPublishedPaperSummary: false },
    { batchSize: 16, fp32Throughput: 60.11, int8Throughput: 100.58, relativeSpeedup: 1.67, fp32P95Ms: 403.67, int8P95Ms: 242.18, inPublishedPaperSummary: true },
    { batchSize: 32, fp32Throughput: 58.8, int8Throughput: 83.53, relativeSpeedup: 1.42, fp32P95Ms: 688.52, int8P95Ms: 533.99, inPublishedPaperSummary: false },
    { batchSize: 64, fp32Throughput: 63.32, int8Throughput: 54.31, relativeSpeedup: 0.86, fp32P95Ms: 1279.28, int8P95Ms: 1460.75, inPublishedPaperSummary: true },
  ] as DistilBertBatchPoint[],
};

export const cloudpilotBenchmarks = {
  studyA: {
    id: 'study-a-routing',
    title: 'Study A — Selective LLM Routing',
    dataset: '180 offline replay cases',
    metric: 'Total LLM calls & Micro-F1',
    baseline: 'Fixed multi-agent baseline (296 LLM calls)',
    baselineCalls: 296,
    selectiveCalls: 36,
    callReductionPercent: 87.8,
    microF1Baseline: 0.9796,
    microF1Selective: 0.9796,
    limitations:
      'Offline replay performance measures routing efficiency under recorded traces and does not automatically establish live production reliability or actual cloud billing savings.',
  },
  studyB: {
    id: 'study-b-ablations',
    title: 'Study B — Cross-Layer Controlled Ablations',
    dataset: '54 repository families (324 mutated snapshots) + held-out 30-family confirmatory set (120 cases) from microSecEnD',
    metric: 'Macro-F1 (Holm-adjusted paired permutation tests)',
    baseline: 'Layer-local checks & single-hop flat-fact relational baseline',
    initial: {
      label: 'Initial Controlled Set (54 families, 324 snapshots)',
      crossLayerMacroF1: 0.708,
      layerLocalMacroF1: 0.4,
      pValue: 0.0003,
    },
    heldOut: {
      label: 'Held-Out Confirmatory Set (30 families, 120 cases)',
      crossLayerMacroF1: 0.667,
      layerLocalMacroF1: 0.5,
      pValue: 0.0001,
    },
    flatRelationalPValue: 1.0,
    limitations:
      'On single-hop checks, comparison against a flat-fact relational baseline yielded p = 1.0 (no detectable difference under the specified test). This non-significant result does not prove equivalence, nor does it show that the CIR representation independently caused the gains over a fair relational baseline.',
  },
  studyC: {
    id: 'study-c-retrieval',
    title: 'Study C — Policy Retrieval (Post-Leakage Removal)',
    dataset: '200-query policy retrieval benchmark after removing title leakage',
    metric: 'nDCG@10',
    baseline: 'BM25 lexical baseline & Reciprocal Rank Fusion (RRF)',
    methods: [
      { name: 'Dense (all-MiniLM-L6-v2)', ndcg10: 0.414 },
      { name: 'Reciprocal Rank Fusion (RRF)', ndcg10: 0.334 },
      { name: 'BM25', ndcg10: 0.244 },
    ],
    limitations:
      'Removing title leakage reversed the original retrieval ranking, highlighting benchmark sensitivity. Findings apply to this 200-query policy corpus and should not be generalized to all retrieval workloads.',
  },
  studyD: {
    id: 'study-d-grounding',
    title: 'Study D — Grounding and Verification',
    dataset: '400 model proposals evaluated through GroundingGate',
    metric: 'Deterministic proposal verification',
    proposalsEvaluated: 400,
    limitations:
      'While GroundingGate suppresses unsupported proposals, deterministic verifiers carry a false-rejection risk when an underlying detector is incorrect. Detailed precision/recall rates are intentionally omitted until finalized in the manuscript.',
  },
  studyE: {
    id: 'study-e-trivy',
    title: 'Study E — External Baseline (Trivy 0.77.0)',
    dataset: '8 shared container security checks (3 positives, 5 negatives)',
    truePositives: 3,
    totalPositives: 3,
    falsePositives: 0,
    totalNegatives: 5,
    cloudpilotLatencyMs: 2,
    trivyLatencyMs: 1500,
    limitations:
      'This narrow eight-case comparison covers only shared container checks and does not imply that CloudPilot replaces Trivy or universally outperforms it.',
  },
  studyF: {
    id: 'study-f-contracts',
    title: 'Study F — Infrastructure Contract Verification',
    dataset: '50 clean IaC configurations & 250 field mutations (Terraform, CloudFormation, CI/CD)',
    metric: 'Clean pass rate & mutation detection rate',
    cleanPassBefore: 1,
    cleanPassAfter: 50,
    cleanTotal: 50,
    mutationsDetected: 250,
    mutationsTotal: 250,
    limitations:
      'Regression testing on 50 evaluated configurations and 250 synthetic field mutations does not establish complete verification over arbitrary real-world infrastructure.',
  },
  studyG: {
    id: 'study-g-reproducibility',
    title: 'Study G — Reproducibility & Integrity',
    coreTests: 283,
    researchIntegrityTests: 26,
    totalTests: 309,
    hashVerification: 'SHA-256 claim-to-artifact integrity checks',
    humanEvalStatus: 'Blinded practitioner evaluation protocols prepared for future use (not yet executed)',
  },
};

export const reglatBenchmarks = {
  title: 'REGLAT Official Shared-Task Results (AlexandriaX-2026 Subtask 3)',
  dataset: 'AlexandriaX-2026 Subtask 3 official test set (dialectal Arabic MT error detection & LQM classification)',
  rank: '4th of 6 teams',
  metrics: [
    { name: 'Official Overall Score', value: 0.4021 },
    { name: 'Overlap F1', value: 0.4272 },
    { name: 'Error-Class Macro-F1', value: 0.377 },
  ],
  exactMatchF1: 0.0041,
  source: 'ACL Anthology (2026.arabicnlp-sharedtasks.105)',
  limitations:
    'Exact Match F1 of 0.0041 highlights substantial character-boundary imprecision despite moderate overlap detection. Development-time selection used a proxy metric due to a scorer mismatch documented in the paper.',
};

export const eurosatBenchmarks = {
  title: 'EuroSAT 4-Class Land-Cover Classification (Test Macro-F1)',
  dataset: 'EuroSAT RGB (10,500 images, 4 classes, 64×64; stratified 70/15/15 split; n = 1,575 test images)',
  metric: 'Test Macro-F1',
  source: 'eurosat-linear-probe-classification repository',
  disagreements: {
    totalTest: 1575,
    clipVsDinov2Disagreements: 61,
    clipOnlyCorrect: 28,
    dinov2OnlyCorrect: 31,
    bothWrong: 2,
    mcnemarPValue: 0.7948,
  },
  classDistribution: [
    { name: 'AnnualCrop', count: 3000 },
    { name: 'HerbaceousVegetation', count: 3000 },
    { name: 'PermanentCrop', count: 2500 },
    { name: 'Pasture', count: 2000 },
  ],
  splitDistribution: [
    { name: 'Train (70%)', count: 7350 },
    { name: 'Validation (15%)', count: 1575 },
    { name: 'Test (15%)', count: 1575 },
  ],
  models: [
    { name: 'DINOv2 (ViT-S/14) + LR', macroF1: 0.9613, accuracy: 0.9619, family: 'Pretrained Embedding' },
    { name: 'CLIP (ViT-B/32) + LR', macroF1: 0.9591, accuracy: 0.96, family: 'Pretrained Embedding' },
    { name: 'CLIP + K-NN (K=9)', macroF1: 0.9315, accuracy: 0.934, family: 'Non-Parametric' },
    { name: 'HOG + Color + LBP + LR', macroF1: 0.8606, accuracy: 0.861, family: 'Classical Extension' },
    { name: 'HOG + Color Features + LR', macroF1: 0.7467, accuracy: 0.753, family: 'Classical Baseline' },
    { name: 'Raw Pixels + LR', macroF1: 0.5479, accuracy: 0.5441, family: 'Raw Baseline' },
  ],
  limitations:
    'Evaluated on a single 70/15/15 stratified split (seed 42) across four vegetation classes. CLIP and DINOv2 linear probes are statistically indistinguishable on this split (exact McNemar p = 0.7948).',
};

export const enterpriseRetrievalBenchmarks = {
  title: 'Enterprise Policy Assistant — Bilingual Retrieval Evaluation',
  dataset: '50 grounded English & Arabic evaluation queries (54 validated gold chunk IDs across 17 indexed documents)',
  metric: 'Hit@5 (%)',
  source: 'enterprise-multi-agent-policy-compliance repository',
  primaryComparison: [
    { name: 'Fixed Hybrid RRF (0.50 / 0.50)', hitAt5Percent: 74.0, precisionAt5: 0.212, recallAt5: 0.536, ndcg10: 0.5558, avgLatencyMs: 18.63 },
    { name: 'Document-Specific Hybrid RRF', hitAt5Percent: 58.0, precisionAt5: 0.164, recallAt5: 0.432, ndcg10: 0.4189, avgLatencyMs: 39.03 },
  ],
  allVariants: [
    { name: 'R3: Fixed Hybrid RRF (0.50 / 0.50)', hitAt5Percent: 74.0, precisionAt5: 0.212, recallAt5: 0.536, mrr10: 0.5997, ndcg10: 0.5558 },
    { name: 'R2: Semantic (pgvector E5-small)', hitAt5Percent: 66.0, precisionAt5: 0.196, recallAt5: 0.512, mrr10: 0.5887, ndcg10: 0.541 },
    { name: 'R4: Document-Specific Hybrid RRF', hitAt5Percent: 58.0, precisionAt5: 0.164, recallAt5: 0.432, mrr10: 0.4386, ndcg10: 0.4189 },
    { name: 'R1: Lexical (PostgreSQL FTS)', hitAt5Percent: 28.0, precisionAt5: 0.084, recallAt5: 0.2213, mrr10: 0.2133, ndcg10: 0.2075 },
  ],
  testsPassed: 14,
  limitations:
    'Independent educational prototype evaluated on 50 queries. Hit@5 measures whether at least one gold chunk appears in the top 5 results and is distinct from Precision@5 and Recall@5.',
};

export const wasteClassificationBenchmarks = {
  title: 'Smart Garbage Classification — Test Accuracy (5 Balanced Classes)',
  dataset: '3,750 balanced RGB images (750/class across clothes, glass, metal, paper, plastic; 80/10/10 split; n = 375 test images)',
  metric: 'Test Accuracy (%)',
  source: 'smart-garbage-classification repository',
  models: [
    { name: '3-TL Soft-Voting Ensemble + Flip TTA', accuracyPercent: 97.87, macroAuc: 0.9977 },
    { name: 'ConvNeXtTiny (Best Single Model)', accuracyPercent: 94.93, macroAuc: 0.997 },
    { name: 'MobileNetV2 (Edge Backbone)', accuracyPercent: 94.67, macroAuc: 0.9962 },
  ],
  limitations:
    'Evaluated on 375 held-out test images from a web-scraped Kaggle dataset; real-world conveyor-belt lighting and occlusion conditions were not tested.',
};
