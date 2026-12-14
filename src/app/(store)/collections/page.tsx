import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Collections",
  description: "BELOKIRI® Streetwear Collections.",
};

export default function CollectionsShellPage() {
  return (
    <ModuleShell
      phase="PHASE 3 // COMMERCE"
      title="COLLECTIONS"
      description="Collection archives and seasonal drop pages are scheduled for Phase 3 — Commerce."
    />
  );
}
