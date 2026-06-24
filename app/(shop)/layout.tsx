import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getCategories } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();
  const nav = categories.map((c) => ({ slug: c.slug, name: c.name, icon: c.icon }));

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={nav} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <WhatsAppButton />
    </div>
  );
}
