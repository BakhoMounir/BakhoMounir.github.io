import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publicResearchEntries } from '@data/research';
import { publicPublications } from '@data/publications';
import { projects } from '@data/projects';
import { skillCategories } from '@data/skills';

export interface SearchDocument {
  id: string;
  title: string;
  category: 'Research' | 'Publication' | 'Project' | 'Writing' | 'Skill';
  href: string;
  summary: string;
  keywords: string[];
}

export const GET: APIRoute = async () => {
  const docs: SearchDocument[] = [];

  for (const r of publicResearchEntries) {
    docs.push({
      id: `research-${r.slug}`,
      title: r.title,
      category: 'Research',
      href: r.href,
      summary: r.keyFinding,
      keywords: [...r.tags, r.statusLabel, r.role],
    });
  }

  for (const p of publicPublications) {
    docs.push({
      id: `pub-${p.id}`,
      title: p.title,
      category: 'Publication',
      href: `/publications#${p.slug}`,
      summary: `${p.venueShort} (${p.year}) — ${p.summary}`,
      keywords: [...p.topics, ...p.authors, p.venueFull, String(p.year)],
    });
  }

  for (const proj of projects) {
    docs.push({
      id: `proj-${proj.slug}`,
      title: proj.title,
      category: 'Project',
      href: proj.canonicalHref || `/projects?q=${encodeURIComponent(proj.shortTitle)}`,
      summary: proj.summary,
      keywords: [...proj.technologies, ...proj.categories, proj.year],
    });
  }

  for (const cat of skillCategories) {
    docs.push({
      id: `skill-${cat.id}`,
      title: `${cat.title} Skills`,
      category: 'Skill',
      href: `/about#skills`,
      summary: cat.items.map((i) => i.name).join(', '),
      keywords: cat.items.map((i) => i.name),
    });
  }

  try {
    const publishedPosts = await getCollection('blog', ({ data }) => !data.draft);
    for (const post of publishedPosts) {
      docs.push({
        id: `blog-${post.id}`,
        title: post.data.title,
        category: 'Writing',
        href: `/blog/${post.id.replace(/\.(md|mdx)$/, '')}`,
        summary: post.data.description,
        keywords: [post.data.category, ...post.data.tags],
      });
    }
  } catch {
    // No published blog posts yet
  }

  return new Response(JSON.stringify(docs), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
