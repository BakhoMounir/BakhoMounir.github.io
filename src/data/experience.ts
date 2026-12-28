export type ExperienceGroup = 'research' | 'professional' | 'teaching' | 'volunteering';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  group: ExperienceGroup;
  summary: string;
  highlights: string[];
  relatedHref?: string;
}

export const experienceItems: ExperienceItem[] = [
  {
    id: 'cloudpilot-research',
    role: 'Undergraduate Researcher — CloudPilot',
    organization: 'Elsewedy University of Technology (SUTECH)',
    location: 'Cairo, Egypt',
    period: 'September 2026 – Present',
    group: 'research',
    summary:
      'Graduation research project investigating deterministic cross-layer repository analysis and selective LLM routing for cloud deployment planning.',
    highlights: [
      'Built a LangGraph pipeline that inspects application code, Dockerfiles, and IaC definitions before selectively invoking an LLM.',
      'Reduced LLM calls by 87.8% (296 to 36) across 180 offline replay cases while matching the fixed multi-agent baseline micro-F1 (0.9796).',
      'Evaluated cross-layer vs. layer-local checks across 324 mutated snapshots and 120 held-out cases, plus a 309-test replication suite with SHA-256 artifact integrity checks.',
    ],
    relatedHref: '/research/cloudpilot',
  },
  {
    id: 'rl-routing-research',
    role: 'Undergraduate Researcher — RL Routing Robustness',
    organization: 'Elsewedy University of Technology (SUTECH)',
    location: 'Cairo, Egypt',
    period: 'October 2026 – Present',
    group: 'research',
    summary:
      'Supervised research project (supervised by Mariam Labib) studying how manipulated link-utilization telemetry affects PPO routing decisions in Software-Defined Networks.',
    highlights: [
      'Implemented controlled synthetic simulation scenarios, poisoning protocols, and deterministic shortest-hop and greedy baselines.',
      'Auditing implementation fidelity and multi-seed reproducibility before finalizing defensive robustness evaluations.',
    ],
    relatedHref: '/research/rl-routing-robustness',
  },
  {
    id: 'reglat-research',
    role: 'Undergraduate Researcher — REGLAT (Second Author)',
    organization: 'AlexandriaX-2026 Shared Task · ArabicNLP 2026',
    location: 'Cairo, Egypt',
    period: 'August 2026 – Present',
    group: 'research',
    summary:
      'Co-developed a two-stage multi-encoder system for character-level error localization and six-class LQM classification in dialectal Arabic machine translation.',
    highlights: [
      'Contributed to CAMeLBERT-DA and MARBERTv2 model training, character-level probability aggregation, and source-conditioned classification.',
      'Performed hyperparameter sensitivity analysis, boundary-error diagnosis, and manuscript preparation for the published ACL Anthology shared-task paper.',
    ],
    relatedHref: '/research/arabic-machine-translation',
  },
  {
    id: 'distilbert-research',
    role: 'Undergraduate Researcher — Efficient Transformer Inference (First Author)',
    organization: 'Elsewedy University of Technology (SUTECH)',
    location: 'Cairo, Egypt',
    period: '2026',
    group: 'research',
    summary:
      'Led an empirical systems study on batch-conditional dynamic INT8 quantization gains for DistilBERT inference on a 96-core CPU.',
    highlights: [
      'Benchmarked CPU FP32, CPU dynamic INT8, and GPU FP32 across batch sizes 1 to 64, documenting the 5.04× speedup at batch 1 and 0.86× regression at batch 64.',
      'Developed a marginal-throughput knee rule for selecting batch sizes under latency constraints; published at ICAAD 2026.',
    ],
    relatedHref: '/research/efficient-transformer-inference',
  },
  {
    id: 'freelance-ai',
    role: 'Freelance Data Science, AI & Automation Engineer',
    organization: 'Independent',
    location: 'Remote',
    period: 'February 2025 – Present',
    group: 'professional',
    summary:
      'Delivering practical predictive modeling, workflow automation, and Python decision-support applications for international and local clients.',
    highlights: [
      'Completed over 30 orders across 15 unique clients, maintaining a 5-star rating with 6 repeat clients.',
      'Built predictive models, automated recurring data-processing pipelines, and delivered lightweight Python decision-support tools.',
    ],
  },
  {
    id: 'cib-intern',
    role: 'Summer Intern — Green Leap Programme',
    organization: 'Commercial International Bank (CIB)',
    location: 'Cairo, Egypt',
    period: 'September 2025',
    group: 'professional',
    summary:
      'Participated in CIB’s Green Leap Programme focused on environmental, social, and governance (ESG) frameworks and data-driven digital transformation.',
    highlights: [
      'Explored ESG reporting metrics, sustainability indicators, and enterprise digital transformation practices in the banking sector.',
    ],
  },
  {
    id: 'depi-trainee',
    role: 'Data Science Trainee',
    organization: 'Digital Egypt Pioneers Initiative (DEPI) — MCIT & IBM',
    location: 'Cairo, Egypt',
    period: 'October 2024 – May 2025',
    group: 'professional',
    summary:
      'Completed intensive applied data science training delivered jointly by the Egyptian Ministry of Communications and Information Technology (MCIT) and IBM.',
    highlights: [
      'Trained across Python, SQL, data preparation, classification, regression, and time-series forecasting.',
      'Recognized with the DEPI Data Science Top Achiever award.',
    ],
  },
  {
    id: 'ieee-instructor',
    role: 'AI Instructor & Member',
    organization: 'IEEE Student Branch, Elsewedy University of Technology',
    location: 'Cairo, Egypt',
    period: 'December 2025 – Present',
    group: 'teaching',
    summary:
      'Teaching foundational Python and artificial intelligence workshops while building open educational tools for undergraduate students.',
    highlights: [
      'Lead introductory Python programming and AI workshops for university peers.',
      'Support technical student activities and developed the open-source, browser-local ATS CV Builder as a volunteer educational resource.',
    ],
    relatedHref: '/projects/ats-cv-builder',
  },
  {
    id: 'python-ta',
    role: 'Python Bootcamp Teaching Assistant',
    organization: 'Elsewedy University of Technology (SUTECH)',
    location: 'Cairo, Egypt',
    period: 'February 2024',
    group: 'teaching',
    summary:
      'Selected as a top-performing undergraduate to assist students during the university’s introductory Python bootcamp.',
    highlights: [
      'Explained foundational Python programming concepts and guided students through coding exercises and debugging.',
    ],
  },
];
