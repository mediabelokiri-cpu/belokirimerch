import type { Metadata } from "next";
import { Badge } from "@/components/ui/Badge";
import { getAdminActivityLogs } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Activity Logs",
};

export default async function AdminActivityLogsPage() {
  await requireAdminRole(["SUPER_ADMIN", "ADMIN"]);
  const logs = await getAdminActivityLogs();

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          SECURITY &amp; AUDIT TRAIL
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          ACTIVITY LOGS ({logs.length})
        </h1>
      </div>

      {logs.length > 0 ? (
        <div
          tabIndex={0}
          role="region"
          aria-label="Admin activity logs"
          className="overflow-x-auto border border-[#2A2A2A] bg-[#121212] p-4"
        >
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#2A2A2A] font-heading uppercase tracking-[0.16em] text-[#A3A3A3]">
                <th className="py-3 pr-4">Timestamp</th>
                <th className="py-3 pr-4">Actor</th>
                <th className="py-3 pr-4">Action</th>
                <th className="py-3 pr-4">Entity</th>
                <th className="py-3">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#1A1A1A]">
                  <td className="py-2.5 pr-4 text-[#A3A3A3] whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString("en-US")}
                  </td>
                  <td className="py-2.5 pr-4 text-white">
                    {log.profiles?.email ?? log.actor_id ?? "system"}
                  </td>
                  <td className="py-2.5 pr-4 font-heading font-bold uppercase text-[#C92828]">
                    {log.action}
                  </td>
                  <td className="py-2.5 pr-4 text-[#D4D4D4]">
                    {log.entity_type} {log.entity_id ? `(${log.entity_id.slice(0, 8)}...)` : ""}
                  </td>
                  <td className="py-2.5 font-mono text-[11px] text-[#A3A3A3]">
                    {JSON.stringify(log.metadata)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="border border-dashed border-[#2A2A2A] bg-[#121212] p-12 text-center">
          <p className="text-sm text-[#A3A3A3]">No activity logged yet.</p>
        </div>
      )}
    </div>
  );
}
