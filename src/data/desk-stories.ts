export type DeskObjectId =
  | 'laptop'
  | 'depi-notebook'
  | 'cib-report'
  | 'hkust-notebook'
  | 'awards'
  | 'processor'
  | 'cloudpilot-layers';

export type WallFrameId = 'portrait' | 'guangzhou' | 'arabic' | 'award1' | 'award2' | 'icaad';

export interface DeskStoryItem {
  id: DeskObjectId;
  chapterNumber: number;
  title: string;
  shortLabel: string;
  period: string;
  organizationId: string;
  sponsorOrganizationId?: string;
  roleOrContext: string;
  story: string;
  evidence: string;
  destinationHref: string;
  destinationLabel: string;
  initialOnHero: boolean;
  heroSlot: [number, number];
  workbenchSlot: [number, number];
  interactionHint: string;
}

export interface WallFrameStory {
  id: WallFrameId;
  title: string;
  caption: string;
  story: string;
  destinationHref: string;
  destinationLabel: string;
  imagePath?: string;
}

export const deskStories: DeskStoryItem[] = [
  {
    id: 'laptop',
    chapterNumber: 1,
    title: 'Language AI Studio Laptop — Live Research Workbench',
    shortLabel: 'Studio Laptop',
    period: '2026 · Primary Workbench',
    organizationId: 'sutech',
    roleOrContext: 'Arabic NLP · Encoder Inference Benchmarking · Retrieval Evaluation',
    story:
      'My research happens across three connected questions: how Transformer models localize errors in dialectal Arabic, how batch size flips quantization from a speedup into a slowdown, and how retrieval leakage distorts evaluation benchmarks. Switch tabs on the laptop screen below to explore each interactive demo.',
    evidence:
      'Combines verified findings from ArabicNLP 2026 (REGLAT), ICAAD 2026 (DistilBERT INT8), and CloudPilot’s 200-query post-leakage retrieval benchmark.',
    destinationHref: '/research',
    destinationLabel: 'Explore All Research',
    initialOnHero: true,
    heroSlot: [0, 0],
    workbenchSlot: [0, 0.15],
    interactionHint: 'Switch the laptop screen between Arabic NLP, LLM Inference, and Retrieval, or pivot the lid.',
  },
  {
    id: 'depi-notebook',
    chapterNumber: 2,
    title: 'Data Notebook — Digital Egypt Pioneers Program',
    shortLabel: 'Data Notebook',
    period: 'Completed May 2025',
    organizationId: 'depi',
    sponsorOrganizationId: 'mcit',
    roleOrContext: 'Data Science Trainee · Digital Egypt Pioneers Initiative (MCIT & IBM)',
    story:
      'At the Digital Egypt Pioneers Initiative, I learned to prepare messy real-world datasets in Python and SQL and compare models across classification, regression, and time-series forecasting.',
    evidence:
      'Certificate of Achievement for completing the core learning outcomes in the Data Scientist track (Completed May 2025), sponsored by MCIT Egypt.',
    destinationHref: '/experience#depi-trainee',
    destinationLabel: 'View Training Track',
    initialOnHero: false,
    heroSlot: [-3.4, -0.5],
    workbenchSlot: [-3.65, -0.45],
    interactionHint: 'Drag the data notebook across the desk or inspect it closely.',
  },
  {
    id: 'cib-report',
    chapterNumber: 3,
    title: 'Folded Green Report — CIB Green Leap Programme',
    shortLabel: 'Green Report',
    period: 'September 2025',
    organizationId: 'cib',
    roleOrContext: 'Summer Intern · The Green Leap Programme, Commercial International Bank',
    story:
      'At Commercial International Bank, I explored how large organizations use environmental, social, and governance (ESG) metrics and data-driven digital transformation to guide institutional decisions.',
    evidence:
      'Certificate of Attendance in The Green Leap Programme (September 2025), part of the CIB summer internship program.',
    destinationHref: '/experience#cib-intern',
    destinationLabel: 'View Internship Record',
    initialOnHero: false,
    heroSlot: [-3.2, 1.0],
    workbenchSlot: [-3.55, 1.15],
    interactionHint: 'Inspect the folded ESG briefing report on the workbench.',
  },
  {
    id: 'hkust-notebook',
    chapterNumber: 4,
    title: 'Travel Notebook — HKUST(GZ) Summer School',
    shortLabel: 'Guangzhou Notebook',
    period: 'June–August 2026',
    organizationId: 'hkustgz',
    sponsorOrganizationId: 'sutech',
    roleOrContext: 'Visiting Summer School Student · Host: HKUST(GZ) · Sponsor: SUTECH',
    story:
      'Elsewedy University of Technology selected me as one of two students from over 1,000 undergraduates and fully sponsored my seven weeks at HKUST(GZ) in Guangzhou, China. Studying Machine Learning Systems and Theories in Data Science broadened my view of distributed training, parallel computing, model serving, and generalization.',
    evidence:
      'Completed two summer school courses: Machine Learning Systems and Theories in Data Science (June–August 2026).',
    destinationHref: '/education#international-experience',
    destinationLabel: 'Explore International Experience',
    initialOnHero: false,
    heroSlot: [3.4, -0.55],
    workbenchSlot: [3.65, -0.55],
    interactionHint: 'Open the notebook cover to inspect both Guangzhou course pages.',
  },
  {
    id: 'awards',
    chapterNumber: 5,
    title: 'Crystal Trophy & Navy Case — SUTECH Academic Honors',
    shortLabel: 'Crystal Trophy',
    period: '2023–2026',
    organizationId: 'sutech',
    roleOrContext: 'Dean’s List & Top Academic Achiever · 4.0 / 4.3 CGPA · Full Merit Scholarship',
    story:
      'Sustained academic standing at Elsewedy University of Technology earned Dean’s List recognition at the Top Achievers Ceremony, an Award of Excellence in a gold-trimmed navy case, and a School of Engineering Technology Certificate of Excellence.',
    evidence:
      '4.0/4.3 CGPA, ranked 2nd in the department and top 5 in the faculty (350+ students). Interpretive 3D models inspired by two real award photographs available in the honors gallery.',
    destinationHref: '/education#honors-gallery',
    destinationLabel: 'Open Honors Gallery',
    initialOnHero: true,
    heroSlot: [-2.85, 0.2],
    workbenchSlot: [-2.35, 0.65],
    interactionHint: 'Inspect the emerald glass base, tilt the navy case lid, or open the real award photos.',
  },
  {
    id: 'processor',
    chapterNumber: 6,
    title: 'Processor — DistilBERT Dynamic INT8 Batch Scaling',
    shortLabel: 'CPU Processor',
    period: '2026 · ICAAD 2026',
    organizationId: 'sutech',
    roleOrContext: 'First Author · Published Conference Paper (pp. 158–162)',
    story:
      'On a 96-core Intel Xeon CPU, dynamic INT8 quantization delivered 5.04× CPU FP32 throughput at batch size 1 and peaked at 100.58 samples/s at batch 16, yet dropped to 0.86× at batch size 64 while preserving IMDb accuracy (87.16% vs. 87.02%). DistilBERT is an encoder benchmark, kept distinct from generative LLMs.',
    evidence:
      'Published at ICAAD 2026 (pp. 158–162). Toggle Batch 1 vs. Batch 64 to update the processor and laptop CPU comparison.',
    destinationHref: '/research/efficient-transformer-inference',
    destinationLabel: 'Read DistilBERT Case Study',
    initialOnHero: true,
    heroSlot: [2.55, 0.35],
    workbenchSlot: [2.35, 0.85],
    interactionHint: 'Switch between Batch 1 (5.04×) and Batch 64 (0.86×) or inspect the gold contact array.',
  },
  {
    id: 'cloudpilot-layers',
    chapterNumber: 7,
    title: 'Repository Stack — CloudPilot Cross-Layer Analysis',
    shortLabel: 'CloudPilot Stack',
    period: 'Sep 2026 – Present',
    organizationId: 'sutech',
    roleOrContext: 'Graduation Research Project · Manuscript in Preparation',
    story:
      'In CloudPilot, I ask when a cloud deployment decision actually needs a language model. Parsing application code, Docker containers, and Terraform/CloudFormation IaC into a typed representation lets deterministic analysis resolve routine checks before selectively routing ambiguity to an LLM.',
    evidence:
      'Offline replay (180 cases): reduced LLM calls by 87.8% (296 → 36) at matching 0.9796 micro-F1. Held-out cross-layer ablations (120 cases) are reported separately in the case study.',
    destinationHref: '/research/cloudpilot',
    destinationLabel: 'Read CloudPilot Case Study',
    initialOnHero: false,
    heroSlot: [3.5, 1.05],
    workbenchSlot: [3.65, 1.1],
    interactionHint: 'Separate the repository layers to reveal code, containers, and IaC, then reassemble with Reset.',
  },
];

