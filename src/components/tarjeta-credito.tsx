"use client";

import { CalendarClock, Gauge, History, Info, Percent, TrendingUp } from "lucide-react";
import { useState } from "react";
import { PagoRegistro, cubribleToneladas } from "@/components/pago-registro";
import { BarraPartes, Cliente, EstadoCredito } from "@/components/panel";
import { Badge, Button, Superficie } from "@/components/ui";
import { LIMITES, type EstadoChain, type PromesaChain } from "@/lib/chain/types";
import { useT } from "@/lib/i18n";
import type { MesaFirma } from "@/lib/wallet";
import { cn } from "@/lib/utils";

const DIA = 86_400_000;

/** A small labelled chip with an icon and the plain sentence on hover. */
function Chip({
  icono: Icono,
  children,
  titulo,
  tono = "neutral",
}: {
  icono: typeof Percent;
  children: React.ReactNode;
  titulo?: string;
  tono?: "neutral" | "warn" | "danger";
}) {
  return (
    <span
      title={titulo}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs whitespace-nowrap",
        tono === "neutral" && "bg-wash text-ink-soft",
        tono === "warn" && "bg-accent/15 text-warn",
        tono === "danger" && "bg-danger/15 text-danger",
      )}
    >
      <Icono className="size-3.5 shrink-0" aria-hidden />
      {children}
    </span>
  );
}

const colorGrano = { soya: "bg-ok", maiz: "bg-accent", trigo: "bg-brand" } as const;

