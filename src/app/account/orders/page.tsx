import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/services/auth.service";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Order History",
};

async function OrdersGuard() {
  await requireAuthenticatedUser("/account/login?next=/account/orders");
  return (
    <ModuleShell
      phase="PHASE 3 // CUSTOMER ACCOUNT"
      title="ORDER HISTORY"
      description="Customer order history and detail views are scheduled for Phase 3 — Commerce."
    />
  );
}

export default function AccountOrdersPage() {
  return (
    <Suspense fallback={<div className="p-12 text-sm text-[#A3A3A3]">Loading orders...</div>}>
      <OrdersGuard />
    </Suspense>
  );
}
