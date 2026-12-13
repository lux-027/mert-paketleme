import type { Metadata } from "next";
import Preloader from "@/components/Preloader";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mert Paketleme Makinaları",
    template: "%s | Mert Paketleme Makinaları",
  },
  description:
    "Paketleme ve dolum makinaları sektöründe öncü firma. 0,25 g - 50 kg arası ürünler için hassas paketleme çözümleri.",
  keywords: [
    "paketleme makinesi",
    "dolum makinesi",
    "otomatik dolum makinesi",
    "etiket baskı makinesi",
    "ambalaj makinesi",
    "Mert Paketleme",
    "Gaziantep paketleme",
  ],
  openGraph: {
    siteName: "Mert Paketleme Makinaları",
    locale: "tr_TR",
    type: "website",
    images: [{ url: "/og-default.png", alt: "Mert Paketleme Makinaları" }],
  },
  twitter: { card: "summary" },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'){history.scrollRestoration='manual';scrollTo(0,0);}}catch(e){}",
          }}
        />
        <Preloader />
        {children}
      </body>
    </html>
  );
}
