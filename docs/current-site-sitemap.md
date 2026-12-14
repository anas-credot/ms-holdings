# www.ms.holdings — current sitemap

Crawled 11 Dec 2026 with a headless browser (every link followed, tabs, sliders and dropdowns opened). The site has no `sitemap.xml` (404), so this was built from the crawl. 9 public URLs + a 404 page.

## Pages

| # | URL | Page | Sections on the live page |
|---|-----|------|---------------------------|
| 1 | `/` | Home | Full-screen video hero (`ms-home-banner.webm`, 18 s loop) → tagline "Where vision endures, and legacy defines the future" + intro + **Explore** button. Nothing else; no footer. |
| 2 | `/founder` | Founder | Quote hero (Mohammed Shafeek, Founder and Group CEO) → tab bar with 5 tabs: **About** (bio + entity logo marquee), **Experience** (4 expertise slides), **Life Mission** (quote + 4 paragraphs), **Media** (3 photos + category pills Insights / Podcasts / Events / Leadership Quotes + empty "Events" card), **Connect** (enquiry form with type dropdown, hello@mohammedshafeek.com, newsletter sign-up). No footer. |
| 3 | `/our-entities` | Our entities | Intro → 6 entity blocks, each with photo + text + **Visit Website**: MS, Dot&, MS Kapital, E7 Estates, Kitaab, Cedrah → newsletter band → "Follow us on" → footer. |
| 4 | `/foundation` | Foundation | Auto-rotating hero, 4 slides (legacy statement, Education & Skill Development, Healthcare and Wellness, Senior Care & Assisted Living) → Our Foundation text + video + **Visit Website** (ms.foundation) → Mission / Vision slider → image band → newsletter band → footer. |
| 5 | `/insights` | Insights | Hero → "Select Category" filter + search → "All insights" card list (3 articles). No footer. |
| 6 | `/insights/mohammed-shafeek-appointed-general-secretary-icai-abu-dhabi-2026-27` | Article | 11 May 2026 |
| 7 | `/insights/ms-holdings-expands-india-footprint-with-launch-of-global-capability-centre-gcc` | Article | 12 Feb 2026 |
| 8 | `/insights/ms-holdings-ceo-joins-abu-dhabi-delegation-at-abu-dhabi-investment-forum-in-mumbai` | Article | 27 Nov 2025 |
| 9 | `/contact-us` | Contact us | Photo hero → email card (contact@ms.holdings) → "Let's connect" form (Full Name, Email, Organization, Contact Number, Message) → "Follow us on" → footer. |
| – | any other URL | 404 | "Page not found" + Back to Home. |

## Navigation

**Header (all pages):** Logo → `/` · Founder · Our entities · Foundation · Insights · Contact us

**Footer (only on Our entities, Foundation, Contact us and the 3 articles):**
- Quick Links: Our Foundation · Our Founder · Home · Contact Us
- Follow us on: LinkedIn · Twitter (X) · Instagram
- "© 2025 MS Holdings. All rights reserved."

**Newsletter band** ("Discover insights shaping strategic vision and enduring growth." + email + Submit): Our entities, Foundation.

## External links

| Where | Link |
|-------|------|
| MS | https://ms-ca.com/ |
| Dot& | https://dot-and.com/ |
| MS Kapital | https://ms-kapital.com/ |
| E7 Estates | https://e7estates.com/ |
| Kitaab | https://www.kitaab.ai/ |
| Cedrah | https://cedrah.org/ |
| MS Foundation | https://ms.foundation/ |
| LinkedIn | https://www.linkedin.com/company/ms-holdings-social/ |
| X | https://x.com/msholdingsocial |
| Instagram | https://www.instagram.com/msholdingssocial/ |
| Email | contact@ms.holdings · hello@mohammedshafeek.com (Founder › Connect) |

## Tech behind the current site (for migration)

- Next.js App Router, content from **Payload CMS** (`/api/media/file/…` images, insight categories queried with `categories.slug`, a hidden "featured" category).
- Forms post to `/api/middleware/contact-form`, protected by **Cloudflare Turnstile**.
- **Google Tag Manager** `GTM-WRV86VVD`.
- Cloudflare in front, with AI-training crawlers blocked in robots.txt.

## New site mapping

Every URL above exists in the new build with the same path (empty for now), so no redirects are needed.
