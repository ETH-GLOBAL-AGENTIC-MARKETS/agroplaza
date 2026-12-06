"use client";

import { useState } from "react";
import { EntrarConWallet, PedirBilletera, useLlamada } from "@/components/billetera";
import { Aviso, Enlace, campo } from "@/components/panel";
import { Badge, Button, PageHeader } from "@/components/ui";
import { enlaces } from "@/lib/config";
import { clientes } from "@/lib/clientes";
import { registrarEntregaDemo, useEstado } from "@/lib/estado";
import { useMesa } from "@/lib/mesa";
import { marcar } from "@/lib/recorrido";
import { useT } from "@/lib/i18n";

export function SiloView() {
  const { t } = useT();
  const { recargar } = useEstado();
  const { clave } = useMesa();
  const [id, setId] = useState("");
  const [toneladas, setToneladas] = useState("");
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const llamada = useLlamada<{ tx: string }>(({ tx }) => {
    setAviso({ ok: true, texto: t.silo.hecha, tx });
    marcar(clave, "silo");
    setToneladas("");
    void recargar(true);
  });
  const trabajando = llamada.trabajando;
  const a = t.silo;

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const cantidad = Number(toneladas.replace(",", "."));
    if (!id || !(cantidad > 0)) {
      setAviso({ ok: false, texto: a.invalido });
      return;
    }
    setAviso(null);
    void llamada.correr(() => registrarEntregaDemo(id, cantidad));
  }

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      <section aria-label={a.demo} className="max-w-xl">
        <Badge tone="warn">{a.demo}</Badge>
        <p className="mt-4 text-sm text-ink-soft">{a.demoNota}</p>

        <form onSubmit={enviar} className="mt-8 space-y-5" aria-busy={trabajando}>
          <div>
            <label htmlFor="silo-cliente" className="etiqueta text-ink-soft">
              {a.cliente}
            </label>
            <select
              id="silo-cliente"
              value={id}
              onChange={(e) => setId(e.target.value)}
              className={campo}
            >
              <option value=""></option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="silo-t" className="etiqueta text-ink-soft">
              {a.toneladas}
            </label>
            <input
              id="silo-t"
              inputMode="decimal"
              value={toneladas}
              onChange={(e) => setToneladas(e.target.value)}
              placeholder={a.ejemplo}
              className={campo}
            />
          </div>
          {llamada.puede ? (
            <Button type="submit" variant="primary" disabled={trabajando}>
              {trabajando ? a.registrando : a.boton}
            </Button>
          ) : (
            <PedirBilletera />
          )}
        </form>

        {llamada.necesitaSesion ? (
          <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={trabajando} />
        ) : null}
        {llamada.error ? (
          <div className="mt-6">
            <Aviso>{llamada.error}</Aviso>
          </div>
        ) : null}
        {aviso ? (
          <div className="mt-6 space-y-2">
            <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
            {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
          </div>
        ) : null}
      </section>
    </>
  );
}
