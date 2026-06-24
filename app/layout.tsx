import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { CartProvider } from "@/components/CartProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://r-fasad.vercel.app";
const SITE_NAME = "R-Fasad";
const DESCRIPTION =
  "Фасадные материалы в Шымкенте: вентилируемые фасады, керамогранит, композитные и фиброцементные панели, клинкер, HPL, металлокассеты, подсистема и крепёж. Продажа со склада, бесплатный замер.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "R-Fasad — фасадные материалы в Шымкенте",
    template: "%s · R-Fasad",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "фасадные материалы",
    "вентилируемый фасад",
    "керамогранит",
    "композитные панели",
    "фиброцементные панели",
    "клинкерные термопанели",
    "HPL панели",
    "металлокассеты",
    "фасад Шымкент",
    "облицовка фасада",
    "R-Fasad",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  category: "Строительные материалы",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "R-Fasad — фасадные материалы в Шымкенте",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "R-Fasad — фасадные материалы в Шымкенте",
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  formatDetection: { telephone: true },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: SITE_NAME,
  description: DESCRIPTION,
  url: SITE_URL,
  image: `${SITE_URL}/opengraph-image.png`,
  logo: `${SITE_URL}/icon.png`,
  telephone: "+77077983316",
  priceRange: "₸₸",
  areaServed: { "@type": "City", name: "Шымкент" },
  address: { "@type": "PostalAddress", addressLocality: "Шымкент", addressCountry: "KZ" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
