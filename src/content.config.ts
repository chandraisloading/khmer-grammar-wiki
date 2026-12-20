import { defineCollection, reference, z } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        khmer: z.string().optional(),
        romanization: z
          .union([z.string(), z.array(z.string())])
          .transform((val) => (Array.isArray(val) ? val : [val]))
          .default([]),
        level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
        tags: z.array(z.string()).default([]),
        related: z.array(reference('docs')).default([]),
      }),
    }),
  }),
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema(),
  }),
};
