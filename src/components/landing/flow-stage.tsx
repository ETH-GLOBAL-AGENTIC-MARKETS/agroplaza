"use client";

import {
  Bot,
  Coins,
  FileCheck2,
  ScrollText,
  Store,
  Tractor,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useMdUp, useMounted } from "./hooks";

type NodoId =
  | "productor"
  | "agente"
  | "insumos"
  | "silo"
  | "contrato"
  | "registro"
  | "fondo";
type Chip = "cupo" | "motivo" | "venta" | "promesa" | "precio" | "dolares";

const nodos: {
  id: NodoId;
  icono: LucideIcon;
  /** Centre position, in percent: [desktop, phone]. */
  pos: [[number, number], [number, number]];
}[] = [
  { id: "productor", icono: Tractor, pos: [[13, 24], [25, 10]] },
  { id: "agente", icono: Bot, pos: [[38, 24], [75, 10]] },
  { id: "registro", icono: ScrollText, pos: [[63, 24], [75, 36]] },
  { id: "silo", icono: Warehouse, pos: [[13, 76], [25, 62]] },
  { id: "contrato", icono: FileCheck2, pos: [[38, 76], [25, 36]] },
  { id: "insumos", icono: Store, pos: [[63, 76], [75, 62]] },
  { id: "fondo", icono: Coins, pos: [[88, 50], [75, 88]] },
];

interface Envio {
  de: NodoId;
  a: NodoId;
  /** A named label, or a number of tonnes. */
  etiqueta: Chip | number;
  /** Seconds to wait before leaving. */
  espera?: number;
}

const pasos: { tecnico: string; envios: Envio[] }[] = [
  {
    tecnico: "abrirPromesa() · HCS",
    envios: [
      { de: "productor", a: "agente", etiqueta: "cupo" },
      { de: "agente", a: "registro", etiqueta: "motivo", espera: 0.35 },
    ],
  },
  {
    tecnico: "proponer() · aprobar()",
    envios: [
      { de: "insumos", a: "contrato", etiqueta: "venta" },
      { de: "contrato", a: "productor", etiqueta: "promesa", espera: 0.4 },
    ],
  },
  {
    tecnico: "fijarPrecio() · cederPromesa()",
    envios: [
      { de: "agente", a: "contrato", etiqueta: "precio" },
      { de: "agente", a: "registro", etiqueta: "motivo", espera: 0.3 },
    ],
  },
  {
    tecnico: "registrarEntrega() · HTS",
    envios: [
      { de: "silo", a: "contrato", etiqueta: 14.5 },
      { de: "contrato", a: "insumos", etiqueta: 9, espera: 0.5 },
      { de: "contrato", a: "productor", etiqueta: 5.5, espera: 0.5 },
    ],
  },
  {
    tecnico: "canjear() · HTS",
    envios: [
      { de: "insumos", a: "fondo", etiqueta: 9 },
      { de: "fondo", a: "insumos", etiqueta: "dolares", espera: 0.9 },
    ],
  },
];

/** Every connection in the system, for the background lines. */
const conexiones: [NodoId, NodoId][] = [
  ["productor", "agente"],
  ["agente", "contrato"],
  ["insumos", "contrato"],
  ["agente", "registro"],
  ["silo", "contrato"],
  ["contrato", "productor"],
  ["insumos", "fondo"],
];

/** Seconds a label takes to cross from one participant to another. */
const VIAJE = 1;

/** A step lasts as long as its labels take to arrive, plus a short breath. */
const duracionPaso = (indice: number) =>
  (Math.max(...pasos[indice].envios.map((e) => e.espera ?? 0)) + VIAJE + 0.3) *
  1000;

/**
 * The whole system in one diagram: who takes part, how they connect and
 * what travels between them at each step. It advances on its own; a step
 * can be picked by tapping it.
 */
