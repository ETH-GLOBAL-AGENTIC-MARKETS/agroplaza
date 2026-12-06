"use client";

import { DecisionCard } from "@/components/decision-card";
import { Aviso, Cargando, Enlace, Vacio } from "@/components/panel";
import { PriceChart } from "@/components/price-chart";
import { PageHeader, SectionTitle } from "@/components/ui";
import { LIMITES } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import { useDecisiones, useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { objetivo, proveedor } from "@/lib/proveedor";

export function AgenteView() {
  const { t, fmt } = useT();
  const { datos: estado } = useEstado();
  const { datos: decisiones, error, cargando, recargar } = useDecisiones();
  const a = t.agente;
  const l = a.lim;

  const limites = [
    estado ? l.tope(fmt.peso(estado.parametros.topeAgenteToneladas)) : null,
    l.margen(fmt.porc(LIMITES.margen[0]), fmt.porc(LIMITES.margen[1])),
    l.recargo(fmt.porc(LIMITES.recargoMaximo)),
    l.umbral(fmt.porc(LIMITES.umbral[0]), fmt.porc(LIMITES.umbral[1])),
    l.temprano(LIMITES.diasTempranoMaximo),
    l.plazo(LIMITES.plazoMaximoDias),
    l.arrastres(LIMITES.arrastresMaximos),
    l.precio(LIMITES.vigenciaPrecioDias),
    l.capital(fmt.usd(proveedor.capitalParaCredito), fmt.porc(proveedor.concentracionMaxima)),
    estado ? l.descuento(fmt.porc(estado.parametros.descuentoAnual)) : null,
    estado ? l.arrastre(estado.parametros.diasArrastre) : null,
  ].filter((linea): linea is string => linea !== null);

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      <div className="mb-21 grid gap-21 lg:grid-cols-[1fr_1fr] lg:gap-13">
        <section aria-labelledby="objetivo">
          <SectionTitle id="objetivo">{a.objetivo}</SectionTitle>
          <p className="mt-4 text-lg leading-snug sm:text-xl">{objetivo}</p>

          <SectionTitle className="mt-13">{a.cuenta}</SectionTitle>
          <p className="mt-2 text-sm text-ink-soft">{a.cuentaNota}</p>
          {estado ? (
            <dl className="mt-4 space-y-3 text-sm">
              <Fila etiqueta={a.cuenta}>
                <Enlace href={enlaces.cuenta(estado.cuentas.agente.id)}>
                  {estado.cuentas.agente.id}
                </Enlace>
              </Fila>
              <Fila etiqueta={a.contrato}>
                <Enlace href={enlaces.contrato(estado.contrato.id)}>{estado.contrato.id}</Enlace>
              </Fila>
              {estado.tema ? (
                <Fila etiqueta={a.registro}>
                  <Enlace href={enlaces.tema(estado.tema)}>{estado.tema}</Enlace>
                </Fila>
              ) : null}
            </dl>
          ) : (
            <Cargando />
          )}
        </section>

        <section aria-labelledby="limites">
          <SectionTitle id="limites">{a.limites}</SectionTitle>
          <p className="mt-2 text-sm text-ink-soft">{a.limitesNota}</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {limites.map((linea) => (
              <li key={linea} className="flex gap-3 border-t border-line pt-2.5">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-brand" aria-hidden />
                {linea}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="mercado" className="mb-21">
        <SectionTitle id="mercado">{a.mercado}</SectionTitle>
        <PriceChart className="mt-5" />
      </section>

      <section aria-labelledby="decisiones">
        <SectionTitle id="decisiones">{a.decisiones}</SectionTitle>
        {cargando && !decisiones ? (
          <Cargando />
        ) : error && !decisiones ? (
          <div className="mt-3">
            <Aviso alReintentar={() => void recargar()}>{t.comun.errorAgente.servidor}</Aviso>
          </div>
        ) : decisiones && decisiones.length === 0 ? (
          <Vacio>{a.sinDecisiones}</Vacio>
        ) : decisiones ? (
          <ol className="mt-5 space-y-10 border-l border-line pl-5">
            {decisiones.map((d) => (
              <li key={d.secuencia} className="relative">
                <span
                  className={`absolute top-1.5 -left-[25px] size-2.5 rounded-full ${
                    d.resultado === "pide-firma" ? "bg-accent" : "bg-brand"
                  }`}
                />
                <DecisionCard decision={d} tema={estado?.tema} />
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </>
  );
}

function Fila({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
      <dt className="text-ink-soft">{etiqueta}</dt>
      <dd className="font-mono">{children}</dd>
    </div>
  );
}
