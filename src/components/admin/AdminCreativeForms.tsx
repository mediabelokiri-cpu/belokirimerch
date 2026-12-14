"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Trash2, Upload } from "lucide-react";
import {
  addLookbookGalleryImageAction,
  createArticleAction,
  createLookbookAction,
  deleteArticleAction,
  moderateSubmissionAction,
  updateArticleAction,
  updateLookbookAction,
  type CreativeActionState,
} from "@/app/actions/creative";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type {
  Article,
  ArticleCategory,
  Collection,
  CommunitySubmission,
  Lookbook,
  Product,
} from "@/types/database";

const initialState: CreativeActionState = {};

function StatusAlert({ state }: { state: CreativeActionState }) {
  if (state.error) {
    return (
      <div role="alert" className="flex items-center gap-2 border border-[#C92828] bg-[#C92828]/15 p-3 text-xs text-white">
        <AlertCircle className="h-4 w-4 text-[#FF6B6B]" aria-hidden="true" />
        <span>{state.error}</span>
      </div>
    );
  }
  if (state.success) {
    return (
      <div role="status" className="flex items-center gap-2 border border-[#22C55E] bg-[#22C55E]/10 p-3 text-xs text-white">
        <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
        <span>{state.success}</span>
      </div>
    );
  }
  return null;
}

export function ArticleEditorForm({
  article,
  categories,
}: {
  article?: Article;
  categories: ArticleCategory[];
}) {
  const actionFn = article ? updateArticleAction : createArticleAction;
  const [state, formAction, isPending] = useActionState(actionFn, initialState);

  const scheduledInputDefault = article?.scheduled_at
    ? article.scheduled_at.slice(0, 16)
    : "";

  return (
    <div className="flex flex-col gap-4">
      <form
        action={formAction}
        className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-5"
      >
        {article ? <input type="hidden" name="articleId" value={article.id} /> : null}
        <input
          type="hidden"
          name="coverImageUrl"
          value={article?.cover_image_url ?? ""}
        />

        <StatusAlert state={state} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="art-title"
            name="title"
            label="Article Title"
            defaultValue={article?.title ?? ""}
            required
          />
          <Input
            id="art-slug"
            name="slug"
            label="URL Slug"
            defaultValue={article?.slug ?? ""}
            placeholder="street-culture-jakarta"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="art-category"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Category
            </label>
            <select
              id="art-category"
              name="categoryId"
              defaultValue={article?.category_id ?? ""}
              className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="art-status"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Publication Status
            </label>
            <select
              id="art-status"
              name="status"
              defaultValue={article?.status ?? "draft"}
              className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published (Public)</option>
            </select>
          </div>

          <Input
            id="art-scheduled"
            name="scheduledAt"
            label="Scheduled Date/Time (Optional)"
            type="datetime-local"
            defaultValue={scheduledInputDefault}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="art-cover"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Cover Image (JPG / PNG / WEBP, max 5MB)
          </label>
          <input
            id="art-cover"
            name="coverFile"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="art-excerpt"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Excerpt
          </label>
          <textarea
            id="art-excerpt"
            name="excerpt"
            rows={2}
            defaultValue={article?.excerpt ?? ""}
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="art-content"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Article Content <span className="text-[#C92828]">*</span>
          </label>
          <textarea
            id="art-content"
            name="content"
            rows={10}
            required
            defaultValue={article?.content ?? ""}
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
          <input
            type="checkbox"
            name="isFeatured"
            defaultChecked={article?.is_featured ?? false}
            className="h-4 w-4 accent-[#C92828]"
          />
          <span>Feature this article at the top of Journal</span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="art-meta-title"
            name="metaTitle"
            label="SEO Meta Title"
            defaultValue={article?.meta_title ?? ""}
          />
          <Input
            id="art-meta-desc"
            name="metaDescription"
            label="SEO Meta Description"
            defaultValue={article?.meta_description ?? ""}
          />
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          {isPending ? "Saving..." : article ? "Update Article" : "Save Article"}
        </Button>
      </form>

      {article ? (
        <form action={deleteArticleAction} className="self-end">
          <input type="hidden" name="articleId" value={article.id} />
          <Button type="submit" variant="outline" size="sm">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete Article</span>
          </Button>
        </form>
      ) : null}
    </div>
  );
}

