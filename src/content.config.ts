import { defineCollection, reference, z } from 'astro:content';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        description: z.string().max(100).optional(),
        khmer: z.string().optional(),
        romanization: z
          .union([z.string(), z.array(z.string())])
          .transform((val) => (Array.isArray(val) ? val : [val]))
          .default([]),
        level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
        tags: z.array(z.string()).default([]),
        related: z.array(reference('docs')).max(4).default([]),
        audioAllTables: z.boolean().optional(),
      }),
    }),
  }),
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema(),
  }),
};
