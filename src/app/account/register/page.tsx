import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register an optional BELOKIRI® customer account.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="CREATE ACCOUNT"
      subtitle="Guest checkout is always open. Create an account to sync orders and wishlist."
    >
      <RegisterForm />
    </AuthShell>
  );
}
