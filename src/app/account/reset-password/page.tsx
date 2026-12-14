import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Recover access to your BELOKIRI® account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="RESET PASSWORD"
      subtitle="Enter your email to receive a secure recovery link."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
