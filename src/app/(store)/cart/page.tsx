import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "BELOKIRI® Shopping Cart.",
};

export default function CartShellPage() {
  return (
    <ModuleShell
      phase="PHASE 3 // COMMERCE"
      title="SHOPPING CART"
      description="Interactive cart items, quantity updates, guest/account sync, and checkout flow are scheduled for Phase 3 — Commerce."
    />
  );
}
