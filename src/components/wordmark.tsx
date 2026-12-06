import Link from "next/link";
import { site } from "@/lib/config";
import { cn } from "@/lib/utils";

/** The mark: three grains on the brand's orange. The same drawing as `app/icon.svg`. */
export function Marca({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-7 shrink-0", className)} aria-hidden>
      <rect width="64" height="64" rx="15" className="fill-accent" />
      <g className="fill-canvas">
          <path d="M32 52Q42.4 32 32 12Q21.6 32 32 52z" />
          <path d="M21 52Q27.3 36.7 15.5 25Q9.2 40.3 21 52z" />
          <path d="M43 52Q54.8 40.3 48.5 25Q36.7 36.7 43 52z" />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={site.name}
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 font-display text-xl font-bold tracking-tight text-ink",
        className,
      )}
    >
      <Marca />
      <span>
        agro<span className="text-accent">plaza</span>
      </span>
    </Link>
  );
}
