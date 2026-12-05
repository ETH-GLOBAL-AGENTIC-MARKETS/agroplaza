"use client";

import { RENDIMIENTO, type Cupo } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The sum behind a credit line, row by row. Shared by the chat and the docs. */
export function CupoDetalle({ cupo }: { cupo: Cupo }) {
  const { t, fmt } = useT();
  const c = t.docs.calc;

  return (
    <dl>
      <Fila
        etiqueta={c.cosecha}
        detalle={c.cosechaDet(fmt.num(RENDIMIENTO[cupo.grano]))}
        valor={fmt.ton(cupo.cosecha)}
      />
      <Fila
        etiqueta={c.comprometible}
        detalle={c.comprometibleDet}
        valor={`${Math.round(cupo.comprometible * 100)}%`}
      />
      <Fila
        etiqueta={c.vigentes}
        detalle={c.vigentesDet}
        valor={`−${fmt.ton(cupo.vigentes)}`}
      />
      <div className="flex items-end justify-between gap-5 border-t border-line pt-5">
        <dt>
          <span className="block font-semibold">{c.cupo}</span>
          <span className="mt-1 block text-sm text-ink-soft">
            {c.cupoDet(fmt.usd(cupo.dolares), fmt.usd(cupo.precio))}
          </span>
          {cupo.requiereFirma ? (
            <span className="mt-1 block text-sm text-warn">{c.firma}</span>
          ) : null}
        </dt>
        <dd className="titular text-5xl whitespace-nowrap">
          {fmt.num(cupo.toneladas)}
          <span className="text-accent"> t</span>
        </dd>
      </div>
    </dl>
  );
}

function Fila({
  etiqueta,
  detalle,
  valor,
}: {
  etiqueta: string;
  detalle: string;
  valor: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-5 border-t border-line py-4")}>
      <dt>
        <span className="block">{etiqueta}</span>
        <span className="mt-1 block text-sm text-ink-soft">{detalle}</span>
      </dt>
      <dd className="font-mono whitespace-nowrap">{valor}</dd>
    </div>
  );
}
