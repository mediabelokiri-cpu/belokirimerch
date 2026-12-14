import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Shop",
  description: "BELOKIRI® Streetwear Catalog.",
};

export default function ShopShellPage() {
  return (
    <ModuleShell
      phase="PHASE 3 // COMMERCE"
      title="SHOP CATALOG"
      description="Product filtering (category, size, color), search, variant stock selection, and catalog pagination are scheduled for Phase 3 — Commerce."
    />
  );
}
