import { z } from "zod";

export const communitySubmissionSchema = z.object({
  submitterName: z.string().trim().min(2, "Your name is required.").max(100),
  contactInfo: z
    .string()
    .trim()
    .min(5, "Email or WhatsApp number is required.")
    .max(120),
  title: z.string().trim().min(3, "Submission title is required.").max(140),
  description: z
    .string()
    .trim()
    .min(10, "Please describe your artwork or collaboration idea.")
    .max(2000),
});

export const adminArticleSchema = z.object({
  categoryId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(3, "Title is required.").max(180),
  slug: z.string().trim().min(2, "Slug is required.").max(200),
  excerpt: z.string().trim().max(500).default(""),
  content: z.string().trim().min(10, "Article content is required."),
  coverImageUrl: z.string().trim().max(600).optional().or(z.literal("")),
  status: z.enum(["draft", "scheduled", "published"]),
  isFeatured: z.boolean().default(false),
  scheduledAt: z.string().trim().optional().or(z.literal("")),
  metaTitle: z.string().trim().max(160).optional().or(z.literal("")),
  metaDescription: z.string().trim().max(300).optional().or(z.literal("")),
});

export const adminLookbookSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(160),
  slug: z.string().trim().min(2, "Slug is required.").max(180),
  description: z.string().trim().max(2000).default(""),
  coverImageUrl: z.string().trim().max(600).optional().or(z.literal("")),
  collectionId: z.string().uuid().optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
});

export const adminModerationSchema = z.object({
  submissionId: z.string().uuid(),
  status: z.enum(["pending", "under_review", "approved", "rejected", "published"]),
  isSpotlight: z.boolean().default(false),
  moderatorNotes: z.string().trim().max(500).optional().or(z.literal("")),
});
