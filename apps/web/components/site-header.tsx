"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles } from "lucide-react";

import { BuyMeACoffeeButton } from "@/components/buy-me-a-coffee";
import { CommandSearch } from "@/components/command-search";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const NAV_ITEMS = [
  { href: "/tools", label: "All Tools" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              OpenTools
            </span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border bg-muted/40 p-1 text-sm md:flex">
            {NAV_ITEMS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${active
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <CommandSearch />
          <ThemeToggle />

          <div className="hidden md:inline-flex">
            <BuyMeACoffeeButton />
          </div>

          <Link
            href="/tools"
            className={buttonVariants({
              variant: "default",
              size: "sm",
              className: "hidden sm:inline-flex text-white!",
            })}
          >
            Explore Tools
          </Link>

          <Sheet>
            <SheetTrigger
              aria-label="Open menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-background text-foreground hover:bg-muted md:hidden"
            >
              <Menu className="h-4 w-4" />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>OpenTools</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-4">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="pt-2">
                  <BuyMeACoffeeButton />
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
