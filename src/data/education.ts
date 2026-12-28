export interface EducationRecord {
  id: string;
  institution: string;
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
  period?: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  provider: string;
  status: 'completed';
  description: string;
}

export const educationRecords: EducationRecord[] = [
  {
    id: 'sutech-bsc',
    institution: 'Elsewedy University of Technology (SUTECH)',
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
    location: 'Guangzhou, China',
    program: 'Funded Seven-Week Summer School',
    period: 'June–August 2026',
    type: 'summer-school',
    highlights: [
      'Selected as one of two SUTECH students from a pool of over 1,000 students for a fully sponsored seven-week academic summer school.',
      'Completed coursework in Machine Learning Systems and Theories for Data Science.',
    ],
    note: 'Short-term visiting summer school program (not a degree or research internship).',
  },
];

export const academicHonors: AcademicHonor[] = [
  {
    id: 'full-merit-scholarship',
    title: 'Full Merit Tuition Scholarship',
    issuer: 'Elsewedy University of Technology (SUTECH)',
    period: '2023–2027',
    description:
      'Awarded based on national mathematics-track performance (top 3% of over 100,000 students) and renewed annually for maintaining academic standing.',
  },
  {
    id: 'hkust-summer-selection',
    title: 'Fully Sponsored HKUST(GZ) Summer School Selection',
    issuer: 'SUTECH & Hong Kong University of Science and Technology (Guangzhou)',
    period: '2026',
    description:
      'Selected as one of two students out of more than 1,000 SUTECH undergraduates to attend the seven-week summer program.',
  },
  {
    id: 'sutech-top-achiever',
    title: 'University Top Achiever Awards (Twice)',
    issuer: 'Elsewedy University of Technology (SUTECH)',
    description:
      'Recognized twice for sustained high academic achievement in the Artificial Intelligence and Data Science program.',
  },
  {
    id: 'depi-top-achiever',
    title: 'Top Achiever — Data Science Track',
    issuer: 'Digital Egypt Pioneers Initiative (MCIT & IBM)',
    period: '2024–2025',
    description:
      'Awarded Top Achiever distinction in the national Data Science training track delivered jointly by MCIT and IBM.',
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
    status: 'completed',
    description:
      'Specialization covering retrieval-augmented generation architectures, tool-using agents, and structured LLM workflows.',
  },
  {
    id: 'deep-learning-spec',
    title: 'Deep Learning Specialization',
    provider: 'DeepLearning.AI',
    status: 'completed',
    description:
      'Foundational neural networks, optimization diagnostics, convolutional architectures, and sequence models.',
  },
  {
    id: 'machine-learning-spec',
    title: 'Machine Learning Specialization',
    provider: 'DeepLearning.AI & Stanford Online',
    status: 'completed',
    description:
      'Supervised learning, regularized linear models, decision trees, unsupervised learning, and recommender systems.',
  },
  {
    id: 'nlp-spec',
    title: 'Natural Language Processing Specialization',
    provider: 'DeepLearning.AI',
    status: 'completed',
    description:
      'Probabilistic language models, vector spaces, sequence models, attention mechanisms, and Transformer architectures.',
  },
];
