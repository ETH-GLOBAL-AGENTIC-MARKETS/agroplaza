"use client";

import { AgentChat } from "@/components/agent-chat";
import { Estado, Fijado } from "@/components/estado";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getAcuerdos, getSaldos } from "@/lib/data";
import { useT } from "@/lib/i18n";

/** Demo producer account. Replaced by the real session. */
const CUENTA = "productor-001";

export function ProductorView() {
  const { t, fmt } = useT();
  const acuerdos = getAcuerdos().filter((a) => a.productor === CUENTA);
  const saldos = getSaldos(CUENTA);

  return (
    <>
      <PageHeader eyebrow={t.productor.eyebrow} title={t.productor.title}>
        {t.productor.intro}
      </PageHeader>

      <div className="grid gap-13 lg:grid-cols-[1.618fr_1fr] lg:gap-8">
        <AgentChat />

        <div className="space-y-13">
          <section aria-labelledby="mis-acuerdos">
            <SectionTitle id="mis-acuerdos">{t.productor.acuerdos}</SectionTitle>
            <ul className="mt-3">
              {acuerdos.map((a) => (
                <li key={a.id} className="border-t border-line py-5 last:border-b">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-ink-soft">{a.id}</p>
                      <p className="mt-1 font-semibold">
                        {t.data.acuerdos[a.indice].producto}
                      </p>
                    </div>
                    <Estado estado={a.estado} />
                  </div>
                  <p className="titular mt-4 text-4xl">
                    {fmt.ton(a.toneladasReservadas)}
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {t.productor.reservadas(
                      fmt.usd(a.monto),
                      t.data.acuerdos[a.indice].vence,
                    )}
                  </p>
                  <div className="mt-4">
                    <Fijado porcentaje={a.fijado} />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="mi-grano">
            <SectionTitle id="mi-grano">{t.productor.grano}</SectionTitle>
            <ul className="mt-3">
              {saldos.map((s) => (
                <li
                  key={s.grano}
                  className="flex items-baseline justify-between border-t border-line py-4"
                >
                  <span className="text-sm text-ink-soft">{t.granos[s.grano]}</span>
                  <span className="titular text-3xl">{fmt.ton(s.toneladas)}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line pt-3 text-xs text-ink-soft">
              {t.productor.granoNota}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
