"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { RECARGO_TOPE } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import type { Promesa } from "@/lib/types";
import { Button } from "./ui";

type Salida = "pasar" | "recargo" | "pausar";

/**
 * A past-due promise. The agent proposes; the supplier that holds the
 * promise decides and signs, as it does today in person.
 * Today the choice stays on screen; the contract call plugs in here.
 */
export function ResolverVencida({ promesa }: { promesa: Promesa }) {
  const { t, fmt } = useT();
  const [salida, setSalida] = useState<Salida | null>(null);
  const v = t.vencida;
  const conRecargo = fmt.ton(Math.round(promesa.toneladas * (1 + RECARGO_TOPE) * 10) / 10);
  const tope = Math.round(RECARGO_TOPE * 100);

  if (salida) {
    return (
      <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ok">
        <Check className="size-4 shrink-0" aria-hidden />
        {salida === "pasar"
          ? v.hechoPasar(fmt.ton(promesa.toneladas))
          : salida === "recargo"
            ? v.hechoRecargo(conRecargo)
            : v.hechoPausar}
      </p>
    );
  }

  return (
    <div className="mt-3 max-w-xl">
      <p className="text-sm text-warn">{v.propuesta(fmt.ton(promesa.toneladas))}</p>
      <p className="mt-1 text-xs text-ink-soft">{v.nota(tope)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" onClick={() => setSalida("pasar")}>
          {v.pasar}
        </Button>
        <Button type="button" variant="outline" onClick={() => setSalida("recargo")}>
          {v.recargo(tope)}
        </Button>
        <Button type="button" variant="quiet" onClick={() => setSalida("pausar")}>
          {v.pausar}
        </Button>
      </div>
    </div>
  );
}
