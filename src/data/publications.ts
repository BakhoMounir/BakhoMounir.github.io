export type PublicationStatus = 'published' | 'accepted' | 'preprint' | 'in-preparation';
export type PublicationType = 'Conference Paper' | 'Shared-Task Paper' | 'Workshop Paper' | 'Journal Article';

export interface Publication {
  id: string;
  slug: string;
  title: string;
  authors: string[];
  personalAuthorName: string;
  year: number;
  month?: string;
  venueShort: string;
  venueFull: string;
  location?: string;
  publisher?: string;
  type: PublicationType;
  status: PublicationStatus;
  publicDisplay: boolean;
  pages: string;
  firstPage: string;
  lastPage: string;
  summary: string;
  contribution: string;
  doi?: string;
  officialUrl: string;
  pdfUrl?: string;
  codeUrl?: string;
  datasetUrl?: string;
  caseStudyHref: string;
  topics: string[];
  featured: boolean;
  bibtex: string;
  plainCitation: string;
}

export const publications: Publication[] = [
  {
    id: 'ramzy-2026-distilbert-int8',
    slug: 'batch-conditional-int8-distilbert',
    title: 'Batch-Conditional Gains of Dynamic INT8 Quantization for DistilBERT Inference on a Multi-Core CPU',
    authors: ['Bakhom Ramzy', 'Hend Ahmed', 'Mariam Labib Francies'],
    personalAuthorName: 'Bakhom Ramzy',
    year: 2026,
    venueShort: 'ICAAD 2026',
    venueFull: 'International Conference on AI Across Disciplines (ICAAD 2026)',
    location: 'Konya, Turkey',
    type: 'Conference Paper',
    status: 'published',
    publicDisplay: true,
    pages: '158–162',
    firstPage: '158',
    lastPage: '162',
    summary:
      'Evaluates how batch size governs the practical throughput and latency gains of dynamic INT8 quantization for a 66M-parameter DistilBERT sentiment classifier on a 96-core CPU. Shows that INT8 achieves 5.04× CPU FP32 throughput at batch size 1, peaks at 100.58 samples/s at batch size 16, and drops to 0.86× FP32 at batch size 64 while maintaining classification accuracy (87.16% vs. 87.02%).',
    contribution:
      'First author. Led experimental design, benchmarking implementation, latency-throughput analysis, marginal-gain batch selection rule, and manuscript writing.',
    officialUrl: 'https://icaad.selcuk.edu.tr/publications/icaad-2026-proceedings-book-v9.pdf#page=180',
    pdfUrl: 'https://icaad.selcuk.edu.tr/publications/icaad-2026-proceedings-book-v9.pdf#page=180',
    codeUrl: 'https://github.com/BakhoMounir/distilbert-inference-optimization',
    caseStudyHref: '/research/efficient-transformer-inference',
    topics: ['Efficient ML Systems', 'Quantization', 'Transformer Inference', 'Benchmarking'],
    featured: true,
    plainCitation:
      'Bakhom Ramzy, Hend Ahmed, and Mariam Labib Francies (2026). Batch-Conditional Gains of Dynamic INT8 Quantization for DistilBERT Inference on a Multi-Core CPU. In Proceedings of the International Conference on AI Across Disciplines (ICAAD 2026), Konya, Turkey, pp. 158–162.',
    bibtex: `@inproceedings{ramzy-etal-2026-batch-conditional,
  title     = {Batch-Conditional Gains of Dynamic {INT8} Quantization for {DistilBERT} Inference on a Multi-Core {CPU}},
  author    = {Ramzy, Bakhom and Ahmed, Hend and Francies, Mariam Labib},
  booktitle = {Proceedings of the International Conference on AI Across Disciplines (ICAAD 2026)},
  year      = {2026},
  address   = {Konya, Turkey},
  pages     = {158--162},
  url       = {https://icaad.selcuk.edu.tr/publications/icaad-2026-proceedings-book-v9.pdf#page=180}
}`,
  },
  {
    id: 'francies-2026-reglat',
    slug: 'reglat-alexandriax-2026',
    title:
      'REGLAT at AlexandriaX-2026: A Two-Stage Multi-Encoder Framework for Character-Level Error Detection and LQM Classification in Dialectal Arabic Machine Translation',
    authors: ['Mariam Francies', 'Bakhom Ramzy', 'Nsrin Ashraf', 'Ahmed M. Fetouh', 'Hamada Nayel'],
    personalAuthorName: 'Bakhom Ramzy',
    year: 2026,
    month: 'October',
    venueShort: 'ArabicNLP 2026 (Shared Tasks)',
    venueFull: 'Proceedings of The Fourth Arabic Natural Language Processing Conference: Shared Tasks',
    location: 'Budapest, Hungary',
    publisher: 'Association for Computational Linguistics',
    type: 'Shared-Task Paper',
    status: 'published',
    publicDisplay: true,
    pages: '842–847',
    firstPage: '842',
    lastPage: '847',
    summary:
      'Describes the REGLAT submission to AlexandriaX-2026 Subtask 3 for character-offset error span localization and six-class Linguistically Motivated Multidimensional Quality Metrics (LQM) classification in dialectal Arabic machine translation. Combines a four-member CAMeLBERT-DA and MARBERTv2 BIO-tagging ensemble with a second four-member source-conditioned classifier, achieving an official Overall Score of 0.4021 (4th of 6 teams).',
    contribution:
      'Second author. Contributed to model training, character-level probability aggregation, source-conditioned error classification, hyperparameter analysis, error diagnosis, and manuscript preparation.',
    doi: '10.18653/2026.arabicnlp-sharedtasks.105',
    officialUrl: 'https://aclanthology.org/2026.arabicnlp-sharedtasks.105/',
    pdfUrl: 'https://aclanthology.org/2026.arabicnlp-sharedtasks.105.pdf',
    caseStudyHref: '/research/arabic-machine-translation',
    topics: ['Arabic NLP', 'Machine Translation Evaluation', 'Multilingual NLP', 'Token Classification'],
    featured: true,
    plainCitation:
      'Mariam Francies, Bakhom Ramzy, Nsrin Ashraf, Ahmed M. Fetouh, and Hamada Nayel (2026). REGLAT at AlexandriaX-2026: A Two-Stage Multi-Encoder Framework for Character-Level Error Detection and LQM Classification in Dialectal Arabic Machine Translation. In Proceedings of The Fourth Arabic Natural Language Processing Conference: Shared Tasks, Budapest, Hungary, pp. 842–847. Association for Computational Linguistics. https://doi.org/10.18653/2026.arabicnlp-sharedtasks.105',
    bibtex: `@inproceedings{francies-etal-2026-reglat,
  title     = {{REGLAT} at {A}lexandria{X}-2026: A Two-Stage Multi-Encoder Framework for Character-Level Error Detection and {LQM} Classification in Dialectal {A}rabic Machine Translation},
  author    = {Francies, Mariam and Ramzy, Bakhom and Ashraf, Nsrin and Fetouh, Ahmed M. and Nayel, Hamada},
  booktitle = {Proceedings of The Fourth Arabic Natural Language Processing Conference: Shared Tasks},
  month     = oct,
  year      = {2026},
  address   = {Budapest, Hungary},
  publisher = {Association for Computational Linguistics},
  url       = {https://aclanthology.org/2026.arabicnlp-sharedtasks.105/},
  doi       = {10.18653/2026.arabicnlp-sharedtasks.105},
  pages     = {842--847}
}`,
  },
];

export const publicPublications = publications.filter(
  (pub) => pub.publicDisplay && pub.status === 'published'
);
