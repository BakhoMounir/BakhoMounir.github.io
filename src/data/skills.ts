export interface SkillItem {
  name: string;
  projectHref?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  items: SkillItem[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming',
    title: 'Programming',
    items: [
      { name: 'Python', projectHref: '/projects' },
      { name: 'C++' },
      { name: 'SQL', projectHref: '/projects/enterprise-policy-assistant' },
    ],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    items: [
      { name: 'PyTorch', projectHref: '/research/efficient-transformer-inference' },
      { name: 'TensorFlow', projectHref: '/projects/smart-garbage-classification' },
      { name: 'Scikit-learn', projectHref: '/projects/eurosat-land-cover-classification' },
      { name: 'NumPy', projectHref: '/projects/eurosat-land-cover-classification' },
      { name: 'Pandas', projectHref: '/projects/rnn-water-quality' },
    ],
  },
  {
    id: 'nlp',
    title: 'Natural Language Processing',
    items: [
      { name: 'Hugging Face Transformers', projectHref: '/research/efficient-transformer-inference' },
      { name: 'BERT' },
      { name: 'DistilBERT', projectHref: '/research/efficient-transformer-inference' },
      { name: 'CAMeLBERT', projectHref: '/research/arabic-machine-translation' },
      { name: 'MARBERT', projectHref: '/research/arabic-machine-translation' },
      { name: 'Text classification', projectHref: '/research/efficient-transformer-inference' },
      { name: 'Token classification', projectHref: '/research/arabic-machine-translation' },
      { name: 'Embeddings', projectHref: '/projects/enterprise-policy-assistant' },
    ],
  },
  {
    id: 'efficient-ml',
    title: 'Efficient ML Systems',
    items: [
      { name: 'Dynamic INT8 quantization', projectHref: '/research/efficient-transformer-inference' },
      { name: 'Inference benchmarking', projectHref: '/research/efficient-transformer-inference' },
      { name: 'Batch scaling', projectHref: '/research/efficient-transformer-inference' },
      { name: 'Latency analysis', projectHref: '/research/efficient-transformer-inference' },
      { name: 'Throughput evaluation', projectHref: '/research/efficient-transformer-inference' },
    ],
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI',
    items: [
      { name: 'LangGraph', projectHref: '/research/cloudpilot' },
      { name: 'OpenAI Agents SDK', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Tool calling', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Model Context Protocol', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'FastMCP', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Structured output validation', projectHref: '/research/cloudpilot' },
    ],
  },
  {
    id: 'retrieval',
    title: 'Retrieval',
    items: [
      { name: 'RAG', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'BM25', projectHref: '/research/cloudpilot' },
      { name: 'Dense retrieval', projectHref: '/research/cloudpilot' },
      { name: 'Hybrid retrieval', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Reciprocal Rank Fusion', projectHref: '/research/cloudpilot' },
      { name: 'ChromaDB', projectHref: '/research/cloudpilot' },
      { name: 'PostgreSQL', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'pgvector', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Retrieval evaluation', projectHref: '/research/cloudpilot' },
    ],
  },
  {
    id: 'software-engineering',
    title: 'Software Engineering',
    items: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'Linux' },
      { name: 'Docker', projectHref: '/research/cloudpilot' },
      { name: 'FastAPI', projectHref: '/projects/enterprise-policy-assistant' },
      { name: 'Pydantic', projectHref: '/research/cloudpilot' },
      { name: 'Streamlit', projectHref: '/projects/smart-garbage-classification' },
      { name: 'pytest', projectHref: '/research/cloudpilot' },
    ],
  },
  {
    id: 'research-methods',
    title: 'Research Methods',
    items: [
      { name: 'Controlled experiments', projectHref: '/research/cloudpilot' },
      { name: 'Ablation studies', projectHref: '/research/cloudpilot' },
      { name: 'Model evaluation', projectHref: '/projects/eurosat-land-cover-classification' },
      { name: 'Error analysis', projectHref: '/research/arabic-machine-translation' },
      { name: 'Reproducibility', projectHref: '/research/cloudpilot' },
      { name: 'Statistical testing', projectHref: '/research/cloudpilot' },
      { name: 'Mutation testing', projectHref: '/research/cloudpilot' },
    ],
  },
];
