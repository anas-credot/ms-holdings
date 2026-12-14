import { insightArticles } from "@/config/sitemap";

export const insightsTitle = "Discover insights shaping strategic vision and enduring growth.";

type Details = { date: string; iso: string; place: string; tags: string[] };

const details: Record<string, Details> = {
  "mohammed-shafeek-appointed-general-secretary-icai-abu-dhabi-2026-27": {
    date: "11 May 2026",
    iso: "2026-05-11",
    place: "Abu Dhabi, UAE",
    tags: ["ICAI", "Leadership"],
  },
  "ms-holdings-expands-india-footprint-with-launch-of-global-capability-centre-gcc": {
    date: "12 Feb 2026",
    iso: "2026-02-12",
    place: "Kerala, India",
    tags: ["GCC", "Expansion"],
  },
  "ms-holdings-ceo-joins-abu-dhabi-delegation-at-abu-dhabi-investment-forum-in-mumbai": {
    date: "27 Nov 2025",
    iso: "2025-11-27",
    place: "Mumbai, India",
    tags: ["ADIF", "Events"],
  },
};

const demos: ({ slug: string; title: string } & Details)[] = [
  {
    slug: "demo-uae-launchpad-for-global-expansion",
    title: "Why the UAE remains a launchpad for global expansion",
    date: "24 Mar 2026",
    iso: "2026-03-24",
    place: "Dubai, UAE",
    tags: ["UAE", "Markets"],
  },
  {
    slug: "demo-family-business-governance",
    title: "Building governance foundations for growing family businesses",
    date: "15 Jan 2026",
    iso: "2026-01-15",
    place: "Abu Dhabi, UAE",
    tags: ["Governance", "Advisory"],
  },
  {
    slug: "demo-holding-structures-enduring-value",
    title: "How long-term holding structures create enduring value",
    date: "16 Oct 2025",
    iso: "2025-10-16",
    place: "Dubai, UAE",
    tags: ["Strategy", "Growth"],
  },
];

export const insights = [
  ...insightArticles.map((article) => ({ ...article, ...details[article.slug], href: `/insights/${article.slug}` })),
  ...demos.map((demo) => ({ ...demo, href: "/insights" })),
]
  .map((item) => ({ ...item, image: `/images/insights/${item.slug}.webp` }))
  .sort((a, b) => b.iso.localeCompare(a.iso));
