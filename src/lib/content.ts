import { getCollection, type CollectionEntry } from "astro:content";
import { getRepo } from "./github";
import { ymKey } from "./dates";
import writingYaml from "../content/writing.yaml?raw";

// getCollection() warns on an empty collection. Writing starts empty, so only
// query each writing collection when its source actually has entries.
const hasLocalPosts =
  Object.keys(import.meta.glob("../content/writing/**/*.{md,mdx}")).length > 0;
const hasExternalPosts = /^\s*-\s/m.test(writingYaml);

export async function getWork() {
  const items = await getCollection("work");
  return items.map((e) => e.data).sort((a, b) => ymKey(b.start).localeCompare(ymKey(a.start)));
}

export async function getImpact() {
  const items = await getCollection("impact");
  return items.map((e) => e.data).sort((a, b) => ymKey(b.start).localeCompare(ymKey(a.start)));
}

export type Post = {
  title: string;
  date: string;
  summary: string;
  href: string;
  external: boolean;
};

export async function getLocalPosts(): Promise<CollectionEntry<"writing">[]> {
  if (!hasLocalPosts) return [];
  const posts = await getCollection("writing", (p) => !p.data.draft);
  return posts.sort((a, b) => b.data.date.localeCompare(a.data.date));
}

export async function getPosts(): Promise<Post[]> {
  const local = (await getLocalPosts()).map((p) => ({
    title: p.data.title,
    date: p.data.date,
    summary: p.data.summary,
    href: `/writing/${p.id}/`,
    external: false,
  }));
  const external = (hasExternalPosts ? await getCollection("writingExternal") : []).map((p) => ({
    title: p.data.title,
    date: p.data.date,
    summary: p.data.summary,
    href: p.data.href,
    external: true,
  }));
  return [...local, ...external].sort((a, b) => b.date.localeCompare(a.date));
}

export type LinkKind = "code" | "demo" | "video" | "site" | "writeup";
export const LINK_ORDER: LinkKind[] = ["code", "demo", "video", "site", "writeup"];

export type Project = {
  id: string;
  name: string;
  description?: string;
  tags: string[];
  links: Partial<Record<LinkKind, string>>;
  stars: number;
  updated?: Date;
  /** true when `updated` is the last push from GitHub, false for a hand-written date */
  pushed: boolean;
  featured: boolean;
};

export async function getProjects(): Promise<Project[]> {
  const entries = (await getCollection("projects")).filter((p) => !p.data.hidden);
  const projects = await Promise.all(
    entries.map(async ({ data }) => {
      const gh = data.repo ? await getRepo(data.repo) : null;
      const links: Project["links"] = { ...data.links };
      if (data.repo && !links.code) links.code = gh?.htmlUrl ?? `https://github.com/${data.repo}`;
      if (gh?.homepage && !links.site && !links.demo) links.site = gh.homepage;
      const tags = data.tags ?? (gh?.language ? [gh.language] : []);
      const updated = gh?.pushedAt
        ? new Date(gh.pushedAt)
        : data.date
          ? new Date(`${data.date.length === 4 ? data.date + "-01" : data.date}-01T00:00:00Z`)
          : undefined;
      return {
        id: data.id,
        name: data.name,
        description: data.description ?? gh?.description ?? undefined,
        tags,
        links,
        stars: gh?.stars ?? 0,
        updated,
        pushed: !!gh?.pushedAt,
        featured: !!data.featured,
      } satisfies Project;
    }),
  );
  return projects.sort((a, b) => (b.updated?.getTime() ?? 0) - (a.updated?.getTime() ?? 0));
}

export function readingTime(body: string | undefined): number {
  const words = (body ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
