@AGENTS.md

# MS Holdings website

- Static marketing site. Every page must prerender. URLs must match the live site (docs/current-site-sitemap.md).
- Status: basement only. Pages are empty and get built one by one when the user asks. Build only what is asked.
- Design: dark theme, Apple-style glass. Brand is black and white only; photos grayscale (testimonial photos turn colour on hover, by request); partner logos white. See README "Brand" and "Glass system".
- Apple/Safari rules: README "Apple and Safari rules". Follow them for every new section.
- Copy comes from the live site. Proofreading fixes (docs/proofreading-report.md) are applied only after client approval.
- Site facts: `src/config/site.ts`. Pages and nav order: `src/config/sitemap.ts`.
- Page side spacing: wrap content in `page-x` (60px each side from 1024px, 24px below; content at most 92rem wide).
- Font (`src/app/fonts.ts`): Mona Sans only, from `next/font/google`, for body (`font-sans`) and headings (`font-display`, h1–h6). Don't add others.
- Eyebrow above a title: 12px gap from 1024px, 10px from 768px, 8px on phones (`mt-2 md:mt-2.5 lg:mt-3` on the title).
- Page loader: `<SiteLoader />` in the root layout. Water rises and the MS mark is written in smoke on first load; the water covers every page change. Scroll is locked with `html.loader-lock`; entrance reveals wait for `html:not(.loader-cover)` (on while the water covers the page). Mark an image the loader must wait for with `data-loader-wait`. See README "Page loader".
- Header: `<SiteHeader />` in the root layout; nav from `src/config/sitemap.ts`. Offset page content by `var(--header-gap)+var(--header-h)`. From 1024px it shrinks to a compact pill on scroll down (`data-compact`); below, it hides. It also hides over the home Who we are ring (`html.header-off`). See README "Header".
- Buttons: `<Button>` (primary) and `<Button variant="secondary">` from `src/components/button.tsx`. No hover movement. Text links: `<TextLink>` from `src/components/text-link.tsx` (underline draws in on view, retracts on hover). Card links: `<i className="arrow-ring" aria-hidden="true" />` for the arrow circle (turns white and rotates on `a:hover`), and `onPointerMove={trackSheen}` (`src/components/sheen-list.tsx`) on a `glass-pill` for the light that follows the pointer. See README "Buttons".
- Footer: `<SiteFooter />` in the root layout; as it arrives, the hero's grey smoke flood (`liquidSea`) rises over the page and the footer content fades in, as the ring does in the hero. See README "Footer".
- Live chat: `<LiveChat />` in the root layout, WhatsApp only; number in `site.contact.whatsapp`. See README "Live chat".
- Section rail: `<SectionRail />` in the root layout lists sections marked with `id`, `data-rail="Title"` and `aria-labelledby`; the panel subtitle is `data-rail-description` (else the heading). See README "Section rail".
- Smooth scrolling: `<SmoothScroll />` in the root layout runs Lenis (wheel only, touch stays native; stops while `html` is `overflow: hidden`). In-page jumps: `scrollToElement(el)` from `src/components/smooth-scroll.tsx`. See README "Smooth scrolling".
- Custom cursor: `<SiteCursor />` in the root layout. Mark image/video areas and carousels with `data-cursor-media`; links and buttons get the link ring (the marked element nearest the pointer wins; `data-cursor-link` forces it); `data-cursor-plain` turns the cursor effects off. `data-cursor-label="Text"` gives a larger ring with that text in the eyebrow style (the film's Play/Pause). The cursor is a manual popover that re-raises itself when another popover or a modal dialog opens, so it stays above top-layer UI. See README "Custom cursor".
- Section titles: `<SectionTitle>` from `src/components/section-title.tsx` (eyebrow + word-by-word reveal, h2 look on any tag, `\n` breaks a line). See README "Section titles".
- Logo: `<Logo />` in `src/components/brand/`, at least `w-30` (120px). The header uses the mark alone, `<LogoMark />`, 22px tall (19px on phones), as in the reference. The home hero shows the mark alone as a glass tube (README "Home").
- No code comments. Keep code lean; put context in README.
- CSS Modules do not work (the Tailwind Turbopack rule in next.config.ts treats all .css as global). Use Tailwind classes, or a global .css file with component-prefixed class names.
- Cache Components is on: no `new Date()` / `Math.random()` in prerendered code — wrap in a `"use cache"` function.
- Glass: use the `glass*` utilities; never nest glass inside glass; always write `-webkit-backdrop-filter` with literal values.
