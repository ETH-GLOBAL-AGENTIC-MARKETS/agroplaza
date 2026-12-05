"use client";

import { Estado, Fijado } from "@/components/estado";
import { OperarTokens } from "@/components/operar-tokens";
import { RegistrarVenta } from "@/components/registrar-venta";
import { PageHeader, SectionTitle } from "@/components/ui";
import { RECARGO } from "@/lib/agent";
import { getFondo, getProductores, getPromesas, getSaldos } from "@/lib/data";
import { useT } from "@/lib/i18n";

/** Demo supplier account. */
const CUENTA = "rima";

export function InsumosView() {
  const { t, fmt } = useT();
  const todas = getPromesas();
  const promesas = todas.filter((p) => p.casaInsumos === CUENTA);
  const saldos = getSaldos(CUENTA);

  const prometido = promesas
    .filter((p) => p.estado !== "saldada")
    .reduce((total, p) => total + p.toneladas, 0);
  const ventas = promesas.reduce((total, p) => total + p.monto, 0);
  const recibido = saldos.reduce((total, s) => total + s.toneladas, 0);

  return (
    <>
      <PageHeader eyebrow={t.insumos.eyebrow} title={t.insumos.title}>
        {t.insumos.intro}
      </PageHeader>

      <dl className="mb-21 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
        <Dato etiqueta={t.insumos.prometido} valor={fmt.ton(prometido)} />
        <Dato etiqueta={t.insumos.ventas} valor={fmt.usd(ventas)} />
        <Dato etiqueta={t.insumos.recibido} valor={fmt.ton(recibido)} />
      </dl>

      <section aria-labelledby="vender" className="mb-21">
        <SectionTitle id="vender">{t.insumos.vender}</SectionTitle>
        <div className="mt-3">
          <RegistrarVenta productores={getProductores()} promesas={todas} />
        </div>
      </section>

      <section aria-labelledby="cambiar" className="mb-21">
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

      <section aria-labelledby="promesas">
        <SectionTitle id="promesas">{t.insumos.promesas}</SectionTitle>
        <ul className="mt-3">
          {promesas.map((p) => (
            <li
              key={p.id}
              className="grid gap-5 border-t border-line py-5 last:border-b md:grid-cols-[1fr_auto_14rem] md:items-center md:gap-8"
            >
              <div>
                <p className="font-mono text-xs text-ink-soft">
                  {p.id} · {p.productor}
                </p>
                <p className="mt-1 text-sm">
                  {t.granos[p.grano]} · {t.insumos.por(fmt.usd(p.monto))}
                </p>
                {p.estado === "vencida" ? (
                  <p className="mt-1 text-sm text-warn">
                    {t.insumos.recargo(
                      fmt.ton(p.toneladas),
                      fmt.ton(Math.round(p.toneladas * (1 + RECARGO) * 10) / 10),
                    )}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-5 md:justify-end">
                <p className="titular text-3xl">{fmt.ton(p.toneladas)}</p>
                <Estado estado={p.estado} />
              </div>
              <Fijado porcentaje={p.fijado} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="border-t border-line pt-4">
      <dt className="etiqueta text-ink-soft">{etiqueta}</dt>
      <dd className="titular mt-3 text-4xl sm:text-5xl">{valor}</dd>
    </div>
  );
}
