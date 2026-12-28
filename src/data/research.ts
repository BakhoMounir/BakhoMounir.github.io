export type ResearchStatus = 'published' | 'in-preparation' | 'ongoing';

export interface ResearchTheme {
  id: string;
  code: string;
  title: string;
  summary: string;
  topics: string[];
  methods: string[];
  futureDirections: string[];
}

export interface ResearchEntry {
  slug: string;
  title: string;
  shortTitle: string;
  themeId: string;
  status: ResearchStatus;
  statusLabel: string;
  year: string;
  role: string;
  researchQuestion: string;
  keyFinding: string;
  href: string;
  publicationUrl?: string;
  codeUrl?: string;
  featured: boolean;
  visibility: 'public' | 'draft' | 'confidential';
  tags: string[];
}

export const researchThemes: ResearchTheme[] = [
  {
    id: 'efficient-ml',
    code: 'Theme A',
    title: 'Efficient Machine Learning Systems',
    summary:
      'Measuring how quantization, batching, and hardware characteristics shift the practical latency-throughput frontier of neural network inference.',
    topics: [
      'Dynamic INT8 quantization',
      'Transformer inference',
      'Batch scaling',
      'Throughput optimization',
      'CPU and GPU benchmarking',
      'Latency-aware deployment',
      'Hardware-aware model evaluation',
    ],
    methods: [
      'Controlled multi-batch latency sweeps (median and p95)',
      'Hardware-isolated precision comparisons',
      'Marginal-throughput batching knee analysis',
    ],
    futureDirections: [
      'Hardware-counter roofline profiling across CPU and GPU runtimes',
      'Runtime-level quantization trade-offs (PyTorch vs. ONNX Runtime)',
    ],
  },
  {
    id: 'nlp',
    code: 'Theme B',
    title: 'Natural Language Processing',
    summary:
      'Evaluating and improving neural language models for dialectal Arabic, fine-grained translation error localization, and multilingual retrieval.',
    topics: [
      'Dialectal Arabic',
      'Multilingual NLP',
      'Machine translation evaluation',
      'Token classification',
      'Error localization',
      'Transformer ensembles',
      'Language model evaluation',
    ],
    methods: [
      'Two-stage BIO span localization and source-conditioned classification',
      'Multi-encoder probability projection onto character grids',
      'Boundary-error and scorer-alignment diagnostics',
    ],
    futureDirections: [
      'Span-boundary calibration for morphologically rich Arabic dialects',
      'Cross-dialect generalization under low-resource supervision',
    ],
  },
  {
    id: 'agentic-systems',
    code: 'Theme C',
    title: 'Agentic AI and Reliable Software Systems',
    summary:
      'Combining deterministic program analysis, structured verification, and selective language model invocation to build auditable AI-assisted software systems.',
    topics: [
      'Selective language model invocation',
      'Deterministic repository analysis',
      'Retrieval-augmented generation',
      'Structured output verification',
      'Hybrid retrieval',
      'Tool-using agents',
      'AI-assisted cloud deployment',
    ],
    methods: [
      'Typed Canonical Intermediate Representations (CIR)',
      'Controlled mutation ablations and paired permutation testing',
      'Leakage-audited retrieval benchmarks and deterministic grounding gates',
    ],
    futureDirections: [
      'Blinded practitioner studies on deployment planning assistance',
      'Calibrating grounding verifiers to avoid suppressing valid corrections',
    ],
  },
  {
    id: 'robustness-applied-ml',
    code: 'Theme D',
    title: 'Robustness and Applied Machine Learning',
    summary:
      'Studying decision-making reliability under corrupted observations in reinforcement learning and evaluating representation learning across computer vision tasks.',
    topics: [
      'Reinforcement learning robustness',
      'Reliable decision-making',
      'Computer vision',
      'Representation learning',
      'Comparative experimental evaluation',
    ],
    methods: [
      'Multi-seed paired scenario simulation for PPO routing policies',
      'Frozen pretrained embedding probes vs. classical descriptors',
      'Disagreement analysis and from-scratch solver verification',
    ],
    futureDirections: [
      'Realistic network topologies and defensive telemetry validation for RL routing',
      'Transferability of self-supervised visual features under domain shift',
    ],
  },
];

