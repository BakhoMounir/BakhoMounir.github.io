export interface ProfileConfig {
  fullName: string;
  displayName: string;
  initials: string;
  headline: string;
  shortBio: string;
  location: string;
  institution: string;
  institutionShort: string;
  degree: string;
  expectedGraduation: string;
  cgpa: string;
  departmentRank: string;
  facultyRank: string;
  email: string;
  siteUrl: string;
  lastUpdated: string;
  availabilityNote: string;
  primaryDirection: string;
  secondaryDirections: string[];
  languages: Array<{ name: string; level: string }>;
}

export const profile: ProfileConfig = {
  fullName: 'Bakhom Hany Mounir Ramzy',
  displayName: 'Bakhom Ramzy',
  initials: 'BR',
  headline: 'AI Engineer & Undergraduate Researcher',
  shortBio:
    'Final-year Artificial Intelligence and Data Science undergraduate at Elsewedy University of Technology in Egypt. My research focuses on efficient machine learning systems, dialectal Arabic natural language processing, and reliable AI agents, studying how computational efficiency and predictive performance change under practical deployment conditions.',
  location: 'Cairo, Egypt',
  institution: 'Elsewedy University of Technology (SUTECH)',
  institutionShort: 'SUTECH',
  degree: 'Bachelor of Engineering Technology in Artificial Intelligence and Data Science',
  expectedGraduation: '2023–2027 (Expected)',
  cgpa: '4.0 / 4.3',
  departmentRank: '2nd in department',
  facultyRank: 'Top 5 in faculty (350+ students)',
  email: 'bakhommounir@gmail.com',
  siteUrl: 'https://bakhomounir.github.io',
  lastUpdated: 'December 2026',
  availabilityNote:
    'Open to research collaborations, graduate research opportunities, research internships, and AI engineering projects.',
  primaryDirection: 'Efficient and reliable AI systems',
  secondaryDirections: [
    'Transformer inference optimization',
    'Model compression and dynamic quantization',
    'Arabic and multilingual NLP',
    'Retrieval-augmented generation',
    'Tool-using and agentic AI systems',
    'Reliable AI-assisted software engineering',
    'Computer vision and representation learning',
    'Reinforcement learning robustness',
  ],
  languages: [
    { name: 'Arabic', level: 'Native' },
    { name: 'English', level: 'C1' },
  ],
};
