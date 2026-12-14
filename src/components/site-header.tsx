"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type Ref } from "react";
import { LogoMark } from "@/components/brand/logo";
import { site } from "@/config/site";
import { sitemap } from "@/config/sitemap";
import { liquidGlass } from "@/lib/liquid-glass";

const CONTACT = "/contact-us";
const links = sitemap.filter(({ href }) => href !== "/" && href !== CONTACT);
const LENS = { bezel: 0.9, scale: 38, blur: 3.2, saturate: 1.7 };
const COMPACT_AFTER = 160;
const HIDE_AFTER = 700;

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

type BarProps = { ref: Ref<HTMLDivElement>; pathname: string; menu?: boolean };

function Bar({ ref, pathname, menu = false }: BarProps) {
  return (
    <div ref={ref} className="glass-pill site-header-pill mx-auto flex items-center justify-between gap-2.5 rounded-pill">
      <Link href="/" aria-label={`${site.name} home`} className="shrink-0">
        <LogoMark className="h-[1.1875rem] w-auto md:h-5.5" />
      </Link>
      {!menu && (
        <nav aria-label="Main" className="site-header-nav max-lg:hidden">
          <ul className="flex gap-0.5">
            {links.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(pathname, href) ? "page" : undefined}
                  className="inline-flex min-h-11 items-center rounded-pill px-4 text-paragraph-sm font-medium text-white/85 transition-colors duration-250 hover:bg-white/8 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="flex items-center gap-1.5">
        <Link href={CONTACT} className="btn-solid h-11 px-4 text-paragraph-sm md:px-5">
          <span className="relative z-1">Contact us</span>
        </Link>
        <button
          type="button"
          popoverTarget="site-menu"
          popoverTargetAction={menu ? "hide" : "show"}
          aria-label={menu ? "Close menu" : "Open menu"}
          className="site-header-burger"
        >
          <span />
          <span />
        </button>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuPillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = headerRef.current;
    const menu = menuRef.current;
    const pills = [pillRef.current, menuPillRef.current].filter((pill) => pill !== null);
    if (!header || !menu) return;

    const releases = pills.map((pill) => liquidGlass(pill, LENS));
    const onPointer = (e: PointerEvent) => {
      const pill = e.currentTarget as HTMLElement;
      const rect = pill.getBoundingClientRect();
      pill.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      pill.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    pills.forEach((pill) => pill.addEventListener("pointermove", onPointer));

    const desktop = matchMedia("(min-width: 64rem)");
    let last = scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (menu.matches(":popover-open")) return;
      const y = scrollY;
      const down = y > last + 4;
      const up = y < last - 4;
      if (!desktop.matches || up || y <= COMPACT_AFTER) delete header.dataset.compact;
      else if (down && !header.querySelector(":focus-visible")) header.dataset.compact = "";
      if (desktop.matches || up || y < HIDE_AFTER) delete header.dataset.hidden;
      else if (down) header.dataset.hidden = "";
      last = y;
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const onClick = (e: UIEvent) => {
      if (!desktop.matches || !(e.target as Element).closest(".site-header-burger")) return;
      e.preventDefault();
      delete header.dataset.compact;
      last = scrollY;
      if (e.detail === 0) header.querySelector<HTMLElement>(".site-header-nav a")?.focus();
    };
    const onFocus = (e: FocusEvent) => {
      const target = e.target as Element;
      if (target.matches(":focus-visible") && !target.closest(".site-header-burger")) delete header.dataset.compact;
    };
    addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("click", onClick);
    header.addEventListener("focusin", onFocus);

    return () => {
      releases.forEach((release) => release());
      pills.forEach((pill) => pill.removeEventListener("pointermove", onPointer));
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      header.removeEventListener("click", onClick);
      header.removeEventListener("focusin", onFocus);
    };
  }, []);

  const closeMenu = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element;
    if (target.closest("a") || !target.closest(".site-menu-panel, .glass-pill")) e.currentTarget.hidePopover();
  };

  return (
    <>
      <header
        ref={headerRef}
        className="site-header fixed inset-x-0 top-[max(var(--header-gap),env(safe-area-inset-top))] z-40 transition-transform duration-700 ease-out-expo motion-reduce:transition-none data-hidden:not-focus-within:-translate-y-[140%] [.header-off_&]:not-focus-within:-translate-y-[140%]"
      >
        <div className="px-2.5 md:px-3.5">
          <Bar ref={pillRef} pathname={pathname} />
        </div>
      </header>
      <div
        ref={menuRef}
        id="site-menu"
        popover="auto"
        onClick={closeMenu}
        className="site-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 p-0 text-white"
      >
        <div className="px-2.5 pt-[max(var(--header-gap),env(safe-area-inset-top))] md:px-3.5">
          <Bar ref={menuPillRef} pathname={pathname} menu />
          <nav
            aria-label="Menu"
            className="site-menu-panel glass-thick mx-auto mt-3.5 max-w-295 max-h-[calc(100dvh-var(--header-h)-var(--header-gap)*2-0.875rem)] overflow-y-auto overscroll-contain rounded-[1.875rem] px-6.5 pt-5.5 pb-[max(1.625rem,env(safe-area-inset-bottom))]"
          >
            <ul>
              {links.map(({ label, href }) => (
                <li key={href} className="border-b border-white/9">
                  <Link
                    href={href}
                    aria-current={isActive(pathname, href) ? "page" : undefined}
                    className="flex min-h-14 items-center font-display text-3xl font-medium tracking-tight text-white/85 aria-[current=page]:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-5.5 pt-4">
              {site.social.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-white/66">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <Link href={CONTACT} className="btn-solid mt-4 h-13 w-full text-paragraph">
              <span className="relative z-1">Contact us</span>
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