export const researchEntries: ResearchEntry[] = [
  {
    slug: 'efficient-transformer-inference',
    title: 'Efficient Transformer Inference: Dynamic INT8 Quantization and Batch Scaling',
    shortTitle: 'Efficient Transformer Inference',
    themeId: 'efficient-ml',
    status: 'published',
    statusLabel: 'Published · ICAAD 2026',
    year: '2026',
    role: 'First Author',
    researchQuestion:
      'How does batch size affect the practical throughput and latency benefits of dynamic INT8 quantization for DistilBERT inference on a multi-core CPU?',
    keyFinding:
      'Dynamic INT8 delivered 5.04× CPU FP32 throughput at batch size 1 and peaked at 100.58 samples/s at batch size 16, but regressed to 0.86× FP32 at batch size 64 while preserving accuracy (87.16% vs. 87.02%).',
    href: '/research/efficient-transformer-inference',
    publicationUrl: 'https://icaad.selcuk.edu.tr/publications/icaad-2026-proceedings-book-v9.pdf#page=180',
    codeUrl: 'https://github.com/BakhoMounir/distilbert-inference-optimization',
    featured: true,
    visibility: 'public',
    tags: ['DistilBERT', 'Dynamic INT8', 'Batch Scaling', 'CPU Benchmarking', 'Efficient ML'],
  },
  {
    slug: 'cloudpilot',
    title: 'CloudPilot: Deterministic Cross-Layer Repository Analysis with Safe, Selective LLM Assistance',
    shortTitle: 'CloudPilot',
    themeId: 'agentic-systems',
    status: 'in-preparation',
    statusLabel: 'Manuscript in Preparation',
    year: '2026–Present',
    role: 'Graduation Research Project',
    researchQuestion:
      'Can deterministic cross-layer repository analysis paired with selective LLM routing reduce unnecessary model calls and unsupported decisions in cloud deployment planning?',
    keyFinding:
      'Selective routing cut LLM calls by 87.8% (296 to 36) across 180 offline replay cases at matching micro-F1 (0.9796), while cross-layer checks outperformed layer-local checks on 120 held-out cases (macro-F1 0.667 vs. 0.500, p = 0.0001).',
    href: '/research/cloudpilot',
    codeUrl: 'https://github.com/cloudcopolit/ai-cloud-deployment-platform/tree/feat/hybrid-vectordb-rag',
    featured: true,
    visibility: 'public',
    tags: ['LangGraph', 'Selective LLM Routing', 'Cross-Layer Analysis', 'RAG', 'Verification'],
  },
  {
    slug: 'arabic-machine-translation',
    title: 'REGLAT at AlexandriaX-2026: Character-Level Error Detection and LQM Classification in Dialectal Arabic MT',
    shortTitle: 'Dialectal Arabic MT Evaluation',
    themeId: 'nlp',
    status: 'published',
    statusLabel: 'Published · ArabicNLP 2026',
    year: '2026',
    role: 'Second Author',
    researchQuestion:
      'How effectively can a two-stage ensemble of Arabic Transformer encoders localize character-level translation errors and classify them into six linguistic quality categories?',
    keyFinding:
      'A decoupled CAMeLBERT-DA and MARBERTv2 pipeline achieved 0.4021 Official Overall Score (0.4272 Overlap F1, 0.3770 Error-Class Macro-F1), ranking 4th of 6 teams in AlexandriaX-2026 Subtask 3.',
    href: '/research/arabic-machine-translation',
    publicationUrl: 'https://aclanthology.org/2026.arabicnlp-sharedtasks.105/',
    featured: true,
    visibility: 'public',
    tags: ['Arabic NLP', 'CAMeLBERT-DA', 'MARBERTv2', 'Error Detection', 'Shared Task'],
  },
  {
    slug: 'rl-routing-robustness',
    title: 'Robustness of Deep Reinforcement Learning Routing to Telemetry Poisoning in Software-Defined Networks',
    shortTitle: 'RL Routing Robustness',
    themeId: 'robustness-applied-ml',
    status: 'ongoing',
    statusLabel: 'Ongoing Supervised Research',
    year: 'Oct 2026–Present',
    role: 'Undergraduate Researcher (Supervised by Mariam Labib)',
    researchQuestion:
      'How do falsified link-utilization observations affect routing decisions made by a PPO agent in Software-Defined Networking simulations, and how can robustness be evaluated reproducibly?',
    keyFinding:
      'Controlled multi-seed simulation environment and baseline comparisons are under active evaluation; final defensive robustness findings are pending.',
    href: '/research/rl-routing-robustness',
    codeUrl: 'https://github.com/BakhoMounir/Routing-and-poisoning',
    featured: false,
    visibility: 'public',
    tags: ['Reinforcement Learning', 'PPO', 'SDN Routing', 'Robustness', 'Simulation'],
  },
];

export const publicResearchEntries = researchEntries.filter((r) => r.visibility === 'public');
