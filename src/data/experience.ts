export type ExperienceGroup = 'research' | 'professional' | 'teaching' | 'volunteering';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  organizationId?: string;
  secondaryOrganizationId?: string;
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
    organizationId: 'sutech',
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
    organizationId: 'sutech',
    location: 'Cairo, Egypt',
    period: 'October 2026 – Present',
    group: 'research',
    summary:
      'Supervised research project (supervised by Mariam Labib) studying how manipulated link-utilization telemetry affects PPO routing decisions in Software-Defined Networks.',
    highlights: [
      'Implemented controlled synthetic simulation scenarios, poisoning protocols, and deterministic shortest-hop and greedy baselines.',
      'Auditing implementation fidelity and multi-seed reproducibility across 8-node and NSFNET-style 14-node simulations.',
    ],
    relatedHref: '/research/rl-routing-robustness',
  },
  {
    id: 'reglat-research',
    role: 'Undergraduate Researcher — REGLAT (Second Author)',
    organization: 'AlexandriaX-2026 Shared Task · ArabicNLP 2026',
    organizationId: 'acl',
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
    organizationId: 'sutech',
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
      'Built predictive models from scratch, automated recurring data-processing pipelines, and developed automated Python decision-support tools.',
    ],
  },
  {
    id: 'cib-intern',
    role: 'Summer Intern — The Green Leap Programme',
    organization: 'Commercial International Bank (CIB)',
    organizationId: 'cib',
    location: 'Cairo, Egypt',
    period: 'September 2025',
    group: 'professional',
    summary:
      'Participated in The Green Leap Programme, part of the CIB summer internship program, exploring ESG metrics and data-driven digital transformation.',
    highlights: [
      'Explored environmental, social, and governance (ESG) metrics, sustainability frameworks, and data-driven digital transformation practices.',
    ],
  },
  {
    id: 'depi-trainee',
    role: 'Data Science Trainee — Data Scientist Track',
    organization: 'Digital Egypt Pioneers Initiative (DEPI) · Sponsored by MCIT Egypt',
    organizationId: 'depi',
    secondaryOrganizationId: 'mcit',
    location: 'Cairo, Egypt',
    period: 'Completed May 2025',
    group: 'professional',
    summary:
      'Completed the core learning outcomes of the Digital Egypt Pioneers Program Data Scientist track, sponsored by Egypt’s Ministry of Communications and Information Technology (MCIT) with IBM curriculum.',
    highlights: [
      'Prepared datasets in Python and SQL and compared models for classification, regression, and time-series forecasting.',
      'Awarded Certificate of Achievement upon completing core program outcomes (Completed May 2025).',
    ],
  },
  {
    id: 'act-intern',
    role: 'POS Installer Intern — POS Services Delivery Department',
    organization: 'Advanced Computer Technology (ACT)',
    organizationId: 'act',
    location: 'Giza, Egypt',
    period: 'July 2024',
    group: 'professional',
    summary:
      'One-month summer internship in the POS Services Delivery Department through the ACT Summer Internship Program.',
    highlights: [
      'Designed complete point-of-sale systems and installed and configured the hardware and software for each setup.',
    ],
  },
  {
    id: 'ieee-instructor',
    role: 'AI Instructor & Member',
    organization: 'IEEE Student Branch, Elsewedy University of Technology',
    organizationId: 'ieee',
    secondaryOrganizationId: 'sutech',
    location: 'Cairo, Egypt',
    period: 'December 2025 – Present',
    group: 'teaching',
    summary:
      'Teaching introductory Python and artificial intelligence workshops while building open educational tools for undergraduate students.',
    highlights: [
      'Lead introductory Python programming and AI workshops and help organize technical student events.',
      'Built ATS CV Builder as a volunteer developer so students can edit and export PDF, Word, and plain-text CVs locally without uploading personal data.',
    ],
    relatedHref: '/projects/ats-cv-builder',
  },
  {
    id: 'python-ta',
    role: 'Python Bootcamp Teaching Assistant',
    organization: 'Elsewedy University of Technology (SUTECH)',
    organizationId: 'sutech',
    location: 'Cairo, Egypt',
    period: 'February 2024',
    group: 'teaching',
    summary:
      'Selected as a top-performing undergraduate to assist students during the university’s introductory Python bootcamp.',
    highlights: [
      'Explained foundational Python programming concepts and helped students debug programming exercises.',
    ],
  },
];
