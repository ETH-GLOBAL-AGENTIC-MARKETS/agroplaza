"use client";

import { useState } from "react";
import { AccionFirmada } from "@/components/accion-firmada";
import { Sugerencia, campo } from "@/components/panel";
import { Button } from "@/components/ui";
import type { PromesaChain } from "@/lib/chain/types";
import { useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { useMesa } from "@/lib/mesa";
import { marcar } from "@/lib/recorrido";
import { registrarPago, type MesaFirma } from "@/lib/wallet";

/** Tonnes of this credit that cash can still cover: what is left, less the locked-price part. */
export const cubribleToneladas = (p: PromesaChain) =>
  Math.max(p.pendienteToneladas - p.fijadoToneladas, 0);

/** The owner records money received outside the system, signed with the wallet. */
export function PagoEfectivo({
  promesa,
  precio,
  mesa,
  alCerrar,
}: {
  promesa: PromesaChain;
  /** Network reference price of the grain, in dollars per tonne. */
  precio: number;
  mesa: MesaFirma;
  alCerrar: () => void;
}) {
  const { t, fmt } = useT();
  const { recargar } = useEstado();
  const { clave } = useMesa();
  const [usd, setUsd] = useState("");
  const [aviso, setAviso] = useState(false);
  const f = t.creditos.pago;
  const grano = t.granos[promesa.grano].toLowerCase();

  const cubrible = cubribleToneladas(promesa);
  const maxUsd = Math.round(cubrible * precio * 100) / 100;
  const monto = Number(usd.replace(",", "."));
  const valido = monto > 0;
  // Paying more than what can be covered is capped by the contract.
  const toneladas = Math.min(monto / precio, cubrible);
  const queda = Math.max(promesa.pendienteToneladas - toneladas, 0);

  return (
    <div className="space-y-3 rounded-xl bg-wash/60 p-3">
      <p className="text-xs text-ink-soft">{f.nota}</p>
      <div>
        <label htmlFor={`pago-${promesa.id}`} className="text-sm text-ink-soft">
          {f.monto}
        </label>
        <input
          id={`pago-${promesa.id}`}
          inputMode="decimal"
          value={usd}
          onChange={(e) => {
            setUsd(e.target.value);
            setAviso(false);
          }}
          className={campo}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Sugerencia onClick={() => setUsd(String(Math.floor(maxUsd)))}>
          {f.todo(fmt.usd(Math.floor(maxUsd)))}
        </Sugerencia>
      </div>
      {valido ? (
        <p className="text-sm">{f.cuenta(fmt.usd(monto), fmt.peso(toneladas), grano, fmt.peso(queda))}</p>
      ) : aviso ? (
        <p className="text-sm text-warn">{f.invalido}</p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <AccionFirmada
          etiqueta={f.boton}
          variante="primary"
          valida={valido}
          alInvalida={() => setAviso(true)}
          resumen={f.confirmar(fmt.usd(monto), fmt.peso(toneladas), fmt.peso(queda))}
          exito={f.exito}
          firmar={() => registrarPago(mesa, promesa.id, monto)}
          alTerminar={async () => {
            marcar(clave, "silo");
            setUsd("");
            await recargar(true);
          }}
        />
        <Button type="button" variant="quiet" className="mt-3" onClick={alCerrar}>
          {f.cancelar}
        </Button>
      </div>
    </div>
  );
}
