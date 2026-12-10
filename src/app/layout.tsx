import type { Metadata } from "next";
import Preloader from "@/components/Preloader";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mert Paketleme Makinaları",
  description:
    "Paketleme ve dolum makinaları sektöründe öncü firma. 0,25 g - 50 kg arası ürünler için hassas paketleme çözümleri.",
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
