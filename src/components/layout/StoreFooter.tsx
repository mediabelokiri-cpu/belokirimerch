import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { MAIN_NAV_ITEMS, POLICY_LINKS } from "@/config/site";
import type { BrandSettings } from "@/services/public-storefront.service";

interface StoreFooterProps {
  brand: BrandSettings;
}

export function StoreFooter({ brand }: StoreFooterProps) {
  const whatsappClean = brand.whatsapp_number.replace(/[^\d]/g, "");

  return (
    <footer className="border-t border-[#2A2A2A] bg-[#080808] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="font-display text-4xl tracking-[0.12em] text-white hover:text-[#C92828] transition-colors"
            >
              {brand.name}
            </Link>
            <p className="mt-3 text-sm text-[#D4D4D4] leading-relaxed">
              {brand.tagline}
            </p>
            <p className="mt-4 inline-block border-l-2 border-[#C92828] pl-3 font-heading text-xs uppercase tracking-[0.18em] text-[#A3A3A3]">
              DARK STREETWEAR // CREATIVE PLATFORM
            </p>
          </div>

          {/* Navigation Column */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-4">
              NAVIGATION
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-heading uppercase tracking-[0.14em] text-[#D4D4D4] hover:text-[#C92828] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tracking"
                  className="font-heading uppercase tracking-[0.14em] text-[#D4D4D4] hover:text-[#C92828] transition-colors"
                >
                  ORDER TRACKING
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies Column */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-4">
              POLICIES
            </h2>
            <ul className="flex flex-col gap-2.5 text-sm">
              {POLICY_LINKS.map((policy) => (
                <li key={policy.href}>
                  <Link
                    href={policy.href}
                    className="text-[#D4D4D4] hover:text-white transition-colors"
                  >
                    {policy.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#A3A3A3] mb-4">
              CONNECT
            </h2>
            <ul className="flex flex-col gap-3 text-sm text-[#D4D4D4]">
              {whatsappClean ? (
                <li>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-[#C92828]" aria-hidden="true" />
                    <span>WhatsApp Support</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ) : (
                <li className="text-xs text-[#A3A3A3]">
                  WhatsApp contact configurable via Admin Settings.
                </li>
              )}

              {brand.contact_email ? (
                <li>
                  <a
                    href={`mailto:${brand.contact_email}`}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <Mail className="h-4 w-4 text-[#C92828]" aria-hidden="true" />
                    <span>{brand.contact_email}</span>
                  </a>
                </li>
              ) : null}

              {brand.instagram_url ? (
                <li>
                  <a
                    href={brand.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 text-[#C92828]"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>Instagram</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#2A2A2A] pt-6 text-xs text-[#A3A3A3]">
          <p>&copy; 2026 {brand.name} All rights reserved.</p>
          <p className="font-heading uppercase tracking-[0.18em]">
            RED — BLACK — WHITE
          </p>
        </div>
      </div>
    </footer>
  );
}
