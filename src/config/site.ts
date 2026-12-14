export const BRAND = {
  name: "BELOKIRI®",
  tagline: "Melawan Seperlunya, Jualan Selamanya.",
  category: "Independent Streetwear",
  colors: {
    black: "#080808",
    red: "#C92828",
    white: "#FFFFFF",
  },
} as const;

export const MAIN_NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/shop" },
  { label: "COLLECTIONS", href: "/collections" },
  { label: "JOURNAL", href: "/journal" },
  { label: "LOOKBOOK", href: "/lookbook" },
  { label: "COMMUNITY", href: "/community" },
  { label: "ABOUT", href: "/about" },
] as const;

export const POLICY_LINKS = [
  { label: "Shipping Policy", href: "/policies/shipping" },
  { label: "Return Policy", href: "/policies/returns" },
  { label: "Privacy Policy", href: "/policies/privacy" },
  { label: "Terms & Conditions", href: "/policies/terms" },
] as const;

export const JOURNAL_CATEGORIES = [
  "Culture",
  "Art",
  "Music",
  "Street",
  "Opinion",
  "Stories",
  "Creative Ideas",
] as const;
