export type ProjectStatus = 'ongoing' | 'completed' | 'coursework' | 'archived';

export type ProjectCategory =
  | 'Machine Learning'
  | 'Deep Learning'
  | 'NLP'
  | 'LLMs'
  | 'Agentic AI'
  | 'Computer Vision'
  | 'Cloud and Infrastructure'
  | 'Software Engineering'
  | 'Educational Tools'
  | 'Data Analysis'
  | 'Systems'
  | 'Hardware'
  | 'Networking';

export interface ProjectSourceLink {
  label: string;
  url: string;
}

export interface ProjectEntry {
  slug: string;
  title: string;
  shortTitle: string;
  year: string;
  sortYear: number;
  status: ProjectStatus;
  categories: ProjectCategory[];
  problemStatement: string;
  contribution: string;
  keyResult: string;
  technologies: string[];
  githubUrl?: string;
  extraLinks?: ProjectSourceLink[];
  liveUrl?: string;
  paperUrl?: string;
  canonicalHref?: string;
  isCanonicalResearch?: boolean;
  featured: boolean;
  featuredOrder?: number;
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
  'Data Analysis',
  'Systems',
  'Hardware',
  'Networking',
];

export const projects: ProjectEntry[] = [
  // === FEATURED 6 (EXACT ORDER PER ANTIGRAVITY.MD) ===
  {
    slug: 'cloudpilot',
    title: 'CloudPilot: Deterministic Cross-Layer Repository Analysis & Selective LLM Planner',
    shortTitle: 'CloudPilot',
    year: '2026–Present',
    sortYear: 2026,
    status: 'ongoing',
    categories: ['Agentic AI', 'LLMs', 'Cloud and Infrastructure', 'Software Engineering', 'Systems'],
    problemStatement:
      'When does a cloud deployment planning decision actually require a language model versus deterministic cross-layer verification?',
    contribution:
      'Designed the typed Canonical Intermediate Representation (CIR), LangGraph selective router, deterministic GroundingGate verifier, and 309-test validation suite.',
    keyResult:
      'Offline replay (180 cases): reduced LLM calls by 87.8% (296 to 36) at matching 0.9796 micro-F1. Manuscript in preparation; held-out cross-layer macro-F1 (0.667 vs. 0.500, p = 0.0001) reported separately.',
    technologies: ['Python', 'LangGraph', 'Pydantic', 'Docker', 'Terraform', 'CloudFormation', 'ChromaDB', 'pytest'],
    githubUrl: 'https://github.com/cloudcopolit/ai-cloud-deployment-platform/tree/feat/hybrid-vectordb-rag',
    canonicalHref: '/research/cloudpilot',
    isCanonicalResearch: true,
    featured: true,
    featuredOrder: 1,
    summary:
      'Graduation research project (manuscript in preparation) combining deterministic cross-layer repository analysis with safe, selective LLM assistance.',
  },
  {
    slug: 'distilbert-inference-optimization',
    title: 'DistilBERT Dynamic INT8 Quantization & Batch Scaling on Multi-Core CPU',
    shortTitle: 'DistilBERT INT8 Inference',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Machine Learning', 'Deep Learning', 'NLP', 'Systems'],
    problemStatement:
      'How does batch size change the practical throughput and latency gains of dynamic INT8 quantization for DistilBERT on a 96-core CPU?',
    contribution:
      'First author. Led experimental design, PyTorch 2.0.1 CPU/GPU benchmarking sweeps, batching-knee analysis, and ICAAD 2026 manuscript writing.',
    keyResult:
      'On a 96-core Xeon CPU, dynamic INT8 delivered 5.04× FP32 throughput at batch 1, peaked at 100.58 samples/s at batch 16, and dropped to 0.86× at batch 64 while preserving IMDb accuracy (87.16% vs. 87.02%).',
    technologies: ['Python', 'PyTorch', 'DistilBERT', 'INT8 Quantization', 'Hugging Face', 'SLURM'],
    githubUrl: 'https://github.com/BakhoMounir/distilbert-inference-optimization',
    paperUrl: 'https://icaad.selcuk.edu.tr/publications/icaad-2026-proceedings-book-v9.pdf#page=180',
    canonicalHref: '/research/efficient-transformer-inference',
    isCanonicalResearch: true,
    featured: true,
    featuredOrder: 2,
    summary:
      'Published ICAAD 2026 first-author study demonstrating batch-conditional dynamic INT8 speedups and regressions for DistilBERT inference.',
  },
  {
    slug: 'reglat-alexandriax-2026',
    title: 'REGLAT at AlexandriaX-2026: Dialectal Arabic MT Error Detection & LQM Classification',
    shortTitle: 'REGLAT (ArabicNLP 2026)',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['NLP', 'Deep Learning', 'Machine Learning'],
    problemStatement:
      'Can a decoupled two-stage ensemble of Arabic Transformer encoders localize character-level translation errors and classify six LQM categories in dialectal Arabic MT?',
    contribution:
      'Second author. Contributed to CAMeLBERT-DA and MARBERTv2 training, character-grid probability aggregation, hyperparameter sensitivity analysis, error diagnosis, and ACL paper writing.',
    keyResult:
      'Ranked 4th of 6 teams in AlexandriaX-2026 Subtask 3 with 0.4021 Official Overall Score (0.4272 Overlap F1, 0.3770 Error-Class Macro-F1).',
    technologies: ['Python', 'PyTorch', 'CAMeLBERT-DA', 'MARBERTv2', 'Hugging Face Transformers'],
    paperUrl: 'https://aclanthology.org/2026.arabicnlp-sharedtasks.105/',
    canonicalHref: '/research/arabic-machine-translation',
    isCanonicalResearch: true,
    featured: true,
    featuredOrder: 3,
    summary:
      'Published ArabicNLP 2026 shared-task paper (ACL Anthology, pp. 842–847) on character-level error localization in dialectal Arabic machine translation.',
  },
  {
    slug: 'enterprise-policy-assistant',
    title: 'Enterprise Multi-Agent Policy Intelligence & Compliance Assistant',
    shortTitle: 'Enterprise Policy Assistant',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Agentic AI', 'LLMs', 'NLP', 'Software Engineering'],
    problemStatement:
      'How can a bilingual Arabic and English compliance assistant separate binding policies from advisory text, verify citations, and require human approval before mutations?',
    contribution:
      'Built an independent educational prototype with PostgreSQL + pgvector hybrid RAG, three-agent OpenAI Agents SDK + Groq orchestration, two custom FastMCP servers, and 14 passing tests.',
    keyResult:
      'On 50 bilingual queries, fixed hybrid RRF weights achieved 74% Hit@5 versus 58% for document-specific weighting; 14/14 unit and PostgreSQL integration tests passed.',
    technologies: ['Python', 'OpenAI Agents SDK', 'Groq', 'PostgreSQL', 'pgvector', 'FastMCP', 'FastAPI', 'Streamlit'],
    githubUrl: 'https://github.com/BakhoMounir/enterprise-multi-agent-policy-compliance',
    canonicalHref: '/projects/enterprise-policy-assistant',
    featured: true,
    featuredOrder: 4,
    summary:
      'Bilingual Arabic and English multi-agent compliance workflow combining hybrid PostgreSQL + pgvector retrieval, citation verification, and human-approved ticket creation.',
  },
  {
    slug: 'eurosat-land-cover-classification',
    title: 'EuroSAT Land-Cover Classification: DINOv2 & CLIP vs. Classical Descriptors',
    shortTitle: 'EuroSAT Land-Cover Classification',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Computer Vision', 'Machine Learning', 'Deep Learning'],
    problemStatement:
      'How do frozen pretrained vision embeddings (DINOv2, CLIP) compare against classical descriptors (HOG, color histograms, LBP) on 64×64 satellite patches under a fixed linear probe?',
    contribution:
      'Executed leakage-free 70/15/15 evaluation on 10,500 images, reviewed all 61 test disagreements, and wrote a from-scratch NumPy Nesterov logistic regression verified against scikit-learn.',
    keyResult:
      'DINOv2 reached 0.9613 and CLIP reached 0.9591 test macro-F1 (n = 1,575) versus 0.7467 for HOG + color features and 0.9315 for CLIP + K-NN.',
    technologies: ['Python', 'PyTorch', 'DINOv2', 'CLIP', 'Scikit-learn', 'NumPy', 'OpenCV'],
    githubUrl: 'https://github.com/BakhoMounir/eurosat-linear-probe-classification',
    canonicalHref: '/projects/eurosat-land-cover-classification',
    featured: true,
    featuredOrder: 5,
    summary:
      'Controlled linear-probe comparison of frozen DINOv2 and CLIP embeddings against classical descriptors across 10,500 four-class EuroSAT satellite images.',
  },
  {
    slug: 'ats-cv-builder',
    title: 'ATS CV Builder: Privacy-Preserving Browser-Local Resume Editor',
    shortTitle: 'ATS CV Builder',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Educational Tools', 'Software Engineering'],
    problemStatement:
      'How can university students build ATS-compatible CVs with live preview and multi-format export without uploading personal data to paid third-party servers?',
    contribution:
      'Built as a volunteer developer for the IEEE SUTECH Student Branch with local browser state, custom reorderable sections, and PDF, Word (.docx), and plain-text export.',
    keyResult:
      'Deployed live on GitHub Pages with zero server uploads, supporting instant client-side editing, keyboard-accessible reordering, and multi-format export.',
    technologies: ['TypeScript', 'React', 'HTML/CSS', 'PDF Export', 'DOCX Export', 'GitHub Pages'],
    githubUrl: 'https://github.com/BakhoMounir/ats-cv-builder',
    liveUrl: 'https://bakhomounir.github.io/ats-cv-builder/',
    canonicalHref: '/projects/ats-cv-builder',
    featured: true,
    featuredOrder: 6,
    summary:
      'Volunteer educational web application for building clean, ATS-compatible CVs entirely inside the browser with zero backend data collection.',
  },

  // === COMPLETE ARCHIVE — ADDITIONAL RESEARCH & ENGINEERING PROJECTS ===
  {
    slug: 'rl-routing-robustness',
    title: 'RL Routing Robustness to Telemetry Poisoning (Phase 1 & Phase 2)',
    shortTitle: 'RL Routing Robustness',
    year: '2026–Present',
    sortYear: 2026,
    status: 'ongoing',
    categories: ['Machine Learning', 'Networking', 'Systems'],
    problemStatement:
      'How do corrupted link-utilization observations affect PPO routing agents in synthetic Software-Defined Networking simulations?',
    contribution:
      'Implemented multi-seed PPO simulation pipelines across an 8-node prototype (Routing-and-poisoning) and a 14-node NSFNET-style validation study (RL_SEC).',
    keyResult:
      'Clean-telemetry confirmatory evaluations completed; poisoning evaluations remain at pilot stage.',
    technologies: ['Python', 'Stable-Baselines3', 'PPO', 'Gymnasium', 'pytest'],
    githubUrl: 'https://github.com/BakhoMounir/RL_SEC',
    extraLinks: [
      { label: 'Phase 1 Prototype (Routing-and-poisoning)', url: 'https://github.com/BakhoMounir/Routing-and-poisoning' },
    ],
    canonicalHref: '/research/rl-routing-robustness',
    isCanonicalResearch: true,
    featured: false,
    summary:
      'Supervised undergraduate research combining Phase 1 (8-node prototype) and Phase 2 (NSFNET 14-node simulation study) on PPO routing under corrupted telemetry.',
  },
  {
    slug: 'smart-garbage-classification',
    title: 'Smart Garbage Classification: Transfer Learning Ensemble & Streamlit App',
    shortTitle: 'Waste Classification',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Computer Vision', 'Deep Learning', 'Software Engineering'],
    problemStatement:
      'Classifying 5 balanced recyclable waste categories (3,750 images) on a single workstation GPU.',
    contribution:
      'Trained a custom 4-block CNN and three pretrained backbones (MobileNetV2, EfficientNetV2B0, ConvNeXtTiny) with horizontal-flip TTA and Streamlit UI.',
    keyResult:
      '97.87% accuracy on 375 test images with a 3-model soft-voting ensemble + flip TTA versus 94.93% for the best single model.',
    technologies: ['Python', 'TensorFlow', 'Keras 3', 'ConvNeXtTiny', 'MobileNetV2', 'Streamlit', 'CUDA'],
    githubUrl: 'https://github.com/BakhoMounir/smart-garbage-classification',
    canonicalHref: '/projects/smart-garbage-classification',
    featured: false,
    summary:
      'End-to-end CUDA deep learning pipeline comparing a custom CNN and three transfer learning backbones with TTA and Streamlit deployment.',
  },
  {
    slug: 'rnn-water-quality',
    title: 'Multivariate Water Quality Time-Series Forecasting (PyTorch RNNs)',
    shortTitle: 'Water Quality Forecasting',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Machine Learning', 'Deep Learning', 'Data Analysis'],
    problemStatement:
      'Forecasting dissolved oxygen from 30 years of irregularly sampled multi-station environmental monitoring data.',
    contribution:
      'Built a leakage-free 70/15/15 chronological PyTorch pipeline benchmarking Vanilla RNN, LSTM, GRU, and BiLSTM against Persistence and Ridge baselines.',
    keyResult:
      'Reduced missingness from 35.9% to 2.75%; Vanilla RNN achieved 1.4132 mg/L RMSE (18.0% improvement over Persistence).',
    technologies: ['Python', 'PyTorch', 'Pandas', 'NumPy', 'Scikit-learn'],
    githubUrl: 'https://github.com/BakhoMounir/RNN_Water_Quality',
    canonicalHref: '/projects/rnn-water-quality',
    featured: false,
    summary:
      'Chronological time-series benchmark comparing four PyTorch recurrent architectures on 30 years of environmental monitoring data.',
  },
  {
    slug: 'asl-sign-language-recognition',
    title: 'ASL Alphabet Recognition: Multi-Backbone Ensemble & Grad-CAM',
    shortTitle: 'ASL Sign Language Recognition',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Computer Vision', 'Deep Learning', 'Software Engineering'],
    problemStatement:
      'Upgrading a 29-class ASL alphabet CNN with multi-backbone ensembles, ASL-safe augmentation, Grad-CAM explainability, and containerized deployment.',
    contribution:
      'Built a TensorFlow/Keras 3 pipeline with Streamlit, FastAPI, webcam inference, and Docker Compose.',
    keyResult:
      'Reduced held-out test errors from 4.45% (baseline CNN) to 0/1,740 errors on the controlled Kaggle ASL split.',
    technologies: ['Python', 'TensorFlow', 'Keras 3', 'FastAPI', 'Streamlit', 'Docker', 'Grad-CAM'],
    githubUrl: 'https://github.com/BakhoMounir/SignLanguageUsingCNN',
    canonicalHref: '/projects/asl-sign-language-recognition',
    featured: false,
    summary:
      'Multi-backbone 29-class ASL alphabet recognition pipeline with Grad-CAM visual explainability and containerized deployment.',
  },
  {
    slug: 'smart-glove-sign-language',
    title: 'Smart-Glove Sign-Language Interpreter Prototype',
    shortTitle: 'Smart-Glove Prototype',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Hardware', 'Systems', 'Software Engineering'],
    problemStatement:
      'Desktop prototype reading four virtual serial sensor channels into binary gesture patterns with offline Arabic speech output.',
    contribution:
      'Implemented gesture thresholding, CustomTkinter desktop UI, pySerial virtual-port testing, and offline Piper Arabic TTS.',
    keyResult:
      'Verified four predefined gesture patterns and unknown-gesture handling over virtual serial tests (no physical glove hardware tested).',
    technologies: ['Python', 'pySerial', 'CustomTkinter', 'Piper TTS', 'pytest'],
    githubUrl: 'https://github.com/BakhoMounir/smart-glove-sign-language',
    featured: false,
    summary:
      'Python desktop gesture-recognition prototype with virtual serial sensor input, unknown-gesture safeguards, and offline Arabic text-to-speech.',
  },
  {
    slug: 'twitter-sentiment-analysis',
    title: 'Social Media Sentiment Analysis & Topic Modeling Dashboard',
    shortTitle: 'Twitter Sentiment Dashboard',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['NLP', 'Machine Learning', 'Data Analysis'],
    problemStatement:
      'Four-class social media sentiment classification, topic modeling, and interactive exploration.',
    contribution:
      'Built audited EDA, classical and deep-learning sentiment baselines, topic modeling, and a Streamlit analytics dashboard.',
    keyResult:
      'Delivered end-to-end four-class sentiment pipeline with documented evaluation protocol and audit report.',
    technologies: ['Python', 'NLP', 'Scikit-learn', 'Streamlit', 'Topic Modeling'],
    githubUrl: 'https://github.com/BakhoMounir/twitter-sentiment-analysis',
    featured: false,
    summary:
      'Four-class Twitter sentiment classification, topic modeling, deep-learning baselines, and interactive Streamlit dashboard.',
  },
  {
    slug: 'autonomous-ot-threat-agent',
    title: 'Autonomous OT Threat Intelligence Agent',
    shortTitle: 'OT Threat Agent',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Agentic AI', 'Systems', 'Software Engineering'],
    problemStatement:
      'AI-assisted threat intelligence prototype for Industrial Control Systems (OT) security monitoring.',
    contribution:
      'Designed an agentic threat-analysis workflow and interactive monitoring dashboard in Python.',
    keyResult:
      'Functional Python prototype with modular threat-intelligence dashboard.',
    technologies: ['Python', 'Agentic AI', 'Cybersecurity', 'Dashboard'],
    githubUrl: 'https://github.com/BakhoMounir/autonomous-ot-threat-agent',
    featured: false,
    summary:
      'Agentic AI cybersecurity prototype focused on operational technology (OT) threat intelligence and monitoring.',
  },
  {
    slug: 'us-pollution-ml',
    title: 'US Air Quality Index (AQI) Prediction & Classification Study',
    shortTitle: 'US Pollution ML Study',
    year: '2026',
    sortYear: 2026,
    status: 'completed',
    categories: ['Machine Learning', 'Data Analysis'],
    problemStatement:
      'Predicting AQI values and EPA air quality categories across 1.7 million historical US EPA measurements (2000–2016).',
    contribution:
      'Trained regression and classification models with SHAP interpretability, ablation studies, and cross-validation stability checks.',
    keyResult:
      'Random Forest achieved R² = 0.9990 for AQI regression and Decision Tree reached 99.49% classification accuracy on the EPA dataset.',
    technologies: ['Python', 'Scikit-learn', 'SHAP', 'Pandas', 'Jupyter'],
    githubUrl: 'https://github.com/BakhoMounir/us-pollution-ml',
    featured: false,
    summary:
      'Large-scale tabular ML study predicting Air Quality Index and EPA categories across 1.7M historical measurements with SHAP analysis.',
  },
  {
    slug: 'mini-rag-app',
    title: 'Mini RAG Application',
    shortTitle: 'Mini RAG App',
    year: '2026',
    sortYear: 2026,
    status: 'coursework',
    categories: ['LLMs', 'NLP', 'Software Engineering'],
    problemStatement:
      'Hands-on retrieval-augmented generation implementation covering document ingestion, chunking, and vector query workflows.',
    contribution:
      'Implemented end-to-end minimal RAG pipeline following structured RAG engineering practices.',
    keyResult:
      'Working modular RAG prototype.',
    technologies: ['Python', 'RAG', 'Embeddings', 'Vector Search'],
    githubUrl: 'https://github.com/BakhoMounir/mini-rag-app',
    featured: false,
    summary:
      'Lightweight retrieval-augmented generation application built to practice core chunking, retrieval, and prompting patterns.',
  },
  {
    slug: 'codecrafthub',
    title: 'CodeCraftHub — Flask REST API Learning Tracker',
    shortTitle: 'CodeCraftHub REST API',
    year: '2026',
    sortYear: 2026,
    status: 'coursework',
    categories: ['Software Engineering'],
    problemStatement:
      'Lightweight REST API for creating, tracking, and updating personal learning courses without a database server.',
    contribution:
      'Built CRUD REST endpoints in Python and Flask backed by JSON file persistence.',
    keyResult:
      'Complete RESTful course management API in Python/Flask.',
    technologies: ['Python', 'Flask', 'REST API', 'JSON'],
    githubUrl: 'https://github.com/BakhoMounir/codecrafthub',
    featured: false,
    summary:
      'Python and Flask REST API learning management service using lightweight JSON file storage.',
  },
  {
    slug: 'big-data-hdfs-analytics',
    title: 'Big Data HDFS Retrieval & Analytics Tasks',
    shortTitle: 'Big Data HDFS Tasks',
    year: '2026',
    sortYear: 2026,
    status: 'coursework',
    categories: ['Data Analysis', 'Systems', 'Machine Learning'],
    problemStatement:
      'Coursework exercises retrieving distributed datasets from HDFS and performing exploratory analysis and baseline modeling.',
    contribution:
      'Completed HDFS data ingestion, exploratory data analysis, and ML analytics tasks across two coursework repositories.',
    keyResult:
      'Verified HDFS data retrieval and downstream EDA/ML workflow.',
    technologies: ['HDFS', 'Python', 'EDA', 'Machine Learning'],
    githubUrl: 'https://github.com/BakhoMounir/Big-Data-Task',
    extraLinks: [
      { label: 'Big-Data-Analytics-Task', url: 'https://github.com/BakhoMounir/Big-Data-Analytics-Task' },
    ],
    featured: false,
    summary:
      'University big data coursework covering HDFS data retrieval, exploratory data analysis, and baseline modeling.',
  },
  {
    slug: 'oaqjp-final-project-emb-ai',
    title: 'Embedded AI Final Project (Coursework Fork)',
    shortTitle: 'Embedded AI Coursework',
    year: '2026',
    sortYear: 2026,
    status: 'coursework',
    categories: ['NLP', 'Software Engineering'],
    problemStatement:
      'Coursework fork implementing an AI web application final project in Python.',
    contribution:
      'Completed coursework implementation forked from the IBM AI application development template.',
    keyResult:
      'Coursework submission completed.',
    technologies: ['Python', 'Flask', 'Coursework Fork'],
    githubUrl: 'https://github.com/BakhoMounir/oaqjp-final-project-emb-ai',
    featured: false,
    summary:
      'Coursework repository (fork) for an applied Python AI web application final project.',
  },
  {
    slug: 'home-credit-default-risk',
    title: 'Home Credit Default Risk Modeling',
    shortTitle: 'Home Credit Default Risk',
    year: '2025',
    sortYear: 2025,
    status: 'completed',
    categories: ['Machine Learning', 'Data Analysis'],
    problemStatement:
      'Predicting loan repayment risk on imbalanced tabular credit application records.',
    contribution:
      'Performed tabular preprocessing, feature engineering, and supervised classification modeling in Jupyter notebooks.',
    keyResult:
      'End-to-end credit-risk modeling notebook pipeline.',
    technologies: ['Python', 'Pandas', 'Scikit-learn', 'Jupyter'],
    githubUrl: 'https://github.com/BakhoMounir/home-credit-default-risk',
    featured: false,
    summary:
      'Tabular machine learning pipeline exploring feature engineering and binary classification for credit default risk.',
  },
  {
    slug: 'trading-tracker',
    title: 'Trading Signal Tracker Application',
    shortTitle: 'Trading Tracker',
    year: '2025',
    sortYear: 2025,
    status: 'completed',
    categories: ['Software Engineering', 'Data Analysis'],
    problemStatement:
      'Desktop utility for monitoring, filtering, and organizing trading signals from Telegram channels.',
    contribution:
      'Implemented keyword-based signal filtering, automatic updates, and desktop tracking interface.',
    keyResult:
      'Automated signal ingestion and dynamic filtering interface.',
    technologies: ['Python', 'HTML', 'Automation', 'Desktop UI'],
    githubUrl: 'https://github.com/BakhoMounir/trading_tracker',
    featured: false,
    summary:
      'Desktop utility for tracking and dynamically filtering trading signals with automated updates.',
  },
  {
    slug: 'twitter-scraping-insights',
    title: 'Twitter Scraping & Engagement Insights EDA',
    shortTitle: 'Twitter EDA Insights',
    year: '2025',
    sortYear: 2025,
    status: 'completed',
    categories: ['Data Analysis', 'Software Engineering'],
    problemStatement:
      'Collecting paginated user tweets via TwitterAPI.io and analyzing volume, engagement, language, and link patterns.',
    contribution:
      'Built cursor-based collection, CSV/DOCX export, and visual exploratory data analysis notebooks.',
    keyResult:
      'Automated paginated extraction and visual posting-pattern analysis.',
    technologies: ['Python', 'TwitterAPI.io', 'Pandas', 'Jupyter', 'Data Visualization'],
    githubUrl: 'https://github.com/BakhoMounir/Twitter-Scraping-and-Insights',
    featured: false,
    summary:
      'Paginated tweet collection and exploratory data analysis uncovering posting volume, engagement, and language distributions.',
  },
  {
    slug: 'webscraping-amazon-mobiles',
    title: 'Amazon Mobile Phones Scraper & Market Analysis',
    shortTitle: 'Amazon Mobiles Scraper',
    year: '2025',
    sortYear: 2025,
    status: 'completed',
    categories: ['Data Analysis', 'Software Engineering'],
    problemStatement:
      'Extracting structured pricing, discount, rating, and brand data from mobile phone listings for market analysis.',
    contribution:
      'Built a Python scraping pipeline exporting structured CSVs and computing price and discount statistics.',
    keyResult:
      'Structured extraction of 50 mobile listings with automated price and discount summaries.',
    technologies: ['Python', 'BeautifulSoup', 'Pandas', 'Jupyter'],
    githubUrl: 'https://github.com/BakhoMounir/webscraping-amazon-mobiles',
    featured: false,
    summary:
      'Python web scraper and statistical analysis notebook for mobile phone pricing, discounts, and ratings.',
  },
  {
    slug: 'bus-tracker',
    title: 'Bus / Transportation GPS Tracker on Azure',
    shortTitle: 'Azure Bus Tracker',
    year: '2025',
    sortYear: 2025,
    status: 'completed',
    categories: ['Cloud and Infrastructure', 'Software Engineering', 'Systems'],
    problemStatement:
      'Backend REST service for ingesting and querying simulated or live public transit GPS coordinates.',
    contribution:
      'Built modular Python REST API services, GPS data simulator, and Azure Table Storage persistence.',
    keyResult:
      'Working cloud-backed GPS ingestion and query backend.',
    technologies: ['Python', 'Azure Table Storage', 'REST API'],
    githubUrl: 'https://github.com/BakhoMounir/bus-tracker',
    featured: false,
    summary:
      'Modular Python REST API and GPS simulator persisting transit coordinates in Azure Table Storage.',
  },
  {
    slug: 'data-preprocessing-mobile-apps',
    title: 'Mobile Apps Dataset Preprocessing',
    shortTitle: 'Mobile Apps Preprocessing',
    year: '2025',
    sortYear: 2025,
    status: 'coursework',
    categories: ['Data Analysis'],
    problemStatement:
      'Cleaning, normalizing, and preparing mobile application store metadata for downstream analysis.',
    contribution:
      'Implemented missing-value handling, type normalization, and exploratory summaries in Jupyter.',
    keyResult:
      'Clean preprocessed mobile app dataset workflow.',
    technologies: ['Python', 'Pandas', 'Jupyter'],
    githubUrl: 'https://github.com/BakhoMounir/Data-preprocessing-for-mobile-apps',
    featured: false,
    summary:
      'Data cleaning and preprocessing notebook for mobile application marketplace records.',
  },
  {
    slug: 'tcp-chatting',
    title: 'TCP Live Chatting Application',
    shortTitle: 'TCP Live Chat',
    year: '2025',
    sortYear: 2025,
    status: 'coursework',
    categories: ['Networking', 'Systems', 'Software Engineering'],
    problemStatement:
      'Building a real-time client-server chat application directly over Python TCP sockets.',
    contribution:
      'Implemented TCP socket server and client messaging in Python.',
    keyResult:
      'Working local TCP client-server live chat implementation.',
    technologies: ['Python', 'TCP Sockets', 'Networking'],
    githubUrl: 'https://github.com/BakhoMounir/TCP-Chatting',
    featured: false,
    summary:
      'Socket-level TCP live client-server chat application built in Python.',
  },
  {
    slug: 'employee-data-management',
    title: 'Employee Data Management System (CLI)',
    shortTitle: 'Employee Management CLI',
    year: '2024',
    sortYear: 2024,
    status: 'coursework',
    categories: ['Software Engineering'],
    problemStatement:
      'Foundational Python CLI utility for adding, searching, updating, and deleting employee records in CSV storage.',
    contribution:
      'Implemented menu-driven CRUD operations and CSV persistence using core Python.',
    keyResult:
      'Complete menu-driven CSV record manager.',
    technologies: ['Python', 'CSV', 'CLI'],
    githubUrl: 'https://github.com/BakhoMounir/Employee-Data-Management-System',
    featured: false,
    summary:
      'Foundational Python CLI application supporting CSV-backed employee record management.',
  },
  {
    slug: 'web-scraping-basics',
    title: 'HTML Web Scraping Utilities',
    shortTitle: 'HTML Web Scraping',
    year: '2024',
    sortYear: 2024,
    status: 'coursework',
    categories: ['Data Analysis', 'Software Engineering'],
    problemStatement:
      'Extracting structured tables, text, product metadata, forms, and links from HTML pages.',
    contribution:
      'Built Requests and BeautifulSoup extraction notebooks exporting structured outputs.',
    keyResult:
      'Reusable HTML parsing examples across tables, forms, and product blocks.',
    technologies: ['Python', 'Requests', 'BeautifulSoup', 'Jupyter'],
    githubUrl: 'https://github.com/BakhoMounir/Web_Scraping',
    featured: false,
    summary:
      'Introductory Python scraping notebooks using Requests and BeautifulSoup to parse tables, links, and forms.',
  },
];

export const featuredProjects = projects
  .filter((p) => p.featured)
  .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
