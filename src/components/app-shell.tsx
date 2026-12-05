"use client";

import { Bot, Coins, Store, Tractor, Warehouse } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { roles } from "@/lib/config";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LangToggle } from "./lang-toggle";
import { Wordmark } from "./wordmark";

const icons = {
  productor: Tractor,
  insumos: Store,
  silo: Warehouse,
  comprador: Coins,
  agente: Bot,
} as const;

export function AppShell({
  children,
  demo,
}: {
  children: ReactNode;
  demo: boolean;
}) {
  const pathname = usePathname();
  const { t } = useT();

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-20 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-5 px-5">
          <Wordmark />
          <nav
            aria-label="Views"
            className="hidden gap-1 rounded-full bg-surface p-1 md:flex"
          >
            {roles.map((role) => {
              const active = pathname.startsWith(role.href);
              return (
                <Link
                  key={role.href}
                  href={role.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ease-soft",
                    active ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {t.roles[role.key].label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            {demo ? (
              <span className="etiqueta hidden items-center gap-2 text-ink-soft sm:flex">
                <span className="size-1.5 rounded-full bg-accent" />
                {t.site.demo}
              </span>
            ) : null}
            <LangToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-13 pb-34 sm:pt-21 md:pb-34">
        {children}
      </main>

      <nav
        aria-label="Views"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-canvas/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        {roles.map((role) => {
          const active = pathname.startsWith(role.href);
          const Icon = icons[role.key];
          return (
            <Link
              key={role.href}
              href={role.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                active ? "text-accent" : "text-ink-soft",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {t.roles[role.key].short}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
