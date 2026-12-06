"use client";

import { useEffect } from "react";
import { useMarcarAlAbrir } from "@/lib/recorrido";
import { useState } from "react";
import { Cargando, Cliente, EstadoCredito, ErrorLectura, Vacio } from "@/components/panel";
import { Badge, PageHeader, SectionTitle } from "@/components/ui";
import type { EstadoChain, PromesaChain } from "@/lib/chain/types";
import { precioReferencia, useEstado } from "@/lib/estado";
import { calcularLibro } from "@/lib/exposicion";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { proveedor } from "@/lib/proveedor";
import { cn } from "@/lib/utils";

type Filtro = "todas" | PromesaChain["estado"] | "vencida";

/** The state a credit is shown in: overdue wins over open. */
const estadoVisible = (p: PromesaChain): Filtro => (p.vencida ? "vencida" : p.estado);

export function CarteraView() {
  const alAbrir = useMarcarAlAbrir("cartera");
  useEffect(alAbrir, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { t } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const a = t.cartera;

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      {error ? (
        <div className="mb-8">
          <ErrorLectura alReintentar={() => void recargar()} />
        </div>
      ) : null}

      {cargando && !estado ? (
        <Cargando />
      ) : estado ? (
        <>
          <Creditos estado={estado} />
          <Clientes estado={estado} />
          <Concentracion estado={estado} />
        </>
      ) : null}
    </>
  );
}

