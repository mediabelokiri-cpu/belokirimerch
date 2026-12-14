import { Suspense, type ReactNode } from "react";
import { StoreFooter } from "@/components/layout/StoreFooter";
import { StoreHeader, StoreHeaderFallback } from "@/components/layout/StoreHeader";
import { BRAND } from "@/config/site";
import { getCurrentAuthContext } from "@/services/auth.service";
import { getCartSnapshot } from "@/services/cart.service";
import { getBrandSettings } from "@/services/public-storefront.service";

async function StoreChromeHeader() {
  const [brand, auth, cart] = await Promise.all([
    getBrandSettings(),
    getCurrentAuthContext(),
    getCartSnapshot(),
  ]);

  return (
    <StoreHeader
      brand={brand}
      cartCount={cart.itemCount}
      isAuthenticated={Boolean(auth)}
    />
  );
}

async function StoreChromeFooter() {
  const brand = await getBrandSettings();
  return <StoreFooter brand={brand} />;
}

const FALLBACK_BRAND = {
  name: BRAND.name,
  tagline: BRAND.tagline,
  logo_url: "",
  whatsapp_number: "",
  contact_email: "",
  instagram_url: "",
};

export default function StoreLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-white">
      <Suspense fallback={<StoreHeaderFallback brandName={BRAND.name} />}>
        <StoreChromeHeader />
      </Suspense>

      <main className="flex-1">{children}</main>

      <Suspense fallback={<StoreFooter brand={FALLBACK_BRAND} />}>
        <StoreChromeFooter />
      </Suspense>
    </div>
  );
}
