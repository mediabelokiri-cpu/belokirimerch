import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/services/auth.service";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Profile",
};

async function ProfileGuard() {
  await requireAuthenticatedUser("/account/login?next=/account/profile");
  return (
    <ModuleShell
      phase="PHASE 3 // CUSTOMER ACCOUNT"
      title="CUSTOMER PROFILE"
      description="Profile editing and saved shipping addresses are scheduled for Phase 3 — Commerce."
    />
  );
}

export default function AccountProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-sm text-[#A3A3A3]">Loading profile...</div>}>
      <ProfileGuard />
    </Suspense>
  );
}
