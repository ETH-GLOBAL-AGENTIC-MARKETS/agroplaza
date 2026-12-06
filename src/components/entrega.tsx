"use client";

import { useState } from "react";
import { EntrarConWallet, useLlamada } from "@/components/billetera";
import { Progreso } from "@/components/progreso";
import { Aviso, Enlace, Sugerencia, campo } from "@/components/panel";
import { Button } from "@/components/ui";
import { enlaces } from "@/lib/config";
import { registrarEntregaDemo, useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { useMesa } from "@/lib/mesa";
import { marcar } from "@/lib/recorrido";

/** The silo's side, as a demo: certify tonnes delivered by one client. */
export function EntregaInline({
  cliente,
  pendiente,
  alCerrar,
}: {
  cliente: string;
  /** Tonnes still owed, to offer "all of it". */
  pendiente?: number;
  alCerrar?: () => void;
}) {
  const { t, fmt } = useT();
  const { recargar } = useEstado();
  const { clave } = useMesa();
  const [toneladas, setToneladas] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const f = t.creditos.entregaForm;
  const llamada = useLlamada<{ tx: string }>(({ tx }) => {
    setAviso({ ok: true, texto: f.hecha, tx });
    marcar(clave, "silo");
    setToneladas("");
    void recargar(true);
  });

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const cantidad = Number(toneladas.replace(",", "."));
    if (!(cantidad > 0)) {
      setAviso({ ok: false, texto: f.invalido });
      return;
    }
    setAviso(null);
    void llamada.correr(() => registrarEntregaDemo(cliente, cantidad));
  }

  return (
    <form onSubmit={enviar} className="space-y-3 rounded-xl bg-wash/60 p-3" aria-busy={llamada.trabajando}>
      <p className="text-xs text-ink-soft">{f.nota}</p>
      <div>
        <label htmlFor={`entrega-${cliente}`} className="text-sm text-ink-soft">
          {f.toneladas}
        </label>
        <input
          id={`entrega-${cliente}`}
          inputMode="decimal"
          value={toneladas}
          onChange={(e) => setToneladas(e.target.value)}
          className={campo}
        />
      </div>
      {pendiente && pendiente > 0 ? (
        <div className="flex flex-wrap gap-2">
          <Sugerencia onClick={() => setToneladas(String(Math.round(pendiente * 100) / 100))}>
            {f.todo(fmt.peso(pendiente))}
          </Sugerencia>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={llamada.trabajando}>
          {llamada.trabajando ? f.registrando : f.boton}
        </Button>
        {alCerrar ? (
          <Button type="button" variant="quiet" onClick={alCerrar}>
            {f.cancelar}
          </Button>
        ) : null}
      </div>
      <Progreso clave="entrega" activa={llamada.trabajando} />
      {llamada.necesitaSesion ? (
        <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={llamada.trabajando} />
      ) : null}
      {llamada.error ? <Aviso>{llamada.error}</Aviso> : null}
      {aviso ? (
        <div className="space-y-2">
          <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
          {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
        </div>
      ) : null}
    </form>
  );
}
