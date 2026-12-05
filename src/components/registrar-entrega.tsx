"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import type { Acuerdo } from "@/lib/types";
import { Button } from "./ui";

/**
 * Recording a grain delivery at the silo.
 * Shows how the tokens are split before confirming.
 * Today the confirmation stays on screen; the contract call plugs in here.
 */
export function RegistrarEntrega({ acuerdos }: { acuerdos: Acuerdo[] }) {
  const { t, fmt } = useT();
  const [acuerdoId, setAcuerdoId] = useState(acuerdos[0]?.id ?? "");
  const [toneladas, setToneladas] = useState("");
  const [registrada, setRegistrada] = useState(false);

  const acuerdo = acuerdos.find((a) => a.id === acuerdoId);
  const entregado = Number(toneladas.replace(",", ".")) || 0;
  const paraInsumos = acuerdo
    ? Math.min(entregado, acuerdo.toneladasReservadas)
    : 0;
  const paraProductor = Math.max(entregado - paraInsumos, 0);
  const faltante = acuerdo
    ? Math.max(acuerdo.toneladasReservadas - entregado, 0)
    : 0;

  if (!acuerdo) {
    return <p className="border-t border-line py-5 text-sm text-ink-soft">{t.silo.vacio}</p>;
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (entregado > 0) setRegistrada(true);
      }}
      className="grid gap-8 border-t border-line pt-8 md:grid-cols-[1fr_1.618fr] md:gap-13"
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="acuerdo" className="etiqueta text-ink-soft">
            {t.silo.acuerdo}
          </label>
          <select
            id="acuerdo"
            value={acuerdoId}
            onChange={(e) => {
              setAcuerdoId(e.target.value);
              setRegistrada(false);
            }}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {acuerdos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id} · {a.productor} · {fmt.ton(a.toneladasReservadas)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="toneladas" className="etiqueta text-ink-soft">
            {t.silo.toneladas}
          </label>
          <input
            id="toneladas"
            inputMode="decimal"
            value={toneladas}
            onChange={(e) => {
              setToneladas(e.target.value);
              setRegistrada(false);
            }}
            placeholder={t.silo.ejemplo}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>

        {registrada ? (
          <p className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ok">
            <Check className="size-4 shrink-0" aria-hidden />
            {t.silo.registrada}
          </p>
        ) : (
          <Button
            type="submit"
            variant="primary"
            disabled={entregado <= 0}
            className="w-full"
          >
            {t.silo.boton}
          </Button>
        )}
      </div>

      <div>
        <p className="etiqueta text-ink-soft">{t.silo.reparto}</p>
        <Reparto
          destino={acuerdo.casaInsumos}
          detalle={t.silo.reservado}
          toneladas={fmt.ton(paraInsumos)}
        />
        <Reparto
          destino={acuerdo.productor}
          detalle={t.silo.resto}
          toneladas={fmt.ton(paraProductor)}
        />
        {entregado > 0 && faltante > 0 ? (
          <p className="border-t border-line pt-4 text-sm text-warn">
            {t.silo.falta(fmt.ton(faltante))}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function Reparto({
  destino,
  detalle,
  toneladas,
}: {
  destino: string;
  detalle: string;
  toneladas: string;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-5 border-t border-line pt-4 first-of-type:mt-3">
      <div className="flex items-center gap-3">
        <ArrowRight className="size-4 shrink-0 text-accent" aria-hidden />
        <div>
          <p className="font-semibold">{destino}</p>
          <p className="text-xs text-ink-soft">{detalle}</p>
        </div>
      </div>
      <p className="titular text-3xl">{toneladas}</p>
    </div>
  );
}
