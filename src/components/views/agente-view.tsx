"use client";

import { useState } from "react";
import { ListaDecisiones } from "@/components/lista-decisiones";
import { Aviso, Enlace, Esqueleto, TarjetasEsqueleto, Vacio } from "@/components/panel";
import { PriceChart } from "@/components/price-chart";
import { PageHeader, SectionTitle, Superficie } from "@/components/ui";
import type { DecisionRegistrada, TipoDecision } from "@/lib/chain/types";
import { LIMITES } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import { useDecisiones, useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { objetivo, proveedor } from "@/lib/proveedor";
import { cn } from "@/lib/utils";

type Filtro = "todo" | "creditos" | "cajaPrecios" | "vencimientos" | "frenadas";

const tipos: Record<Exclude<Filtro, "todo" | "frenadas">, TipoDecision[]> = {
  creditos: ["credito", "capacidad"],
  cajaPrecios: ["precio", "fijar", "ceder", "canjear"],
  vencimientos: ["resolver"],
};

const pasa = (d: DecisionRegistrada, f: Filtro) =>
  f === "todo"
    ? true
    : f === "frenadas"
      ? d.resultado === "bloqueada"
      : tipos[f].includes(d.tipo);

export function AgenteView() {
  const { t, fmt } = useT();
  const { datos: estado } = useEstado();
  const { datos: decisiones, error, cargando, recargar } = useDecisiones();
  const [filtro, setFiltro] = useState<Filtro>("todo");
  const a = t.agente;
  const l = a.lim;

  const limites = [
    estado ? l.tope(fmt.peso(estado.parametros.topeAgenteToneladas)) : null,
    l.margen(fmt.porc(LIMITES.margen[0]), fmt.porc(LIMITES.margen[1])),
    l.recargo(fmt.porc(LIMITES.recargoMaximo)),
    l.plazo(LIMITES.plazoMaximoDias),
    l.capital(fmt.usd(proveedor.capitalParaCredito), fmt.porc(proveedor.concentracionMaxima)),
  ].filter((x): x is string => x !== null);

  const filtradas = decisiones?.filter((d) => pasa(d, filtro)) ?? [];

  return (
    <>
      <PageHeader title={a.titulo}>{a.sub}</PageHeader>

      <div className="mb-8 grid gap-3 lg:grid-cols-3">
        <Superficie>
          <SectionTitle>{a.objetivo}</SectionTitle>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{objetivo}</p>
        </Superficie>

        <Superficie>
          <SectionTitle>{a.limites}</SectionTitle>
          <p className="mt-1 text-xs text-ink-soft">{a.limitesNota}</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {limites.map((linea) => (
              <li key={linea} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-brand" aria-hidden />
                {linea}
              </li>
            ))}
          </ul>
        </Superficie>

        <Superficie>
          <SectionTitle>{a.cuenta}</SectionTitle>
          <p className="mt-1 text-xs text-ink-soft">{a.cuentaNota}</p>
          {estado ? (
            <dl className="mt-3 space-y-2 text-sm">
              <Fila etiqueta={a.cuentaEtiqueta}>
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
            <div className="mt-3 space-y-2" aria-hidden>
              <Esqueleto className="h-4 w-full" />
              <Esqueleto className="h-4 w-full" />
              <Esqueleto className="h-4 w-2/3" />
            </div>
          )}
        </Superficie>
      </div>

      <section aria-labelledby="decisiones" className="mb-8">
        <SectionTitle id="decisiones" className="mb-3">
          {a.decisiones}
        </SectionTitle>
        <div role="group" aria-label={a.decisiones} className="mb-3 flex flex-wrap gap-2">
          {(Object.keys(a.filtros) as Filtro[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filtro === f}
              onClick={() => setFiltro(f)}
              className={cn(
                "min-h-9 rounded-full px-4 text-sm font-medium transition-colors duration-200 ease-soft focus-visible:outline-2 focus-visible:outline-accent",
                filtro === f ? "bg-ink text-canvas" : "bg-surface text-ink-soft hover:text-ink",
              )}
            >
              {a.filtros[f]}
            </button>
          ))}
        </div>
        {cargando && !decisiones ? (
          <TarjetasEsqueleto n={3} className="grid gap-3" />
        ) : error && !decisiones ? (
          <Aviso alReintentar={() => void recargar()}>{t.comun.errorAgente.servidor}</Aviso>
        ) : decisiones && decisiones.length === 0 ? (
          <Superficie>
            <Vacio>{a.sinDecisiones}</Vacio>
          </Superficie>
        ) : decisiones && filtradas.length === 0 ? (
          <Superficie>
            <Vacio>{a.sinFiltro}</Vacio>
          </Superficie>
        ) : decisiones ? (
          <ListaDecisiones decisiones={filtradas} tema={estado?.tema} />
        ) : null}
      </section>

      <section aria-labelledby="mercado">
        <SectionTitle id="mercado" className="mb-3">
          {a.mercado}
        </SectionTitle>
        <Superficie>
          <PriceChart />
        </Superficie>
      </section>
    </>
  );
}

function Fila({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-ink-soft">{etiqueta}</dt>
      <dd className="font-mono">{children}</dd>
    </div>
  );
}
