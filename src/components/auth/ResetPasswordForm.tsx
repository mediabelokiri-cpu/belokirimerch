"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { resetPasswordAction, type AuthActionState } from "@/app/account/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: AuthActionState = {};

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5"
      aria-label="Password reset form"
    >
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#C92828] bg-[#C92828]/15 p-3.5 text-sm text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B] mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2.5 border border-[#22C55E] bg-[#22C55E]/10 p-3.5 text-sm text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E] mt-0.5" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <Input
        id="reset-email"
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        autoCapitalize="none"
        enterKeyHint="done"
        hint="We will send a password recovery link to your registered email."
        placeholder="you@example.com"
        required
        error={state.fieldErrors?.email}
      />

      <Button type="submit" variant="primary" size="lg" fullWidth disabled={isPending}>
        {isPending ? "Sending Link..." : "Send Reset Link"}
      </Button>

      <p className="text-center text-sm text-[#A3A3A3]">
        Remembered your password?{" "}
        <Link
          href="/account/login"
          className="font-heading uppercase tracking-[0.12em] text-white hover:text-[#C92828] underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}
