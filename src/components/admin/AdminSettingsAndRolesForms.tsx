"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import {
  assignAdminRoleAction,
  revokeAdminRoleAction,
  updateSiteSettingAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { AdminRoleType } from "@/types/database";

const initialState: AdminActionState = {};

export function SiteSettingEditorCard({
  settingKey,
  title,
  description,
  initialJson,
  assetField,
  assetLabel,
}: {
  settingKey: string;
  title: string;
  description: string;
  initialJson: Record<string, unknown>;
  assetField?: string;
  assetLabel?: string;
}) {
  const [state, formAction, isPending] = useActionState(
    updateSiteSettingAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-4"
    >
      <input type="hidden" name="settingKey" value={settingKey} />
      {assetField ? (
        <input type="hidden" name="assetTargetField" value={assetField} />
      ) : null}

      <div className="border-b border-[#2A2A2A] pb-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
            {title}
          </h2>
          <Badge variant="outline">{settingKey}</Badge>
        </div>
        <p className="mt-1 text-xs text-[#A3A3A3]">{description}</p>
      </div>

      {state.error ? (
        <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
          <AlertCircle className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}
      {state.success ? (
        <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
          <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      {assetField ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`asset-${settingKey}`}
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            {assetLabel ?? "Upload Image Asset (Optional — updates URL automatically)"}
          </label>
          <input
            id={`asset-${settingKey}`}
            name="assetFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4]"
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={`json-${settingKey}`}
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Configuration JSON
        </label>
        <textarea
          id={`json-${settingKey}`}
          name="jsonValue"
          rows={7}
          defaultValue={JSON.stringify(initialJson, null, 2)}
          spellCheck={false}
          className="border border-[#2A2A2A] bg-[#080808] p-3 font-mono text-xs text-white"
        />
      </div>

      <Button type="submit" variant="primary" size="sm" disabled={isPending}>
        {isPending ? "Saving..." : `Save ${title}`}
      </Button>
    </form>
  );
}

export function AdminRoleManager({
  roles,
  currentUserId,
}: {
  roles: Array<{
    id: string;
    user_id: string;
    role: AdminRoleType;
    created_at: string;
    profiles?: { email: string; full_name: string } | null;
  }>;
  currentUserId: string;
}) {
  const [state, formAction, isPending] = useActionState(
    assignAdminRoleAction,
    initialState
  );

  return (
    <div className="flex flex-col gap-6">
      <section className="border border-[#2A2A2A] bg-[#121212] p-6">
        <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
          ASSIGN ADMIN ROLE
        </h2>

        <form action={formAction} className="grid gap-4 sm:grid-cols-3 items-end">
          <div className="sm:col-span-3">
            {state.error ? (
              <div role="alert" className="border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
                {state.error}
              </div>
            ) : null}
            {state.success ? (
              <div role="status" className="border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
                {state.success}
              </div>
            ) : null}
          </div>

          <Input
            id="role-user-email"
            name="email"
            label="Registered User Email"
            type="email"
            placeholder="staff@belokiri.com"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="role-select"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Role
            </label>
            <select
              id="role-select"
              name="role"
              defaultValue="ADMIN"
              className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
            >
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="EDITOR">EDITOR</option>
            </select>
          </div>

          <Button type="submit" variant="primary" disabled={isPending}>
            {isPending ? "Assigning..." : "Assign Role"}
          </Button>
        </form>
      </section>

      <section className="border border-[#2A2A2A] bg-[#121212] p-6">
        <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-4">
          ACTIVE STAFF ROLES ({roles.length})
        </h2>

        <ul className="divide-y divide-[#1F1F1F]">
          {roles.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-white">
                  {r.profiles?.full_name || r.profiles?.email || r.user_id}
                </p>
                <p className="text-xs text-[#A3A3A3]">{r.profiles?.email}</p>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={r.role === "SUPER_ADMIN" ? "red" : "outline"}>
                  {r.role}
                </Badge>
                {r.user_id !== currentUserId ? (
                  <form action={revokeAdminRoleAction}>
                    <input type="hidden" name="roleId" value={r.id} />
                    <button
                      type="submit"
                      aria-label={`Revoke role for ${r.profiles?.email ?? r.user_id}`}
                      className="text-[#A3A3A3] hover:text-[#C92828] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <span className="text-xs text-[#A3A3A3]">(You)</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
