import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { formatCurrencyIDR } from "@/lib/utils/format";
import { getAdminCustomersList } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Admin Customers",
};

export default async function AdminCustomersPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const customers = await getAdminCustomersList();

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          CUSTOMER MANAGEMENT
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          REGISTERED CUSTOMERS ({customers.length})
        </h1>
      </div>

      {customers.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Customers directory table"
          className="overflow-x-auto border border-[#2A2A2A] bg-[#121212] p-4"
        >
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-3 pr-4">Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Phone</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3 pr-4">Paid Spend</th>
                <th className="py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {customers.map(({ profile, stats }) => (
                <tr key={profile.id} className="hover:bg-[#1A1A1A]">
                  <td className="py-3 pr-4 font-semibold text-white">
                    {profile.full_name || "(No name)"}
                  </td>
                  <td className="py-3 pr-4 text-[#D4D4D4]">{profile.email}</td>
                  <td className="py-3 pr-4 text-[#A3A3A3]">
                    {profile.phone || "-"}
                  </td>
                  <td className="py-3 pr-4 text-white">{stats.count}</td>
                  <td className="py-3 pr-4 font-semibold text-white">
                    {formatCurrencyIDR(stats.totalSpent)}
                  </td>
                  <td className="py-3 text-xs text-[#A3A3A3]">
                    {new Date(profile.created_at).toLocaleDateString("en-US")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No registered customers yet.</p>
        </div>
      )}
    </div>
  );
}
