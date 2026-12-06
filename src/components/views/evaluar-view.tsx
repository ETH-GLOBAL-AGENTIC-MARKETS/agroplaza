"use client";

import { useRef, useState } from "react";
import { EntrarConWallet, PedirBilletera, useLlamada } from "@/components/billetera";
import { DecisionCard } from "@/components/decision-card";
import { Aviso, Cargando, Dato, Vacio } from "@/components/panel";
import { campo } from "@/components/panel";
import { Badge, Button, PageHeader, SectionTitle } from "@/components/ui";
import type { Decision } from "@/lib/chain/types";
import { clientes } from "@/lib/clientes";
import { evaluarSolicitud, useEstado, type RespuestaDecisiones } from "@/lib/estado";
import { useT } from "@/lib/i18n";

const numero = (texto: string) => Number(texto.replace(",", "."));

export function EvaluarView() {
  const { t, fmt } = useT();
  const { datos: estado, recargar } = useEstado();
  const [id, setId] = useState("");
  const [monto, setMonto] = useState("");
  const [plazo, setPlazo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [respuesta, setRespuesta] = useState<{ decisiones: Decision[]; plazo: number } | null>(null);
  const plazoPedido = useRef(0);
  const llamada = useLlamada<RespuestaDecisiones>(({ decisiones }) => {
    setRespuesta({
      decisiones: Array.isArray(decisiones) ? decisiones : [],
      plazo: plazoPedido.current,
    });
    void recargar(true);
  });
  const trabajando = llamada.trabajando;
  const puede = llamada.puede;
  const a = t.evaluar;

  const ficha = clientes.find((c) => c.id === id);
  const creditos = estado?.promesas.filter(
    (p) => p.cliente === id && p.estado === "vigente" && p.pendienteToneladas > 0,
  );
  const debeToneladas = creditos?.reduce((s, p) => s + p.pendienteToneladas, 0) ?? 0;
  const bloqueado = estado?.clientes.find((c) => c.cliente === id)?.bloqueado ?? false;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const montoUsd = numero(monto);
    const plazoDias = numero(plazo);
    if (!ficha || !(montoUsd > 0) || !(plazoDias > 0)) {
      setError(a.invalido);
      return;
    }
    setError(null);
    setRespuesta(null);
    plazoPedido.current = plazoDias;
    void llamada.correr(() => evaluarSolicitud(ficha.id, montoUsd, plazoDias));
  }

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      <div className="grid gap-21 lg:grid-cols-[1fr_1.2fr] lg:gap-13">
        <form onSubmit={enviar} className="space-y-5" aria-busy={trabajando}>
          <div>
            <label htmlFor="cliente" className="etiqueta text-ink-soft">
              {a.cliente}
            </label>
            <select
              id="cliente"
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                setRespuesta(null);
                setError(null);
              }}
              className={campo}
            >
              <option value="">{a.elegir}</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="monto" className="etiqueta text-ink-soft">
                {a.monto}
              </label>
              <input
                id="monto"
                inputMode="decimal"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder="3000"
                className={campo}
              />
            </div>
            <div>
              <label htmlFor="plazo" className="etiqueta text-ink-soft">
                {a.plazo}
              </label>
              <input
                id="plazo"
                inputMode="numeric"
                value={plazo}
                onChange={(e) => setPlazo(e.target.value)}
                placeholder="90"
                className={campo}
              />
            </div>
          </div>

          {puede ? (
            <Button type="submit" variant="primary" disabled={trabajando}>
              {a.enviar}
            </Button>
          ) : (
            <PedirBilletera />
          )}
          {error || llamada.error ? <Aviso>{error ?? llamada.error}</Aviso> : null}
          {llamada.necesitaSesion ? (
            <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={trabajando} />
          ) : null}
        </form>

        <section aria-labelledby="ficha">
          <SectionTitle id="ficha">{a.ficha}</SectionTitle>
          {!ficha ? (
            <Vacio>{a.elegir}</Vacio>
          ) : (
            <div className="mt-3 border-t border-line pt-5">
              <p className="titular text-3xl">{ficha.nombre}</p>
              <p className="mt-2 text-sm text-ink-soft">
                {a.tipo[ficha.tipo]} · {ficha.zona} · {t.granos[ficha.grano]}
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
                <Dato etiqueta={a.hectareas} valor={fmt.num(ficha.hectareas)} />
                <Dato
                  etiqueta={a.registro}
                  valor={
                    <Badge tone={ficha.registroDeudas === "limpio" ? "ok" : "warn"}>
                      {a.registros[ficha.registroDeudas]}
                    </Badge>
                  }
                />
              </dl>
              <p className="mt-4 text-sm">{a.historial(ficha.cumplidas, ficha.parciales)}</p>
              <p className="mt-1 text-sm text-ink-soft">{a.antiguedad(ficha.antiguedad)}</p>
              {ficha.nota ? <p className="mt-1 text-sm text-ink-soft">{ficha.nota}</p> : null}
              <p className="mt-3 text-xs text-ink-soft">{a.registroNota}</p>

              <p className="etiqueta mt-6 text-ink-soft">{a.debe}</p>
              <p className="mt-2 text-sm">
                {!estado
                  ? t.comun.cargando
                  : creditos && creditos.length > 0
                    ? a.debeTexto(fmt.peso(debeToneladas), creditos.length)
                    : a.debeNada}
              </p>
              {bloqueado ? <p className="mt-1 text-sm text-warn">{a.bloqueado}</p> : null}
            </div>
          )}
        </section>
      </div>

      {trabajando ? (
        <div className="mt-13">
          <Cargando texto={a.evaluando} />
        </div>
      ) : null}

      {respuesta ? (
        <section aria-labelledby="decision" className="mt-21">
          <SectionTitle id="decision">{a.decision}</SectionTitle>
          {respuesta.decisiones.length === 0 ? (
            <Vacio>{a.sinDecision}</Vacio>
          ) : (
            <ul className="mt-3 space-y-10">
              {respuesta.decisiones.map((d, i) => (
                <li key={i} className="border-t border-line pt-6">
                  <DecisionCard decision={d} tema={estado?.tema} plazoDias={respuesta.plazo} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </>
  );
}
