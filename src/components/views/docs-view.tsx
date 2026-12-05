"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Docs, seccionesDocs } from "@/components/landing/docs";
import { LangToggle } from "@/components/lang-toggle";
import { Wordmark } from "@/components/wordmark";
import { useT } from "@/lib/i18n";
import type { PrecioReferencia } from "@/lib/types";

export function DocsView({ precios }: { precios: PrecioReferencia[] }) {
  const { t } = useT();

  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-5 px-5">
          <Wordmark />
          <nav aria-label={t.docs.label} className="hidden md:block">
            <ul className="flex gap-1">
              {seccionesDocs.map((seccion) => (
                <li key={seccion}>
                  <a
                    href={`#${seccion}`}
                    className="inline-flex min-h-11 items-center px-3 text-sm text-ink-soft transition-colors duration-200 ease-soft hover:text-ink"
                  >
                    {t.docs.index[seccion]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-soft transition-colors duration-200 ease-soft hover:text-ink"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {t.docs.back}
            </Link>
            <LangToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-5 pt-13 sm:pt-21">
        <p className="etiqueta text-accent">{t.docs.label}</p>
        <h1 className="titular mt-3 text-5xl sm:text-6xl">{t.docs.title}</h1>
      </div>

      <Docs precios={precios} />
    </div>
  );
}
