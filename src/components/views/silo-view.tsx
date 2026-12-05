"use client";

import { RegistrarEntrega } from "@/components/registrar-entrega";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getProductores, getPromesas } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";

export function SiloView() {
  const { t, fmt } = useT();
  const { precios, mercado } = useMercado();

  return (
    <>
      <PageHeader eyebrow={t.silo.eyebrow} title={t.silo.title}>
        {t.silo.intro}
      </PageHeader>

      <section aria-labelledby="entrega" className="mb-21">
        <SectionTitle id="entrega">{t.silo.registrar}</SectionTitle>
        <div className="mt-3">
          <RegistrarEntrega productores={getProductores()} promesas={getPromesas()} />
        </div>
      </section>

      <section aria-labelledby="compra">
        <SectionTitle id="compra">{t.silo.precioHoy}</SectionTitle>
        <p className="mt-2 text-sm text-ink-soft">{t.silo.precioNota}</p>
        <dl className="mt-5 grid gap-x-8 sm:grid-cols-3">
          {precios.map((p) => (
            <div key={p.grano} className="border-t border-line py-4">
              <dt className="text-sm text-ink-soft">{t.granos[p.grano]}</dt>
              <dd className="titular mt-2 text-4xl">
                {fmt.usd(p.precio)}
                <span className="ml-1.5 font-mono text-sm font-normal tracking-normal text-ink-soft">
                  / t
                </span>
              </dd>
              <dd className="mt-2 font-mono text-xs text-ink-soft">
                {t.market.chicago} {fmt.usd(p.chicago)}
                {p.flete > 0 ? ` − ${p.flete}` : ""} · {fmt.fecha(mercado.actualizado)}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
