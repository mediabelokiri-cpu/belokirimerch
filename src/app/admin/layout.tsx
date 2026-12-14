import { Suspense, type ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdminRole } from "@/services/auth.service";

async function AdminAuthShell({ children }: { children: ReactNode }) {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col lg:flex-row">
      <AdminSidebar role={ctx.role!} email={ctx.email} />
      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080808] text-white p-10 text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
          Verifying admin access...
        </div>
      }
    >
      <AdminAuthShell>{children}</AdminAuthShell>
    </Suspense>
  );
}
