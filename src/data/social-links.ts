export interface SocialLink {
  id: string;
  label: string;
  href: string;
  displayText: string;
  category: 'academic' | 'engineering' | 'contact';
  includeInSameAs: boolean;
}

export const socialLinks: SocialLink[] = [
  {
    id: 'email',
    label: 'Email',
    href: 'mailto:bakhommounir@gmail.com',
    displayText: 'bakhommounir@gmail.com',
    category: 'contact',
    includeInSameAs: false,
  },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/BakhoMounir',
    displayText: 'github.com/BakhoMounir',
    category: 'engineering',
    includeInSameAs: true,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/bakhommounir/',
    displayText: 'linkedin.com/in/bakhommounir',
    category: 'engineering',
    includeInSameAs: true,
  },
  {
    id: 'scholar',
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=DrY-_jcAAAAJ',
    displayText: 'Google Scholar Profile',
    category: 'academic',
    includeInSameAs: true,
  },
  {
    id: 'orcid',
    label: 'ORCID',
    href: 'https://orcid.org/0009-0007-3788-0805',
    displayText: '0009-0007-3788-0805',
    category: 'academic',
    includeInSameAs: true,
  },
  {
    id: 'openreview',
    label: 'OpenReview',
    href: 'https://openreview.net/profile?id=~Bakhom_Ramzy1',
    displayText: '~Bakhom_Ramzy1',
    category: 'academic',
    includeInSameAs: true,
  },
  {
    id: 'researchgate',
    label: 'ResearchGate',
    href: 'https://www.researchgate.net/profile/Bakhom-Ramzy',
    displayText: 'ResearchGate Profile',
    category: 'academic',
    includeInSameAs: true,
  },
];

export const sameAsUrls = socialLinks
  .filter((link) => link.includeInSameAs)
  .map((link) => link.href);
