import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";

import { BuyMeACoffeeButton } from "@/components/buy-me-a-coffee";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/20">
      <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            OpenTools
          </span>
          <span className="hidden text-border sm:inline">•</span>
          <span className="inline-flex items-center gap-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            100% browser execution — zero server uploads
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium">
          <Link href="/tools" className="transition-colors hover:text-foreground">
            All Tools
          </Link>
          <Link
            href="/categories"
            className="transition-colors hover:text-foreground"
          >
            Categories
          </Link>
          <Link href="/about" className="transition-colors hover:text-foreground">
            About
          </Link>
          <BuyMeACoffeeButton />
        </div>
      </div>
    </footer>
  );
}
