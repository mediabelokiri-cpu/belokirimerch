"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { MAIN_NAV_ITEMS } from "@/config/site";
import { cn } from "@/lib/utils/cn";
import type { BrandSettings } from "@/services/public-storefront.service";

interface StoreHeaderProps {
  brand: BrandSettings;
  cartCount?: number;
  isAuthenticated?: boolean;
}

export function StoreHeaderFallback({ brandName }: { brandName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#2A2A2A] bg-[#080808]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <span className="font-display text-3xl sm:text-4xl tracking-[0.12em] text-white">
          {brandName}
        </span>
        <div className="hidden lg:flex items-center gap-6">
          {MAIN_NAV_ITEMS.map((item) => (
            <span
              key={item.href}
              className="py-2 font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#D4D4D4]"
            >
              {item.label}
            </span>
          ))}
        </div>
        <div className="h-11 w-24 border border-[#2A2A2A]" aria-hidden="true" />
      </div>
    </header>
  );
}

export function StoreHeader({
  brand,
  cartCount = 0,
  isAuthenticated = false,
}: StoreHeaderProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const searchDialogRef = useRef<HTMLDialogElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    if (drawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!drawerOpen && dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  useEffect(() => {
    const dialog = searchDialogRef.current;
    if (!dialog) return;

    if (searchOpen && !dialog.open) {
      dialog.showModal();
      searchInputRef.current?.focus();
    } else if (!searchOpen && dialog.open) {
      dialog.close();
    }
  }, [searchOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A2A2A] bg-[#080808]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 sm:h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        {/* Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#2A2A2A] text-white hover:border-white lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 font-display text-3xl sm:text-4xl tracking-[0.12em] text-white hover:text-[#C92828] transition-colors shrink-0"
          >
            {brand.logo_url ? (
              <Image
                src={brand.logo_url}
                alt={brand.name}
                width={132}
                height={36}
                className="h-8 w-auto object-contain"
              />
            ) : (
              brand.name
            )}
          </Link>
        </div>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-2 font-heading text-xs font-bold uppercase tracking-[0.18em] transition-colors whitespace-nowrap",
                  active
                    ? "text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#C92828]"
                    : "text-[#D4D4D4] hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Utility Navigation */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label="Search products and articles"
            aria-expanded={searchOpen}
            aria-controls="header-search-dialog"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-11 w-11 items-center justify-center text-white hover:text-[#C92828] transition-colors cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href={isAuthenticated ? "/account/profile" : "/account/login"}
            aria-label={isAuthenticated ? "Customer profile" : "Sign in"}
            className="inline-flex h-11 w-11 items-center justify-center text-white hover:text-[#C92828] transition-colors"
          >
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="hidden sm:inline-flex h-11 w-11 items-center justify-center text-white hover:text-[#C92828] transition-colors"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative inline-flex h-11 items-center gap-2 border border-[#2A2A2A] px-3 text-white hover:border-[#C92828] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="font-heading text-xs font-bold uppercase tracking-[0.14em]">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Accessible Native Modal Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        onClose={() => setDrawerOpen(false)}
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) {
            setDrawerOpen(false);
          }
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(84vw,22rem)] max-w-none border-r border-[#2A2A2A] bg-[#080808] p-0 text-white backdrop:bg-black/80"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-4">
              <span className="font-display text-3xl tracking-[0.12em]">
                {brand.name}
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                autoFocus
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center border border-[#2A2A2A] text-white hover:border-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile Primary" className="mt-6 flex flex-col">
              {MAIN_NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between border-b border-[#1A1A1A] px-2 font-display text-2xl tracking-[0.1em] uppercase transition-colors",
                      active
                        ? "text-[#C92828]"
                        : "text-white hover:text-[#C92828]"
                    )}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="font-heading text-[10px] tracking-[0.2em] border border-[#C92828] px-2 py-0.5 text-white bg-[#C92828]">
                        ACTIVE
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#2A2A2A] pt-5">
            <Link
              href="/account/wishlist"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center justify-between border border-[#2A2A2A] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:border-white"
            >
              <span>WISHLIST</span>
              <Heart className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/tracking"
              onClick={() => setDrawerOpen(false)}
              className="flex min-h-[44px] items-center justify-center bg-[#C92828] px-4 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#A81F1F]"
            >
              TRACK ORDER
            </Link>
          </div>
        </div>
      </dialog>

      {/* Accessible Native Modal Search Overlay */}
      <dialog
        ref={searchDialogRef}
        id="header-search-dialog"
        aria-label="Search store"
        onClose={() => setSearchOpen(false)}
        onClick={(e) => {
          if (e.target === searchDialogRef.current) {
            setSearchOpen(false);
          }
        }}
        className="m-auto w-[min(92vw,36rem)] border border-[#2A2A2A] bg-[#080808] p-6 text-white backdrop:bg-black/80"
      >
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-4 mb-5">
          <h2 className="font-display text-2xl tracking-[0.1em] uppercase">
            SEARCH BELOKIRI®
          </h2>
          <button
            type="button"
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#2A2A2A] text-white hover:border-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <search>
          <form
            action="/shop"
            method="GET"
            onSubmit={() => setSearchOpen(false)}
            className="flex flex-col sm:flex-row gap-3"
          >
            <label htmlFor="header-search-input" className="visually-hidden">
              Search products
            </label>
            <input
              ref={searchInputRef}
              id="header-search-input"
              name="q"
              type="search"
              enterKeyHint="search"
              placeholder="Search tees, hoodies, drops..."
              className="flex-1 border border-[#2A2A2A] bg-[#121212] px-4 py-3 text-base text-white placeholder:text-[#737373] focus:border-white"
            />
            <button
              type="submit"
              className="min-h-[48px] bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F] cursor-pointer"
            >
              SEARCH
            </button>
          </form>
        </search>
      </dialog>
    </header>
  );
}
