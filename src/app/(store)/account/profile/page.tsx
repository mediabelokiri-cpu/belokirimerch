import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { signOutAction } from "@/app/account/actions";
import { ProfileManager } from "@/components/account/ProfileManager";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { getCustomerAccountOverview } from "@/services/account.service";
import { requireAuthenticatedUser } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Customer Profile",
};

async function AccountProfileContent() {
  const ctx = await requireAuthenticatedUser("/account/login?next=/account/profile");
  const overview = await getCustomerAccountOverview(ctx.userId);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div>
          <Badge variant="red" className="mb-3">
            CUSTOMER ACCOUNT
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
            MY PROFILE
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/account/orders"
            className="inline-flex min-h-[40px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
          >
            ORDER HISTORY
          </Link>
          <Link
            href="/account/wishlist"
            className="inline-flex min-h-[40px] items-center border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
          >
            WISHLIST
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="outline" size="sm">
              Sign Out
            </Button>
          </form>
        </div>
      </div>

      <ProfileManager
        email={ctx.email}
        profile={overview.profile}
        addresses={overview.addresses}
      />
    </>
  );
}

export default function AccountProfilePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
      <Suspense
        fallback={
          <div className="text-sm uppercase tracking-[0.18em] text-[#A3A3A3]">
            Loading profile...
          </div>
        }
      >
        <AccountProfileContent />
      </Suspense>
    </div>
  );
}
