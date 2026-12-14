import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, ShieldAlert } from "lucide-react";
import { isSupabaseConfigured } from "@/config/env";
import { BRAND, MAIN_NAV_ITEMS } from "@/config/site";
import { getCurrentAuthContext } from "@/services/auth.service";
import { signOutAction } from "@/app/account/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

async function FoundationStatusPanel() {
  const configured = isSupabaseConfigured();
  const auth = configured ? await getCurrentAuthContext() : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 border border-[#2A2A2A] bg-[#121212] p-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
          {configured ? (
            <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-[#C92828]" aria-hidden="true" />
          )}
          <span>Supabase Connection</span>
        </div>
        <p className="text-sm text-white">
          {configured
            ? "Environment keys detected and SSR client active."
            : "Pending .env.local credentials (using safe foundation mode)."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 font-heading text-xs uppercase tracking-[0.16em] text-[#A3A3A3]">
          <Lock className="h-4 w-4 text-[#C92828]" aria-hidden="true" />
          <span>Auth Session</span>
        </div>
        {auth ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-white">
              Signed in: <span className="font-semibold">{auth.email}</span>
              {auth.role ? ` (${auth.role})` : ""}
            </p>
            <form action={signOutAction}>
              <Button type="submit" variant="outline" size="sm">
                Sign Out
              </Button>
            </form>
          </div>
        ) : (
          <p className="text-sm text-[#D4D4D4]">
            Guest session active.{" "}
            <Link
              href="/account/login"
              className="text-white underline underline-offset-4 hover:text-[#C92828]"
            >
              Sign in
            </Link>{" "}
            or{" "}
            <Link
              href="/account/register"
              className="text-white underline underline-offset-4 hover:text-[#C92828]"
            >
              create account
            </Link>
            .
          </p>
        )}
      </div>
    </div>
  );
}

export default function PhaseOneFoundationPage() {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">
      {/* Phase 1 Header Shell */}
      <header className="border-b border-[#2A2A2A] bg-[#080808]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
          <Link
            href="/"
            className="font-display text-3xl sm:text-4xl tracking-[0.12em] text-white"
          >
            {BRAND.name}
          </Link>

          <nav aria-label="Planned Primary Navigation" className="hidden lg:flex items-center gap-6">
            {MAIN_NAV_ITEMS.map((item) => (
              <span
                key={item.label}
                className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3]"
              >
                {item.label}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Badge variant="red">PHASE 1</Badge>
            <Link
              href="/account/login"
              className="inline-flex min-h-[40px] items-center border border-white/30 px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white hover:bg-white/10 transition-colors"
            >
              Account
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex-1 w-full max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
        {/* Hero / Design System Verification */}
        <section className="border border-[#2A2A2A] bg-[#080808] p-6 sm:p-12">
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Badge variant="red">DARK STREETWEAR E-COMMERCE</Badge>
            <Badge variant="outline">FOUNDATION BASELINE</Badge>
          </div>

          <h1 className="font-display text-6xl sm:text-8xl tracking-[0.04em] leading-[0.9] uppercase text-white">
            MELAWAN SEPERLUNYA.
          </h1>
          <p className="mt-4 max-w-2xl text-base sm:text-lg text-[#D4D4D4]">
            {BRAND.tagline} — Independent Streetwear &amp; Creative Culture Platform.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/account/login"
              className="inline-flex min-h-[48px] items-center gap-2 bg-[#C92828] px-7 py-3 font-heading text-sm font-bold uppercase tracking-[0.16em] text-white hover:bg-[#A81F1F] transition-colors"
            >
              Test Auth Flow
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-[48px] items-center border border-white bg-white px-7 py-3 font-heading text-sm font-bold uppercase tracking-[0.16em] text-[#080808] hover:bg-[#E5E5E5] transition-colors"
            >
              Verify Admin RBAC
            </Link>
            <Link
              href="/api/health"
              className="inline-flex min-h-[48px] items-center border border-white/40 px-7 py-3 font-heading text-sm font-bold uppercase tracking-[0.16em] text-white hover:border-white hover:bg-white/10 transition-colors"
            >
              Health JSON
            </Link>
          </div>
        </section>

        {/* Official Palette & Typography Verification */}
        <section className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="border border-[#2A2A2A] bg-[#080808] p-6">
            <div className="h-12 w-full bg-[#080808] border border-white/20 mb-4" />
            <p className="font-heading text-sm font-bold uppercase tracking-[0.16em]">
              60% BLACK — #080808
            </p>
            <p className="mt-1 text-xs text-[#A3A3A3]">
              Main canvas, header, footer, hero &amp; editorial blocks.
            </p>
          </div>

          <div className="border border-white bg-white text-[#080808] p-6">
            <div className="h-12 w-full bg-white border border-[#080808]/20 mb-4" />
            <p className="font-heading text-sm font-bold uppercase tracking-[0.16em]">
              30% WHITE — #FFFFFF
            </p>
            <p className="mt-1 text-xs text-[#404040]">
              Product cards, clean content surfaces &amp; primary text on dark.
            </p>
          </div>

          <div className="border border-[#C92828] bg-[#121212] p-6">
            <div className="h-12 w-full bg-[#C92828] mb-4" />
            <p className="font-heading text-sm font-bold uppercase tracking-[0.16em] text-white">
              10% RED — #C92828
            </p>
            <p className="mt-1 text-xs text-[#A3A3A3]">
              Primary CTAs, promotional labels, hover states &amp; accents.
            </p>
          </div>
        </section>

        {/* Live Foundation Status */}
        <section className="mt-10">
          <h2 className="mb-4 font-heading text-sm font-bold uppercase tracking-[0.2em] text-[#A3A3A3]">
            PHASE 1 SYSTEM STATUS
          </h2>
          <Suspense
            fallback={
              <div className="border border-[#2A2A2A] bg-[#121212] p-6 text-sm text-[#A3A3A3]">
                Checking system status...
              </div>
            }
          >
            <FoundationStatusPanel />
          </Suspense>
        </section>
      </main>

      <footer className="border-t border-[#2A2A2A] py-6 px-4 sm:px-8 text-xs text-[#A3A3A3]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <span>{BRAND.name} — {BRAND.tagline}</span>
          <span>Phase 1 Foundation Ready // Next: Phase 2 Public Website</span>
        </div>
      </footer>
    </div>
  );
}
