// Build-time GitHub repo metadata. Never throws: on any failure it returns
// null and logs a warning, and callers fall back to hand-written fields.
import fs from "node:fs/promises";
import path from "node:path";

export interface RepoInfo {
  description: string | null;
  stars: number;
  language: string | null;
  homepage: string | null;
  pushedAt: string | null;
  htmlUrl: string;
}

const CACHE_FILE = path.resolve(".cache/github.json");
const isDev = process.env.NODE_ENV !== "production";

let cache: Record<string, RepoInfo> | null = null;
const inflight = new Map<string, Promise<RepoInfo | null>>();

async function readCache(): Promise<Record<string, RepoInfo>> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(CACHE_FILE, "utf8"));
  } catch {
    cache = {};
  }
  return cache!;
}

async function writeCache() {
  try {
    await fs.mkdir(path.dirname(CACHE_FILE), { recursive: true });
    await fs.writeFile(CACHE_FILE, JSON.stringify(cache, null, 2));
  } catch {
    /* cache is best effort */
  }
}

async function fetchRepo(repo: string): Promise<RepoInfo | null> {
  if (isDev) {
    const c = await readCache();
    if (c[repo]) return c[repo];
  }
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "personal-site-build",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`[github] ${repo}: HTTP ${res.status}; using hand-written fields.`);
      return null;
    }
    const d = await res.json();
    const info: RepoInfo = {
      description: d.description ?? null,
      stars: d.stargazers_count ?? 0,
      language: d.language ?? null,
      homepage: d.homepage || null,
      pushedAt: d.pushed_at ?? null,
      htmlUrl: d.html_url ?? `https://github.com/${repo}`,
    };
    if (isDev) {
      const c = await readCache();
      c[repo] = info;
      await writeCache();
    }
    return info;
  } catch (err) {
    console.warn(`[github] ${repo}: ${(err as Error).message}; using hand-written fields.`);
    return null;
  }
}

export function getRepo(repo: string): Promise<RepoInfo | null> {
  let p = inflight.get(repo);
  if (!p) {
    p = fetchRepo(repo);
    inflight.set(repo, p);
  }
  return p;
}
