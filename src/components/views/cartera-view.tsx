"use client";

import { useEffect, useState } from "react";
import { TarjetaCredito } from "@/components/tarjeta-credito";
import {
  TarjetasEsqueleto,
  Cliente,
  ErrorLectura,
  Vacio,
} from "@/components/panel";
import { useFirma } from "@/components/billetera";
import { Badge, LinkButton, PageHeader, SectionTitle, Superficie } from "@/components/ui";
import { type EstadoChain, type PromesaChain } from "@/lib/chain/types";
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
  const { t } = useT();
  const { puede, mesa } = useFirma();
  const ahora = useAhora();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [abierta, setAbierta] = useState<number | null>(null);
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
          {lista.map((p) => (
            <li key={p.id}>
              <TarjetaCredito
                p={p}
                estado={estado}
                ahora={ahora}
                puede={puede}
                mesa={mesa}
                abierta={abierta === p.id}
                alAbrir={() => setAbierta(p.id)}
                alCerrar={() => setAbierta(null)}
              />
            </li>
          ))}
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