export function LookbookEditorForm({
  lookbook,
  collections,
  products,
}: {
  lookbook?: Lookbook;
  collections: Collection[];
  products: Array<Pick<Product, "id" | "name" | "status">>;
}) {
  const actionFn = lookbook ? updateLookbookAction : createLookbookAction;
  const [state, formAction, isPending] = useActionState(actionFn, initialState);
  const [galState, galAction, isGalPending] = useActionState(
    addLookbookGalleryImageAction,
    initialState
  );

  const selectedProdIds = new Set(lookbook?.related_product_ids ?? []);
  const gallery = Array.isArray(lookbook?.gallery_images)
    ? lookbook.gallery_images
    : [];

  return (
    <div className="flex flex-col gap-6">
      <form
        action={formAction}
        className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-5"
      >
        {lookbook ? <input type="hidden" name="lookbookId" value={lookbook.id} /> : null}
        <input
          type="hidden"
          name="coverImageUrl"
          value={lookbook?.cover_image_url ?? ""}
        />

        <StatusAlert state={state} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="lb-title"
            name="title"
            label="Campaign Title"
            defaultValue={lookbook?.title ?? ""}
            required
          />
          <Input
            id="lb-slug"
            name="slug"
            label="URL Slug"
            defaultValue={lookbook?.slug ?? ""}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="lb-collection"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Linked Collection
            </label>
            <select
              id="lb-collection"
              name="collectionId"
              defaultValue={lookbook?.collection_id ?? ""}
              className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
            >
              <option value="">None</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="lb-cover"
              className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
            >
              Cover Campaign Image
            </label>
            <input
              id="lb-cover"
              name="coverFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4]"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="lb-description"
            className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white"
          >
            Campaign Description
          </label>
          <textarea
            id="lb-description"
            name="description"
            rows={4}
            defaultValue={lookbook?.description ?? ""}
            className="border border-[#2A2A2A] bg-[#080808] px-3.5 py-3 text-base text-white"
          />
        </div>

        {products.length > 0 ? (
          <fieldset className="border border-[#2A2A2A] bg-[#080808] p-4">
            <legend className="px-2 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#A3A3A3]">
              Related Products
            </legend>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 pt-1">
              {products.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-xs text-white cursor-pointer">
                  <input
                    type="checkbox"
                    name="relatedProductIds"
                    value={p.id}
                    defaultChecked={selectedProdIds.has(p.id)}
                    className="h-4 w-4 accent-[#C92828]"
                  />
                  <span className="truncate">{p.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) : null}

        <label className="flex items-center gap-2 text-sm text-white cursor-pointer">
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked={lookbook?.is_published ?? false}
            className="h-4 w-4 accent-[#C92828]"
          />
          <span>Publish Lookbook publicly</span>
        </label>

        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          {isPending ? "Saving..." : lookbook ? "Update Lookbook" : "Create Lookbook"}
        </Button>
      </form>

      {lookbook ? (
        <section className="border border-[#2A2A2A] bg-[#121212] p-6 flex flex-col gap-4">
          <h2 className="font-display text-2xl tracking-[0.06em] uppercase text-white">
            EDITORIAL GALLERY ({gallery.length})
          </h2>

          {gallery.length > 0 ? (
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
              {gallery.map((url, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${url}-${idx}`}
                  src={url}
                  alt={`Gallery ${idx + 1}`}
                  className="aspect-[3/4] w-full object-cover border border-[#2A2A2A]"
                />
              ))}
            </div>
          ) : null}

          <form action={galAction} className="flex flex-col gap-3 border-t border-[#2A2A2A] pt-4">
            <input type="hidden" name="lookbookId" value={lookbook.id} />
            <StatusAlert state={galState} />
            <input
              type="file"
              name="galleryFile"
              accept="image/jpeg,image/png,image/webp"
              required
              className="border border-[#2A2A2A] bg-[#080808] p-2.5 text-sm text-[#D4D4D4]"
            />
            <Button type="submit" variant="secondary" size="sm" disabled={isGalPending}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{isGalPending ? "Uploading..." : "Add Editorial Image"}</span>
            </Button>
          </form>
        </section>
      ) : null}
    </div>
  );
}

export function CommunityModerationCard({
  submission,
}: {
  submission: CommunitySubmission & { previewSignedUrl: string | null };
}) {
  const [state, formAction, isPending] = useActionState(
    moderateSubmissionAction,
    initialState
  );

  return (
    <div className="border border-[#2A2A2A] bg-[#121212] p-5 grid gap-5 md:grid-cols-12 items-start">
      <div className="md:col-span-4 border border-[#2A2A2A] bg-[#080808]">
        {submission.previewSignedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={submission.previewSignedUrl}
            alt={submission.title}
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="aspect-[4/3] flex items-center justify-center text-xs text-[#737373]">
            NO PREVIEW
          </div>
        )}
      </div>

      <form action={formAction} className="md:col-span-8 flex flex-col gap-4">
        <input type="hidden" name="submissionId" value={submission.id} />

        <div>
          <p className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#C92828]">
            {submission.submitter_name} ({submission.contact_info})
          </p>
          <h3 className="mt-1 font-display text-2xl tracking-[0.04em] uppercase text-white">
            {submission.title}
          </h3>
          <p className="mt-1.5 text-sm text-[#D4D4D4]">{submission.description}</p>
        </div>

        <StatusAlert state={state} />

        <div className="grid gap-3 sm:grid-cols-2 items-end">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`mod-status-${submission.id}`}
              className="font-heading text-xs uppercase tracking-[0.14em] text-[#A3A3A3]"
            >
              Moderation Status
            </label>
            <select
              id={`mod-status-${submission.id}`}
              name="status"
              defaultValue={submission.status}
              className="border border-[#2A2A2A] bg-[#080808] px-3 py-2.5 text-sm text-white"
            >
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="published">Published (Public)</option>
            </select>
          </div>

          <label className="flex min-h-[44px] items-center gap-2 border border-[#2A2A2A] bg-[#080808] px-3 text-sm text-white cursor-pointer">
            <input
              type="checkbox"
              name="isSpotlight"
              defaultChecked={submission.is_spotlight}
              className="h-4 w-4 accent-[#C92828]"
            />
            <span>Homepage Spotlight</span>
          </label>
        </div>

        <Input
          id={`mod-notes-${submission.id}`}
          name="moderatorNotes"
          label="Moderator Notes (Internal)"
          defaultValue={submission.moderator_notes ?? ""}
          placeholder="Review feedback"
        />

        <Button type="submit" variant="primary" size="sm" disabled={isPending}>
          {isPending ? "Saving..." : "Save Moderation"}
        </Button>
      </form>
    </div>
  );
}
