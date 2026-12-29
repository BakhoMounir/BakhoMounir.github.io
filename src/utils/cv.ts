import fs from 'node:fs';
import path from 'node:path';
import { formatBytes } from './url';

export interface CvDocumentInfo {
  id: 'academic' | 'technical';
  title: string;
  filename: string;
  publicPath: string;
  available: boolean;
  fileSizeBytes: number;
  fileSizeLabel: string;
  lastUpdated: string;
  documentType: string;
  intendedAudience: string[];
  summary: string;
}

function inspectPdf(filename: string): { available: boolean; size: number } {
  const fullPath = path.resolve(process.cwd(), 'public', 'documents', filename);
  try {
    const stat = fs.statSync(fullPath);
    if (stat.isFile() && stat.size > 0) {
      return { available: true, size: stat.size };
    }
  } catch {
    // File not present
  }
  return { available: false, size: 0 };
}

export function getCvDocuments(): CvDocumentInfo[] {
  const academic = inspectPdf('Bakhom_Ramzy_Academic_CV.pdf');
  const technical = inspectPdf('Bakhom_Ramzy_Technical_CV.pdf');

  return [
    {
      id: 'academic',
      title: 'Academic CV',
      filename: 'Bakhom_Ramzy_Academic_CV.pdf',
      publicPath: '/documents/Bakhom_Ramzy_Academic_CV.pdf',
      available: academic.available,
      fileSizeBytes: academic.size,
      fileSizeLabel: academic.available ? formatBytes(academic.size) : 'Unavailable',
      lastUpdated: 'December 2026',
      documentType: 'PDF · 2 pages · Research & Graduate Admissions',
      intendedAudience: [
        'University professors and research supervisors',
        'PhD and MSc admission committees',
        'Research internship selection committees',
        'Academic collaborations and scholarship panels',
      ],
      summary:
        'Emphasizes academic standing, peer-reviewed publications, supervised and independent research experience, honors, and teaching.',
    },
    {
      id: 'technical',
      title: 'AI/ML Engineer CV',
      filename: 'Bakhom_Ramzy_Technical_CV.pdf',
      publicPath: '/documents/Bakhom_Ramzy_Technical_CV.pdf',
      available: technical.available,
      fileSizeBytes: technical.size,
      fileSizeLabel: technical.available ? formatBytes(technical.size) : 'Unavailable',
      lastUpdated: 'December 2026',
      documentType: 'PDF · 2 pages · AI Engineering & Data Science',
      intendedAudience: [
        'AI and machine learning engineering recruiters',
        'Data science and applied ML hiring managers',
        'Software engineering teams and industry internships',
        'Technical engineering collaborators',
      ],
      summary:
        'Highlights production AI/ML engineering systems, Python and PyTorch benchmarks, agentic workflows, freelance delivery, and applied technical skills.',
    },
  ];
}