function Creditos({ estado }: { estado: EstadoChain }) {
  const { t, fmt } = useT();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const a = t.cartera;

  const presentes = (["vigente", "vencida", "saldada", "arrastrada", "incumplida"] as const).filter(
    (e) => estado.promesas.some((p) => estadoVisible(p) === e),
  );
  const lista = estado.promesas
    .filter((p) => filtro === "todas" || estadoVisible(p) === filtro)
    .toReversed();

  return (
    <section aria-labelledby="creditos" className="mb-21">
      <SectionTitle id="creditos">{a.creditos}</SectionTitle>
      <div role="group" aria-label={a.creditos} className="mt-4 flex flex-wrap gap-2">
        {(["todas", ...presentes] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filtro === f}
            onClick={() => setFiltro(f)}
            className={cn(
              "min-h-9 rounded-full px-4 text-sm font-medium transition-colors duration-200 ease-soft",
              filtro === f ? "bg-ink text-canvas" : "bg-surface text-ink-soft hover:text-ink",
            )}
          >
            {f === "todas" ? a.todas : t.comun.estados[f]}
          </button>
        ))}
      </div>

      {estado.promesas.length === 0 ? (
        <Vacio>{a.sinNinguno}</Vacio>
      ) : lista.length === 0 ? (
        <Vacio>{a.sinCreditos}</Vacio>
      ) : (
        <ul className="mt-3">
          {lista.map((p) => {
            const origen = p.origen !== p.id ? estado.promesas[p.origen] : undefined;
            return (
              <li key={p.id} className="border-t border-line py-6 last:border-b">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">
                      <Cliente id={p.cliente} />
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {t.granos[p.grano]} · {a.monto} {fmt.usd(p.montoUsd)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <EstadoCredito vencida={p.vencida} estado={p.estado} />
                    {p.cedida ? <Badge tone="dark">{a.cedida}</Badge> : null}
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-4">
                  <Cifra etiqueta={a.debe} valor={fmt.peso(p.adeudadoToneladas)} />
                  <Cifra etiqueta={a.entregado} valor={fmt.peso(p.entregadoToneladas)} />
                  <Cifra etiqueta={a.pendiente} valor={fmt.peso(p.pendienteToneladas)} />
                  <Cifra etiqueta={a.vence} valor={fmt.fecha(p.vence)} />
                </dl>

                <p className="mt-4 text-sm text-ink-soft">
                  {p.fijadoToneladas > 0 ? a.fijado(fmt.peso(p.fijadoToneladas)) : a.sinFijar}
                </p>
                {origen ? (
                  <p className="mt-1 text-sm text-ink-soft">
                    {a.viene(fmt.usd(origen.montoUsd), fmt.fecha(origen.vence))}
                  </p>
                ) : null}
                {p.arrastres > 0 && p.limiteTemprano ? (
                  <p className="mt-1 text-sm text-ink-soft">
                    {a.recargo(
                      fmt.porc(p.condiciones.recargoTemprano),
                      fmt.fecha(p.limiteTemprano),
                      fmt.porc(p.condiciones.recargoTardio),
                    )}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Cifra({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{etiqueta}</dt>
      <dd className="mt-1 font-mono text-sm">{valor}</dd>
    </div>
  );
}

function Clientes({ estado }: { estado: EstadoChain }) {
  const { t, fmt } = useT();
  const a = t.cartera;

  return (
    <section aria-labelledby="clientes" className="mb-21">
      <SectionTitle id="clientes">{a.clientes}</SectionTitle>
      {estado.clientes.length === 0 ? (
        <Vacio>{a.sinClientes}</Vacio>
      ) : (
        <ul className="mt-3">
          {estado.clientes.map((c) => (
            <li
              key={c.hash}
              className="grid gap-3 border-t border-line py-5 last:border-b sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-8"
            >
              <div>
                <p className="font-semibold">
                  <Cliente id={c.cliente} />
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">{a.cumplidas(c.cumplidas)}</p>
              </div>
              <p className="text-sm">
                <span className="text-ink-soft">{a.capacidad}: </span>
                <span className="font-mono">{fmt.peso(c.capacidadToneladas)}</span>
              </p>
              <p className="text-sm">
                <span className="text-ink-soft">{a.comprometido}: </span>
                <span className="font-mono">{fmt.peso(c.abiertoToneladas)}</span>
              </p>
              <Badge tone={c.bloqueado ? "warn" : "ok"}>
                {c.bloqueado ? a.bloqueadoCliente : a.alDia}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Concentracion({ estado }: { estado: EstadoChain }) {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const a = t.cartera;
  const capital = proveedor.capitalParaCredito;
  const limite = proveedor.concentracionMaxima;

  // The agent's own definition: open credit plus proposals waiting for a signature.
  const libro = calcularLibro(estado, (g) => precioReferencia(estado, g, precios));
  const filas = Object.entries(libro.porCliente)
    .map(([id, usd]) => ({ id: id as string | null, usd, parte: usd / capital }))
    .concat(
      libro.fueraDelLibroUsd > 0
        ? [{ id: null, usd: libro.fueraDelLibroUsd, parte: libro.fueraDelLibroUsd / capital }]
        : [],
    )
    .sort((x, y) => y.parte - x.parte);
  const escala = Math.max(limite * 1.5, ...filas.map((f) => f.parte));

  return (
    <section aria-labelledby="concentracion">
      <SectionTitle id="concentracion">{a.concentracion}</SectionTitle>
      <p className="mt-2 max-w-2xl text-sm text-ink-soft">
        {a.concentracionNota(fmt.porc(limite), fmt.usd(capital))}
      </p>
      {filas.length === 0 ? (
        <Vacio>{a.sinConcentracion}</Vacio>
      ) : (
        <ul className="mt-5 space-y-5">
          {filas.map((f) => {
            const pasa = f.id !== null && f.parte > limite;
            return (
              <li key={f.id ?? "fuera"}>
                <div className="flex flex-wrap items-baseline justify-between gap-3 text-sm">
                  <span>
                    <Cliente id={f.id} />
                  </span>
                  <span className="flex items-center gap-3 font-mono">
                    {pasa ? <Badge tone="warn">{a.pasaLimite}</Badge> : null}
                    {fmt.porc(f.parte)} · {fmt.usd(f.usd)}
                  </span>
                </div>
                <div className="relative mt-2 h-2 rounded-full bg-wash">
                  <div
                    className={cn("h-full rounded-full", pasa ? "bg-accent" : "bg-brand")}
                    style={{ width: `${Math.min((f.parte / escala) * 100, 100)}%` }}
                  />
                  <span
                    className="absolute -top-1 h-4 w-px bg-ink"
                    style={{ left: `${(limite / escala) * 100}%` }}
                    aria-hidden
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
