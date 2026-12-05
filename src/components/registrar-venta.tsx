"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { calcularCupo, calcularToneladas } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import type { Productor, Promesa } from "@/lib/types";
import { Button } from "./ui";

/**
 * The supplier records a sale against a producer's credit line.
 * No catalogue or stock: only the amount. The promise is created from it.
 * Today the result stays on screen; the contract call plugs in here.
 */
export function RegistrarVenta({
  productores,
  promesas,
}: {
  productores: Productor[];
  promesas: Promesa[];
}) {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const [productorId, setProductorId] = useState(productores[0]?.id ?? "");
  const [monto, setMonto] = useState("");
  const [hecha, setHecha] = useState(false);

  const productor = productores.find((p) => p.id === productorId) ?? productores[0];
  const precio = precios.find((p) => p.grano === productor.grano)?.precio ?? 0;
  const cupo = calcularCupo(
    productor,
    promesas.filter((p) => p.productor === productor.id),
    precio,
  );
  const valor = Number(monto.replace(/[.,](?=\d{3})/g, "").replace(",", ".")) || 0;
  const toneladas = valor > 0 ? calcularToneladas(valor, precio) : 0;
  const alcanza = toneladas > 0 && toneladas <= cupo.toneladas;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (alcanza) setHecha(true);
      }}
      className="grid gap-8 border-t border-line pt-8 md:grid-cols-[1fr_1.618fr] md:gap-13"
    >
      <div className="space-y-5">
        <div>
          <label htmlFor="productor" className="etiqueta text-ink-soft">
            {t.insumos.productor}
          </label>
          <select
            id="productor"
            value={productor.id}
            onChange={(e) => {
              setProductorId(e.target.value);
              setHecha(false);
            }}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {productores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {p.hectareas} ha · {t.granos[p.grano]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="monto" className="etiqueta text-ink-soft">
            {t.insumos.monto}
          </label>
          <input
            id="monto"
            inputMode="decimal"
            value={monto}
            onChange={(e) => {
              setMonto(e.target.value);
              setHecha(false);
            }}
            placeholder="3000"
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>

        {hecha ? (
          <p className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ok">
            <Check className="size-4 shrink-0" aria-hidden />
            {t.insumos.hecha}
          </p>
        ) : (
          <Button type="submit" variant="primary" disabled={!alcanza} className="w-full">
            {t.insumos.boton}
          </Button>
        )}
      </div>

      <div>
        <p className="text-sm text-ink-soft">
          {cupo.bloqueado
            ? t.insumos.bloqueado
            : t.insumos.disponible(fmt.ton(cupo.toneladas), fmt.usd(cupo.dolares))}
        </p>
        <div className="mt-5 flex items-end justify-between gap-5 border-t border-line pt-5">
          <div>
            <p className="font-semibold">{t.insumos.reserva}</p>
            <p className="mt-1 text-sm text-ink-soft">
              {t.granos[productor.grano]} · {fmt.usd(precio)} / t
            </p>
          </div>
          <p className="titular text-5xl whitespace-nowrap">
            {fmt.num(toneladas)}
            <span className="text-accent"> t</span>
          </p>
        </div>
        {toneladas > 0 && !alcanza ? (
          <p className="mt-4 border-t border-line pt-4 text-sm text-warn">
            {cupo.bloqueado ? t.insumos.bloqueado : t.insumos.sinCupo}
          </p>
        ) : null}
      </div>
    </form>
  );
}
