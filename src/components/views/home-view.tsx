"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { FlowStage } from "@/components/landing/flow-stage";
import { PriceChart } from "@/components/price-chart";
import { LinkButton } from "@/components/ui";
import { Wordmark } from "@/components/wordmark";
import { paginas, site } from "@/lib/config";
import { useT } from "@/lib/i18n";

const destinos = ["agente", "sponsors", "despliegue", "alcance"] as const;

/** Everything below the hero on the home page. */
export function HomeView() {
  const { t } = useT();

  return (
    <>
      {/* How it works */}
      <section
        id="como-funciona"
        className="mx-auto w-full max-w-6xl scroll-mt-8 px-5 py-21"
      >
        <p className="etiqueta text-accent">{t.home.howLabel}</p>
        <h2 className="titular mt-3 text-3xl sm:text-4xl">{t.home.howTitle}</h2>
        <div className="mt-8">
          <FlowStage />
        </div>
      </section>

      {/* Real prices */}
      <section className="bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-21">
          <p className="etiqueta text-accent">{t.home.marketLabel}</p>
          <h2 className="titular mt-3 text-3xl sm:text-4xl">{t.home.marketTitle}</h2>
          <PriceChart className="mt-8" />
        </div>
      </section>

      {/* The technical side in a few words. Each row opens its detail. */}
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-21 lg:grid-cols-[1fr_1.618fr] lg:gap-13">
        <div>
          <p className="etiqueta text-accent">{t.home.techLabel}</p>
          <h2 className="titular mt-3 text-3xl sm:text-4xl">{t.home.techTitle}</h2>
          <LinkButton href="/docs" variant="outline" className="mt-8">
            {t.home.techCta}
            <ArrowRight className="size-4" aria-hidden />
          </LinkButton>
        </div>
        <ul>
          {t.home.claves.map((clave, i) => (
            <li key={clave.titulo} className="border-t border-line last:border-b">
              <Link
                href={`/docs#${destinos[i]}`}
                className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1 py-5 transition-[padding] duration-300 ease-soft hover:pl-3 sm:grid-cols-[9rem_1fr_auto]"
              >
                <span className="etiqueta text-ink-soft">{clave.titulo}</span>
                <span className="col-start-1 row-start-2 text-lg font-semibold transition-colors duration-200 ease-soft group-hover:text-accent sm:col-start-2 sm:row-start-1">
                  {clave.dato}
                </span>
                <ArrowRight
                  className="row-span-2 size-5 text-ink-soft transition-[transform,color] duration-200 ease-soft group-hover:translate-x-1 group-hover:text-accent sm:row-span-1"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Actors */}
      <section className="bg-surface">
        <div className="mx-auto w-full max-w-6xl px-5 py-21">
          <p className="etiqueta text-accent">{t.home.actorsLabel}</p>
          <ul className="mt-8 border-t border-line">
            {paginas.map((pagina, i) => (
              <li key={pagina.href} className="border-b border-line">
                <Link
                  href={pagina.href}
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 py-8 transition-[padding] duration-500 ease-soft hover:pl-5 sm:gap-13"
                >
                  <span className="etiqueta text-ink-soft">0{i + 1}</span>
                  <span>
                    <span className="titular block text-[clamp(2rem,6vw,5rem)] transition-colors duration-300 ease-soft group-hover:text-accent">
                      {t.paginas[pagina.key].label}
                    </span>
                    <span className="mt-2 block text-sm text-ink-soft sm:text-base">
                      {t.paginas[pagina.key].detail}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-8 text-ink-soft transition-[transform,color] duration-300 ease-soft group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent sm:size-13"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-13 md:flex-row md:items-center md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-2 text-sm text-ink-soft">{t.home.footerNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={site.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm text-ink-soft transition-colors duration-200 ease-soft hover:text-ink"
            >
              {t.home.repo}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <LinkButton href="/docs" variant="primary" className="px-6">
              {t.home.docsCta}
              <ArrowRight className="size-4" aria-hidden />
            </LinkButton>
          </div>
        </div>
      </footer>
    </>
  );
}
