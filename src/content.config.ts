import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const photos = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/photos' }),
  schema: z.object({
    title: z.string(),
    alt: z.string(),
    themes: z.array(reference('themes')),
    // The name of a file in places/, or TODO.
    place: z.string().default('TODO'),
    focal: z
      .string()
      .regex(/^\d{1,3}% \d{1,3}%$/, 'Write the focal point like this: 50% 40%')
      .default('50% 50%'),
  }),
});

const themes = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/themes' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    cover: reference('photos'),
  }),
});

const places = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/places' }),
  schema: z.object({
    name: z.string(),
    country: z.string(),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
});

const people = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/people' }),
  schema: z.object({ name: z.string(), portrait: reference('photos') }),
});

const about = defineCollection({
  loader: glob({ pattern: 'about.md', base: './src/content' }),
  schema: z.object({ title: z.string(), portrait: reference('photos') }),
});

const home = defineCollection({
  loader: file('./src/content/home.yaml', { parser: (text) => ({ home: parse(text) }) }),
  schema: z.object({
    hero: reference('photos'),
    rowShapes: z.array(z.string().regex(/^\d+:\d+$/, 'Write the shape like this: "3:2"')).min(1),
    photos: z.array(reference('photos')),
  }),
});

export const collections = { photos, themes, places, people, about, home };
