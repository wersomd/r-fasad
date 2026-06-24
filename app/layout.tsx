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

export const metadata: Metadata = {
  title: "R-Fasad — фасадные материалы и системы",
  description:
    "Интернет-магазин фасадных материалов: вентилируемые фасады, керамогранит, композитные и фиброцементные панели, клинкер, HPL, металлокассеты, подсистема и крепёж. Продажа и замер по Шымкенту.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
