import type { Metadata } from "next";
import { SiteSettingEditorCard } from "@/components/admin/AdminSettingsAndRolesForms";
import { Badge } from "@/components/ui/Badge";
import { DEFAULT_PAYMENT_CONFIG } from "@/lib/payments";
import { DEFAULT_SHIPPING_CONFIG } from "@/lib/utils/shipping";
import { getAllSiteSettingsForAdmin } from "@/services/admin.service";
import { requireAdminRole } from "@/services/auth.service";

export const metadata: Metadata = {
  title: "Website Settings",
};

export default async function AdminSettingsPage() {
  await requireAdminRole(["SUPER_ADMIN"]);
  const settings = await getAllSiteSettingsForAdmin();

  const getOrDefault = (key: string, fallback: Record<string, unknown>) =>
    settings.get(key) ?? fallback;

  return (
    <div className="max-w-5xl flex flex-col gap-6">
      <div className="border-b border-[#2A2A2A] pb-5">
        <Badge variant="red" className="mb-2">
          SUPER_ADMIN ONLY
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl tracking-[0.05em] uppercase text-white">
          WEBSITE SETTINGS
        </h1>
      </div>

      <div className="grid gap-6">
        <SiteSettingEditorCard
          settingKey="brand"
          title="Brand, WhatsApp & Contact"
          description="Logo upload, brand tagline, official WhatsApp number, contact email, and Instagram link."
          assetField="logo_url"
          assetLabel="Upload Logo Image (Optional)"
          initialJson={getOrDefault("brand", {
            name: "BELOKIRI®",
            tagline: "Melawan Seperlunya, Jualan Selamanya.",
            logo_url: "",
            whatsapp_number: "",
            contact_email: "",
            instagram_url: "",
          })}
        />

        <SiteSettingEditorCard
          settingKey="hero"
          title="Homepage Hero Banner"
          description="Main campaign image, headline, subheadline, and primary CTA destination."
          assetField="image_url"
          assetLabel="Upload Hero Campaign Image (Optional)"
          initialJson={getOrDefault("hero", {
            headline: "MELAWAN SEPERLUNYA.",
            subheadline: "Independent Streetwear for Independent Minds.",
            cta_label: "SHOP NOW",
            cta_href: "/shop",
            image_url: "",
          })}
        />

        <SiteSettingEditorCard
          settingKey="featured_campaign"
          title="Homepage Featured Campaign"
          description="Campaign drop banner shown on the Homepage."
          assetField="image_url"
          assetLabel="Upload Campaign Banner Image (Optional)"
          initialJson={getOrDefault("featured_campaign", {
            eyebrow: "FEATURED CAMPAIGN // V1 DROP",
            title: "INDEPENDENT MINDS IN MONOCHROME",
            description:
              "Experimental graphics, heavyweight cotton, and stark red-black-white contrast engineered for the street.",
            cta_label: "VIEW LOOKBOOK",
            cta_href: "/lookbook",
            image_url: "",
          })}
        />

        <SiteSettingEditorCard
          settingKey="shipping_config"
          title="Shipping Rates & Couriers"
          description="Default flat rate, free shipping threshold, courier options, and province rate overrides."
          initialJson={getOrDefault(
            "shipping_config",
            DEFAULT_SHIPPING_CONFIG as unknown as Record<string, unknown>
          )}
        />

        <SiteSettingEditorCard
          settingKey="payment_config"
          title="Manual Bank Transfer & QRIS"
          description="Active payment provider, bank account numbers, QRIS image upload, and payment instructions."
          assetField="qris_image_url"
          assetLabel="Upload QRIS Image (Optional)"
          initialJson={getOrDefault(
            "payment_config",
            DEFAULT_PAYMENT_CONFIG as unknown as Record<string, unknown>
          )}
        />

        <SiteSettingEditorCard
          settingKey="seo"
          title="SEO Defaults"
          description="Default page title and meta description."
          initialJson={getOrDefault("seo", {
            default_title: "BELOKIRI® — Melawan Seperlunya, Jualan Selamanya.",
            default_description:
              "Official Website & E-Commerce BELOKIRI® Independent Dark Streetwear & Creative Culture Platform.",
          })}
        />
      </div>
    </div>
  );
}
