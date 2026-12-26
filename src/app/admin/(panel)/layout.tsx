import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return (
    <>
      <header className="print:hidden bg-surface-secondary border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <AdminNav />
          <div className="ml-auto flex items-center gap-4 text-sm text-text-secondary">
            <Link href="/" className="hover:text-text-primary">
              На сайт
            </Link>
            <form action={logout}>
              <button className="hover:text-text-primary">Выйти</button>
            </form>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>
    </>
  );
}
