"use client";

import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import type { Productor, Promesa } from "@/lib/types";
import { Button } from "./ui";

/**
 * Recording a grain delivery at any silo of the network.
 * The silo sees every open promise for that producer, from any supplier,
 * and how the tokens are split before confirming.
 * Today the confirmation stays on screen; the contract call plugs in here.
 */
export function RegistrarEntrega({
  productores,
  promesas,
}: {
  productores: Productor[];
  promesas: Promesa[];
}) {
  const { t, fmt } = useT();
  const [productorId, setProductorId] = useState(productores[0]?.id ?? "");
  const [toneladas, setToneladas] = useState("");
  const [registrada, setRegistrada] = useState(false);

  const abiertas = promesas.filter(
    (p) => p.productor === productorId && p.estado !== "saldada",
  );
  const entregado = Number(toneladas.replace(",", ".")) || 0;

  // Promises are covered in order until the delivery runs out.
  const reparto = abiertas.map((p, i) => {
    const antes = abiertas.slice(0, i).reduce((suma, q) => suma + q.toneladas, 0);
    const cubierto = Math.min(Math.max(entregado - antes, 0), p.toneladas);
    return { promesa: p, cubierto: Math.round(cubierto * 10) / 10 };
  });
  const prometido = abiertas.reduce((suma, p) => suma + p.toneladas, 0);
  const restante = Math.round(Math.max(entregado - prometido, 0) * 10) / 10;
  const faltante = Math.max(Math.round((prometido - entregado) * 10) / 10, 0);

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
          <label htmlFor="productor-entrega" className="etiqueta text-ink-soft">
            {t.silo.productor}
          </label>
          <select
            id="productor-entrega"
            value={productorId}
            onChange={(e) => {
              setProductorId(e.target.value);
              setRegistrada(false);
            }}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {productores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} · {t.granos[p.grano]}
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
        {abiertas.length === 0 ? (
          <p className="mt-3 border-t border-line pt-4 text-sm text-ink-soft">
            {t.silo.sinPromesas}
          </p>
        ) : null}
        {reparto.map(({ promesa, cubierto }) => (
          <Fila
            key={promesa.id}
            destino={promesa.casaInsumos}
            detalle={`${t.silo.promesa(promesa.id)} · ${fmt.ton(promesa.toneladas)}`}
            toneladas={fmt.ton(cubierto)}
          />
        ))}
        <Fila
          destino={productorId}
          detalle={t.silo.resto}
          toneladas={fmt.ton(restante)}
        />
        {entregado > 0 && faltante > 0 ? (
          <p className="mt-4 border-t border-line pt-4 text-sm text-warn">
            {t.silo.falta(fmt.ton(faltante))}
          </p>
        ) : null}
      </div>
    </form>
  );
}

function Fila({
  destino,
  detalle,
  toneladas,
}: {
  destino: string;
  detalle: string;
  toneladas: string;
}) {
  return (
    <div className="mt-3 flex items-center justify-between gap-5 border-t border-line pt-4">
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
