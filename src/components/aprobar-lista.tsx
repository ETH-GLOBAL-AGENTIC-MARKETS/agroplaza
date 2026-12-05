"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import type { Acuerdo } from "@/lib/types";
import { Badge, Button } from "./ui";

type Resultado = "aprobado" | "rechazado";

/**
 * Agreements waiting for the supplier's signature.
 * Today the decision stays on screen; the real signature plugs in here.
 */
export function AprobarLista({
  acuerdos,
}: {
  acuerdos: (Acuerdo & { indice: number })[];
}) {
  const { t, fmt } = useT();
  const [resueltos, setResueltos] = useState<Record<string, Resultado>>({});

  if (acuerdos.length === 0) {
    return <p className="border-t border-line py-5 text-sm text-ink-soft">{t.insumos.vacio}</p>;
  }

  return (
    <ul>
      {acuerdos.map((a, i) => {
        const resultado = resueltos[a.id];
        return (
          <li
            key={a.id}
            className="grid gap-5 border-t border-line py-5 last:border-b md:grid-cols-[1fr_auto_auto] md:items-center md:gap-8"
          >
            <div>
              <p className="font-mono text-xs text-ink-soft">
                {a.id} · {a.productor}
              </p>
              <p className="mt-1 font-semibold">{t.data.acuerdos[a.indice].producto}</p>
              <p className="mt-1 text-sm text-ink-soft">{t.insumos.aFavor(a.silo)}</p>
            </div>

            <div className="flex items-baseline gap-5 md:block md:text-right">
              <p className="titular text-3xl">{fmt.ton(a.toneladasReservadas)}</p>
              <p className="font-mono text-xs text-ink-soft">
                {t.insumos.compra} {fmt.usd(a.monto)}
              </p>
            </div>

            <div className="flex items-center gap-2 md:w-56 md:justify-end">
              {resultado ? (
                <Badge tone={resultado === "aprobado" ? "ok" : "neutral"}>
                  {resultado === "aprobado" ? t.insumos.aprobado : t.insumos.rechazado}
                </Badge>
              ) : (
                <>
                  <Button
                    variant={i === 0 ? "primary" : "secondary"}
                    onClick={() =>
                      setResueltos((prev) => ({ ...prev, [a.id]: "aprobado" }))
                    }
                  >
                    <Check className="size-4" aria-hidden />
                    {t.insumos.aprobar}
                  </Button>
                  <Button
                    variant="quiet"
                    onClick={() =>
                      setResueltos((prev) => ({ ...prev, [a.id]: "rechazado" }))
                    }
                  >
                    <X className="size-4" aria-hidden />
                    {t.insumos.rechazar}
                  </Button>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
