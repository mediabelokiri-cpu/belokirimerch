import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Order Tracking",
  description: "Track your BELOKIRI® order status and shipment.",
};

export default function TrackingShellPage() {
  return (
    <ModuleShell
      phase="PHASE 3 // COMMERCE"
      title="ORDER TRACKING"
      description="Secure guest order lookup and shipment resi tracking are scheduled for Phase 3 — Commerce."
    />
  );
}
