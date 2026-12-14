"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import {
  submitCommunityWorkAction,
  type CreativeActionState,
} from "@/app/actions/creative";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: CreativeActionState = {};

export function CommunitySubmissionForm() {
  const [state, formAction, isPending] = useActionState(
    submitCommunityWorkAction,
    initialState
  );

  return (
    <form
      action={formAction}
      className="border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8 flex flex-col gap-5"
      aria-label="Community creative submission form"
    >
      <div className="border-b border-[#2A2A2A] pb-4">
        <h2 className="font-display text-3xl tracking-[0.05em] uppercase text-white">
          OPEN SUBMISSION FORM
        </h2>
        <p className="mt-1 text-xs text-[#A3A3A3]">
          All submissions are reviewed by our editorial team before appearing publicly.
        </p>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 border border-[#C92828] bg-[#C92828]/15 p-3.5 text-sm text-white"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6B6B] mt-0.5" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {state.success ? (
        <div
          role="status"
          className="flex items-start gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3.5 text-sm text-white"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E] mt-0.5" aria-hidden="true" />
          <span>{state.success}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="sub-name"
          name="submitterName"
          label="Name / Collective"
          autoComplete="name"
          placeholder="Your name or collective"
          required
          error={state.fieldErrors?.submitterName}
        />

        <Input
          id="sub-contact"
          name="contactInfo"
          label="Email or WhatsApp"
          placeholder="email@example.com or 0812..."
          required
          error={state.fieldErrors?.contactInfo}
        />
      </div>

      <Input
        id="sub-title"
        name="title"
        label="Submission Title"
        placeholder="Title of your artwork or project"
        required
        error={state.fieldErrors?.title}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sub-description"
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Description <span className="text-[#C92828]">*</span>
        </label>
        <textarea
          id="sub-description"
          name="description"
          rows={4}
          required
          placeholder="Concept, medium, or collaboration proposal..."
          className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white placeholder:text-[#737373] focus:border-white"
        />
        {state.fieldErrors?.description ? (
          <p className="text-xs text-[#FF6B6B]">{state.fieldErrors.description}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="sub-artwork"
          className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
        >
          Artwork Upload (JPG / PNG / WEBP, max 5MB){" "}
          <span className="text-[#C92828]">*</span>
        </label>
        <input
          id="sub-artwork"
          name="artworkFile"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4] file:mr-3 file:border-0 file:bg-white file:px-3 file:py-1.5 file:font-heading file:text-xs file:font-bold file:uppercase file:text-[#080808]"
        />
        {state.fieldErrors?.artworkFile ? (
          <p className="text-xs text-[#FF6B6B]">{state.fieldErrors.artworkFile}</p>
        ) : null}
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={isPending}>
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{isPending ? "Submitting Work..." : "Submit to BELOKIRI®"}</span>
      </Button>
    </form>
  );
}
