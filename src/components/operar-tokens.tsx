"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import type { SaldoToken } from "@/lib/types";
import { Button } from "./ui";

/**
 * What a holder does with grain tokens.
 * "cambiar": swaps them for digital dollars against the buyers' fund, at
 * the reference price. "retirar": returns them to a silo and takes the
 * grain; the tokens are burned.
 * Today the result stays on screen; the contract call plugs in here.
 */
export function OperarTokens({
  saldos,
  modo,
  fondo = 0,
}: {
  saldos: SaldoToken[];
  modo: "cambiar" | "retirar";
  /** Digital dollars the buyers' fund holds. Only used when swapping. */
  fondo?: number;
}) {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const con = saldos.filter((s) => s.toneladas > 0);
  const [grano, setGrano] = useState(con[0]?.grano ?? saldos[0]?.grano ?? "soya");
  const [texto, setTexto] = useState("");
  const [hecho, setHecho] = useState(false);
  const k = t.tokens;

  if (con.length === 0) {
    return <p className="border-t border-line pt-4 text-sm text-ink-soft">{k.sinSaldo}</p>;
  }

  const saldo = saldos.find((s) => s.grano === grano)?.toneladas ?? 0;
  const precio = precios.find((p) => p.grano === grano)?.precio ?? 0;
  const toneladas = Number(texto.replace(",", ".")) || 0;
  const dolares = Math.round(toneladas * precio);
  const excede = toneladas > saldo;
  const sinFondo = modo === "cambiar" && dolares > fondo;
  const valido = toneladas > 0 && !excede && !sinFondo;
  const id = `tokens-${modo}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valido) setHecho(true);
      }}
      className="grid gap-8 border-t border-line pt-8 md:grid-cols-[1fr_1.618fr] md:gap-13"
    >
      <div className="space-y-5">
        <div>
          <label htmlFor={`${id}-grano`} className="etiqueta text-ink-soft">
            {k.grano}
          </label>
          <select
            id={`${id}-grano`}
            value={grano}
            onChange={(e) => {
              setGrano(e.target.value as SaldoToken["grano"]);
              setHecho(false);
            }}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {con.map((s) => (
              <option key={s.grano} value={s.grano}>
                {t.granos[s.grano]} · {fmt.ton(s.toneladas)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${id}-toneladas`} className="etiqueta text-ink-soft">
            {k.toneladas}
          </label>
          <input
            id={`${id}-toneladas`}
            inputMode="decimal"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setHecho(false);
            }}
            placeholder={String(saldo)}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
          />
        </div>

        {hecho ? (
          <p className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ok">
            <Check className="size-4 shrink-0" aria-hidden />
            {modo === "cambiar" ? k.hechoCambiar : k.hechoRetirar}
          </p>
        ) : (
          <Button
            type="submit"
            variant={modo === "cambiar" ? "primary" : "secondary"}
            disabled={!valido}
            className="w-full"
          >
            {modo === "cambiar" ? k.botonCambiar : k.botonRetirar}
          </Button>
        )}
      </div>

      <div>
        <p className="text-sm text-ink-soft">{k.tienes(fmt.ton(saldo))}</p>
        <div className="mt-5 flex items-end justify-between gap-5 border-t border-line pt-5">
          <div>
            <p className="font-semibold">{modo === "cambiar" ? k.recibes : k.liberas}</p>
            <p className="mt-1 text-sm text-ink-soft">
              {modo === "cambiar" ? k.alPrecio(fmt.usd(precio)) : k.retirarNota}
            </p>
          </div>
          <p className="titular text-5xl whitespace-nowrap">
            {modo === "cambiar" ? (
              fmt.usd(dolares)
            ) : (
              <>
                {fmt.num(toneladas)}
                <span className="text-accent"> t</span>
              </>
            )}
          </p>
        </div>
        {toneladas > 0 && !valido ? (
          <p className="mt-4 border-t border-line pt-4 text-sm text-warn">
            {excede ? k.excede : k.sinFondo}
          </p>
        ) : null}
      </div>
    </form>
  );
}
