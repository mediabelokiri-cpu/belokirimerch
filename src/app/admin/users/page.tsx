import type { Metadata } from "next";
import { AdminRoleManager } from "@/components/admin/AdminSettingsAndRolesForms";
import { Badge } from "@/components/ui/Badge";
import { getAdminUsersAndRoles } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Roles",
};

export default async function AdminUsersPage() {
  const ctx = await requireAdminRole(["SUPER_ADMIN"]);
  const roles = await getAdminUsersAndRoles();

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          SUPER_ADMIN ONLY
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          ADMIN ROLE MANAGEMENT
        </h1>
      </div>

      <AdminRoleManager roles={roles} currentUserId={ctx.userId} />
    </div>
  );
}
