import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { FooterSubscribe } from "@/components/footer-subscribe";
import { FooterWave } from "@/components/footer-wave";
import { sitemap } from "@/config/sitemap";
import { site } from "@/config/site";
import { footerBlurb } from "@/content/footer";

const icons: Record<string, React.ReactNode> = {
  LinkedIn: (
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z" />
  ),
  X: (
    <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3z" />
  ),
  Instagram: (
    <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-3.25a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
  ),
};

async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await copyrightYear();

  return (
    <footer className="site-footer">
      <FooterWave />
      <div aria-hidden="true" className="site-footer-veil" />
      <div className="site-footer-body page-x">
        <div className="site-footer-grid">
          <div className="site-footer-brand">
            <Link href="/" aria-label={`${site.name} home`} className="inline-block">
              <Logo className="w-34 md:w-38" />
            </Link>
            <p className="mt-6 max-w-90 text-paragraph text-white/72">{footerBlurb}</p>
            <FooterSubscribe />
          </div>
          <div>
            <h2 className="eyebrow text-white/60">Contact</h2>
            <ul className="mt-5 grid gap-1">
              <li>
                <a href={`mailto:${site.contact.email}`} className="site-footer-link">
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={`tel:${site.contact.phone.replace(/[^\d+]/g, "")}`} className="site-footer-link">
                  {site.contact.phone}
                </a>
              </li>
              <li>
                <address className="site-footer-address">
                  {site.contact.address.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </address>
              </li>
            </ul>
          </div>
          <nav aria-labelledby="footer-links">
            <h2 id="footer-links" className="eyebrow text-white/60">
              Quick links
            </h2>
            <ul className="mt-5 grid gap-1">
              {sitemap.map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="site-footer-link">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="eyebrow text-white/60">Follow us on</h2>
            <ul className="mt-5 flex gap-2.5">
              {site.social.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label} (opens in a new tab)`}
                    className="site-footer-social btn-glass glass-pill"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {icons[item.label]}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="site-footer-bottom">
          <p>
            © {year} {site.name}. All rights reserved.
          </p>
          <Link href="/privacy-policy" className="site-footer-link">
            Privacy policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
