"use client";

import { RegistrarEntrega } from "@/components/registrar-entrega";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getAcuerdos, getPrecios } from "@/lib/data";
import { useT } from "@/lib/i18n";

export function SiloView() {
  const { t, fmt } = useT();
  const pendientes = getAcuerdos().filter(
    (a) => a.estado === "activo" || a.estado === "precio-fijado",
  );
  const precios = getPrecios();

  return (
    <>
      <PageHeader eyebrow={t.silo.eyebrow} title={t.silo.title}>
        {t.silo.intro}
      </PageHeader>

      <section aria-labelledby="entrega" className="mb-21">
        <SectionTitle id="entrega">{t.silo.registrar}</SectionTitle>
        <div className="mt-3">
          <RegistrarEntrega acuerdos={pendientes} />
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
                {t.silo.fuente}: {p.fuente} · {t.data.publicado}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
