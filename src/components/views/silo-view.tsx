"use client";

import { RegistrarEntrega } from "@/components/registrar-entrega";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getCustodia, getProductores, getPromesas } from "@/lib/data";
import { useT } from "@/lib/i18n";

export function SiloView() {
  const { t, fmt } = useT();
  const custodia = getCustodia();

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

      <section aria-labelledby="custodia">
        <SectionTitle id="custodia">{t.silo.custodia}</SectionTitle>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t.silo.custodiaNota}</p>
        <dl className="mt-5 grid gap-x-8 sm:grid-cols-3">
          {custodia.map((s) => (
            <div key={s.grano} className="border-t border-line py-4">
              <dt className="text-sm text-ink-soft">{t.granos[s.grano]}</dt>
              <dd className="titular mt-2 text-4xl">{fmt.ton(s.toneladas)}</dd>
              <dd className="mt-2 font-mono text-xs text-ink-soft">
                {t.silo.enCirculacion(fmt.num(s.toneladas))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
