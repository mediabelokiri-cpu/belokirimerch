import type { Metadata } from "next";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Journal",
  description: "BELOKIRI® Culture, Art, Music & Street Journal.",
};

export default function JournalShellPage() {
  return (
    <ModuleShell
      phase="PHASE 5 // CREATIVE PLATFORM"
      title="BELOKIRI JOURNAL"
      description="Editorial articles across Culture, Art, Music, Street, Opinion, Stories, and Creative Ideas are scheduled for Phase 5 — Creative Platform."
    />
  );
}
