import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { requireAdminRole } from "@/services/auth.service";
import { signOutAction } from "@/app/account/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BRAND } from "@/config/site";

export const metadata: Metadata = {
  title: "Admin Foundation",
  description: "BELOKIRI® Role-Protected Admin Shell.",
};

async function AdminGuardContent() {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  return (
    <div className="border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2A2A2A] pb-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-[#C92828]" aria-hidden="true" />
          <div>
            <h1 className="font-display text-3xl tracking-[0.08em] uppercase">
              ADMIN FOUNDATION VERIFIED
            </h1>
            <p className="text-sm text-[#A3A3A3]">
              Authenticated as {ctx.email}
            </p>
          </div>
        </div>
        <Badge variant="red">{ctx.role}</Badge>
      </div>

      <p className="mt-6 text-sm text-[#D4D4D4] leading-relaxed">
        Server-side RBAC and Supabase RLS verification succeeded. Full Admin Dashboard
        modules (Overview, Product &amp; Inventory CRUD, Order/Shipping Management,
        Content Moderation, and Site Settings) will be implemented in Phase 4.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center border border-white/40 px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white hover:bg-white/10"
        >
          Back to Foundation Home
        </Link>
        <form action={signOutAction}>
          <Button type="submit" variant="primary" size="sm">
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function AdminFoundationPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-white px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between border-b border-[#2A2A2A] pb-4">
          <Link href="/" className="font-display text-3xl tracking-[0.12em]">
            {BRAND.name}
          </Link>
          <span className="font-heading text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">
            RBAC GUARD // PHASE 1
          </span>
        </div>

        <Suspense
          fallback={
            <div className="border border-[#2A2A2A] bg-[#121212] p-8 text-sm text-[#A3A3A3]">
              Verifying admin credentials...
            </div>
          }
        >
          <AdminGuardContent />
        </Suspense>
      </div>
    </div>
  );
}
