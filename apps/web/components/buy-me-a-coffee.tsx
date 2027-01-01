import { Coffee } from "lucide-react";

const COFFEE_URL =
  process.env.NEXT_PUBLIC_BUY_ME_A_COFFEE_URL ?? "https://buymeacoffee.com/vismay";

export function BuyMeACoffeeButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <a
      href={COFFEE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/20 px-3 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-400/35 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:bg-amber-400/25"
    >
      <Coffee className="h-3.5 w-3.5 shrink-0" />
      <span>{compact ? "Coffee" : "Buy me a coffee"}</span>
    </a>
  );
}
