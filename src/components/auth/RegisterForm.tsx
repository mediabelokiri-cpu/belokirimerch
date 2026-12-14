"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/app/account/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: AuthActionState = {};

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5" aria-label="Create account form">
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
        id="register-fullname"
        name="fullName"
        label="Full Name"
        type="text"
        autoComplete="name"
        enterKeyHint="next"
        placeholder="Your full name"
        minLength={2}
        maxLength={100}
        required
        error={state.fieldErrors?.fullName}
      />

      <Input
        id="register-email"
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
        id="register-password"
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        enterKeyHint="done"
        hint="Minimum 8 characters, including uppercase, lowercase, and a number."
        placeholder="Create a strong password"
        minLength={8}
        pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
        required
        error={state.fieldErrors?.password}
      />

      <Button type="submit" variant="primary" size="lg" fullWidth disabled={isPending}>
        {isPending ? "Creating Account..." : "Create Account"}
      </Button>

      <p className="text-center text-sm text-[#A3A3A3]">
        Already registered?{" "}
        <Link
          href="/account/login"
          className="font-heading uppercase tracking-[0.12em] text-white hover:text-[#C92828] underline underline-offset-4"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
