"use client";

import {
  CircleCheck,
  CircleX,
  Clock,
  PenLine,
  ShieldAlert,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import type { Condiciones, Decision, DecisionRegistrada } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import { nombreCliente } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Enlace } from "./panel";
import { Superficie } from "./ui";

type Tono = "ok" | "warn" | "danger" | "neutral";

const salida: Record<Decision["resultado"], { tono: Tono; icono: LucideIcon }> = {
  ejecuta: { tono: "ok", icono: CircleCheck },
  recorta: { tono: "ok", icono: CircleCheck },
  rechaza: { tono: "warn", icono: CircleX },
  "pide-firma": { tono: "warn", icono: PenLine },
  espera: { tono: "neutral", icono: Clock },
  bloqueada: { tono: "danger", icono: ShieldAlert },
};

const claseTono: Record<Tono, string> = {
  ok: "bg-ok/12 text-ok",
  warn: "bg-accent/15 text-warn",
  danger: "bg-danger/15 text-danger",
  neutral: "bg-wash text-ink-soft",
};

/** Replace directory ids (c-101) in the agent's prose by the client's name. */
export const conNombres = (texto: string) =>
  texto.replace(/\bc-\d{3}\b/g, (id) => nombreCliente(id) ?? id);

/** First number in `datos` whose key matches. */
const dato = (d: Decision, patron: RegExp) => {
  const par = Object.entries(d.datos ?? {}).find(
    ([k, v]) => patron.test(k) && typeof v === "number",
  );
  return par ? par[1] : undefined;
};

