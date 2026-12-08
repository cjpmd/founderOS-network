import type { Metadata } from "next";
import { cookies } from "next/headers";
import { defaultLook, isLook, looksSwitchable } from "@/config/looks";
import { PreviewBanner, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { site } from "@/config/site";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${site.name} · ${site.subtitle}`, template: `%s · ${site.name}` },
  description: site.tagline,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const chosen = looksSwitchable ? (await cookies()).get("look")?.value : undefined;
  const look = isLook(chosen) ? chosen : defaultLook;
  return (
    <html lang="en-GB" className="h-full antialiased" data-look={look}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <PreviewBanner look={look} />
        <SiteHeader />
        <main id="main" className="flex-1 pb-16 pt-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