export const wallFrameStories: WallFrameStory[] = [
  {
    id: 'portrait',
    title: 'Bakhom Ramzy — Studio Portrait',
    caption: 'Center archival-matted portrait (native 136×137 scale)',
    story:
      'Final-year Artificial Intelligence and Data Science undergraduate at Elsewedy University of Technology (SUTECH), researching efficient Transformer inference, Arabic NLP, and reliable AI systems.',
    destinationHref: '/about',
    destinationLabel: 'Read About Me',
    imagePath: '/images/bakhom-ramzy-portrait.webp',
  },
  {
    id: 'guangzhou',
    title: 'Seven Weeks at HKUST(GZ) — Guangzhou Poster',
    caption: 'Illustrated studio poster · Host: HKUST(GZ) · Sponsor: SUTECH',
    story:
      'Selected as one of two SUTECH students from over 1,000 for a fully sponsored seven-week summer school at HKUST(GZ) (June–August 2026), completing Machine Learning Systems and Theories in Data Science.',
    destinationHref: '/education#international-experience',
    destinationLabel: 'View International Experience',
  },
  {
    id: 'arabic',
    title: 'Dialectal Arabic Error Localization — Typography Study',
    caption: 'Framed bilingual study · REGLAT at AlexandriaX-2026 (ACL Anthology)',
    story:
      'Second-author shared-task paper in ArabicNLP 2026 (pp. 842–847) combining CAMeLBERT-DA and MARBERTv2 ensembles for character-level error localization and six-class LQM classification (0.4021 Official Score, 4th of 6 teams).',
    destinationHref: '/research/arabic-machine-translation',
    destinationLabel: 'Read REGLAT Case Study',
  },
  {
    id: 'award1',
    title: 'Top Academic Achiever — Dean’s List Trophy',
    caption: 'Real award photograph · Emerald glass base crystal trophy',
    story:
      'Recognized on the Dean’s List at the SUTECH Top Achievers Ceremony for sustained academic performance (4.0/4.3 CGPA, 2nd in department).',
    destinationHref: '/education#honors-gallery',
    destinationLabel: 'Open Honors Gallery',
    imagePath: '/images/awards/award-deans-list-trophy.jpg',
  },
  {
    id: 'award2',
    title: 'Award of Excellence — Navy Presentation Case',
    caption: 'Real award photograph · Polygonal crystal plaque in navy case',
    story:
      'SUTECH Award of Excellence crystal plaque recognizing academic distinction in Artificial Intelligence and Data Science.',
    destinationHref: '/education#honors-gallery',
    destinationLabel: 'Open Honors Gallery',
    imagePath: '/images/awards/award-excellence-case.jpg',
  },
  {
    id: 'icaad',
    title: 'ICAAD 2026 Proceedings Print — First-Author Paper',
    caption: 'Batch 1: 5.04× vs. Batch 64: 0.86× CPU FP32 throughput (pp. 158–162)',
    story:
      'First-author conference paper measuring how batch size flips dynamic INT8 quantization from a 5.04× speedup at batch 1 to a 0.86× slowdown at batch 64 on a 96-core CPU.',
    destinationHref: '/research/efficient-transformer-inference',
    destinationLabel: 'Read DistilBERT Case Study',
  },
];
