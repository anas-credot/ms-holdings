export type SitemapPage = {
  label: string;
  href: string;
  children?: SitemapPage[];
};

export const insightArticles = [
  {
    slug: "mohammed-shafeek-appointed-general-secretary-icai-abu-dhabi-2026-27",
    title: "Mohammed Shafeek, Founder and CEO of MS Holdings, appointed as General Secretary of ICAI Abu Dhabi Chapter for 2026–27",
  },
  {
    slug: "ms-holdings-expands-india-footprint-with-launch-of-global-capability-centre-gcc",
    title: "MS Holdings Expands India Footprint with Launch of Global Capability Centre (GCC)",
  },
  {
    slug: "ms-holdings-ceo-joins-abu-dhabi-delegation-at-abu-dhabi-investment-forum-in-mumbai",
    title: "MS Holdings CEO Joins Abu Dhabi Delegation at Abu Dhabi Investment Forum in Mumbai",
  },
];

export const sitemap: SitemapPage[] = [
  { label: "Home", href: "/" },
  { label: "Founder", href: "/founder" },
  { label: "Our entities", href: "/our-entities" },
  { label: "Foundation", href: "/foundation" },
  {
    label: "Insights",
    href: "/insights",
    children: insightArticles.map((article) => ({ label: article.title, href: `/insights/${article.slug}` })),
  },
  { label: "Contact us", href: "/contact-us" },
];
