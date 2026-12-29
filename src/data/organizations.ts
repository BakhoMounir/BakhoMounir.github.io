export interface OrganizationRecord {
  id: string;
  name: string;
  shortName: string;
  officialUrl: string;
  logoPath?: string;
  logoSourceUrl?: string;
  darkBackplate?: boolean;
  location?: string;
}

export const organizations: Record<string, OrganizationRecord> = {
  sutech: {
    id: 'sutech',
    name: 'Elsewedy University of Technology (SUTECH)',
    shortName: 'SUTECH',
    officialUrl: 'https://sut.edu.eg/',
    logoPath: '/images/logos/sutech-white.svg',
    logoSourceUrl: 'https://sut.edu.eg/wp-content/uploads/2026/12/SUTech-Logo-Updated-DEC26-White-1.svg',
    darkBackplate: true,
    location: 'Cairo, Egypt',
  },
  hkustgz: {
    id: 'hkustgz',
    name: 'Hong Kong University of Science and Technology (Guangzhou)',
    shortName: 'HKUST(GZ)',
    officialUrl: 'https://www.hkust-gz.edu.cn/',
    logoPath: '/images/logos/hkust-gz-white.png',
    logoSourceUrl: 'https://www.hkust-gz.edu.cn/wp-content/themes/hkust-gz-official-1207/images/logo-e-white-2x.png',
    darkBackplate: true,
    location: 'Guangzhou, China',
  },
  act: {
    id: 'act',
    name: 'Advanced Computer Technology (ACT)',
    shortName: 'ACT Egypt',
    officialUrl: 'https://www.act.eg/',
    logoPath: '/images/logos/act-egypt.webp',
    logoSourceUrl: 'https://www.act.eg/assets/logo-CjmJZDEs.webp',
    darkBackplate: false,
    location: 'Giza, Egypt',
  },
  cib: {
    id: 'cib',
    name: 'Commercial International Bank (CIB)',
    shortName: 'CIB Egypt',
    officialUrl: 'https://www.cibeg.com/en',
    location: 'Cairo, Egypt',
  },
  depi: {
    id: 'depi',
    name: 'Digital Egypt Pioneers Initiative (DEPI)',
    shortName: 'DEPI',
    officialUrl: 'https://depi.gov.eg/',
    location: 'Cairo, Egypt',
  },
  mcit: {
    id: 'mcit',
    name: 'Ministry of Communications and Information Technology (MCIT)',
    shortName: 'MCIT Egypt',
    officialUrl: 'https://mcit.gov.eg/',
    logoPath: '/images/logos/mcit-egypt.png',
    logoSourceUrl: 'https://mcit.gov.eg/images/logo.png',
    darkBackplate: false,
    location: 'Egypt',
  },
  ibm: {
    id: 'ibm',
    name: 'IBM',
    shortName: 'IBM',
    officialUrl: 'https://www.ibm.com/',
    logoPath: '/images/logos/ibm.svg',
    logoSourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg',
    darkBackplate: false,
  },
  ieee: {
    id: 'ieee',
    name: 'IEEE Student Branch — SUTECH',
    shortName: 'IEEE SUTECH',
    officialUrl: 'https://www.ieee.org/',
    logoPath: '/images/logos/ieee.svg',
    logoSourceUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/21/IEEE_logo.svg',
    darkBackplate: false,
    location: 'Cairo, Egypt',
  },
  deeplearningai: {
    id: 'deeplearningai',
    name: 'DeepLearning.AI',
    shortName: 'DeepLearning.AI',
    officialUrl: 'https://www.deeplearning.ai/',
  },
  acl: {
    id: 'acl',
    name: 'Association for Computational Linguistics (ACL)',
    shortName: 'ACL',
    officialUrl: 'https://aclanthology.org/',
  },
};

export function getOrganization(id: string): OrganizationRecord | undefined {
  return organizations[id];
}
