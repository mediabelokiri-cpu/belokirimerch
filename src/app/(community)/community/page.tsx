import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Community",
  description: "BELOKIRI® Creative Community & Open Submissions.",
};

export default function CommunityShellPage() {
  return (
    <ModuleShell
      phase="PHASE 5 // CREATIVE PLATFORM"
      title="COMMUNITY"
      description="Community spotlight and moderated creative artwork submissions are scheduled for Phase 5 — Creative Platform."
    />
  );
}
