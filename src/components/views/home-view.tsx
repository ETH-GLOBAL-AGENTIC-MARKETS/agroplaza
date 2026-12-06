"use client";

import { ArrowRight, ArrowUpRight, Check, Minus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { FlowStage } from "@/components/landing/flow-stage";
import { PriceChart } from "@/components/price-chart";
import { LinkButton } from "@/components/ui";
import { Wordmark } from "@/components/wordmark";
import despliegue from "@/lib/chain/deployment.json";
import { enlaces, paginas, site } from "@/lib/config";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const destinos = ["agente", "sponsors", "despliegue", "alcance"] as const;

/** One section of the page: label, title, content. Tones alternate to set the rhythm. */
function Banda({
  id,
  etiqueta,
  titulo,
  intro,
  tono = "canvas",
  children,
}: {
  id?: string;
  etiqueta: string;
  titulo: string;
  intro?: string;
  tono?: "canvas" | "surface";
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-8", tono === "surface" && "bg-surface")}>
      <div className="mx-auto w-full max-w-6xl px-5 py-13 sm:py-21">
        <p className="etiqueta text-accent">{etiqueta}</p>
        <h2 className="titular mt-3 max-w-3xl text-3xl sm:text-4xl">{titulo}</h2>
        {intro ? <p className="mt-4 max-w-2xl text-ink-soft">{intro}</p> : null}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

const tarjeta = "rounded-2xl border border-line p-5";

/** Everything below the hero on the home page. */
export function HomeView() {
  const { t } = useT();
  const h = t.home;

  const pruebas = [
    `${site.explorer}/contract/${despliegue.registro}`,
    despliegue.tema ? enlaces.tema(despliegue.tema) : null,
    enlaces.contrato(despliegue.truequeId),
  ];

  return (
    <>
      {/* The problem */}
      <Banda etiqueta={h.problema.label} titulo={h.problema.title} intro={h.problema.intro}>
        <ul className="grid gap-4 md:grid-cols-3">
          {h.problema.cards.map((c) => (
            <li key={c.titulo} className={tarjeta}>
              <h3 className="font-semibold leading-snug">{c.titulo}</h3>
              <p className="mt-2 text-sm text-ink-soft">{c.texto}</p>
            </li>
          ))}
        </ul>
      </Banda>

      {/* What it does */}
      <Banda etiqueta={h.hace.label} titulo={h.hace.title} intro={h.hace.intro} tono="surface">
        <ul className="grid gap-4 sm:grid-cols-2">
          {h.hace.cards.map((c) => (
            <li key={c.titulo} className={cn(tarjeta, "bg-canvas")}>
              <h3 className="font-semibold leading-snug">{c.titulo}</h3>
              <p className="etiqueta mt-4 text-accent">{h.hace.ejemplo}</p>
              <p className="mt-1.5 text-sm">{c.texto}</p>
            </li>
          ))}
        </ul>
      </Banda>

      {/* Why it can be trusted */}
      <Banda etiqueta={h.confianza.label} titulo={h.confianza.title}>
        <ul className="grid gap-4 md:grid-cols-3">
          {h.confianza.puntos.map((c, i) => (
            <li key={c.titulo} className={cn(tarjeta, "flex flex-col")}>
              <h3 className="font-semibold leading-snug">{c.titulo}</h3>
              <p className="mt-2 flex-1 text-sm text-ink-soft">{c.texto}</p>
              {pruebas[i] ? (
                <a
                  href={pruebas[i]}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex min-h-9 items-center gap-1 text-sm text-accent underline-offset-4 hover:underline"
                >
                  {c.enlace}
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Banda>

      {/* How it works */}
      <Banda id="como-funciona" etiqueta={h.howLabel} titulo={h.howTitle} tono="surface">
        <FlowStage />
      </Banda>

      {/* Try it */}
      <Banda etiqueta={h.probar.label} titulo={h.probar.title}>
        <ol className="grid gap-4 md:grid-cols-3">
          {h.probar.pasos.map((p, i) => (
            <li key={p.titulo} className={tarjeta}>
              <span className="grid size-7 place-items-center rounded-full bg-accent font-mono text-xs text-canvas">
                {i + 1}
              </span>
              <h3 className="mt-3 font-semibold leading-snug">{p.titulo}</h3>
              <p className="mt-2 text-sm text-ink-soft">{p.texto}</p>
            </li>
          ))}
        </ol>
        <LinkButton href="/today" variant="primary" className="mt-8 px-6">
          {h.probar.cta}
          <ArrowRight className="size-4" aria-hidden />
        </LinkButton>
      </Banda>

      {/* Real and simulated */}
      <Banda etiqueta={h.real.label} titulo={h.real.title} tono="surface">
        <div className="grid gap-4 md:grid-cols-2">
          <div className={cn(tarjeta, "bg-canvas")}>
            <h3 className="font-semibold">{h.real.realT}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {h.real.real.map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div className={cn(tarjeta, "bg-canvas")}>
            <h3 className="font-semibold">{h.real.simT}</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              {h.real.simulado.map((x) => (
                <li key={x} className="flex gap-2">
                  <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Banda>

      {/* The market */}
      <Banda etiqueta={h.mercadoLabel} titulo={h.mercadoTitle} intro={h.mercadoTexto}>
        <PriceChart />
      </Banda>

      {/* The technical side, and the app's own screens in one small row */}
      <section className="bg-surface">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-13 sm:py-21 lg:grid-cols-[1fr_1.618fr] lg:gap-13">
          <div>
            <p className="etiqueta text-accent">{h.techLabel}</p>
            <h2 className="titular mt-3 text-3xl sm:text-4xl">{h.techTitle}</h2>
            <LinkButton href="/docs" variant="outline" className="mt-8">
              {h.techCta}
              <ArrowRight className="size-4" aria-hidden />
            </LinkButton>
          </div>
          <ul>
            {h.claves.map((clave, i) => (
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
          <nav
            aria-label={h.actorsLabel}
            className="flex flex-wrap items-center gap-x-6 gap-y-1 lg:col-span-2"
          >
            <span className="etiqueta text-ink-soft">{h.actorsLabel}</span>
            {paginas.map((pagina) => (
              <Link
                key={pagina.href}
                href={pagina.href}
                className="inline-flex min-h-11 items-center text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
              >
                {t.paginas[pagina.key].label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-13 md:flex-row md:items-center md:justify-between">
          <div>
            <Wordmark />
            <p className="mt-2 text-sm text-ink-soft">{h.footerNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={site.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 px-3 text-sm text-ink-soft transition-colors duration-200 ease-soft hover:text-ink"
            >
              {h.repo}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <a
              href="/llms.txt"
              className="inline-flex min-h-11 items-center px-3 font-mono text-sm text-ink-soft transition-colors duration-200 ease-soft hover:text-ink"
            >
              llms.txt
            </a>
            <LinkButton href="/docs" variant="primary" className="px-6">
              {h.docsCta}
              <ArrowRight className="size-4" aria-hidden />
            </LinkButton>
          </div>
        </div>
      </footer>
    </>
  );
}
