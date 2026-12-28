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

function inspectPdf(filename: string): { available: boolean; size: number; mtime: string } {
  const fullPath = path.resolve(process.cwd(), 'public', 'documents', filename);
  try {
    const stat = fs.statSync(fullPath);
    if (stat.isFile() && stat.size > 0) {
      const dateStr = stat.mtime.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      return { available: true, size: stat.size, mtime: dateStr };
    }
  } catch {
    // File not present
  }
  return { available: false, size: 0, mtime: '' };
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
      lastUpdated: academic.mtime || 'December 2026',
      documentType: 'PDF · 2 pages · Academic Research Focus',
      intendedAudience: [
        'University professors and research supervisors',
        'PhD and MSc admission committees',
        'International scholarship selection committees',
        'Research internship selection committees',
      ],
      summary:
        'Emphasizes academic standing, peer-reviewed publications, supervised and independent research experience, honors, and teaching.',
    },
    {
      id: 'technical',
      title: 'Technical CV',
      filename: 'Bakhom_Ramzy_Technical_CV.pdf',
      publicPath: '/documents/Bakhom_Ramzy_Technical_CV.pdf',
      available: technical.available,
      fileSizeBytes: technical.size,
      fileSizeLabel: technical.available ? formatBytes(technical.size) : 'Unavailable',
      lastUpdated: technical.mtime || 'Pending upload',
      documentType: 'PDF · Engineering & Industry Focus',
      intendedAudience: [
        'AI and machine learning engineering recruiters',
        'Software engineering hiring managers',
        'Industry internship programs',
        'Technical consulting and engineering teams',
      ],
      summary:
        'Highlights production software engineering, AI system implementations, freelance delivery, and applied technical skills.',
    },
  ];
}
