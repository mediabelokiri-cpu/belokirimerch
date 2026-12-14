"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import {
  adminArticleSchema,
  adminLookbookSchema,
  adminModerationSchema,
  communitySubmissionSchema,
} from "@/lib/validations/creative";
import { logAdminActivity } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export interface CreativeActionState {
  ok?: boolean;
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
}

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

async function uploadCreativeAsset(
  bucket: "journal-images" | "lookbook-images" | "community-submissions",
  folder: string,
  file: File,
  isPublicBucket: boolean
): Promise<{ path?: string; publicUrl?: string; error?: string }> {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return { error: "Only JPG, PNG, or WEBP images are accepted." };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return { error: "Artwork/image size must be <= 5MB." };
  }

  const ext =
    file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    upsert: true,
  });

  if (error) {
    return { error: "Failed to upload file to storage." };
  }

  if (!isPublicBucket) {
    return { path };
  }

  const { data } = admin.storage.from(bucket).getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}

/* ==================== PUBLIC COMMUNITY SUBMISSION ==================== */

export async function submitCommunityWorkAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const parsed = communitySubmissionSchema.safeParse({
    submitterName: formData.get("submitterName"),
    contactInfo: formData.get("contactInfo"),
    title: formData.get("title"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0] ?? "form");
      if (!fieldErrors[k]) fieldErrors[k] = issue.message;
    }
    return {
      error: "Please fix the highlighted submission fields.",
      fieldErrors,
    };
  }

  const rl = checkRateLimit(
    `community:${parsed.data.contactInfo.toLowerCase()}`,
    5,
    300_000
  );
  if (!rl.allowed) {
    return {
      error: `Submission limit reached. Please retry in ${rl.retryAfterSec}s.`,
    };
  }

  const file = formData.get("artworkFile");
  if (!(file instanceof File) || file.size === 0) {
    return {
      error: "Please attach your artwork image (JPG, PNG, or WEBP).",
      fieldErrors: { artworkFile: "Artwork file is required." },
    };
  }

  const upload = await uploadCreativeAsset(
    "community-submissions",
    "pending",
    file,
    false
  );
  if (!upload.path) {
    return { error: upload.error ?? "Failed to store artwork." };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin.from("community_submissions").insert({
    submitter_name: parsed.data.submitterName,
    contact_info: parsed.data.contactInfo,
    title: parsed.data.title,
    description: parsed.data.description,
    artwork_path: upload.path,
    status: "pending",
    is_spotlight: false,
  });

  if (error) {
    return { error: "Could not save your submission. Please try again." };
  }

  return {
    ok: true,
    success:
      "Submission received! Our editorial team will review your work before publication.",
  };
}

/* ==================== ADMIN / EDITOR JOURNAL ==================== */

