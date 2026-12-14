import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { insightArticles } from "@/config/sitemap";

export const instant = false;

const articleBySlug = (slug: string) => insightArticles.find((article) => article.slug === slug);

export function generateStaticParams() {
  return insightArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insights/[slug]">): Promise<Metadata> {
  const article = articleBySlug((await params).slug);
  return article ? { title: { absolute: article.title } } : {};
}

export default async function InsightPage({ params }: PageProps<"/insights/[slug]">) {
  if (!articleBySlug((await params).slug)) notFound();
  return null;
}
