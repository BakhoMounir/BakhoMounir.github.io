import { profile } from '@data/profile';
import { sameAsUrls } from '@data/social-links';
import type { Publication } from '@data/publications';

export function buildPersonJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    alternateName: profile.displayName,
    jobTitle: profile.headline,
    url: siteUrl,
    email: `mailto:${profile.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cairo',
      addressCountry: 'EG',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: profile.institution,
    },
    knowsAbout: [
      'Efficient Machine Learning Systems',
      'Transformer Inference Optimization',
      'Dynamic INT8 Quantization',
      'Arabic Natural Language Processing',
      'Agentic AI Systems',
      'Retrieval-Augmented Generation',
    ],
    sameAs: sameAsUrls,
  };
}

export function buildWebsiteJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${profile.displayName} — Academic & AI Engineering`,
    url: siteUrl,
    author: {
      '@type': 'Person',
      name: profile.fullName,
    },
  };
}

export function buildScholarlyArticleJsonLd(pub: Publication, pageUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: pub.title,
    author: pub.authors.map((name) => ({
      '@type': 'Person',
      name,
    })),
    datePublished: String(pub.year),
    isPartOf: {
      '@type': 'PublicationEvent',
      name: pub.venueFull,
    },
    pageStart: pub.firstPage,
    pageEnd: pub.lastPage,
    url: pub.officialUrl || pageUrl,
    ...(pub.doi ? { sameAs: `https://doi.org/${pub.doi}` } : {}),
    ...(pub.publisher
      ? {
          publisher: {
            '@type': 'Organization',
            name: pub.publisher,
          },
        }
      : {}),
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ label: string; href: string }>, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: new URL(item.href, siteUrl).toString(),
    })),
  };
}
