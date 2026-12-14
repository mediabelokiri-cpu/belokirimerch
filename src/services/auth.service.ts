import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminRoleType, Profile } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  profile: Profile | null;
  role: AdminRoleType | null;
}

export async function getCurrentAuthContext(): Promise<AuthContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const [{ data: profile }, { data: adminRole }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("admin_roles").select("role").eq("user_id", user.id).maybeSingle(),
  ]);

  return {
    userId: user.id,
    email: user.email ?? "",
    profile: (profile as Profile | null) ?? null,
    role: (adminRole?.role as AdminRoleType | undefined) ?? null,
  };
}

export async function requireAuthenticatedUser(redirectTo = "/account/login"): Promise<AuthContext> {
  const ctx = await getCurrentAuthContext();
  if (!ctx) {
    redirect(redirectTo);
  }
  return ctx;
}

export async function requireAdminRole(
  allowedRoles: AdminRoleType[] = ["SUPER_ADMIN", "ADMIN", "EDITOR"]
): Promise<AuthContext> {
  const ctx = await requireAuthenticatedUser("/account/login?next=/admin");
  if (!ctx.role || !allowedRoles.includes(ctx.role)) {
    redirect("/");
  }
  return ctx;
}
