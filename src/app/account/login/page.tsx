import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { sanitizeRedirectPath } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your BELOKIRI® account.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizeRedirectPath(params.next, "/");

  return (
    <>
      {params.error ? (
        <div
          role="alert"
          className="mb-5 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white"
        >
          Authentication could not be completed ({params.error}). Please try signing in again.
        </div>
      ) : null}
      <LoginForm nextPath={nextPath} />
    </>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <AuthShell
      title="SIGN IN"
      subtitle="Access your BELOKIRI® account, orders, and wishlist."
    >
      <Suspense fallback={<div className="text-sm text-[#A3A3A3]">Loading form...</div>}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