export async function createArticleAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  const parsed = adminArticleSchema.safeParse({
    categoryId: formData.get("categoryId"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImageUrl: formData.get("coverImageUrl"),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "on",
    scheduledAt: formData.get("scheduledAt"),
    metaTitle: formData.get("metaTitle"),
    metaDescription: formData.get("metaDescription"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid article data." };
  }

  let coverUrl = parsed.data.coverImageUrl || null;
  const coverFile = formData.get("coverFile");
  if (coverFile instanceof File && coverFile.size > 0) {
    const upload = await uploadCreativeAsset("journal-images", "covers", coverFile, true);
    if (!upload.publicUrl) return { error: upload.error ?? "Cover upload failed." };
    coverUrl = upload.publicUrl;
  }

  const nowIso = new Date().toISOString();
  const publishedAt = parsed.data.status === "published" ? nowIso : null;
  const scheduledAt =
    parsed.data.status === "scheduled" && parsed.data.scheduledAt
      ? new Date(parsed.data.scheduledAt).toISOString()
      : null;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("articles")
    .insert({
      category_id: parsed.data.categoryId || null,
      author_id: ctx.userId,
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      cover_image_url: coverUrl,
      status: parsed.data.status,
      is_featured: parsed.data.isFeatured,
      published_at: publishedAt,
      scheduled_at: scheduledAt,
      meta_title: parsed.data.metaTitle || null,
      meta_description: parsed.data.metaDescription || null,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Failed to create article." };
  }

  await logAdminActivity(ctx.userId, "article.create", "article", data.id, {
    status: parsed.data.status,
  });

  revalidatePath("/admin/content/journal");
  revalidatePath("/journal");
  revalidatePath("/");
  redirect(`/admin/content/journal/${data.id}`);
}

export async function updateArticleAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const articleId = String(formData.get("articleId") ?? "");
  if (!articleId) return { error: "Missing article ID." };

  const parsed = adminArticleSchema.safeParse({
    categoryId: formData.get("categoryId"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    coverImageUrl: formData.get("coverImageUrl"),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "on",
    scheduledAt: formData.get("scheduledAt"),
    metaTitle: formData.get("metaTitle"),
    metaDescription: formData.get("metaDescription"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid article data." };
  }

  let coverUrl = parsed.data.coverImageUrl || null;
  const coverFile = formData.get("coverFile");
  if (coverFile instanceof File && coverFile.size > 0) {
    const upload = await uploadCreativeAsset("journal-images", "covers", coverFile, true);
    if (!upload.publicUrl) return { error: upload.error ?? "Cover upload failed." };
    coverUrl = upload.publicUrl;
  }

  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin
    .from("articles")
    .select("published_at")
    .eq("id", articleId)
    .maybeSingle();

  const publishedAt =
    parsed.data.status === "published"
      ? existing?.published_at ?? new Date().toISOString()
      : null;
  const scheduledAt =
    parsed.data.status === "scheduled" && parsed.data.scheduledAt
      ? new Date(parsed.data.scheduledAt).toISOString()
      : null;

  const { error } = await admin
    .from("articles")
    .update({
      category_id: parsed.data.categoryId || null,
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      cover_image_url: coverUrl,
      status: parsed.data.status,
      is_featured: parsed.data.isFeatured,
      published_at: publishedAt,
      scheduled_at: scheduledAt,
      meta_title: parsed.data.metaTitle || null,
      meta_description: parsed.data.metaDescription || null,
    })
    .eq("id", articleId);

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "article.update", "article", articleId, {
    status: parsed.data.status,
  });

  revalidatePath(`/admin/content/journal/${articleId}`);
  revalidatePath("/admin/content/journal");
  revalidatePath("/journal");
  revalidatePath(`/journal/${parsed.data.slug}`);
  revalidatePath("/");
  return { ok: true, success: "Article saved." };
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const articleId = String(formData.get("articleId") ?? "");
  if (!articleId) return;

  const admin = createSupabaseAdminClient();
  await admin.from("articles").delete().eq("id", articleId);
  await logAdminActivity(ctx.userId, "article.delete", "article", articleId);

  revalidatePath("/admin/content/journal");
  revalidatePath("/journal");
  revalidatePath("/");
  redirect("/admin/content/journal");
}

/* ==================== ADMIN / EDITOR LOOKBOOK ==================== */

export async function createLookbookAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  const parsed = adminLookbookSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    coverImageUrl: formData.get("coverImageUrl"),
    collectionId: formData.get("collectionId"),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lookbook data." };
  }

  let coverUrl = parsed.data.coverImageUrl || null;
  const coverFile = formData.get("coverFile");
  if (coverFile instanceof File && coverFile.size > 0) {
    const upload = await uploadCreativeAsset("lookbook-images", "covers", coverFile, true);
    if (!upload.publicUrl) return { error: upload.error ?? "Cover upload failed." };
    coverUrl = upload.publicUrl;
  }

  const relatedProductIds = formData
    .getAll("relatedProductIds")
    .map((v) => String(v))
    .filter(Boolean);

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("lookbooks")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      cover_image_url: coverUrl,
      collection_id: parsed.data.collectionId || null,
      related_product_ids: relatedProductIds,
      is_published: parsed.data.isPublished,
      published_at: parsed.data.isPublished ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Failed to create lookbook." };

  await logAdminActivity(ctx.userId, "lookbook.create", "lookbook", data.id);
  revalidatePath("/admin/content/lookbooks");
  revalidatePath("/lookbook");
  redirect(`/admin/content/lookbooks/${data.id}`);
}

export async function updateLookbookAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const lookbookId = String(formData.get("lookbookId") ?? "");
  if (!lookbookId) return { error: "Missing lookbook ID." };

  const parsed = adminLookbookSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    coverImageUrl: formData.get("coverImageUrl"),
    collectionId: formData.get("collectionId"),
    isPublished: formData.get("isPublished") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid lookbook data." };
  }

  let coverUrl = parsed.data.coverImageUrl || null;
  const coverFile = formData.get("coverFile");
  if (coverFile instanceof File && coverFile.size > 0) {
    const upload = await uploadCreativeAsset("lookbook-images", "covers", coverFile, true);
    if (!upload.publicUrl) return { error: upload.error ?? "Cover upload failed." };
    coverUrl = upload.publicUrl;
  }

  const relatedProductIds = formData
    .getAll("relatedProductIds")
    .map((v) => String(v))
    .filter(Boolean);

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("lookbooks")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      cover_image_url: coverUrl,
      collection_id: parsed.data.collectionId || null,
      related_product_ids: relatedProductIds,
      is_published: parsed.data.isPublished,
      published_at: parsed.data.isPublished ? new Date().toISOString() : null,
    })
    .eq("id", lookbookId);

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "lookbook.update", "lookbook", lookbookId);
  revalidatePath(`/admin/content/lookbooks/${lookbookId}`);
  revalidatePath("/admin/content/lookbooks");
  revalidatePath("/lookbook");
  revalidatePath(`/lookbook/${parsed.data.slug}`);
  return { ok: true, success: "Lookbook saved." };
}

