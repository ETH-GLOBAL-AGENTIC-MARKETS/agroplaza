"use client";

import { useEffect, useState } from "react";
import { EntregaInline } from "@/components/entrega";
import { PagoEfectivo, cubribleToneladas } from "@/components/pago-efectivo";
import {
  BarraPartes,
  TarjetasEsqueleto,
  Cliente,
  ErrorLectura,
  EstadoCredito,
  Vacio,
} from "@/components/panel";
import { useFirma } from "@/components/billetera";
import { Badge, Button, LinkButton, PageHeader, SectionTitle, Superficie } from "@/components/ui";
import { LIMITES, type EstadoChain, type PromesaChain } from "@/lib/chain/types";
import { historialCliente } from "@/lib/historial";
import { precioReferencia, useAhora, useEstado } from "@/lib/estado";
import { calcularLibro } from "@/lib/exposicion";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { proveedor } from "@/lib/proveedor";
import { useMarcarAlAbrir } from "@/lib/recorrido";
import { cn } from "@/lib/utils";

type Filtro = "todas" | PromesaChain["estado"] | "vencida";

/** The state a credit is shown in: overdue wins over open. */
const estadoVisible = (p: PromesaChain): Filtro => (p.vencida ? "vencida" : p.estado);
const DIA = 86_400_000;

