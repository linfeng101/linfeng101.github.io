import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' }),
  schema: z.object({ title: z.string().min(1), description: z.string().min(1), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), published: z.boolean().default(false) }),
});
export const collections = { posts };