/** One credit, readable in three seconds: what is owed, how much is paid, when it is due. */
export function TarjetaCredito({
  p,
  estado,
  ahora,
  puede,
  mesa,
  abierta,
  alAbrir,
  alCerrar,
}: {
  p: PromesaChain;
  estado: EstadoChain;
  ahora: number | null;
  puede: boolean;
  mesa: MesaFirma | null;
  /** The payment form is open on this card. */
  abierta: boolean;
  alAbrir: () => void;
  alCerrar: () => void;
}) {
  const { t, fmt } = useT();
  const [info, setInfo] = useState(false);
  const [condiciones, setCondiciones] = useState(false);
  const a = t.creditos;
  const d = t.decision;
  const c = p.condiciones;

  const precio = estado.precios[p.grano]?.usd ?? 0;
  const origen = p.origen !== p.id ? estado.promesas[p.origen] : undefined;
  const abierto = p.estado === "vigente" && !p.cedida && p.pendienteToneladas > 0;
  const dias = ahora === null ? null : Math.ceil((new Date(p.vence).getTime() - ahora) / DIA);
  const atrasado = p.vencida || (dias !== null && dias < 0 && p.estado === "vigente");
  const efectivoT = p.efectivoToneladas ?? 0;
  const granoT = Math.max(p.entregadoToneladas - efectivoT, 0);
  const nadaPagado = p.entregadoToneladas <= 0;

  // Why cash cannot be recorded on this credit, or null when it can.
  const red = estado.precios[p.grano];
  const razonEfectivo =
    !estado.admiteEfectivo
      ? a.pago.antigua
      : cubribleToneladas(p) <= 0
        ? a.pago.razones.fijado
        : !red ||
            ahora === null ||
            ahora - new Date(red.fecha).getTime() > LIMITES.vigenciaPrecioDias * DIA
          ? a.pago.razones.sinPrecio
          : null;

  return (
    <Superficie className="h-full space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold">
            <Cliente id={p.cliente} />
          </p>
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-soft">
            <span className={cn("size-2 rounded-full", colorGrano[p.grano])} aria-hidden />
            {t.granos[p.grano]}
            {p.montoUsd > 0 ? ` · ${a.venta} ${fmt.usd(p.montoUsd)}` : ""}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {p.arrastres > 0 ? <Badge tone="dark">{a.saldoPasado}</Badge> : null}
          <EstadoCredito vencida={p.vencida} estado={p.estado} />
          {p.cedida ? <Badge tone="dark">{a.cedida}</Badge> : null}
        </div>
      </div>

      {p.estado === "vigente" && p.pendienteToneladas > 0 ? (
        <div>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="titular text-3xl">
              {precio > 0 ? fmt.usd(p.pendienteToneladas * precio) : fmt.peso(p.pendienteToneladas)}
            </span>
            <span className="text-xs text-ink-soft">
              {a.debeHoy.toLowerCase()}
              {precio > 0 ? ` · ${a.enToneladas(fmt.peso(p.pendienteToneladas), t.granos[p.grano].toLowerCase())}` : ""}
            </span>
            {precio > 0 ? (
              <button
                type="button"
                aria-expanded={info}
                aria-label={a.info}
                title={a.info}
                onClick={() => setInfo(!info)}
                className="rounded-full text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Info className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </p>
          {info ? <p className="mt-1 text-xs text-ink-soft">{a.info}</p> : null}
        </div>
      ) : null}

      <div>
        <BarraPartes
          etiqueta={a.progreso(fmt.peso(p.entregadoToneladas), fmt.peso(p.adeudadoToneladas))}
          partes={[
            { valor: efectivoT, clase: "bg-accent" },
            { valor: granoT, clase: "bg-ok" },
            {
              valor: Math.max(p.adeudadoToneladas - p.entregadoToneladas, 0),
              clase: "bg-ink-soft/25",
            },
          ]}
        />
        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {nadaPagado ? (
            <p className="text-xs text-ink-soft">{a.cifras.nada}</p>
          ) : (
            <>
              <Cifra e={a.cifras.efectivo} v={fmt.usd(p.efectivoUsd ?? 0)} punto="bg-accent" />
              <Cifra e={a.cifras.grano} v={fmt.peso(granoT)} punto="bg-ok" />
            </>
          )}
          <Cifra e={a.cifras.pendiente} v={fmt.peso(p.pendienteToneladas)} punto="bg-ink-soft/40" />
        </dl>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {p.estado === "vigente" ? (
        <Chip
            icono={CalendarClock}
            tono={atrasado ? "danger" : dias !== null && dias < 30 ? "warn" : "neutral"}
          >
            {dias === null ? "" : atrasado && dias !== 0 ? a.vencido(Math.abs(dias)) : a.vence(Math.max(dias, 0))} · {fmt.fecha(p.vence)}
          </Chip>
        ) : null}
        <Chip icono={Percent} titulo={d.margen(fmt.porc(c.margen))}>
          {a.chips.margen(fmt.porc(c.margen))}
        </Chip>
        <Chip
          icono={TrendingUp}
          titulo={`${d.recargoTemprano(fmt.porc(c.recargoTemprano), c.diasTemprano)} ${d.recargoTardio(fmt.porc(c.recargoTardio))}`}
        >
          {a.chips.recargo(fmt.porc(c.recargoTemprano), fmt.porc(c.recargoTardio))}
        </Chip>
        <Chip icono={Gauge} titulo={d.umbral(fmt.porc(c.umbral))}>
          {a.chips.umbral(fmt.porc(c.umbral))}
        </Chip>
        {origen && origen.montoUsd > 0 ? (
          <Chip icono={History} titulo={a.viene(fmt.usd(origen.montoUsd), fmt.fecha(origen.vence))}>
            {a.chips.saldoDe(fmt.usd(origen.montoUsd))}
          </Chip>
        ) : null}
      </div>

      <div>
        <button
          type="button"
          aria-expanded={condiciones}
          onClick={() => setCondiciones(!condiciones)}
          className="text-xs text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {condiciones ? t.hoy.ocultar : t.hoy.verCondiciones}
        </button>
        {condiciones ? (
          <div className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-soft">
            <p>
              {a.terminos(
                fmt.porc(c.margen),
                fmt.porc(c.recargoTemprano),
                c.diasTemprano,
                fmt.porc(c.recargoTardio),
                fmt.porc(c.umbral),
              )}
            </p>
            {p.fijadoToneladas > 0 ? <p>{a.fijado(fmt.peso(p.fijadoToneladas))}</p> : null}
            {origen ? <p>{a.viene(fmt.usd(origen.montoUsd), fmt.fecha(origen.vence))}</p> : null}
            {p.arrastres > 0 && p.limiteTemprano ? (
              <p>
                {a.recargo(
                  fmt.porc(c.recargoTemprano),
                  fmt.fecha(p.limiteTemprano),
                  fmt.porc(c.recargoTardio),
                )}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {abierto && puede && p.cliente && mesa ? (
        abierta ? (
          <PagoRegistro
            promesa={p}
            precio={precio}
            mesa={mesa}
            razonEfectivo={razonEfectivo}
            alCerrar={alCerrar}
          />
        ) : (
          <Button variant="primary" className="min-h-10" onClick={alAbrir}>
            {a.registrarPago}
          </Button>
        )
      ) : null}
    </Superficie>
  );
}

function Cifra({ e, v, punto }: { e: string; v: string; punto: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <span className={cn("size-2 rounded-full", punto)} aria-hidden />
      <dt className="text-ink-soft">{e}</dt>
      <dd className="font-mono">{v}</dd>
    </div>
  );
}
