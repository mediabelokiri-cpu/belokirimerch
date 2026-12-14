"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ExternalLink,
  FileText,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  Shield,
  ShoppingCart,
  Users,
  X,
} from "lucide-react";
import { signOutAction } from "@/app/account/actions";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BRAND } from "@/config/site";
import { cn } from "@/lib/utils/cn";
import type { AdminRoleType } from "@/types/database";

interface NavItem {
  label: string;
  href: string;
  roles: AdminRoleType[];
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    roles: ["SUPER_ADMIN", "ADMIN", "EDITOR"],
    icon: LayoutDashboard,
  },
  {
    label: "Products",
    href: "/admin/products",
    roles: ["SUPER_ADMIN", "ADMIN"],
    icon: Package,
  },
  {
    label: "Taxonomy & Promos",
    href: "/admin/taxonomy",
    roles: ["SUPER_ADMIN", "ADMIN"],
    icon: Layers,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    roles: ["SUPER_ADMIN", "ADMIN"],
    icon: ShoppingCart,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    roles: ["SUPER_ADMIN", "ADMIN"],
    icon: Users,
  },
  {
    label: "Content CMS",
    href: "/admin/content",
    roles: ["SUPER_ADMIN", "ADMIN", "EDITOR"],
    icon: FileText,
  },
  {
    label: "Website Settings",
    href: "/admin/settings",
    roles: ["SUPER_ADMIN"],
    icon: Settings,
  },
  {
    label: "Admin Roles",
    href: "/admin/users",
    roles: ["SUPER_ADMIN"],
    icon: Shield,
  },
  {
    label: "Activity Logs",
    href: "/admin/logs",
    roles: ["SUPER_ADMIN", "ADMIN"],
    icon: Activity,
  },
];

export function AdminSidebar({
  role,
  email,
}: {
  role: AdminRoleType;
  email: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = ADMIN_NAV.filter((item) => item.roles.includes(role));

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between border-b border-[#2A2A2A] pb-4">
          <Link href="/admin" className="font-display text-3xl tracking-[0.12em] text-white">
            {BRAND.name}
          </Link>
          <Badge variant="red">{role}</Badge>
        </div>

        <p className="mt-3 truncate text-xs text-[#A3A3A3]">{email}</p>

        <nav aria-label="Admin navigation" className="mt-6 flex flex-col gap-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[42px] items-center gap-3 px-3 font-heading text-xs font-bold uppercase tracking-[0.16em] transition-colors border-l-2",
                  active
                    ? "border-[#C92828] bg-[#1A1A1A] text-white"
                    : "border-transparent text-[#A3A3A3] hover:bg-[#141414] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-2.5 border-t border-[#2A2A2A] pt-4">
        <Link
          href="/"
          className="inline-flex min-h-[40px] items-center justify-between border border-[#2A2A2A] px-3 font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#D4D4D4] hover:border-white hover:text-white"
        >
          <span>VIEW STOREFRONT</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" size="sm" fullWidth>
            Sign Out
          </Button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-[#2A2A2A] bg-[#080808] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#2A2A2A] text-white cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <span className="font-display text-2xl tracking-[0.12em]">
            {BRAND.name} ADMIN
          </span>
        </div>
        <Badge variant="red">{role}</Badge>
      </div>

      {/* Mobile Drawer Panel */}
      {mobileOpen ? (
        <div className="border-b border-[#2A2A2A] bg-[#0B0B0B] lg:hidden">
          {navContent}
        </div>
      ) : null}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 border-r border-[#2A2A2A] bg-[#0B0B0B]">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>
    </>
  );
}
