"use client";

import { Check, ChevronDown } from "lucide-react";
import Link from "next/link";
import type { DecisionRegistrada, EstadoChain } from "@/lib/chain/types";
import { useT } from "@/lib/i18n";
import { marcar, useRegistro } from "@/lib/recorrido";
import { cn } from "@/lib/utils";
import { Badge } from "./ui";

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

/** Guided tour: six steps, what is done, what is next. */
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
  const todos = hechos.every(Boolean);
  const plegado = registro.plegado === 1;

  const pasos: { href: string; ancla?: string; nota?: string }[] = [
    { href: "/evaluar", nota: r.pista },
    { href: "/hoy", ancla: "#firmas" },
    { href: "/cartera" },
    { href: "/silo" },
    {
      href: "/hoy",
      nota: corto ? r.vence(fmt.peso(corto.pendienteToneladas), fmt.fechaHora(corto.vence)) : undefined,
    },
    { href: "/caja" },
  ];
  const estadoDe = (i: number): Marca =>
    hechos[i] ? "hecho" : i === siguiente ? "siguiente" : "pendiente";

  return (
    <section aria-labelledby="recorrido" className="mb-13">
      <button
        type="button"
        onClick={() => marcar(clave, "plegado", plegado ? 0 : 1)}
        aria-expanded={!plegado}
        className="flex w-full min-h-11 items-center justify-between gap-3 text-left"
      >
        <span id="recorrido" className="etiqueta text-ink-soft">
          {r.titulo}
          {todos ? ` · ${r.completo}` : ` · ${hechos.filter(Boolean).length}/6`}
        </span>
        <ChevronDown
          className={cn("size-4 text-ink-soft transition-transform", !plegado && "rotate-180")}
          aria-hidden
        />
      </button>
      {plegado ? null : (
        <ol className="mt-1 grid gap-x-8 sm:grid-cols-2">
          {pasos.map((p, i) => {
            const e = estadoDe(i);
            return (
              <li
                key={i}
                className={cn(
                  "flex items-start gap-3 border-t py-3",
                  e === "siguiente" ? "border-accent" : "border-line",
                  e === "pendiente" && "opacity-70",
                )}
              >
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
                  <p className={e === "siguiente" ? "font-semibold" : undefined}>{r.pasos[i]}</p>
                  {p.nota && e !== "hecho" ? (
                    <p className="mt-1 text-xs text-ink-soft">{p.nota}</p>
                  ) : null}
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <Badge tone={e === "hecho" ? "ok" : e === "siguiente" ? "warn" : "neutral"}>
                      {r.marcas[e]}
                    </Badge>
                    {puede ? (
                      <Link
                        href={`${p.href}${p.ancla ?? ""}`}
                        className="text-xs text-accent underline-offset-4 hover:underline"
                      >
                        {r.ir[i]}
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
