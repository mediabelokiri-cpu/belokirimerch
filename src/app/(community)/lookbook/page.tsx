import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Lookbook",
  description: "BELOKIRI® Visual Campaign Lookbook.",
};

export default function LookbookShellPage() {
  return (
    <ModuleShell
      phase="PHASE 5 // CREATIVE PLATFORM"
      title="LOOKBOOK"
      description="Editorial campaign galleries linked with collections and featured pieces are scheduled for Phase 5 — Creative Platform."
    />
  );
}
