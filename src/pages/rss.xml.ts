import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { site } from "../content/site";
import { getPosts } from "../lib/content";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${site.name}: writing`,
    description: site.description,
    site: context.site!,
    items: posts.map((p) => ({
      title: p.title,
      pubDate: new Date(`${p.date}T00:00:00Z`),
      description: p.summary,
      link: p.href,
    })),
  });
}
