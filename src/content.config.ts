import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(5),
    description: z.string().min(20),
    publishedDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum([
      'Efficient ML Systems',
      'Natural Language Processing',
      'Retrieval & RAG',
      'Agentic AI',
      'Computer Vision',
      'Research Notes',
    ]),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(true),
    researchQuestion: z.string().optional(),
    relatedResearchHref: z.string().optional(),
    readingTimeMinutes: z.number().int().positive().optional(),
  }),
});

export const collections = { blog };
