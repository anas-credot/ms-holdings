# www.ms.holdings — proofreading report

Reviewed 11 Dec 2026: all 9 pages, every tab, slider slide, form and article, plus the hidden text inside the site's code. Apply these fixes in the rebuild once the client approves them.

## 1. Copy errors (fix)

| # | Page | Current text | Fix |
|---|------|--------------|-----|
| 1 | Foundation › Our Vision | "build meaningful lives **andshape** future rooted in purpose" | "build meaningful lives **and shape a** future rooted in purpose" |
| 2 | Founder › Life Mission | "the number of people empowered, the institutions **build**" | "the institutions **built**" |
| 3 | Founder › Experience | "a defining role in **high-stake** negotiations" | "**high-stakes** negotiations" |
| 4 | Article: GCC | "Speaking at the inauguration, **C A** Mohammed Shafeek" | "**CA** Mohammed Shafeek" |
| 5 | Article: GCC | "…regulatory and institutional environments**,** the GCC is a natural extension of this foundation." | Comma splice. Use "environments**;** the GCC…" or start a new sentence. |
| 6 | Article: GCC (quote) | "The intent is simple**,** to connect India's talent depth…" | "The intent is simple**:** to connect…" |
| 7 | Article: ADIF | "the complementary strengths defining the corridor**,** Abu Dhabi's capital depth…" | "…defining the corridor**:** Abu Dhabi's capital depth…" |
| 8 | Article: ADIF (quote) | "more **execution driven**" | "more **execution-driven**" |
| 9 | Foundation › Healthcare and Wellness | "…physical and mental well-being" (no full stop) | Add the full stop, like the other slides. |
| 10 | Founder › Connect | "Sign up to free newsletters" | "Sign up for our free newsletter" |
| 11 | Footer newsletter | Button reads "Submit" | "Subscribe" |
| 12 | Footer / social | "Twitter" | "X" (the link already goes to x.com) |
| 13 | Footer | "© 2025 MS Holdings." | Current year (the new site sets it automatically). |

## 2. Placeholder / unfinished content (fix)

| # | Page | Problem |
|---|------|---------|
| 14 | Founder › Experience | Each of the 4 expertise areas has 3 slides; only the last slide has real copy. The other 8 are template leftovers that don't match their titles, e.g. "Legacy Continuity & Succession Strategy → *Consistent year-over-year revenue and market expansion*", "Strategic Negotiation & Deal Structuring → *Supporting initiatives that drive positive change*", "*Starting from humble beginnings to building successful ventures*". The default tab view shows them. |
| 15 | Founder › Media | The "Events" card is an empty grey skeleton with "View all". The Podcasts / Leadership Quotes categories have no content. |
| 16 | Foundation | Second "Visit Website" button links to `#` (dead link). |
| 17 | Foundation › hero | "Senior Care & Assisted Living" reuses the Healthcare photo. First slide has an empty description. |

## 3. Facts to confirm with the client

| # | Where | Conflict |
|---|-------|----------|
| 18 | Founder › About vs ICAI article | About: ICAI member "since 2019" (≈7 years). Article (May 2026): association "spans over eight years". |
| 19 | ADIF article | Listing date **27 Nov 2025**, dateline inside the article **21 November 2025**. |
| 20 | Titles | "Founder and **Group** CEO" (Founder page, ADIF body) vs "Founder and CEO" (ICAI + GCC articles). Pick one. |

## 4. Consistency (pick one style, apply site-wide)

| # | Issue | Examples |
|---|-------|----------|
| 21 | Entity names | "E7 Estate" (Founder) vs "E7 Estates" (Entities) · "Cedrah School of Business" vs "Cedrah" · "MS Philanthropic Foundation" vs "MS Foundation" |
| 22 | Wealth terms | "UHNIs" (Founder) · "UHNWIs" (MS Kapital) · "UHNW clients" (E7) |
| 23 | UK vs US spelling | UK: organisations, centred, honours, institutionalise, centres. US: specializes, emphasizes, centered, organizations, prioritizing, Honoring, Specializing. The Founder page uses both "centered" and "centred". Recommend UK English (UAE/India business norm). |
| 24 | Enquiry vs Inquiry | Founder › Connect: label "Type of **enquiry**", option "Business **Inquiry**". |
| 25 | "&" vs "and" in titles | "Education & Skill Development", "Senior Care & Assisted Living" vs "Healthcare and Wellness". |
| 26 | Dashes | Spaced hyphens used as dashes: "philanthropist - Mohammed", "networks - enabling", "individuals - ventures", "consistent - to identify", "Abu Dhabi - The Annual…". Other places use "—". Use the em dash everywhere. |
| 27 | Quotes & apostrophes | Mix of curly (Shafeek’s, region’s) and straight (family's, life's, people's, "I am shaped…"). Use curly throughout. |

## 5. SEO & technical (fix in the rebuild)

| # | Issue | Rebuild |
|---|-------|----------|
| 28 | All 6 main pages share the title "MS Holdings" and the description "**Created with MS Holdings**" (template default). | Unique title + description per page (titles set in the basement; descriptions come with each page). |
| 29 | No `sitemap.xml`. | `/sitemap.xml` generated (done in the basement). |
| 30 | `<html>` has no `lang`. | `lang="en"` (done in the basement). |
| 31 | Founder page has no H1; Home and Foundation have two H1s each (desktop + mobile copies both in the page); Insights lists every card twice. | One H1 per page, no duplicated markup. |
| 32 | Footer missing on Home, Founder and Insights. | Footer on every page. |
| 33 | No canonical URLs on the main pages. | Canonical URL on every page, with the final domain. |

## 6. Brand guideline breaches

| # | Issue | Guideline |
|---|-------|-----------|
| 34 | Header logo renders ~83 px wide on desktop and ~55 px on phones. | Minimum digital width is **120 px** (Guidelines p. 5). |
| 35 | Our entities, Foundation, Insights and Contact us are white pages with grey cards; Home and Founder are black. | Black & white are both brand colours, but the mixed treatment reads as two sites. The rebuild is dark throughout. |
| 36 | No secondary typeface. | Gilroy is the brand's secondary face; it needs a commercial licence before use. |
