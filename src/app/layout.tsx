import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import { CartLink } from "@/components/CartLink";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getSiteChrome } from "@/lib/sanity/get-site-chrome";
import { CartCountSlot } from "./_components/CartCountSlot";
import { HeaderAccountSlot } from "./_components/HeaderAccountSlot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Shop | Gatlinburg SkyPark", template: "%s | Gatlinburg SkyPark" },
  description: "Gatlinburg SkyPark shop and My Account",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Cached for about five minutes, so the header and footer are part of the static shell.
  const chrome = await getSiteChrome();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        {/* Adobe Fonts kit used by the brochure site: parisine-office-std and din-2014. The
            gatlinburg font tokens name these families, with sans-serif fallbacks. */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://use.typekit.net/yej2nqq.css" precedence="default" />
      </head>
      <body className="min-h-full flex flex-col">
        <SiteHeader
          chrome={chrome}
          // The session and cart are read per request, so they stream in after the shell.
          account={
            <Suspense
              fallback={
                // Same footprint as the avatar, so nothing shifts when the session arrives.
                <span aria-hidden="true" className="flex h-full items-center px-2.5 xl:px-5">
                  <span className="size-[30px] rounded-full bg-button-primary" />
                </span>
              }
            >
              <HeaderAccountSlot />
            </Suspense>
          }
          cart={
            <Suspense fallback={<CartLink count={null} />}>
              <CartCountSlot />
            </Suspense>
          }
        />
        <main id="main-content" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter chrome={chrome} />
      </body>
    </html>
  );
}
