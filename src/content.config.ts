import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import type { Loader } from "astro/loaders";

// Writing starts empty on purpose. Demote the loaders' "no files / no items"
// warnings to debug so an empty section does not produce build warnings.
function quietWhenEmpty(loader: Loader): Loader {
  return {
    ...loader,
    load: (ctx) => {
      const logger = Object.create(ctx.logger);
      logger.warn = (msg: string) =>
        /No (files|items) found/.test(msg) ? ctx.logger.debug(msg) : ctx.logger.warn(msg);
      return loader.load({ ...ctx, logger });
    },
  };
}

// YAML turns 2026-01-05 into a Date. Accept either and normalise to a string.
const toStr = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : v);

const yearMonth = z.preprocess(
  toStr,
  z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, "Use YYYY-MM (or YYYY when the month is unknown)"),
);
const isoDate = z.preprocess(
  toStr,
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
);
const url = z.url();
const localOrUrl = z.string().refine((s) => s.startsWith("/") || /^https?:\/\//.test(s), {
  message: "Use an absolute URL or a site path starting with /",
});

const entryBase = {
  id: z.string(),
  role: z.string(),
  org: z.string(),
  url: url.optional(),
  location: z.string().optional(),
  start: yearMonth,
  end: yearMonth.optional(),
  bullets: z.array(z.string()).min(1),
  tags: z.array(z.string()).optional(),
};

const work = defineCollection({
  loader: file("src/content/work.yaml"),
  schema: z.object({
    ...entryBase,
    featured: z.boolean().optional(),
  }),
});

const impact = defineCollection({
  loader: file("src/content/impact.yaml"),
  schema: z.object({
    ...entryBase,
    highlight: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: file("src/content/projects.yaml"),
  schema: z
    .object({
      id: z.string(),
      name: z.string(),
      repo: z
        .string()
        .regex(/^[\w.-]+\/[\w.-]+$/, 'Use "owner/name"')
        .optional(),
      description: z.string().optional(),
      tags: z.array(z.string()).optional(),
      links: z
        .object({
          code: localOrUrl.optional(),
          demo: localOrUrl.optional(),
          video: localOrUrl.optional(),
          site: localOrUrl.optional(),
          writeup: localOrUrl.optional(),
        })
        .optional(),
      date: yearMonth.optional(),
      featured: z.boolean().optional(),
      hidden: z.boolean().optional(),
    })
    .refine((p) => p.repo || p.description, {
      message: "A project needs either `repo` or `description`",
    }),
});

const writingExternal = defineCollection({
  loader: quietWhenEmpty(file("src/content/writing.yaml")),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    date: isoDate,
    summary: z.string(),
    href: url,
  }),
});

const writing = defineCollection({
  loader: quietWhenEmpty(glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" })),
  schema: z.object({
    title: z.string(),
    date: isoDate,
    summary: z.string(),
    draft: z.boolean().optional(),
  }),
});

const experiments = defineCollection({
  loader: file("src/content/experiments.yaml"),
  // thumbnail: path relative to this YAML file, e.g. "../assets/experiments/x.webp".
  schema: ({ image }) => z.object({
    id: z.string(),
    title: z.string(),
    description: z.string(),
    date: isoDate,
    thumbnail: image().optional(),
    href: localOrUrl.optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const collections = { work, impact, projects, writing, writingExternal, experiments };