/** One decision of the agent: what it did in plain words, the facts, and why. */
export function DecisionCard({
  decision,
  tema,
  plazoDias,
  completa = true,
}: {
  decision: Decision | DecisionRegistrada;
  /** Topic id, to link the message in the record. */
  tema?: string | null;
  plazoDias?: number;
  /** Offer the terms and numbers on request. */
  completa?: boolean;
}) {
  const { t, fmt, lang } = useT();
  const d = t.decision;
  const [largo, setLargo] = useState(false);
  const [detalle, setDetalle] = useState(false);
  const registrada = "secuencia" in decision ? decision : null;
  const { tono, icono: Icono } = salida[decision.resultado];

  const cliente = nombreCliente(decision.cliente ?? null) ?? d.cliente;
  const monto = decision.montoUsd !== undefined ? fmt.usd(decision.montoUsd) : null;
  const peso = decision.toneladas !== undefined ? fmt.peso(decision.toneladas) : null;
  const grano = decision.grano ? t.granos[decision.grano] : "";
  const pedido = dato(decision, /(pedid|solicit)/i);

  const hecha = decision.resultado === "ejecuta" || decision.resultado === "recorta";
  const accion = {
    credito: d.accion.credito(monto, cliente),
    capacidad: d.accion.capacidad(cliente),
    precio: d.accion.precio,
    fijar: d.accion.fijar,
    ceder: d.accion.ceder(cliente),
    canjear: d.accion.canjear,
    resolver: d.accion.resolver(cliente),
    esperar: d.accion.esperar,
  }[decision.tipo];
  const hechoTexto = {
    credito:
      decision.resultado === "recorta"
        ? d.ok.recorta(monto ?? "", pedido !== undefined ? fmt.usd(pedido) : null)
        : d.ok.credito(monto ?? "", cliente),
    capacidad: d.ok.capacidad(peso ?? "", cliente),
    precio: d.ok.precio(grano),
    fijar: d.ok.fijar(peso ?? ""),
    ceder: d.ok.ceder(cliente),
    canjear: d.ok.canjear(peso ?? "", grano),
    resolver: d.ok.resolver(cliente, peso),
    esperar: d.ok.esperar,
  }[decision.tipo];
  const verdicto =
    decision.resultado === "espera"
      ? d.espera
      : hecha
        ? hechoTexto
        : decision.resultado === "pide-firma"
          ? d.firma(accion)
          : decision.resultado === "bloqueada"
            ? d.bloqueada(accion)
            : d.rechaza(accion);

  // Up to four facts the decision carries.
  const plazo = plazoDias ?? dato(decision, /(plazo|dias)/i);
  const hechos: [string, string][] = [];
  if (monto && decision.tipo !== "capacidad") hechos.push([d.hechos.monto, monto]);
  if (peso) hechos.push([d.hechos.toneladas, peso]);
  if (decision.condiciones) hechos.push([d.hechos.margen, fmt.porc(decision.condiciones.margen)]);
  if (plazo) hechos.push([d.hechos.plazo, d.dias(Math.round(plazo))]);
  const principales = hechos.slice(0, 4);

  const motivo = conNombres(lang === "en" && decision.motivoEn ? decision.motivoEn : decision.motivo);
  const largoTexto = motivo.length > 230;
  // The agent's own figures, without the ones already shown above and without
  // the same number under two names (it often sends both "pedido" and "solicitado").
  const vistos = new Set<string>();
  const datos = Object.entries(decision.datos ?? {}).filter(([clave, v]) => {
    if (typeof v !== "number") return false;
    if (/^(monto|plazo|grano)[_ ]?(usd|dias|kg)?$/i.test(clave)) return false;
    const igual = `${/usd|precio|capital/i.test(clave) ? "usd" : "n"}:${v}`;
    if (vistos.has(igual)) return false;
    vistos.add(igual);
    return true;
  });
  const hayDetalle = completa && (decision.condiciones || datos.length > 0);

  return (
    <Superficie
      tono={decision.resultado === "pide-firma" ? "acento" : "normal"}
      className="space-y-3"
    >
      <article className="space-y-3">
        <div className="flex items-start gap-3">
          <span
            className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-full", claseTono[tono])}
          >
            <Icono className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="font-semibold leading-snug">{verdicto}</p>
            <p className="mt-0.5 text-xs text-ink-soft">{fmt.fechaHora(decision.fecha)}</p>
          </div>
        </div>

        {principales.length > 0 ? (
          <dl className="flex flex-wrap gap-x-6 gap-y-2 rounded-xl bg-wash/60 px-3 py-2">
            {principales.map(([e, v]) => (
              <div key={e}>
                <dt className="text-[11px] text-ink-soft">{e}</dt>
                <dd className="font-mono text-sm">{v}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        <div>
          <p className="text-xs font-medium text-ink-soft">{d.por}</p>
          <p className={cn("mt-1 text-sm leading-relaxed", !largo && "line-clamp-3")}>{motivo}</p>
          {largoTexto ? (
            <button
              type="button"
              onClick={() => setLargo(!largo)}
              className="mt-1 text-xs text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {largo ? d.verMenos : d.verMas}
            </button>
          ) : null}
        </div>

        {decision.resultado === "pide-firma" ? (
          <p className="text-sm text-warn">{d.firmaNota}</p>
        ) : null}
        {decision.resultado === "bloqueada" ? (
          <p className="text-sm text-danger">{d.bloqueadaNota}</p>
        ) : null}
        {decision.sinRegistro ? (
          <p className="flex items-center gap-1.5 text-xs text-warn">
            <TriangleAlert className="size-3.5" aria-hidden />
            {d.sinRegistro}
          </p>
        ) : null}

        {hayDetalle ? (
          <div>
            <button
              type="button"
              aria-expanded={detalle}
              onClick={() => setDetalle(!detalle)}
              className="text-xs text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {detalle ? d.ocultar : d.detalle}
            </button>
            {detalle ? (
              <div className="mt-3 space-y-4">
                {decision.condiciones ? (
                  <div>
                    <p className="text-xs font-medium text-ink-soft">{d.condiciones}</p>
                    <ul className="mt-1.5 space-y-1 text-sm text-ink-soft">
                      {terminos(decision.condiciones, d, fmt).map((linea) => (
                        <li key={linea}>{linea}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {datos.length > 0 ? (
                  <div>
                    <p className="text-xs font-medium text-ink-soft">{d.numeros}</p>
                    <dl className="mt-1.5 grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
                      {datos.map(([clave, valor]) => (
                        <div key={clave}>
                          <dt className="text-[11px] text-ink-soft">
                            {etiquetaDato(clave, d)}
                          </dt>
                          <dd className="font-mono text-sm">{numero(clave, valor, fmt)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {decision.tx || (registrada && tema) ? (
          <p className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3">
            {decision.tx ? <Enlace href={enlaces.tx(decision.tx)}>{d.comprobante}</Enlace> : null}
            {registrada && tema ? (
              <Enlace href={`${enlaces.tema(tema)}/message/${registrada.secuencia}`}>
                {d.registro}
              </Enlace>
            ) : null}
          </p>
        ) : null}
      </article>
    </Superficie>
  );
}

/** Label of one of the agent's numbers: known keys, cash figures, or the key as words. */
function etiquetaDato(clave: string, d: ReturnType<typeof useT>["t"]["decision"]) {
  if (d.claves[clave]) return d.claves[clave];
  if (/efectivo/i.test(clave)) {
    return /usd/i.test(clave) ? d.efectivoUsd : /(tonel|[a-z]T$)/.test(clave) ? d.efectivoToneladas : d.efectivo;
  }
  return frase(clave);
}

/** The key as a short phrase, when the dictionary does not know it. */
const frase = (clave: string) =>
  clave
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
    .replace(/([0-9])([A-Za-z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase();

/** The agent names its numbers freely, so the unit is read from the key. */
function numero(clave: string, valor: number, fmt: ReturnType<typeof useT>["fmt"]) {
  if (/usd|monto|capital|precio/i.test(clave)) return fmt.usd(valor);
  if (/(toneladas|tonel\w*|[a-z]T)$/.test(clave)) return fmt.peso(valor);
  if (/(pct|porc\w*|ratio)$/i.test(clave)) return `${fmt.num(valor)}%`;
  if (/(margen|recargo|umbral|concentr\w*)$/i.test(clave) && Math.abs(valor) <= 1) {
    return fmt.porc(valor);
  }
  return fmt.num(valor);
}

function terminos(
  c: Condiciones,
  d: ReturnType<typeof useT>["t"]["decision"],
  fmt: ReturnType<typeof useT>["fmt"],
) {
  return [
    d.margen(fmt.porc(c.margen)),
    d.recargoTemprano(fmt.porc(c.recargoTemprano), c.diasTemprano),
    d.recargoTardio(fmt.porc(c.recargoTardio)),
    d.umbral(fmt.porc(c.umbral)),
  ];
}
