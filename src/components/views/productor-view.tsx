"use client";

import { AgentChat } from "@/components/agent-chat";
import { Estado, Fijado } from "@/components/estado";
import { PageHeader, SectionTitle } from "@/components/ui";
import { calcularCupo } from "@/lib/agent";
import { OperarTokens } from "@/components/operar-tokens";
import { getFondo, getProductor, getPromesasDe, getSaldos } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";

/** Demo producer account. Replaced by the real session. */
const CUENTA = "productor-001";

export function ProductorView() {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const productor = getProductor(CUENTA);
  const promesas = getPromesasDe(CUENTA);
  const saldos = getSaldos(CUENTA);
  const precio = precios.find((p) => p.grano === productor.grano)?.precio ?? 0;
  const cupo = calcularCupo(productor, promesas, precio);
  const total = cupo.toneladas + cupo.vigentes;

  return (
    <>
      <PageHeader eyebrow={t.productor.eyebrow} title={t.productor.title}>
        {t.productor.intro}
      </PageHeader>

      <div className="grid gap-13 lg:grid-cols-[1.618fr_1fr] lg:gap-8">
        <AgentChat perfil={productor} promesas={promesas} />

        <div className="space-y-13">
          <section aria-labelledby="mi-cupo">
            <SectionTitle id="mi-cupo">{t.productor.cupo}</SectionTitle>
            <p className="titular mt-3 text-6xl">
              {fmt.num(cupo.toneladas)}
              <span className="text-accent"> t</span>
              <span className="ml-2 font-sans text-sm font-normal tracking-normal text-ink-soft">
                {t.productor.disponible}
              </span>
            </p>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-wash"
              role="progressbar"
              aria-valuenow={Math.round(cupo.vigentes)}
              aria-valuemin={0}
              aria-valuemax={Math.round(total)}
              aria-label={t.productor.usado(fmt.ton(cupo.vigentes))}
            >
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${total > 0 ? (cupo.vigentes / total) * 100 : 0}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-ink-soft">
              {t.productor.usado(fmt.ton(cupo.vigentes))} · {fmt.usd(cupo.dolares)}
            </p>
          </section>

          <section aria-labelledby="mis-promesas">
            <SectionTitle id="mis-promesas">{t.productor.promesas}</SectionTitle>
            <ul className="mt-3">
              {promesas.map((p) => (
                <li key={p.id} className="border-t border-line py-5 last:border-b">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs text-ink-soft">{p.id}</p>
                      <p className="mt-1 text-sm">
                        {t.productor.promesa(fmt.usd(p.monto), p.casaInsumos)}
                      </p>
                    </div>
                    <Estado estado={p.estado} />
                  </div>
                  <p className="titular mt-3 text-4xl">{fmt.ton(p.toneladas)}</p>
                  <div className="mt-4">
                    <Fijado porcentaje={p.fijado} />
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

      <section aria-labelledby="cambiar" className="mt-21">
        <SectionTitle id="cambiar">{t.tokens.cambiar}</SectionTitle>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">{t.tokens.cambiarNota}</p>
        <div className="mt-3">
          <OperarTokens
            saldos={saldos}
            modo="cambiar"
            fondo={getFondo().reduce((suma, b) => suma + b.dolares, 0)}
          />
        </div>
      </section>
    </>
  );
}
