"use client";

import { AprobarLista } from "@/components/aprobar-lista";
import { Estado, Fijado } from "@/components/estado";
import { PageHeader, SectionTitle } from "@/components/ui";
import { getAcuerdos, getSaldos } from "@/lib/data";
import { useT } from "@/lib/i18n";

/** Demo supplier account. */
const CUENTA = "rima";

export function InsumosView() {
  const { t, fmt } = useT();
  const acuerdos = getAcuerdos().filter((a) => a.casaInsumos === CUENTA);
  const porAprobar = acuerdos.filter((a) => a.estado === "por-aprobar");
  const enCurso = acuerdos.filter((a) => a.estado !== "por-aprobar");
  const saldos = getSaldos(CUENTA);

  const reservado = enCurso
    .filter((a) => a.estado !== "entregado")
    .reduce((total, a) => total + a.toneladasReservadas, 0);
  const financiado = enCurso.reduce((total, a) => total + a.monto, 0);
  const recibido = saldos.reduce((total, s) => total + s.toneladas, 0);

  return (
    <>
      <PageHeader eyebrow={t.insumos.eyebrow} title={t.insumos.title}>
        {t.insumos.intro}
      </PageHeader>

      <dl className="mb-21 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3">
        <Dato etiqueta={t.insumos.reservado} valor={fmt.ton(reservado)} />
        <Dato etiqueta={t.insumos.ventas} valor={fmt.usd(financiado)} />
        <Dato etiqueta={t.insumos.recibido} valor={fmt.ton(recibido)} />
      </dl>

      <section aria-labelledby="por-aprobar" className="mb-21">
        <SectionTitle id="por-aprobar">{t.insumos.porAprobar}</SectionTitle>
        <div className="mt-3">
          <AprobarLista acuerdos={porAprobar} />
        </div>
      </section>

      <section aria-labelledby="en-curso">
        <SectionTitle id="en-curso">{t.insumos.enCurso}</SectionTitle>
        <ul className="mt-3">
          {enCurso.map((a) => (
            <li
              key={a.id}
              className="grid gap-5 border-t border-line py-5 last:border-b md:grid-cols-[1fr_auto_14rem] md:items-center md:gap-8"
            >
              <div>
                <p className="font-mono text-xs text-ink-soft">
                  {a.id} · {a.productor}
                </p>
                <p className="mt-1 font-semibold">
                  {t.data.acuerdos[a.indice].producto}
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {t.insumos.por(fmt.usd(a.monto), t.data.acuerdos[a.indice].vence)}
                </p>
              </div>
              <div className="flex items-center gap-5 md:justify-end">
                <p className="titular text-3xl">{fmt.ton(a.toneladasReservadas)}</p>
                <Estado estado={a.estado} />
              </div>
              <Fijado porcentaje={a.fijado} />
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