export async function addLookbookGalleryImageAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);
  const lookbookId = String(formData.get("lookbookId") ?? "");
  const file = formData.get("galleryFile");

  if (!lookbookId || !(file instanceof File) || file.size === 0) {
    return { error: "Select an editorial image to add." };
  }

  const upload = await uploadCreativeAsset(
    "lookbook-images",
    `gallery/${lookbookId}`,
    file,
    true
  );
  if (!upload.publicUrl) return { error: upload.error ?? "Upload failed." };

  const admin = createSupabaseAdminClient();
  const { data: current } = await admin
    .from("lookbooks")
    .select("gallery_images")
    .eq("id", lookbookId)
    .single();

  const nextGallery = [
    ...(Array.isArray(current?.gallery_images)
      ? (current.gallery_images as string[])
      : []),
    upload.publicUrl,
  ];

  const { error } = await admin
    .from("lookbooks")
    .update({ gallery_images: nextGallery })
    .eq("id", lookbookId);

  if (error) return { error: error.message };

  await logAdminActivity(ctx.userId, "lookbook_gallery.add", "lookbook", lookbookId);
  revalidatePath(`/admin/content/lookbooks/${lookbookId}`);
  revalidatePath("/lookbook");
  return { ok: true, success: "Editorial image added to lookbook gallery." };
}

/* ==================== ADMIN / EDITOR COMMUNITY MODERATION ==================== */

export async function moderateSubmissionAction(
  _prev: CreativeActionState,
  formData: FormData
): Promise<CreativeActionState> {
  const ctx = await requireAdminRole(["SUPER_ADMIN", "ADMIN", "EDITOR"]);

  const parsed = adminModerationSchema.safeParse({
    submissionId: formData.get("submissionId"),
    status: formData.get("status"),
    isSpotlight: formData.get("isSpotlight") === "on",
    moderatorNotes: formData.get("moderatorNotes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid moderation input." };
  }

  const admin = createSupabaseAdminClient();
  const { data: submission } = await admin
    .from("community_submissions")
    .select("*")
    .eq("id", parsed.data.submissionId)
    .single();

  if (!submission) return { error: "Submission not found." };

  let publicArtworkUrl: string | null = submission.public_artwork_url;

  // When publishing approved work, copy private submission to public showcase bucket
  if (
    parsed.data.status === "published" &&
    !publicArtworkUrl &&
    submission.artwork_path
  ) {
    const { data: downloaded } = await admin.storage
      .from("community-submissions")
      .download(submission.artwork_path);

    if (downloaded) {
      const publicPath = `community/${submission.id}-${Date.now()}.jpg`;
      const buffer = Buffer.from(await downloaded.arrayBuffer());
      const { error: copyErr } = await admin.storage
        .from("journal-images")
        .upload(publicPath, buffer, {
          contentType: downloaded.type || "image/jpeg",
          upsert: true,
        });
      if (!copyErr) {
        const { data: pubUrl } = admin.storage
          .from("journal-images")
          .getPublicUrl(publicPath);
        publicArtworkUrl = pubUrl.publicUrl;
      }
    }
  }

  const { error } = await admin
    .from("community_submissions")
    .update({
      status: parsed.data.status,
      is_spotlight: parsed.data.isSpotlight,
      moderator_notes: parsed.data.moderatorNotes || null,
      moderated_by: ctx.userId,
      public_artwork_url: publicArtworkUrl,
      published_at:
        parsed.data.status === "published"
          ? submission.published_at ?? new Date().toISOString()
          : null,
    })
    .eq("id", parsed.data.submissionId);

  if (error) return { error: error.message };

  await logAdminActivity(
    ctx.userId,
    "community.moderate",
    "community_submission",
    parsed.data.submissionId,
    { status: parsed.data.status, isSpotlight: parsed.data.isSpotlight }
  );

  revalidatePath("/admin/content/community");
  revalidatePath("/community");
  revalidatePath("/");
  return { ok: true, success: `Submission updated to ${parsed.data.status}.` };
}
