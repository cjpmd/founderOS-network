import type { Metadata } from "next";
import { PreviewBanner, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { site } from "@/config/site";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <PreviewBanner />
        <SiteHeader />
        <main id="main" className="flex-1 pb-16 pt-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
