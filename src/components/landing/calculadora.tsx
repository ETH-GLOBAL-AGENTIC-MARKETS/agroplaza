"use client";

import { useState } from "react";
import { MARGEN, calcularToneladas } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import type { PrecioReferencia } from "@/lib/types";
import { cn } from "@/lib/utils";

const montos = [1000, 3000, 5000, 10000];

/** The sum the agent runs when it quotes, step by step. */
export function Calculadora({ precios }: { precios: PrecioReferencia[] }) {
  const { t, fmt } = useT();
  const [monto, setMonto] = useState(3000);
  const [grano, setGrano] = useState(precios[0].grano);

  const ref = precios.find((p) => p.grano === grano) ?? precios[0];
  const base = monto / ref.precio;
  const toneladas = calcularToneladas(monto, ref.precio);
  const c = t.docs.calc;

  return (
    <div className="rounded-3xl border border-line p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <Selector titulo={c.compra}>
          {montos.map((m) => (
            <Opcion key={m} activa={m === monto} onClick={() => setMonto(m)}>
              {fmt.usd(m)}
            </Opcion>
          ))}
        </Selector>
        <Selector titulo={c.pagaCon}>
          {precios.map((p) => (
            <Opcion
              key={p.grano}
              activa={p.grano === grano}
              onClick={() => setGrano(p.grano)}
            >
              {t.granos[p.grano]}
            </Opcion>
          ))}
        </Selector>
      </div>

      <dl className="mt-8">
        <Fila
          etiqueta={c.precio}
          detalle={`${c.precioDet} ${ref.fuente}.`}
          valor={`${fmt.usd(ref.precio)} / t`}
        />
        <Fila etiqueta={c.cubre} detalle={c.cubreDet} valor={fmt.ton(base)} />
        <Fila
          etiqueta={c.margen}
          detalle={c.margenDet}
          valor={`+${Math.round(MARGEN * 100)}%`}
          acento
        />
        <div className="flex items-end justify-between gap-5 border-t border-line pt-5">
          <dt>
            <span className="block font-semibold">{c.reservado}</span>
            <span className="mt-1 block text-sm text-ink-soft">{c.reservadoDet}</span>
          </dt>
          <dd className="titular text-5xl whitespace-nowrap">
            {fmt.num(toneladas)}
            <span className="text-accent"> t</span>
          </dd>
        </div>
      </dl>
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
      <legend className="etiqueta float-left mr-2 text-ink-soft">{titulo}</legend>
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
        "min-h-11 rounded-full px-3.5 text-sm font-medium transition-colors duration-200 ease-soft",
        activa ? "bg-ink text-canvas" : "text-ink-soft hover:bg-wash hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function Fila({
  etiqueta,
  detalle,
  valor,
  acento,
}: {
  etiqueta: string;
  detalle: string;
  valor: string;
  acento?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-5 border-t border-line py-4">
      <dt>
        <span className="block">{etiqueta}</span>
        <span className="mt-1 block text-sm text-ink-soft">{detalle}</span>
      </dt>
      <dd className={cn("font-mono whitespace-nowrap", acento && "text-accent")}>
        {valor}
      </dd>
    </div>
  );
}
