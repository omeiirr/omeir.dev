import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const link = z.object({ label: z.string(), url: z.string() });

const site = defineCollection({
  // profile.yaml is one object, not a list: wrap it as a single entry with id "site"
  loader: file('src/content/profile.yaml', { parser: (text) => ({ site: parse(text) }) }),
  schema: z.object({
    name: z.string(),
    titles: z.array(z.string()).min(1),
    location: z.string(),
    timezone: z.string(),
    email: z.email(),
    avatar: z.string().optional(),
    status: z.object({ open: z.boolean(), text: z.string() }),
    intro: z.object({ lines: z.array(z.string()).min(1), a: z.array(z.string()).min(1), b: z.array(z.string()).min(1) }),
    bio: z.array(z.string()).min(1),
    summary: z.string(),
    skills: z.record(z.string(), z.array(z.string())),
    board: z.array(z.object({ label: z.string(), value: z.string(), tag: z.string() })),
    socials: z.array(link.extend({ icon: z.enum(['github', 'linkedin', 'x', 'blog', 'mail']) })),
    resumePdf: z.string().optional(),
    source: z.url(),
    github: z.string(),
    leetcode: z.string(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    summary: z.string(),
    category: z.string(),
    year: z.number().int(),
    featured: z.boolean(),
    order: z.number(),
    status: z.enum(['live', 'wip', 'private', 'archived']),
    stack: z.array(z.string()).min(1),
    learned: z.array(z.string()).default([]),
    links: z
      .object({ live: z.url().optional(), repo: z.url().optional(), note: z.string().optional() })
      .default({}),
    media: z.object({ video: z.string().optional(), poster: z.string().optional() }).default({}),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
});

const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: z.object({
    org: z.string(),
    url: z.url().optional(),
    role: z.string(),
    from: z.string(),
    to: z.string(),
    location: z.string(),
    points: z.array(z.string()),
    tags: z.array(z.string()).default([]),
  }),
});

const certifications = defineCollection({
  loader: file('src/content/certifications.yaml'),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    code: z.string().optional(),
    // a full date, or just the year when the month isn't known
    date: z.union([z.number().int(), z.coerce.date()]),
    summary: z.string().optional(),
    url: z.url().optional(),
  }),
});

const testimonials = defineCollection({
  loader: file('src/content/testimonials.yaml'),
  schema: z.object({ quote: z.string(), name: z.string(), role: z.string(), url: z.url().optional() }),
});

export const collections = { site, projects, experience, certifications, testimonials };
