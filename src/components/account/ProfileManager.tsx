"use client";

import { useActionState, useTransition } from "react";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import {
  deleteAddressAction,
  saveAddressAction,
  updateProfileAction,
  type ActionFeedback,
} from "@/app/actions/commerce";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { INDONESIA_PROVINCES } from "@/lib/utils/shipping";
import type { Profile, UserAddress } from "@/types/database";

const initialState: ActionFeedback = {};

export function ProfileManager({
  email,
  profile,
  addresses,
}: {
  email: string;
  profile: Profile | null;
  addresses: UserAddress[];
}) {
  const [profileState, profileAction, isProfilePending] = useActionState(
    updateProfileAction,
    initialState
  );
  const [addrState, addrAction, isAddrPending] = useActionState(
    saveAddressAction,
    initialState
  );
  const [isDeleting, startDelete] = useTransition();

  return (
    <div className="grid gap-8 lg:grid-cols-12 items-start">
      {/* Profile Details */}
      <section className="lg:col-span-5 border border-[#2A2A2A] bg-[#121212] p-6">
        <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-5">
          PROFILE DETAILS
        </h2>

        <form action={profileAction} className="flex flex-col gap-4">
          {profileState.error ? (
            <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
              <AlertCircle className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
              <span>{profileState.error}</span>
            </div>
          ) : null}
          {profileState.success ? (
            <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
              <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              <span>{profileState.success}</span>
            </div>
          ) : null}

          <Input
            id="profile-email"
            label="Email"
            type="email"
            value={email}
            disabled
          />

          <Input
            id="profile-fullname"
            name="fullName"
            label="Full Name"
            type="text"
            autoComplete="name"
            defaultValue={profile?.full_name ?? ""}
            required
            error={profileState.fieldErrors?.fullName}
          />

          <Input
            id="profile-phone"
            name="phone"
            label="WhatsApp / Phone"
            type="tel"
            autoComplete="tel"
            defaultValue={profile?.phone ?? ""}
            error={profileState.fieldErrors?.phone}
          />

          <Button type="submit" variant="primary" disabled={isProfilePending}>
            {isProfilePending ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </section>

      {/* Saved Addresses */}
      <section className="lg:col-span-7 flex flex-col gap-6">
        <div className="border border-[#2A2A2A] bg-[#121212] p-6">
          <h2 className="font-display text-3xl tracking-[0.06em] uppercase text-white border-b border-[#2A2A2A] pb-3 mb-5">
            SAVED ADDRESSES
          </h2>

          {addresses.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-[#2A2A2A] bg-[#080808] p-4 flex flex-col justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading font-bold uppercase tracking-[0.14em] text-[#C92828]">
                        {addr.label}
                      </span>
                      {addr.is_default ? (
                        <span className="bg-white px-1.5 py-0.5 font-heading text-[10px] font-bold uppercase text-[#080808]">
                          DEFAULT
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 font-semibold text-white">
                      {addr.recipient_name}
                    </p>
                    <p className="text-[#A3A3A3]">{addr.whatsapp_number}</p>
                    <p className="mt-1 text-[#D4D4D4]">
                      {addr.full_address}, {addr.district}, {addr.city},{" "}
                      {addr.province} {addr.postal_code}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => startDelete(() => deleteAddressAction(addr.id))}
                    className="inline-flex items-center gap-1 self-start text-[#A3A3A3] hover:text-[#C92828] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mb-6 text-sm text-[#A3A3A3]">
              No saved addresses yet. Add one below to speed up checkout.
            </p>
          )}

          <h3 className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#A3A3A3] border-t border-[#2A2A2A] pt-5 mb-4">
            ADD NEW ADDRESS
          </h3>

          <form action={addrAction} className="grid gap-4">
            {addrState.error ? (
              <div role="alert" className="border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
                {addrState.error}
              </div>
            ) : null}
            {addrState.success ? (
              <div role="status" className="border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
                {addrState.success}
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="addr-label"
                name="label"
                label="Address Label"
                defaultValue="Home"
                required
                error={addrState.fieldErrors?.label}
              />
              <Input
                id="addr-recipient"
                name="recipientName"
                label="Recipient Name"
                autoComplete="name"
                required
                error={addrState.fieldErrors?.recipientName}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="addr-wa"
                name="whatsappNumber"
                label="WhatsApp Number"
                type="tel"
                autoComplete="tel"
                required
                error={addrState.fieldErrors?.whatsappNumber}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="addr-province"
                  className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
                >
                  Province <span className="text-[#C92828]">*</span>
                </label>
                <select
                  id="addr-province"
                  name="province"
                  autoComplete="address-level1"
                  required
                  className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
                >
                  {INDONESIA_PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                id="addr-city"
                name="city"
                label="City / Regency"
                autoComplete="address-level2"
                required
                error={addrState.fieldErrors?.city}
              />
              <Input
                id="addr-district"
                name="district"
                label="District"
                required
                error={addrState.fieldErrors?.district}
              />
              <Input
                id="addr-postal"
                name="postalCode"
                label="Postal Code"
                inputMode="numeric"
                autoComplete="postal-code"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="addr-full"
                className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
              >
                Full Address <span className="text-[#C92828]">*</span>
              </label>
              <textarea
                id="addr-full"
                name="fullAddress"
                autoComplete="street-address"
                rows={2}
                required
                className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#D4D4D4] cursor-pointer">
              <input
                type="checkbox"
                name="isDefault"
                className="h-4 w-4 accent-[#C92828]"
              />
              <span>Set as default shipping address</span>
            </label>

            <Button type="submit" variant="secondary" disabled={isAddrPending}>
              {isAddrPending ? "Saving Address..." : "Save Address"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
