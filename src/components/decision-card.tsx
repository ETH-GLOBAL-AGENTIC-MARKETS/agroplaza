"use client";

import { PenLine, ShieldAlert, TriangleAlert } from "lucide-react";
import type { Condiciones, Decision, DecisionRegistrada } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Cliente, Enlace } from "./panel";
import { Badge } from "./ui";

const tonos = {
  ejecuta: "ok",
  recorta: "ok",
  rechaza: "warn",
  "pide-firma": "warn",
  espera: "neutral",
  bloqueada: "danger",
} as const;

/** Result wording by type: a capacity set is not a credit granted. */
function resultadoVisible(
  decision: Decision,
  d: ReturnType<typeof useT>["t"]["decision"],
) {
  const hecha = decision.resultado === "ejecuta" || decision.resultado === "recorta";
  if (hecha && decision.tipo !== "credito") return d.hecho[decision.tipo];
  if (decision.resultado === "espera" && decision.tipo !== "credito") return d.resultados.espera;
  return d.resultados[decision.resultado];
}

/** The key as a short phrase, when the dictionary does not know it. */
const frase = (clave: string) =>
  clave
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
    .replace(/([0-9])([A-Za-z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .toLowerCase();

/** One decision of the agent, with its reason and the numbers behind it. */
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
  /** Terms and numbers too, not only the headline and the reason. */
  completa?: boolean;
}) {
  const { t, fmt } = useT();
  const d = t.decision;
  const registrada = "secuencia" in decision ? decision : null;
  const c = decision.condiciones;
  // The result already names the type when it says what was done.
  const hecha = decision.resultado === "ejecuta" || decision.resultado === "recorta";
  const mostrarTipo =
    decision.tipo === "credito" || !(hecha || decision.tipo === "esperar");

  // The agent names its numbers freely, so the unit is read from the key.
  const numero = (clave: string, valor: number) => {
    if (/usd|monto|capital|precio/i.test(clave)) return fmt.usd(valor);
    if (/(toneladas|tonel\w*|[a-z]T)$/.test(clave)) return fmt.peso(valor);
    if (/(pct|porc\w*|ratio)$/i.test(clave)) return `${fmt.num(valor)}%`;
    if (/(margen|recargo|umbral|concentr\w*)$/i.test(clave) && Math.abs(valor) <= 1) {
      return fmt.porc(valor);
    }
    return fmt.num(valor);
  };

  return (
    <article>
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-soft">
        {mostrarTipo ? <Badge>{d.tipos[decision.tipo]}</Badge> : null}
        <Badge tone={tonos[decision.resultado]}>
          {decision.resultado === "pide-firma" ? (
            <PenLine className="size-3" aria-hidden />
          ) : decision.resultado === "bloqueada" ? (
            <ShieldAlert className="size-3" aria-hidden />
          ) : null}
          {resultadoVisible(decision, d)}
        </Badge>
        <span>{fmt.fechaHora(decision.fecha)}</span>
      </div>

      {decision.cliente || decision.montoUsd !== undefined || decision.toneladas !== undefined ? (
        <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          {decision.cliente ? (
            <span className="font-semibold">
              <Cliente id={decision.cliente} />
            </span>
          ) : null}
          {decision.montoUsd !== undefined ? (
            <span className="titular text-2xl">{fmt.usd(decision.montoUsd)}</span>
          ) : null}
          {decision.toneladas !== undefined ? (
            <span className="font-mono text-sm text-ink-soft">
              {decision.tipo === "capacidad"
                ? d.capacidad(fmt.peso(decision.toneladas))
                : `${decision.tipo === "credito" ? d.toneladas : d.tonelada}: ${fmt.peso(decision.toneladas)}`}
            </span>
          ) : null}
          {plazoDias ? (
            <span className="font-mono text-xs text-ink-soft">{d.plazo(plazoDias)}</span>
          ) : null}
        </p>
      ) : null}

      <p className="mt-3 text-sm leading-relaxed">{decision.motivo}</p>

      {decision.resultado === "pide-firma" ? (
        <p className="mt-2 text-sm text-warn">{d.firma}</p>
      ) : null}
      {decision.resultado === "bloqueada" ? (
        <p className="mt-2 text-sm text-danger">{d.bloqueadaNota}</p>
      ) : null}
      {decision.sinRegistro ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-warn">
          <TriangleAlert className="size-3.5" aria-hidden />
          {d.sinRegistro}
        </p>
      ) : null}

      {completa && c ? (
        <div className="mt-5">
          <p className="etiqueta text-ink-soft">{d.condiciones}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
            {terminos(c, d, fmt).map((linea) => (
              <li key={linea} className="flex gap-2">
                <span className="mt-2 size-1 shrink-0 rounded-full bg-brand" aria-hidden />
                {linea}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {completa && decision.datos && Object.keys(decision.datos).length > 0 ? (
        <div className="mt-5">
          <p className="etiqueta text-ink-soft">{d.numeros}</p>
          <dl className="mt-2 grid grid-cols-2 gap-x-5 gap-y-3 sm:grid-cols-3">
            {Object.entries(decision.datos)
              .filter(([, valor]) => typeof valor === "number")
              .map(([clave, valor]) => (
              <div key={clave}>
                <dt className="text-xs text-ink-soft">{d.claves[clave] ?? frase(clave)}</dt>
                <dd className="font-mono text-sm">{numero(clave, valor)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {decision.tx || (registrada && tema) ? (
        <p className={cn("mt-4 flex flex-wrap gap-x-5 gap-y-1")}>
          {decision.tx ? <Enlace href={enlaces.tx(decision.tx)}>{d.comprobante}</Enlace> : null}
          {registrada && tema ? (
            <Enlace href={`${enlaces.tema(tema)}/message/${registrada.secuencia}`}>
              {d.mensaje}
            </Enlace>
          ) : null}
        </p>
      ) : null}
    </article>
  );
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
