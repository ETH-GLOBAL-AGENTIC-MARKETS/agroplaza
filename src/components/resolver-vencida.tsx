"use client";

import { RECARGO } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import type { Promesa } from "@/lib/types";

/**
 * A past-due promise. The rule is written when the promise is created and
 * applies on its own: the missing tonnes roll to the next campaign with the
 * surcharge, and no new credit opens until the balance is settled.
 */
export function ResolverVencida({ promesa }: { promesa: Promesa }) {
  const { t, fmt } = useT();
  const conRecargo = Math.round(promesa.toneladas * (1 + RECARGO) * 10) / 10;

  return (
    <div className="mt-3 max-w-xl">
      <p className="text-sm text-warn">
        {t.vencida.aplicado(
          fmt.ton(promesa.toneladas),
          fmt.ton(conRecargo),
          Math.round(RECARGO * 100),
        )}
      </p>
      <p className="mt-1 text-xs text-ink-soft">{t.vencida.sinCredito}</p>
    </div>
  );
}
