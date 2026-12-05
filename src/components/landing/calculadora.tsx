"use client";

import { useState } from "react";
import { CupoDetalle } from "@/components/cupo-detalle";
import { calcularCupo } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { granos } from "@/lib/precios";
import type { Grano } from "@/lib/types";
import { cn } from "@/lib/utils";

const superficies = [35, 60, 120, 300];
const campanias = [0, 1, 2, 4];

/** The sum the agent runs to set a credit line, with today's real price. */
export function Calculadora() {
  const { t } = useT();
  const { precios } = useMercado();
  const [hectareas, setHectareas] = useState(60);
  const [grano, setGrano] = useState<Grano>("soya");
  const [cumplidas, setCumplidas] = useState(0);

  const precio = precios.find((p) => p.grano === grano)?.precio ?? 0;
  const cupo = calcularCupo({ hectareas, grano, cumplidas }, [], precio);
  const c = t.docs.calc;

  return (
    <div className="rounded-3xl border border-line p-5 sm:p-8">
      <div className="space-y-3">
        <Selector titulo={c.hectareas}>
          {superficies.map((h) => (
            <Opcion key={h} activa={h === hectareas} onClick={() => setHectareas(h)}>
              {h}
            </Opcion>
          ))}
        </Selector>
        <Selector titulo={c.cultivo}>
          {granos.map((g) => (
            <Opcion key={g} activa={g === grano} onClick={() => setGrano(g)}>
              {t.granos[g]}
            </Opcion>
          ))}
        </Selector>
        <Selector titulo={c.historial}>
          {campanias.map((n) => (
            <Opcion key={n} activa={n === cumplidas} onClick={() => setCumplidas(n)}>
              {n}
            </Opcion>
          ))}
        </Selector>
      </div>

      <div className="mt-8">
        <CupoDetalle cupo={cupo} />
      </div>
    </div>
  );
}

function Selector({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="etiqueta float-left mr-2 w-full text-ink-soft sm:w-44">
        {titulo}
      </legend>
      {children}
    </fieldset>
  );
}

function Opcion({
  activa,
  onClick,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={cn(
        "min-h-11 min-w-11 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 ease-soft",
        activa ? "bg-ink text-canvas" : "text-ink-soft hover:bg-wash hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
