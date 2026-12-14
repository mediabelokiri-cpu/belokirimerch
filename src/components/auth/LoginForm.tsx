"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { signInAction, type AuthActionState } from "@/app/account/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: AuthActionState = {};

export function LoginForm({ nextPath = "/" }: { nextPath?: string }) {
  const [state, formAction, isPending] = useActionState(signInAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5" aria-label="Sign in form">
      <input type="hidden" name="next" value={nextPath} />

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#C92828] bg-[#C92828]/15 p-3.5 text-sm text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B] mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <Input
        id="login-email"
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        autoCapitalize="none"
        enterKeyHint="next"
        placeholder="you@example.com"
        required
        error={state.fieldErrors?.email}
      />

      <Input
        id="login-password"
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        enterKeyHint="done"
        placeholder="Enter your password"
        required
        error={state.fieldErrors?.password}
      />

      <div className="flex items-center justify-end">
        <Link
          href="/account/reset-password"
          className="text-xs font-heading uppercase tracking-[0.14em] text-[#A3A3A3] hover:text-white underline underline-offset-4"
        >
          Forgot password?
        </Link>
      </div>

      <Button type="submit" variant="primary" size="lg" fullWidth disabled={isPending}>
        {isPending ? "Signing In..." : "Sign In"}
      </Button>

      <p className="text-center text-sm text-[#A3A3A3]">
        New to BELOKIRI®?{" "}
        <Link
          href="/account/register"
          className="font-heading uppercase tracking-[0.12em] text-white hover:text-[#C92828] underline underline-offset-4"
        >
          Create Account
        </Link>
      </p>
    </form>
  );
}
