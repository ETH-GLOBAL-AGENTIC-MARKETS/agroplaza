import Link from "next/link";
import { site } from "@/lib/config";
import { cn } from "@/lib/utils";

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
      {/* Three furrows: the mark. */}
      <span className="flex h-5 items-end gap-[3px]" aria-hidden>
        <span className="h-2.5 w-[3px] rounded-full bg-accent" />
        <span className="h-5 w-[3px] rounded-full bg-accent" />
        <span className="h-3.5 w-[3px] rounded-full bg-accent" />
      </span>
      <span>
        agro<span className="text-accent">plaza</span>
      </span>
    </Link>
  );
}
