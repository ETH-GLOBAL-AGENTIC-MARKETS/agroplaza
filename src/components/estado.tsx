"use client";

import { useT } from "@/lib/i18n";
import type { EstadoPromesa } from "@/lib/types";
import { Badge } from "./ui";

const tonos: Record<EstadoPromesa, "neutral" | "ok" | "warn" | "dark"> = {
  vigente: "neutral",
  "precio-fijado": "dark",
  saldada: "ok",
  vencida: "warn",
};

export function Estado({ estado }: { estado: EstadoPromesa }) {
  const { t } = useT();
  return <Badge tone={tonos[estado]}>{t.estado[estado]}</Badge>;
}

/** How much of a promise's grain already has a locked price. */
export function Fijado({ porcentaje }: { porcentaje: number }) {
  const { t } = useT();
  return (
    <div>
      <div className="flex justify-between text-xs text-ink-soft">
        <span>{t.estado.fijado}</span>
        <span className="font-medium text-ink">{porcentaje}%</span>
      </div>
      <div
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-wash"
        role="progressbar"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t.estado.fijado}
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-500 ease-soft"
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
}
