import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articulos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articulos' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(220),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.enum(['Historia', 'Fundamentos', 'Ciencia aplicada', 'Seguridad', 'Comunicaciones', 'Formación']),
    audience: z.array(z.enum(['Aspirantes', 'Cadetes', 'Bomberos', 'Público general'])).min(1),
    readingMinutes: z.number().int().min(1),
    feature: z.boolean().default(false),
    series: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
    chapter: z.number().int().positive().optional(),
    draft: z.boolean().default(false),
    order: z.number().int().optional(),
    // Identificadores de src/components/simulators/<id>.astro
    simulators: z.array(z.string().regex(/^[a-z][a-z0-9-]*$/)).default([]),
    timeline: z.enum(['historia-bomberil']).optional(),
    rankGuide: z.enum(['snbv-oficial']).optional(),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  }),
});

const series = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/series' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(220),
    image: z.string().startsWith('/').optional(),
    date: z.coerce.date(),
    order: z.number().int().positive(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articulos, series };
