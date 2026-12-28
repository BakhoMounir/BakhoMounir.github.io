import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { profile } from '@data/profile';

export async function GET(context: APIContext) {
  const publishedPosts = await getCollection('blog', ({ data }) => !data.draft);

  return rss({
    title: `${profile.displayName} — Technical Writing`,
    description:
      'Technical notes on efficient machine learning systems, Arabic NLP, retrieval evaluation, and reliable AI agents.',
    site: context.site || profile.siteUrl,
    items: publishedPosts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishedDate || new Date('2026-12-28'),
      link: `/blog/${post.id.replace(/\.(md|mdx)$/, '')}/`,
    })),
    customData: '<language>en-us</language>',
  });
}
