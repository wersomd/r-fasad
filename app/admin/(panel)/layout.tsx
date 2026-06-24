import { AdminNav } from "@/components/AdminNav";

export const dynamic = "force-dynamic";

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper-2 lg:flex-row">
      <AdminNav />
      <div className="flex-1 overflow-x-hidden">{children}</div>
    </div>
  );
}
