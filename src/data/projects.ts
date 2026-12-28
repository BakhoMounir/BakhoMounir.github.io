export type ProjectStatus = 'ongoing' | 'completed' | 'archived';

export type ProjectCategory =
  | 'Machine Learning'
  | 'Deep Learning'
  | 'NLP'
  | 'LLMs'
  | 'Agentic AI'
  | 'Computer Vision'
  | 'Cloud and Infrastructure'
  | 'Software Engineering'
  | 'Educational Tools';

export interface ProjectEntry {
  slug: string;
  title: string;
  shortTitle: string;
  year: string;
  status: ProjectStatus;
  categories: ProjectCategory[];
  problemStatement: string;
  contribution: string;
  keyResult: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  canonicalHref: string;
  isCanonicalResearch?: boolean;
  featured: boolean;
  summary: string;
}

export const projectCategories: ProjectCategory[] = [
  'Machine Learning',
  'Deep Learning',
  'NLP',
  'LLMs',
  'Agentic AI',
  'Computer Vision',
  'Cloud and Infrastructure',
  'Software Engineering',
  'Educational Tools',
];

export const projects: ProjectEntry[] = [
  {
    slug: 'cloudpilot',
    title: 'CloudPilot: Cross-Layer Repository Analysis and Selective LLM Deployment Planner',
    shortTitle: 'CloudPilot',
    year: '2026–Present',
    status: 'ongoing',
    categories: ['Agentic AI', 'LLMs', 'Cloud and Infrastructure', 'Software Engineering'],
    problemStatement:
      'Automated cloud deployment planning often relies on unconstrained LLM prompts that miss cross-layer configuration defects across application code, Dockerfiles, Terraform, and CI/CD.',
    contribution:
      'Designed the deterministic cross-layer analysis pipeline, Canonical Intermediate Representation (CIR), LangGraph selective routing, GroundingGate verifier, and 309-test validation suite.',
    keyResult:
      '87.8% reduction in LLM calls (296 to 36) at 0.9796 micro-F1 on 180 offline replay cases; 50/50 clean IaC binding pass rate and 250/250 field mutations detected.',
    technologies: [
      'Python',
      'LangGraph',
      'Pydantic',
      'Docker',
      'Terraform',
      'CloudFormation',
      'Kubernetes',
      'ChromaDB',
      'pytest',
    ],
    githubUrl: 'https://github.com/cloudcopolit/ai-cloud-deployment-platform/tree/feat/hybrid-vectordb-rag',
    canonicalHref: '/research/cloudpilot',
    isCanonicalResearch: true,
    featured: true,
    summary:
      'Graduation research project combining deterministic cross-layer repository analysis with selective LLM invocation, policy retrieval, and structured verification.',
  },
  {
    slug: 'enterprise-policy-assistant',
    title: 'Enterprise Multi-Agent Policy Intelligence & Compliance Assistant',
    shortTitle: 'Enterprise Policy Assistant',
    year: '2026',
    status: 'completed',
    categories: ['Agentic AI', 'LLMs', 'NLP', 'Software Engineering'],
    problemStatement:
      'Single-pass RAG chatbots frequently confuse non-binding external guidance with binding corporate policy, hallucinate citations, and create unverified workflow actions.',
    contribution:
      'Built an independent educational prototype featuring bilingual Arabic and English hybrid retrieval in PostgreSQL + pgvector, a bounded three-agent workflow, two custom FastMCP servers, and human-in-the-loop ticket confirmation.',
    keyResult:
      'Fixed hybrid RRF retrieval achieved 74% Hit@5 versus 58% for document-specific weighting across 50 grounded bilingual evaluation queries; 14/14 unit and PostgreSQL integration tests passed.',
    technologies: [
      'Python',
      'OpenAI Agents SDK',
      'Groq',
      'PostgreSQL',
      'pgvector',
      'FastMCP',
      'FastAPI',
      'Streamlit',
      'pytest',
    ],
    githubUrl: 'https://github.com/BakhoMounir/enterprise-multi-agent-policy-compliance',
    canonicalHref: '/projects/enterprise-policy-assistant',
    featured: true,
    summary:
      'Bilingual Arabic and English multi-agent compliance assistant combining PostgreSQL full-text search, pgvector semantic retrieval, citation verification, and human-approved workflow actions.',
  },
  {
    slug: 'eurosat-land-cover-classification',
    title: 'EuroSAT Land-Cover Classification: Pretrained Vision Embeddings vs. Classical Descriptors',
    shortTitle: 'EuroSAT Land-Cover Classification',
    year: '2026',
    status: 'completed',
    categories: ['Computer Vision', 'Machine Learning', 'Deep Learning'],
    problemStatement:
      'Evaluating whether frozen pretrained visual representations (DINOv2, CLIP) meaningfully outperform classical image descriptors (HOG, RGB histograms, LBP) on 64×64 satellite patches under a fixed linear probe.',
    contribution:
      'Executed the end-to-end leakage-free evaluation across 10,500 images, reviewed all 61 CLIP-vs-DINOv2 test disagreements, and implemented from-scratch NumPy Nesterov-accelerated logistic regression verified against scikit-learn.',
    keyResult:
      'DINOv2 reached 0.9613 macro-F1 and CLIP reached 0.9591 macro-F1 on 1,575 test images, compared to 0.7467 for HOG + color histograms and 0.9315 for CLIP + K-NN.',
    technologies: ['Python', 'PyTorch', 'DINOv2', 'CLIP', 'Scikit-learn', 'NumPy', 'OpenCV'],
    githubUrl: 'https://github.com/BakhoMounir/eurosat-linear-probe-classification',
    canonicalHref: '/projects/eurosat-land-cover-classification',
    featured: true,
    summary:
      'Controlled comparison of frozen DINOv2 and CLIP embeddings against classical descriptors and K-NN across 10,500 four-class EuroSAT satellite images.',
  },
  {
    slug: 'smart-garbage-classification',
    title: 'Smart Garbage Classification: Transfer Learning Ensemble and Streamlit Deployment',
    shortTitle: 'Waste Classification',
    year: '2026',
    status: 'completed',
    categories: ['Computer Vision', 'Deep Learning', 'Software Engineering'],
    problemStatement:
      'Classifying real-world recyclable waste photographs across five visually overlapping categories (clothes, glass, metal, paper, plastic) on a single workstation GPU.',
    contribution:
      'Trained a custom 4-block CNN and three pretrained backbones (MobileNetV2, EfficientNetV2B0, ConvNeXtTiny) on balanced 3,750-image splits, evaluated horizontal-flip test-time augmentation, and built a Streamlit inference app.',
    keyResult:
      'Achieved 97.87% accuracy (8 errors on 375 test images) with a three-model soft-voting ensemble and flip TTA, improving over the best single model (ConvNeXtTiny at 94.93%).',
    technologies: ['Python', 'TensorFlow', 'Keras 3', 'ConvNeXtTiny', 'MobileNetV2', 'Streamlit', 'CUDA'],
    githubUrl: 'https://github.com/BakhoMounir/smart-garbage-classification',
    canonicalHref: '/projects/smart-garbage-classification',
    featured: false,
    summary:
      'End-to-end CUDA deep learning pipeline comparing a custom CNN and three transfer learning backbones with test-time augmentation and Streamlit deployment.',
  },
  {
    slug: 'ats-cv-builder',
    title: 'ATS CV Builder: Privacy-Preserving Browser-Local Resume Editor',
    shortTitle: 'ATS CV Builder',
    year: '2026',
    status: 'completed',
    categories: ['Educational Tools', 'Software Engineering'],
    problemStatement:
      'University students frequently struggle with Applicant Tracking System (ATS) formatting or upload personal CV data to paid third-party web builders.',
    contribution:
      'Built as a volunteer educational tool for the IEEE SUTECH Student Branch with live preview, custom reorderable sections, browser-local storage, and PDF, Word, and plain-text export.',
    keyResult:
      'Deployed publicly on GitHub Pages with zero backend data collection, supporting instant local editing, keyboard-accessible section reordering, and multi-format export.',
    technologies: ['TypeScript', 'React', 'HTML/CSS', 'PDF Export', 'DOCX Export', 'GitHub Pages'],
    githubUrl: 'https://github.com/BakhoMounir/ats-cv-builder',
    liveUrl: 'https://bakhomounir.github.io/ats-cv-builder/',
    canonicalHref: '/projects/ats-cv-builder',
    featured: true,
    summary:
      'Volunteer educational web application for building clean, ATS-compatible CVs entirely inside the browser with zero server uploads.',
  },
  {
    slug: 'rnn-water-quality',
    title: 'Multivariate Water Quality Time-Series Forecasting with Recurrent Architectures',
    shortTitle: 'Water Quality Forecasting',
    year: '2026',
    status: 'completed',
    categories: ['Machine Learning', 'Deep Learning'],
    problemStatement:
      'Forecasting dissolved oxygen levels from 30 years of irregularly sampled multi-station environmental monitoring records containing missing timestamps and unit sentinels.',
    contribution:
      'Built a leakage-free chronological PyTorch pipeline (70/15/15 temporal split) comparing Vanilla RNN, LSTM, GRU, and BiLSTM against Persistence and Ridge Regression baselines.',
    keyResult:
      'Reduced dissolved oxygen missingness from 35.9% to 2.75% via daily multi-station aggregation; Vanilla RNN achieved 1.4132 mg/L RMSE (18.0% improvement over Persistence).',
    technologies: ['Python', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn'],
    githubUrl: 'https://github.com/BakhoMounir/RNN_Water_Quality',
    canonicalHref: '/projects/rnn-water-quality',
    featured: false,
    summary:
      'Chronological time-series forecasting benchmark comparing four PyTorch recurrent architectures on 30 years of environmental monitoring data.',
  },
  {
    slug: 'asl-sign-language-recognition',
    title: 'ASL Alphabet Recognition: Multi-Backbone Ensemble & Grad-CAM Explainability',
    shortTitle: 'ASL Sign Language Recognition',
    year: '2026',
    status: 'completed',
    categories: ['Computer Vision', 'Deep Learning', 'Software Engineering'],
    problemStatement:
      'Upgrading a baseline 3-block CNN for 29-class American Sign Language alphabet recognition with stronger visual backbones, ASL-safe augmentation, explainability, and multi-interface deployment.',
    contribution:
      'Developed a multi-backbone TensorFlow/Keras pipeline with ASL-safe augmentation (excluding horizontal flips), Grad-CAM visual explanations, and containerized Streamlit, FastAPI, and webcam interfaces.',
    keyResult:
      'Reduced held-out test errors from 4.45% (95.55% baseline CNN) to 0/1,740 errors on the held-out split and 28/28 on the official Kaggle ASL alphabet test images.',
    technologies: ['Python', 'TensorFlow', 'Keras 3', 'FastAPI', 'Streamlit', 'Docker', 'Grad-CAM'],
    githubUrl: 'https://github.com/BakhoMounir/SignLanguageUsingCNN',
    canonicalHref: '/projects/asl-sign-language-recognition',
    featured: false,
    summary:
      'Multi-backbone deep learning pipeline for 29-class ASL alphabet recognition with Grad-CAM explainability and containerized deployment.',
  },
];
