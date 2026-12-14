import type { MetadataRoute } from "next";
import { sitemap as pages, type SitemapPage } from "@/config/sitemap";
import { site } from "@/config/site";

const flatten = (list: SitemapPage[]): SitemapPage[] => list.flatMap((page) => [page, ...flatten(page.children ?? [])]);

export default function sitemap(): MetadataRoute.Sitemap {
  return flatten(pages).map((page) => ({ url: new URL(page.href, site.url).toString() }));
}
