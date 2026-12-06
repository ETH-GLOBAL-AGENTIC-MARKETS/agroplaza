"use client";

import { Banknote, Bot, BookOpen, CalendarCheck } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { paginas } from "@/lib/config";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BilleteraChip, SelectorBilletera } from "./billetera";
import { AbrirMesa, AvisoMuestra } from "./mesa";
import { Cargando } from "./panel";
import { useMesa } from "@/lib/mesa";
import { LangToggle } from "./lang-toggle";
import { Wordmark } from "./wordmark";

const icons = {
  hoy: CalendarCheck,
  creditos: BookOpen,
  caja: Banknote,
  agente: Bot,
} as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t } = useT();
  const { modo } = useMesa();

  // Page metadata cannot follow the language chosen in the browser, so the tab title does.
  useEffect(() => {
    const pagina = paginas.find((p) => p.rutas.some((r) => pathname.startsWith(r)));
    const titulo = pathname.startsWith("/evaluar")
      ? t.evaluar.titulo
      : pathname.startsWith("/silo")
        ? t.silo.titulo
        : pagina
          ? t.paginas[pagina.key].label
          : null;
    if (titulo) document.title = `${titulo} · AgroPlaza`;
  }, [pathname, t]);

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-20 bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:gap-5 sm:px-5">
          <Wordmark />
          <nav
            aria-label="Views"
            className="hidden gap-1 rounded-full bg-surface p-1 md:flex"
          >
            {paginas.map((pagina) => {
              const active = pagina.rutas.some((ruta) => pathname.startsWith(ruta));
              return (
                <Link
                  key={pagina.href}
                  href={pagina.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-full px-4 text-sm font-medium transition-colors duration-200 ease-soft",
                    active ? "bg-ink text-canvas" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {t.paginas[pagina.key].label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="etiqueta hidden items-center gap-2 text-ink-soft 2xl:flex">
              <span className="size-1.5 rounded-full bg-accent" />
              {t.site.demo}
            </span>
            <BilleteraChip />
            <SelectorBilletera />
            <LangToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-6 pb-28 sm:pt-8 md:pb-16">
        {modo === "sin-mesa" ? (
          <AbrirMesa />
        ) : modo === "buscando" ? (
          <Cargando texto={t.mesa.buscando} />
        ) : (
          <>
            <AvisoMuestra />
            {children}
          </>
        )}
      </main>

      <nav
        aria-label="Views"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-canvas/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      >
        {paginas.map((pagina) => {
          const active = pagina.rutas.some((ruta) => pathname.startsWith(ruta));
          const Icon = icons[pagina.key];
          return (
            <Link
              key={pagina.href}
              href={pagina.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                active ? "text-accent" : "text-ink-soft",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {t.paginas[pagina.key].short}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
