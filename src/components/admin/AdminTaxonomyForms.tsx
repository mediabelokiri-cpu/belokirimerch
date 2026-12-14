"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  createCategoryAction,
  createCollectionAction,
  createPromotionAction,
  type AdminActionState,
} from "@/app/actions/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: AdminActionState = {};

function StatusAlert({ state }: { state: AdminActionState }) {
  if (state.error) {
    return (
      <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B]" aria-hidden="true" />
        <span>{state.error}</span>
      </div>
    );
  }
  if (state.success) {
    return (
      <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" aria-hidden="true" />
        <span>{state.success}</span>
      </div>
    );
  }
  return null;
}

export function CreateCategoryForm() {
  const [state, formAction, isPending] = useActionState(
    createCategoryAction,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-3 border-t border-[#2A2A2A] pt-4">
      <StatusAlert state={state} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Input id="cat-name" name="name" label="Category Name" placeholder="Tees" required />
        <Input id="cat-slug" name="slug" label="Slug" placeholder="tees" required />
        <Input id="cat-sort" name="sortOrder" label="Sort Order" type="number" defaultValue={0} />
      </div>
      <Button type="submit" variant="primary" size="sm" disabled={isPending}>
        {isPending ? "Adding..." : "Add Category"}
      </Button>
    </form>
  );
}

export function CreateCollectionForm() {
  const [state, formAction, isPending] = useActionState(
    createCollectionAction,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-3 border-t border-[#2A2A2A] pt-4">
      <StatusAlert state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input id="col-title" name="title" label="Collection Title" placeholder="DROP 01 // RESIST" required />
        <Input id="col-slug" name="slug" label="Slug" placeholder="drop-01-resist" required />
      </div>
      <Input id="col-desc" name="description" label="Description" placeholder="Collection editorial brief" />
      <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
        <input type="checkbox" name="isFeatured" className="h-4 w-4 accent-[#C92828]" />
        <span>Featured Collection on Homepage</span>
      </label>
      <Button type="submit" variant="primary" size="sm" disabled={isPending}>
        {isPending ? "Adding..." : "Add Collection"}
      </Button>
    </form>
  );
}

export function CreatePromotionForm() {
  const [state, formAction, isPending] = useActionState(
    createPromotionAction,
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col gap-3 border-t border-[#2A2A2A] pt-4">
      <StatusAlert state={state} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input id="promo-name" name="name" label="Promo Name" placeholder="Launch Discount" required />
        <Input id="promo-code" name="code" label="Voucher Code" placeholder="RESIST10" required />
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="promo-type"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Discount Type
          </label>
          <select
            id="promo-type"
            name="discountType"
            className="border border-[#2A2A2A] bg-[#080808] px-3 py-3 text-base text-white"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (IDR)</option>
          </select>
        </div>
        <Input id="promo-value" name="discountValue" label="Value" type="number" min={0} required />
      </div>
      <Input id="promo-min" name="minPurchase" label="Min Purchase (IDR)" type="number" min={0} defaultValue={0} />
      <Button type="submit" variant="primary" size="sm" disabled={isPending}>
        {isPending ? "Adding..." : "Add Promotion Code"}
      </Button>
    </form>
  );
}
