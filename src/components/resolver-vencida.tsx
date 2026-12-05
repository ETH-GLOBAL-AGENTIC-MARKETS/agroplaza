"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { RECARGO } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import type { Promesa } from "@/lib/types";
import { Button } from "./ui";

/**
 * A past-due promise. The rule is written when the promise is created and
 * applies on its own: the missing tonnes roll to the next campaign with the
 * surcharge. The supplier can only soften it: waive the surcharge, or
 * reopen credit before the balance is settled.
 * Today the choice stays on screen; the contract call plugs in here.
 */
export function ResolverVencida({ promesa }: { promesa: Promesa }) {
  const { t, fmt } = useT();
  const [perdonado, setPerdonado] = useState(false);
  const [reabierto, setReabierto] = useState(false);
  const v = t.vencida;
  const conRecargo = Math.round(promesa.toneladas * (1 + RECARGO) * 10) / 10;
  const pct = Math.round(RECARGO * 100);

  return (
    <div className="mt-3 max-w-xl">
      <p className="text-sm text-warn">
        {perdonado
          ? v.sinRecargo(fmt.ton(promesa.toneladas))
          : v.aplicado(fmt.ton(promesa.toneladas), fmt.ton(conRecargo), pct)}
      </p>
      <p className="mt-1 text-xs text-ink-soft">{reabierto ? v.creditoAbierto : v.sinCredito}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {perdonado ? (
          <Hecho texto={v.perdonado} />
        ) : (
          <Button type="button" variant="quiet" onClick={() => setPerdonado(true)}>
            {v.perdonar}
          </Button>
        )}
        {reabierto ? (
          <Hecho texto={v.reabierto} />
        ) : (
          <Button type="button" variant="quiet" onClick={() => setReabierto(true)}>
            {v.reabrir}
          </Button>
        )}
      </div>
    </div>
  );
}

function Hecho({ texto }: { texto: string }) {
  return (
    <span className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-semibold text-ok">
      <Check className="size-4 shrink-0" aria-hidden />
      {texto}
    </span>
  );
}
