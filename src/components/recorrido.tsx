"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import type { DecisionRegistrada, EstadoChain } from "@/lib/chain/types";
import { useT } from "@/lib/i18n";
import { marcar, useRegistro } from "@/lib/recorrido";
import { cn } from "@/lib/utils";
import { Badge, Superficie } from "./ui";

type Marca = "hecho" | "siguiente" | "pendiente";

const tiempo = (iso: string) => new Date(iso).getTime();

/** The opening book's short credit: maize, mostly delivered, the first to fall due. */
export function creditoQueVence(estado: EstadoChain) {
  return estado.promesas
    .filter(
      (p) =>
        p.estado === "vigente" &&
        !p.cedida &&
        p.grano === "maiz" &&
        p.adeudadoToneladas > 0 &&
        p.entregadoToneladas / p.adeudadoToneladas >= 0.8 &&
        p.pendienteToneladas > 0,
    )
    .sort((a, b) => tiempo(a.vence) - tiempo(b.vence))[0];
}

/** Guided tour: the next step as one sentence and one button; the six steps on request. */
export function Recorrido({
  estado,
  decisiones,
  puede,
}: {
  estado: EstadoChain | null;
  decisiones: DecisionRegistrada[] | null;
  /** On the person's own desk the buttons lead to the screens; elsewhere it is read-only. */
  puede: boolean;
}) {
  const { t, fmt } = useT();
  const { clave, registro } = useRegistro();
  const r = t.recorrido;
  if (!estado) return null;

  const ds = decisiones ?? [];
  const primera = (f: (d: DecisionRegistrada) => boolean) => {
    const m = ds.filter(f).map((d) => tiempo(d.fecha));
    return m.length ? Math.min(...m) : null;
  };
  const t1 = primera((d) => d.tipo === "credito");
  const t5 = primera((d) => d.tipo === "resolver");
  const hay = (...tipos: string[]) => ds.some((d) => tipos.includes(d.tipo));
  const decididas = estado.propuestas.some((p) => p.estado !== "pendiente");
  const pendiente = estado.propuestas.some((p) => p.estado === "pendiente");
  const corto = creditoQueVence(estado);

  const hechos = [
    t1 !== null,
    decididas,
    t1 !== null && registro.cartera !== undefined && registro.cartera > t1,
    registro.silo !== undefined,
    t5 !== null,
    hay("ceder", "canjear") || (t5 !== null && registro.caja !== undefined && registro.caja > t5),
  ];
  const siguiente = pendiente && !hechos[1] ? 1 : hechos.findIndex((h) => !h);
  const hechosN = hechos.filter(Boolean).length;
  const todos = siguiente === -1;
  const abierto = registro.expandido === 1;

  const destinos = ["/credits/new", "/today#firmas", "/credits", "/credits", "#agente-hizo", "/cash"];
  const notas = [
    r.pista,
    undefined,
    undefined,
    undefined,
    corto ? r.vence(fmt.peso(corto.pendienteToneladas), fmt.fechaHora(corto.vence)) : undefined,
    undefined,
  ];
  const estadoDe = (i: number): Marca =>
    hechos[i] ? "hecho" : i === siguiente ? "siguiente" : "pendiente";

  return (
    <Superficie className="mb-4" aria-labelledby="sigue">
      {todos ? (
        <p id="sigue" className="flex items-center gap-2 text-sm">
          <Check className="size-4 text-ok" aria-hidden />
          {r.completo}
        </p>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="min-w-0 flex-1 basis-72">
            <p className="text-xs text-ink-soft">
              <span id="sigue" className="font-semibold text-accent">
                {r.sigue}
              </span>{" "}
              · {r.paso(siguiente + 1)}
            </p>
            <p className="mt-1 font-semibold leading-snug">{r.pasos[siguiente]}</p>
            {notas[siguiente] ? (
              <p className="mt-1 text-xs text-ink-soft">{notas[siguiente]}</p>
            ) : null}
          </div>
          {puede ? (
            <Link
              href={destinos[siguiente]}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-canvas transition-colors hover:bg-accent-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {r.boton[siguiente]}
            </Link>
          ) : (
            <p className="text-xs text-ink-soft">{r.muestra}</p>
          )}
        </div>
      )}
      <div
        className="mt-3 h-1 overflow-hidden rounded-full bg-wash"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={6}
        aria-valuenow={hechosN}
        aria-label={r.paso(Math.min(hechosN + 1, 6))}
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${(hechosN / 6) * 100}%` }} />
      </div>
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => marcar(clave, "expandido", abierto ? 0 : 1)}
        className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs text-ink-soft underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent"
      >
        {abierto ? r.ocultarPasos : r.verPasos}
        <ChevronDown className={cn("size-3.5 transition-transform", abierto && "rotate-180")} aria-hidden />
      </button>
      {abierto ? (
        <ol className="mt-1 grid gap-x-8 sm:grid-cols-2">
          {r.pasos.map((paso, i) => {
            const e = estadoDe(i);
            return (
              <li key={i} className="flex items-start gap-3 border-t border-line py-2.5">
                <span
                  className={cn(
                    "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs",
                    e === "hecho" && "bg-ok/15 text-ok",
                    e === "siguiente" && "bg-accent text-canvas",
                    e === "pendiente" && "bg-wash text-ink-soft",
                  )}
                >
                  {e === "hecho" ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className={cn(e === "pendiente" && "text-ink-soft")}>{paso}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <Badge tone={e === "hecho" ? "ok" : e === "siguiente" ? "warn" : "neutral"}>
                      {r.marcas[e]}
                    </Badge>
                    {puede ? (
                      <Link
                        href={destinos[i]}
                        className="text-xs text-accent underline-offset-4 hover:underline"
                      >
                        {r.boton[i]}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}
    </Superficie>
  );
}
