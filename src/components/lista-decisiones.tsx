"use client";

import { useState } from "react";
import type { DecisionRegistrada } from "@/lib/chain/types";
import { useT } from "@/lib/i18n";
import { DecisionCard } from "./decision-card";

type Item =
  | { clase: "decision"; d: DecisionRegistrada }
  | { clase: "esperas"; lista: DecisionRegistrada[] };

/**
 * Newest first. Consecutive waits collapse into one line; `limite` counts only
 * decisions that did something.
 */
export function agrupar(decisiones: DecisionRegistrada[], limite = Infinity): Item[] {
  const items: Item[] = [];
  let acciones = 0;
  for (const d of decisiones) {
    if (d.tipo === "esperar") {
      const ultimo = items[items.length - 1];
      if (ultimo?.clase === "esperas") ultimo.lista.push(d);
      else items.push({ clase: "esperas", lista: [d] });
    } else {
      if (acciones >= limite) break;
      acciones++;
      items.push({ clase: "decision", d });
    }
  }
  return items;
}

export function ListaDecisiones({
  decisiones,
  tema,
  limite,
}: {
  decisiones: DecisionRegistrada[];
  tema: string | null | undefined;
  limite?: number;
}) {
  const { t, fmt } = useT();
  const items = agrupar(decisiones, limite);
  return (
    <ul className="space-y-3">
      {items.map((item) =>
        item.clase === "decision" ? (
          <li key={item.d.secuencia}>
            <DecisionCard decision={item.d} tema={tema} />
          </li>
        ) : (
          <Esperas key={`e${item.lista[0].secuencia}`} lista={item.lista} tema={tema}>
            {t.hoy.esperas(item.lista.length, fmt.hora(item.lista[0].fecha))}
          </Esperas>
        ),
      )}
    </ul>
  );
}

function Esperas({
  lista,
  tema,
  children,
}: {
  lista: DecisionRegistrada[];
  tema: string | null | undefined;
  children: string;
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <li>
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
        className="w-full rounded-xl px-1 py-1.5 text-left text-xs text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        {children}
      </button>
      {abierto ? (
        <ul className="mt-2 space-y-3">
          {lista.map((d) => (
            <li key={d.secuencia}>
              <DecisionCard decision={d} tema={tema} completa={false} />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