export function FlowStage() {
  const { t, fmt } = useT();
  const mounted = useMounted();
  const mdUp = useMdUp();
  const ref = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState(0);
  const [enPantalla, setEnPantalla] = useState(false);
  const quieto = useReducedMotion() ?? false;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => setEnPantalla(entrada.isIntersecting),
      { threshold: 0.35 },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const avanza = mounted && enPantalla && !quieto;

  useEffect(() => {
    if (!avanza) return;
    const id = setTimeout(
      () => setPaso((p) => (p + 1) % pasos.length),
      duracionPaso(paso),
    );
    return () => clearTimeout(id);
  }, [avanza, paso]);

  const vista = mdUp ? 0 : 1;
  const centro = (id: NodoId) => nodos.find((n) => n.id === id)!.pos[vista];
  /** Half width and half height of a participant, in percent of the stage. */
  const [medioAncho, medioAlto] = mdUp ? [11.5, 10] : [22, 6.5];
  /** Visible stretch between two participants: edge to edge. */
  const tramo = (de: NodoId, a: NodoId) => {
    const [x1, y1] = centro(de);
    const [x2, y2] = centro(a);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const k = Math.min(
      dx === 0 ? Infinity : medioAncho / Math.abs(dx),
      dy === 0 ? Infinity : medioAlto / Math.abs(dy),
      0.45,
    );
    return [x1 + dx * k, y1 + dy * k, x2 - dx * k, y2 - dy * k] as const;
  };

  const actual = pasos[paso];
  const activos = new Set(actual.envios.flatMap((e) => [e.de, e.a]));
  const enUso = (a: NodoId, b: NodoId) =>
    actual.envios.some(
      (e) => (e.de === a && e.a === b) || (e.de === b && e.a === a),
    );
  const texto = (etiqueta: Chip | number) =>
    typeof etiqueta === "number" ? fmt.ton(etiqueta) : t.flow.chips[etiqueta];

  return (
    <div ref={ref}>
      <div
        className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-line md:aspect-[16/6]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(244,241,232,0.07) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      >
        {/* Lines */}
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden
        >
          {conexiones.map(([a, b]) => {
            const [x1, y1] = centro(a);
            const [x2, y2] = centro(b);
            const activa = enUso(a, b);
            return (
              <line
                key={`${a}-${b}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                vectorEffect="non-scaling-stroke"
                className={cn(
                  "transition-[stroke,opacity] duration-500 ease-soft",
                  activa ? "stroke-accent" : "stroke-line",
                )}
                strokeWidth={activa ? 1.5 : 1}
                strokeDasharray={activa ? "0" : "4 5"}
              />
            );
          })}
        </svg>

        {/* What travels in this step */}
        {mounted
          ? actual.envios.map((envio) => {
              const [x1, y1, x2, y2] = tramo(envio.de, envio.a);
              return (
                <motion.span
                  key={`${paso}-${envio.de}-${envio.a}-${vista}`}
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-canvas shadow-lg shadow-black/40"
                  initial={{ left: `${x1}%`, top: `${y1}%`, opacity: 0 }}
                  animate={
                    quieto
                      ? {
                          left: `${(x1 + x2) / 2}%`,
                          top: `${(y1 + y2) / 2}%`,
                          opacity: 1,
                        }
                      : {
                          left: [`${x1}%`, `${x2}%`],
                          top: [`${y1}%`, `${y2}%`],
                          opacity: [0, 1, 1, 0],
                        }
                  }
                  transition={
                    quieto
                      ? { duration: 0 }
                      : {
                          duration: VIAJE,
                          delay: envio.espera ?? 0,
                          ease: [0.45, 0, 0.2, 1],
                          opacity: {
                            duration: VIAJE,
                            delay: envio.espera ?? 0,
                            times: [0, 0.12, 0.85, 1],
                          },
                        }
                  }
                >
                  {texto(envio.etiqueta)}
                </motion.span>
              );
            })
          : null}

        {/* Participants */}
        {nodos.map((nodo) => {
          const [x, y] = nodo.pos[vista];
          const activo = activos.has(nodo.id);
          const Icono = nodo.icono;
          return (
            <div
              key={nodo.id}
              className={cn(
                "absolute flex w-[42%] -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-2xl border bg-canvas p-3 transition-[border-color,box-shadow] duration-500 ease-soft md:w-[22%] md:p-4",
                activo
                  ? "border-accent shadow-[0_0_32px_-6px_rgba(253,144,0,0.55)]"
                  : "border-line",
              )}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl transition-colors duration-500 ease-soft",
                  activo ? "bg-accent text-canvas" : "bg-wash text-ink-soft",
                )}
              >
                <Icono className="size-4" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {t.flow.nodos[nodo.id].nombre}
                </span>
                <span className="hidden truncate text-xs text-ink-soft sm:block">
                  {t.flow.nodos[nodo.id].rol}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      {/* Steps */}
      <ol className="mt-3 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
        {pasos.map((p, i) => {
          const activo = i === paso;
          return (
            <li key={p.tecnico}>
              <button
                type="button"
                onClick={() => setPaso(i)}
                aria-current={activo ? "step" : undefined}
                className={cn(
                  "relative flex h-full min-h-20 w-full items-start gap-3 bg-canvas p-4 text-left transition-colors duration-300 ease-soft",
                  activo ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full font-mono text-xs transition-colors duration-300 ease-soft",
                    activo ? "bg-ink text-canvas" : "bg-wash",
                  )}
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.flow.pasos[i]}</span>
                  <span className="mt-1 block font-mono text-[11px] text-ink-soft">
                    {p.tecnico}
                  </span>
                </span>
                {activo ? (
                  <span
                    key={`${paso}-${avanza}`}
                    className="absolute bottom-0 left-0 h-0.5 bg-accent"
                    style={
                      avanza
                        ? { animation: `llenar ${duracionPaso(paso)}ms linear forwards` }
                        : { width: "100%" }
                    }
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
