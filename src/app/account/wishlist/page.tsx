import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/services/auth.service";
import { ModuleShell } from "@/components/layout/ModuleShell";

export const metadata: Metadata = {
  title: "Wishlist",
};

async function WishlistGuard() {
  await requireAuthenticatedUser("/account/login?next=/account/wishlist");
  return (
    <ModuleShell
      phase="PHASE 3 // CUSTOMER ACCOUNT"
      title="WISHLIST"
      description="Saved wishlist items are scheduled for Phase 3 — Commerce."
    />
  );
}

export default function AccountWishlistPage() {
  return (
    <Suspense fallback={<div className="p-12 text-sm text-[#A3A3A3]">Loading wishlist...</div>}>
      <WishlistGuard />
    </Suspense>
  );
}
