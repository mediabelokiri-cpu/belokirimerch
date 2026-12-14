import Link from "next/link";
import type { ReactNode } from "react";
import { BRAND } from "@/config/site";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col justify-between px-4 py-8 sm:px-6">
      <header className="mx-auto w-full max-w-md flex items-center justify-between border-b border-[#2A2A2A] pb-4">
        <Link
          href="/"
          className="font-display text-3xl tracking-[0.12em] text-white hover:text-[#C92828] transition-colors"
        >
          {BRAND.name}
        </Link>
        <span className="font-heading text-xs uppercase tracking-[0.2em] text-[#A3A3A3]">
          ACCOUNT ACCESS
        </span>
      </header>

      <main className="mx-auto w-full max-w-md my-10 border border-[#2A2A2A] bg-[#121212] p-6 sm:p-8 belokiri-border-forced">
        <div className="mb-6 border-l-4 border-[#C92828] pl-4">
          <h1 className="font-display text-4xl tracking-[0.06em] uppercase text-white">
            {title}
          </h1>
          <p className="mt-1 text-sm text-[#A3A3A3]">{subtitle}</p>
        </div>

        {children}
      </main>

      <footer className="mx-auto w-full max-w-md border-t border-[#2A2A2A] pt-4 text-center text-xs text-[#A3A3A3]">
        <p>{BRAND.tagline}</p>
      </footer>
    </div>
  );
}
