export interface EducationRecord {
  id: string;
  institution: string;
  organizationId: string;
  sponsorOrganizationId?: string;
  location: string;
  program: string;
  period: string;
  type: 'degree' | 'summer-school';
  highlights: string[];
  note?: string;
}

export interface AcademicHonor {
  id: string;
  title: string;
  issuer: string;
  organizationId?: string;
  period?: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  provider: string;
  organizationId?: string;
  status: 'completed';
  description: string;
}

export const educationRecords: EducationRecord[] = [
  {
    id: 'sutech-bsc',
    institution: 'Elsewedy University of Technology (SUTECH)',
    organizationId: 'sutech',
    location: 'Cairo, Egypt',
    program: 'Bachelor of Engineering Technology in Artificial Intelligence and Data Science',
    period: '2023–2027 (Expected)',
    type: 'degree',
    highlights: [
      'CGPA: 4.0 / 4.3.',
      'Ranked 2nd in the department and among the top 5 students in the faculty (350+ students).',
      'Awarded a full-tuition merit scholarship, renewed annually for academic performance.',
    ],
  },
  {
    id: 'hkust-gz-summer',
    institution: 'Hong Kong University of Science and Technology (Guangzhou)',
    organizationId: 'hkustgz',
    sponsorOrganizationId: 'sutech',
    location: 'Guangzhou, China',
    program: 'Fully Sponsored Seven-Week Summer School',
    period: 'June–August 2026',
    type: 'summer-school',
    highlights: [
      'Elsewedy University of Technology selected me as one of two students from a pool of over 1,000 and fully sponsored my seven weeks at HKUST(GZ).',
      'Completed Machine Learning Systems (distributed training, parallel computing, model serving) and Theories in Data Science (algorithmic stability and generalization).',
    ],
    note: 'Visiting seven-week summer school program (not a degree or research internship). Host: HKUST(GZ). Sponsor: Elsewedy University of Technology (SUTECH).',
  },
];

export const academicHonors: AcademicHonor[] = [
  {
    id: 'full-merit-scholarship',
    title: 'Full Merit Tuition Scholarship',
    issuer: 'Elsewedy University of Technology (SUTECH)',
    organizationId: 'sutech',
    period: '2023–2027',
    description:
      'Awarded based on national mathematics-track performance (top 3% of over 100,000 students) and renewed annually for maintaining academic standing.',
  },
  {
    id: 'hkust-summer-selection',
    title: 'Fully Sponsored HKUST(GZ) Summer School Selection',
    issuer: 'Sponsored by SUTECH · Hosted by HKUST(GZ)',
    organizationId: 'hkustgz',
    period: '2026',
    description:
      'Selected as one of two students out of more than 1,000 SUTECH undergraduates to attend the seven-week summer program in Guangzhou, China.',
  },
  {
    id: 'sutech-honors-suite',
    title: 'Dean’s List, Award of Excellence & Certificate of Excellence',
    issuer: 'Elsewedy University of Technology (SUTECH)',
    organizationId: 'sutech',
    description:
      'Recognized on the Dean’s List at the Top Achievers Ceremony, awarded the SUTECH Award of Excellence crystal plaque, and honored with the School of Engineering Technology Certificate of Excellence.',
  },
  {
    id: 'depi-completion',
    title: 'Digital Egypt Pioneers Program — Data Scientist Track',
    issuer: 'MCIT Egypt & IBM',
    organizationId: 'mcit',
    period: 'Completed May 2025',
    description:
      'Completed the core learning outcomes of the Data Scientist track (Python, SQL, classification, regression, and time-series forecasting).',
  },
  {
    id: 'national-math-rank',
    title: 'Top 3% Nationally in Mathematics Track',
    issuer: 'Egyptian General Secondary Certificate (Thanaweya Amma)',
    description:
      'Placed in the top 3% nationwide among more than 100,000 mathematics-track students.',
  },
];

export const certifications: CertificationItem[] = [
  {
    id: 'ibm-rag-agentic-ai',
    title: 'IBM RAG and Agentic AI',
    provider: 'IBM',
    organizationId: 'ibm',
    status: 'completed',
    description:
      'Specialization covering retrieval-augmented generation architectures, tool-using agents, and structured LLM workflows.',
  },
  {
    id: 'deep-learning-spec',
    title: 'Deep Learning Specialization',
    provider: 'DeepLearning.AI',
    organizationId: 'deeplearningai',
    status: 'completed',
    description:
      'Foundational neural networks, optimization diagnostics, convolutional architectures, and sequence models.',
  },
  {
    id: 'machine-learning-spec',
    title: 'Machine Learning Specialization',
    provider: 'DeepLearning.AI & Stanford Online',
    organizationId: 'deeplearningai',
    status: 'completed',
    description:
      'Supervised learning, regularized linear models, decision trees, unsupervised learning, and recommender systems.',
  },
  {
    id: 'nlp-spec',
    title: 'Natural Language Processing Specialization',
    provider: 'DeepLearning.AI',
    organizationId: 'deeplearningai',
    status: 'completed',
    description:
      'Probabilistic language models, vector spaces, sequence models, attention mechanisms, and Transformer architectures.',
  },
];
