import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

/**
 * Public pages are markdown files in content/pages, so copy can be edited
 * without touching code. Front matter holds `title` and `intro`.
 * Content is written by the network team and committed to the repo, so it's trusted.
 */
const DIR = join(process.cwd(), "content", "pages");

export type ContentPage = { slug: string; title: string; intro: string; html: string; photo: string };

export function contentSlugs(): string[] {
  return readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export function parseFrontMatter(raw: string): { data: Record<string, string>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: match[2] };
}

export function getContentPage(slug: string): ContentPage | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  let raw: string;
  try {
    raw = readFileSync(join(DIR, `${slug}.md`), "utf8");
  } catch {
    return null;
  }
  const { data, body } = parseFrontMatter(raw);
  return {
    slug,
    title: data.title ?? slug,
    intro: data.intro ?? "",
    photo: data.photo ?? "",
    html: marked.parse(body, { async: false }),
  };
}
