import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface ModuleShellProps {
  phase: string;
  title: string;
  description: string;
}

export function ModuleShell({ phase, title, description }: ModuleShellProps) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-8 sm:py-24">
      <div className="border border-[#2A2A2A] bg-[#121212] p-8 sm:p-12">
        <Badge variant="red" className="mb-4">
          {phase}
        </Badge>
        <h1 className="font-display text-5xl sm:text-6xl tracking-[0.05em] uppercase text-white">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#D4D4D4] leading-relaxed">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center bg-[#C92828] px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#A81F1F]"
          >
            BACK TO HOME
          </Link>
          <Link
            href="/about"
            className="inline-flex min-h-[44px] items-center border border-white/40 px-6 font-heading text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white hover:bg-white hover:text-[#080808]"
          >
            ABOUT BELOKIRI®
          </Link>
        </div>
      </div>
    </section>
  );
}
