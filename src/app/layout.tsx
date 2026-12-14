import type { Metadata, Viewport } from "next";
import { LiveChat } from "@/components/live-chat";
import { SectionRail } from "@/components/section-rail";
import { SiteCursor } from "@/components/site-cursor";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteLoader } from "@/components/site-loader";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/config/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false, address: false, email: false },
  appleWebApp: { title: site.name, statusBarStyle: "black-translucent" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="min-h-dvh">
        <SiteHeader />
        {children}
        <SiteFooter />
        <LiveChat />
        <SectionRail />
        <SiteCursor />
        <SmoothScroll />
        <SiteLoader />
      </body>
    </html>
  );
}