export function CarteraView() {
  const alAbrir = useMarcarAlAbrir("cartera");
  useEffect(alAbrir, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { t } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const a = t.creditos;

  return (
    <>
      <PageHeader
        title={a.titulo}
        action={
          <LinkButton href="/credits/new" variant="primary">
            {a.nuevo}
          </LinkButton>
        }
      >
        {a.sub}
      </PageHeader>

      {error ? (
        <div className="mb-4">
          <ErrorLectura alReintentar={() => void recargar()} />
        </div>
      ) : null}

      {cargando && !estado ? (
        <TarjetasEsqueleto n={4} className="grid gap-3 lg:grid-cols-2" />
      ) : estado ? (
        <>
          <Creditos estado={estado} />
          <Clientes estado={estado} />
        </>
      ) : null}
    </>
  );
}

function Creditos({ estado }: { estado: EstadoChain }) {
  const { t, fmt } = useT();
  const { puede } = useFirma();
  const ahora = useAhora();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [accion, setAccion] = useState<{ id: number; tipo: "entrega" | "pago" } | null>(null);
  const { mesa } = useFirma();
  const granoT = (p: PromesaChain) => Math.max(p.entregadoToneladas - (p.efectivoToneladas ?? 0), 0);
  // Why cash cannot be recorded on this credit, or null when it can.
  const razonSinPago = (p: PromesaChain): string | null => {
    if (!estado.admiteEfectivo) return a.pago.razones.antigua;
    if (p.cedida) return a.pago.razones.cedida;
    if (cubribleToneladas(p) <= 0) return a.pago.razones.fijado;
    const red = estado.precios[p.grano];
    if (!red || ahora === null || ahora - new Date(red.fecha).getTime() > LIMITES.vigenciaPrecioDias * 86_400_000) {
      return a.pago.razones.sinPrecio;
    }
    return null;
  };
  const a = t.creditos;

  const presentes = (["vigente", "vencida", "saldada", "arrastrada", "incumplida"] as const).filter(
    (e) => estado.promesas.some((p) => estadoVisible(p) === e),
  );
  const lista = estado.promesas
    .filter((p) => filtro === "todas" || estadoVisible(p) === filtro)
    .toReversed();

  return (
    <section aria-labelledby="creditos" className="mb-8">
      <SectionTitle id="creditos" className="sr-only">
        {a.titulo}
      </SectionTitle>
      <div role="group" aria-label={a.titulo} className="mb-3 flex flex-wrap gap-2">
        {(["todas", ...presentes] as const).map((f) => (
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
            {f === "todas" ? a.todos : t.comun.estados[f]}
          </button>
        ))}
      </div>

      {estado.promesas.length === 0 ? (
        <Superficie>
          <Vacio>{a.sinNinguno}</Vacio>
        </Superficie>
      ) : lista.length === 0 ? (
        <Superficie>
          <Vacio>{a.sinFiltro}</Vacio>
        </Superficie>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {lista.map((p) => {
            const origen = p.origen !== p.id ? estado.promesas[p.origen] : undefined;
            const abierto = p.estado === "vigente" && !p.cedida && p.pendienteToneladas > 0;
            const dias =
              ahora === null ? null : Math.ceil((new Date(p.vence).getTime() - ahora) / DIA);
            const atrasado = p.vencida || (dias !== null && dias < 0 && p.estado === "vigente");
            return (
              <li key={p.id}>
                <Superficie className="h-full space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        <Cliente id={p.cliente} />
                      </p>
                      <p className="text-xs text-ink-soft">
                        {t.granos[p.grano]}
                        {p.montoUsd > 0 ? ` · ${a.venta} ${fmt.usd(p.montoUsd)}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {p.arrastres > 0 ? <Badge tone="dark">{a.saldoPasado}</Badge> : null}
                      <EstadoCredito vencida={p.vencida} estado={p.estado} />
                      {p.cedida ? <Badge tone="dark">{a.cedida}</Badge> : null}
                    </div>
                  </div>

                  {p.estado === "vigente" && p.pendienteToneladas > 0 ? (
                    <p>
                      <span className="text-xs text-ink-soft">{a.debeHoy} </span>
                      <span className="font-display text-xl font-bold">
                        {(estado.precios[p.grano]?.usd ?? 0) > 0
                          ? fmt.usd(p.pendienteToneladas * (estado.precios[p.grano]?.usd ?? 0))
                          : fmt.peso(p.pendienteToneladas)}
                      </span>
                      {(estado.precios[p.grano]?.usd ?? 0) > 0 ? (
                        <span className="text-xs text-ink-soft">
                          {" "}
                          {a.debeEnGrano(fmt.peso(p.pendienteToneladas), t.granos[p.grano].toLowerCase())}
                        </span>
                      ) : null}
                    </p>
                  ) : null}

                  <div>
                    <BarraPartes
                      etiqueta={a.progreso(
                        fmt.peso(p.entregadoToneladas),
                        fmt.peso(p.adeudadoToneladas),
                      )}
                      partes={[
                        { valor: granoT(p), clase: "bg-ok" },
                        { valor: p.efectivoToneladas ?? 0, clase: "bg-accent" },
                        { valor: Math.max(p.adeudadoToneladas - p.entregadoToneladas, 0), clase: "bg-ink-soft/25" },
                      ]}
                    />
                    <p className="mt-1.5 font-mono text-xs text-ink-soft">
                      {a.leyenda(
                        fmt.peso(p.efectivoToneladas ?? 0),
                        fmt.usd(p.efectivoUsd ?? 0),
                        fmt.peso(granoT(p)),
                        fmt.peso(p.pendienteToneladas),
                      )}
                    </p>
                  </div>

                  <p className={cn("text-sm", atrasado && "font-semibold text-danger")}>
                    {dias === null
                      ? fmt.fecha(p.vence)
                      : atrasado
                        ? a.vencido(Math.abs(dias))
                        : a.vence(dias)}{" "}
                    <span className="font-normal text-ink-soft">({fmt.fecha(p.vence)})</span>
                  </p>

                  <p className="text-xs leading-relaxed text-ink-soft">
                    {a.terminos(
                      fmt.porc(p.condiciones.margen),
                      fmt.porc(p.condiciones.recargoTemprano),
                      p.condiciones.diasTemprano,
                      fmt.porc(p.condiciones.recargoTardio),
                      fmt.porc(p.condiciones.umbral),
                    )}
                  </p>
                  {p.fijadoToneladas > 0 ? (
                    <p className="text-xs text-ink-soft">{a.fijado(fmt.peso(p.fijadoToneladas))}</p>
                  ) : null}
                  {origen ? (
                    <p className="text-xs text-ink-soft">
                      {a.viene(fmt.usd(origen.montoUsd), fmt.fecha(origen.vence))}
                    </p>
                  ) : null}
                  {p.arrastres > 0 && p.limiteTemprano ? (
                    <p className="text-xs text-ink-soft">
                      {a.recargo(
                        fmt.porc(p.condiciones.recargoTemprano),
                        fmt.fecha(p.limiteTemprano),
                        fmt.porc(p.condiciones.recargoTardio),
                      )}
                    </p>
                  ) : null}

                  {abierto && puede && p.cliente ? (
                    <div className="space-y-3">
                      {accion?.id === p.id && accion.tipo === "entrega" ? (
                        <EntregaInline
                          cliente={p.cliente}
                          pendiente={p.pendienteToneladas}
                          alCerrar={() => setAccion(null)}
                        />
                      ) : accion?.id === p.id && accion.tipo === "pago" && mesa ? (
                        <PagoEfectivo
                          promesa={p}
                          precio={estado.precios[p.grano]?.usd ?? 0}
                          mesa={mesa}
                          alCerrar={() => setAccion(null)}
                        />
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            className="min-h-10"
                            onClick={() => setAccion({ id: p.id, tipo: "entrega" })}
                          >
                            {a.entrega}
                          </Button>
                          {razonSinPago(p) === null ? (
                            <Button
                              variant="outline"
                              className="min-h-10"
                              onClick={() => setAccion({ id: p.id, tipo: "pago" })}
                            >
                              {a.pagoEfectivo}
                            </Button>
                          ) : null}
                        </div>
                      )}
                      {razonSinPago(p) ? (
                        <p className="text-xs text-ink-soft">{razonSinPago(p)}</p>
                      ) : null}
                    </div>
                  ) : null}
                </Superficie>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Clientes({ estado }: { estado: EstadoChain }) {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const a = t.creditos;
  const capital = proveedor.capitalParaCredito;
  const limite = proveedor.concentracionMaxima;
  // The agent's own definition: open credit plus proposals waiting for a signature.
  const libro = calcularLibro(estado, (g) => precioReferencia(estado, g, precios));
  const parte = (c: { cliente: string | null }) =>
    c.cliente ? (libro.porCliente[c.cliente] ?? 0) / capital : 0;

  return (
    <section aria-labelledby="clientes">
      <SectionTitle id="clientes" className="mb-1">
        {a.clientes}
      </SectionTitle>
      <p className="mb-3 text-xs text-ink-soft">{a.concentracion(fmt.porc(limite), fmt.usd(capital))}</p>
      {estado.clientes.length === 0 ? (
        <Superficie>
          <Vacio>{a.sinClientes}</Vacio>
        </Superficie>
      ) : (
        <Superficie className="p-0 sm:p-0">
          <ul className="divide-y divide-line">
            {estado.clientes.map((c) => {
              const p = parte(c);
              return (
                <li
                  key={c.hash}
                  className="grid gap-2 px-4 py-3 text-sm sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-6"
                >
                  <div>
                    <p className="font-medium">
                      <Cliente id={c.cliente} />
                    </p>
                    <p className="text-xs text-ink-soft">{a.cumplidas(c.cumplidas)}</p>
                    {c.cliente ? <RegistroCliente estado={estado} cliente={c.cliente} /> : null}
                  </div>
                  <p>
                    <span className="text-ink-soft">{a.capacidad}: </span>
                    <span className="font-mono">{fmt.peso(c.capacidadToneladas)}</span>
                  </p>
                  <p>
                    <span className="text-ink-soft">{a.comprometido}: </span>
                    <span className="font-mono">{fmt.peso(c.abiertoToneladas)}</span>
                    {c.cliente ? (
                      <span className={cn("ml-2 font-mono text-xs", p > limite ? "text-danger" : "text-ink-soft")}>
                        {fmt.porc(p)}
                        {p > limite ? ` · ${a.pasaLimite}` : ""}
                      </span>
                    ) : null}
                  </p>
                  <Badge tone={c.bloqueado ? "warn" : "ok"}>
                    {c.bloqueado ? a.bloqueadoCliente : a.alDia}
                  </Badge>
                </li>
              );
            })}
          </ul>
        </Superficie>
      )}
    </section>
  );
}

/** "2 créditos · 1 saldado · US$ 5.200 en efectivo" */
function RegistroCliente({ estado, cliente }: { estado: EstadoChain; cliente: string }) {
  const { t, fmt } = useT();
  const h = historialCliente(estado, cliente);
  if (h.creditos === 0) return null;
  return (
    <p className="text-xs text-ink-soft">
      {t.creditos.registroCliente(h.creditos, h.saldados, h.efectivoUsd > 0 ? fmt.usd(h.efectivoUsd) : null)}
    </p>
  );
}
