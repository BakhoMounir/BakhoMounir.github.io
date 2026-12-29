export type DeskObjectId =
  | 'pos'
  | 'depi-notebook'
  | 'cib-report'
  | 'hkust-notebook'
  | 'awards'
  | 'processor'
  | 'cloudpilot-layers';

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

export const deskStories: DeskStoryItem[] = [
  {
    id: 'pos',
    chapterNumber: 1,
    title: 'POS Terminal — First Hardware & Software Systems',
    shortLabel: 'POS Terminal',
    period: 'July 2024',
    organizationId: 'act',
    roleOrContext: 'POS Installer Intern · ACT Summer Internship Program (POS Services Delivery Department)',
    story:
      'My engineering journey started with physical hardware and live setups. During my one-month internship at Advanced Computer Technology in Giza, I designed complete point-of-sale systems, installed the hardware components, and configured the software running on each terminal.',
    evidence:
      'Verified one-month internship in the POS Services Delivery Department (July 2024), covering end-to-end hardware installation and software configuration.',
    destinationHref: '/experience#act-intern',
    destinationLabel: 'Read Experience Details',
    initialOnHero: true,
    heroSlot: [-2.45, 0.25],
    workbenchSlot: [-3.5, 0.95],
    interactionHint: 'Pivot the display angle or drag the terminal across the desk.',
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
      'After working on hardware installations, I moved into structured data modeling through the Digital Egypt Pioneers Program. I learned to prepare real datasets in Python and SQL and compare models across classification, regression, and time-series forecasting.',
    evidence:
      'Completed core learning outcomes in the Data Scientist track (Completed May 2025), sponsored by Egypt’s Ministry of Communications and Information Technology.',
    destinationHref: '/experience#depi-trainee',
    destinationLabel: 'View Training Track',
    initialOnHero: false,
    heroSlot: [-1.2, -1.6],
    workbenchSlot: [-1.65, -1.35],
    interactionHint: 'Inspect the data notebook or step through the timeline.',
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
      'At Commercial International Bank, I stepped back from model code to see how large financial organizations frame sustainability decisions. Through the Green Leap Programme, I examined environmental, social, and governance (ESG) metrics and data-driven digital transformation.',
    evidence:
      'Certificate of Attendance in The Green Leap Programme (September 2025), part of the CIB summer internship program.',
    destinationHref: '/experience#cib-intern',
    destinationLabel: 'View Internship Record',
    initialOnHero: false,
    heroSlot: [0.4, -1.6],
    workbenchSlot: [0.3, -1.4],
    interactionHint: 'Inspect the tri-fold ESG report on the workbench.',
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
      'Elsewedy University of Technology selected me as one of two students from over 1,000 undergraduates and fully sponsored my seven weeks at HKUST(GZ) in Guangzhou, China. Studying Machine Learning Systems and Theories in Data Science gave me a deeper view of distributed training, parallel computing, model serving, and generalization.',
    evidence:
      'Completed two summer school courses: Machine Learning Systems and Theories in Data Science (June–August 2026).',
    destinationHref: '/education#international-experience',
    destinationLabel: 'Explore International Experience',
    initialOnHero: false,
    heroSlot: [2.0, -1.6],
    workbenchSlot: [2.25, -1.25],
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
      'Sustained academic standing at Elsewedy University of Technology earned Dean’s List recognition at the Top Achievers Ceremony, an Award of Excellence in a navy presentation case, and a School of Engineering Technology Certificate of Excellence.',
    evidence:
      '4.0/4.3 CGPA, ranked 2nd in the department and top 5 in the faculty (350+ students). Interpretive 3D models inspired by two real award photographs (available in the honors gallery).',
    destinationHref: '/education#honors-gallery',
    destinationLabel: 'Open Honors Gallery',
    initialOnHero: true,
    heroSlot: [0.05, -0.1],
    workbenchSlot: [-1.15, 0.9],
    interactionHint: 'Inspect the faceted emerald base, tilt the presentation lid, or view the real award photos.',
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
      'That hardware-software intuition drives my efficient ML research. On a 96-core Intel Xeon CPU, I showed that dynamic INT8 quantization is batch-conditional: it delivers 5.04× CPU FP32 throughput at batch size 1 and peaks at 100.58 samples/s at batch 16, yet drops to 0.86× at batch size 64 while preserving accuracy (87.16% vs. 87.02%).',
    evidence:
      'Published at ICAAD 2026 (pp. 158–162). Toggle Batch 1 vs. Batch 64 directly on the processor below to compare against the 1.00× CPU FP32 baseline.',
    destinationHref: '/research/efficient-transformer-inference',
    destinationLabel: 'Read DistilBERT Case Study',
    initialOnHero: true,
    heroSlot: [2.4, 0.3],
    workbenchSlot: [1.3, 0.95],
    interactionHint: 'Switch between Batch 1 (5.04×) and Batch 64 (0.86×) or inspect the gold pin array.',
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
      'In CloudPilot, I ask when a cloud deployment decision actually needs an LLM. By parsing application code, Docker containers, Terraform/CloudFormation IaC, and CI/CD into a typed intermediate representation, deterministic analysis resolves routine checks before selectively invoking an LLM.',
    evidence:
      'Offline replay (180 cases): reduced LLM calls by 87.8% (296 → 36) at matching 0.9796 micro-F1. Held-out cross-layer ablations (120 cases) are reported separately in the case study.',
    destinationHref: '/research/cloudpilot',
    destinationLabel: 'Read CloudPilot Case Study',
    initialOnHero: false,
    heroSlot: [3.2, 0.6],
    workbenchSlot: [3.45, 0.75],
    interactionHint: 'Separate the repository layers to inspect code, containers, and IaC, then reassemble with Reset.',
  },
];
