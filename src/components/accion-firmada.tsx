"use client";

import { useState } from "react";
import { useFirma } from "@/components/billetera";
import { Aviso, Enlace } from "@/components/panel";
import { PasoFirma } from "@/components/progreso";
import { Button } from "@/components/ui";
import { enlaces } from "@/lib/config";
import { useT } from "@/lib/i18n";
import { ErrorBilletera } from "@/lib/wallet";

/**
 * A button that signs with the wallet. It first says plainly what will happen,
 * then asks to confirm. Only on the connected wallet's own desk.
 */
export function AccionFirmada({
  etiqueta,
  resumen,
  firmar,
  alTerminar,
  valida = true,
  alInvalida,
  esGrano = false,
  variante = "outline",
  exito,
}: {
  etiqueta: string;
  /** What will happen, in one or two sentences, shown before signing. */
  resumen: string;
  /** Sends the transaction and returns its hash. */
  firmar: () => Promise<string>;
  alTerminar?: () => void | Promise<void>;
  valida?: boolean;
  /** Called when the button is pressed with invalid input. */
  alInvalida?: () => void;
  /** A failure may mean the account has not accepted the grain token. */
  esGrano?: boolean;
  variante?: "outline" | "primary";
  /** What happened and what is next, instead of the plain "Done." */
  exito?: string;
}) {
  const { t } = useT();
  const { puede, textoError } = useFirma();
  const [fase, setFase] = useState<"quieta" | "confirmar" | "firmando">("quieta");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const a = t.caja;
  if (!puede) return null;

  async function confirmar() {
    setFase("firmando");
    setAviso(null);
    try {
      const tx = await firmar();
      setAviso({ ok: true, texto: exito ?? a.hecho, tx });
      await alTerminar?.();
    } catch (falla) {
      const texto = textoError(falla);
      const clase = falla instanceof ErrorBilletera ? falla.clase : "";
      setAviso({ ok: false, texto: esGrano && clase === "falla" ? `${texto} ${a.asociar}` : texto });
    } finally {
      setFase("quieta");
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {fase === "quieta" ? (
        <Button
          variant={variante}
          className="min-h-10"
          onClick={() => {
            setAviso(null);
            if (valida) setFase("confirmar");
            else alInvalida?.();
          }}
        >
          {etiqueta}
        </Button>
      ) : (
        <div className="space-y-3 rounded-xl bg-wash/60 p-3">
          <p className="text-sm">{resumen}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              className="min-h-10"
              disabled={fase === "firmando"}
              onClick={() => void confirmar()}
            >
              {fase === "firmando" ? a.firmando : a.confirmar}
            </Button>
            <Button
              variant="quiet"
              className="min-h-10"
              disabled={fase === "firmando"}
              onClick={() => setFase("quieta")}
            >
              {a.cancelar}
            </Button>
          </div>
        </div>
      )}
      {fase === "firmando" ? <PasoFirma /> : null}
      {aviso ? (
        <div className="space-y-1.5">
          <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
          {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
        </div>
      ) : null}
    </div>
  );
}
