"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { EntrarConWallet, PedirBilletera, useLlamada } from "@/components/billetera";
import { Progreso } from "@/components/progreso";
import { DecisionCard } from "@/components/decision-card";
import { Aviso, Sugerencia, campo } from "@/components/panel";
import { Badge, Button, LinkButton, PageHeader, Superficie } from "@/components/ui";
import type { Decision } from "@/lib/chain/types";
import { RENDIMIENTO } from "@/lib/agent";
import { clientes, type ClienteFicha } from "@/lib/clientes";
import { evaluarSolicitud, precioReferencia, useEstado, type RespuestaDecisiones } from "@/lib/estado";
import { historialCliente } from "@/lib/historial";
import { calcularLibro } from "@/lib/exposicion";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { cn } from "@/lib/utils";

const numero = (texto: string) => Number(texto.replace(",", "."));
const MONTOS = [3000, 10000, 25000];
const PLAZOS = [60, 90, 120];

export function EvaluarView() {
  const { t, fmt } = useT();
  const { datos: estado, recargar } = useEstado();
  const { precios } = useMercado();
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

  const caso = (c: ClienteFicha) => {
    const x = a.casos;
    if (c.registroDeudas === "con-deuda") return x.deuda;
    if (c.registroDeudas === "sin-respuesta") return x.sinRespuesta;
    if (c.antiguedad === 0) return x.nuevo;
    if (c.parciales > 0) return x.parciales(c.parciales);
    return c.tipo === "contratista" ? x.contratista(c.cumplidas) : x.cumplidor(c.cumplidas);
  };

  const ficha = clientes.find((c) => c.id === id);
  const creditos = estado?.promesas.filter(
    (p) => p.cliente === id && p.estado === "vigente" && p.pendienteToneladas > 0,
  );
  const debeToneladas = creditos?.reduce((s, p) => s + p.pendienteToneladas, 0) ?? 0;
  const historial = estado && id ? historialCliente(estado, id) : null;
  const bloqueado = estado?.clientes.find((c) => c.cliente === id)?.bloqueado ?? false;
  const capacidad = estado?.clientes.find((c) => c.cliente === id)?.capacidadToneladas;
  const precioGrano = estado && ficha ? precioReferencia(estado, ficha.grano, precios) : 0;
  const libre = estado
    ? calcularLibro(estado, (g) => precioReferencia(estado, g, precios)).libreUsd
    : null;
  // Dollars the agent may grant alone: its cap in grain, at today's price, less the margin it adds.
  const topeUsd =
    estado && precioGrano > 0 ? (estado.parametros.topeAgenteToneladas * precioGrano) / 1.1 : null;
  const montoNum = numero(monto);
  const debeTexto =
    creditos && creditos.length > 0
      ? a.debeTexto(fmt.peso(debeToneladas), creditos.length)
      : a.debeNada;

  function enviar(e: React.FormEvent) {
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

  function otro() {
    setId("");
    setMonto("");
    setPlazo("");
    setRespuesta(null);
    setError(null);
  }

  const pideFirma = respuesta?.decisiones.some((d) => d.resultado === "pide-firma");
  const otorgado = respuesta?.decisiones.some(
    (d) => d.tipo === "credito" && (d.resultado === "ejecuta" || d.resultado === "recorta"),
  );

  return (
    <>
      <Link
        href="/credits"
        className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {a.volver}
      </Link>
      <PageHeader title={a.titulo}>{a.sub}</PageHeader>

      <div className="space-y-4">
        {/* 1. Who */}
        <Superficie aria-labelledby="p1">
          <Paso n={1} id="p1" titulo={a.paso[0]} hecho={Boolean(ficha)} />
          <div role="radiogroup" aria-labelledby="p1" className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {clientes.map((c) => {
              const activo = c.id === id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => {
                    setId(c.id);
                    setRespuesta(null);
                    setError(null);
                  }}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors duration-200 ease-soft focus-visible:outline-2 focus-visible:outline-accent",
                    activo ? "border-accent bg-accent/10" : "border-line hover:border-ink-soft",
                  )}
                >
                  <span className="block text-sm font-semibold leading-snug">{c.nombre}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{t.granos[c.grano]}</span>
                  <span
                    className={cn(
                      "mt-1.5 block text-xs",
                      c.registroDeudas !== "limpio" ? "text-warn" : "text-ink-soft",
                    )}
                  >
                    {caso(c)}
                  </span>
                </button>
              );
            })}
          </div>

          {ficha ? (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-sm font-semibold">{ficha.nombre}</p>
              <dl className="mt-2 grid gap-x-8 text-sm lg:grid-cols-2">
                <Fila e={a.tipoE} v={a.tipo[ficha.tipo]} o={a.o.ejemplo} />
                <Fila e={a.zona} v={ficha.zona} o={a.o.ejemplo} />
                <Fila e={a.cultivo} v={t.granos[ficha.grano]} o={a.o.ejemplo} />
                <Fila e={a.hectareas} v={fmt.num(ficha.hectareas)} o={a.o.ejemplo} />
                <Fila e={a.antiguedadE} v={a.antiguedad(ficha.antiguedad)} o={a.o.ejemplo} />
                <Fila e={a.historialE} v={a.historial(ficha.cumplidas, ficha.parciales)} o={a.o.ejemplo} />
                <Fila
                  e={a.registro}
                  v={
                    <Badge tone={ficha.registroDeudas === "limpio" ? "ok" : "warn"}>
                      {a.registros[ficha.registroDeudas]}
                    </Badge>
                  }
                  o={a.o.simulado}
                />
                <Fila
                  e={a.cosecha}
                  v={fmt.peso(ficha.hectareas * RENDIMIENTO[ficha.grano])}
                  o={a.o.ejemplo}
                />
                <Fila e={a.debe} v={estado ? debeTexto : t.comun.cargando} o={a.o.red} />
                <Fila
                  e={a.capacidad}
                  v={capacidad === undefined ? a.sinCapacidad : fmt.peso(capacidad)}
                  o={a.o.red}
                />
                <Fila e={a.bloqueadoE} v={bloqueado ? a.bloqueado : a.noBloqueado} o={a.o.red} />
              </dl>
              {historial ? (
                <div className="mt-4">
                  <p className="text-sm font-semibold">{a.pagos.titulo}</p>
                  {historial.creditos === 0 ? (
                    <p className="mt-1 text-sm text-ink-soft">{a.pagos.sinCreditos}</p>
                  ) : (
                    <dl className="mt-1 grid gap-x-8 text-sm lg:grid-cols-2">
                      <Fila
                        e={a.pagos.creditos}
                        v={a.pagos.resumen(historial.saldados, historial.abiertos, historial.arrastrados, historial.vencidos)}
                        o={a.o.red}
                      />
                      <Fila e={a.pagos.grano} v={fmt.peso(historial.granoToneladas)} o={a.o.red} />
                      <Fila
                        e={a.pagos.efectivo}
                        v={`${fmt.usd(historial.efectivoUsd)} · ${fmt.peso(historial.efectivoToneladas)}`}
                        o={a.o.red}
                      />
                      <Fila
                        e={a.pagos.cubierto}
                        v={historial.cubierto === null ? "—" : fmt.porc(historial.cubierto)}
                        o={a.o.red}
                      />
                    </dl>
                  )}
                  <p className="mt-1 text-xs text-ink-soft">{a.pagos.agentePesa}</p>
                </div>
              ) : null}
              {ficha.nota ? <p className="mt-2 text-sm text-ink-soft">{ficha.nota}</p> : null}
              <p className="mt-3 text-xs text-ink-soft">{a.registroNota}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {a.agenteLee(
                  precioGrano > 0 ? `${fmt.usd(precioGrano)} / t` : "—",
                  libre === null ? "—" : fmt.usd(libre),
                )}
              </p>
            </div>
          ) : null}
        </Superficie>

        {/* 2. How much */}
        <Superficie tono={ficha ? "normal" : "tenue"} aria-labelledby="p2">
          <Paso n={2} id="p2" titulo={a.paso[1]} hecho={montoNum > 0 && numero(plazo) > 0} />
          {!ficha ? (
            <p className="mt-2 text-sm text-ink-soft">{a.elegirPrimero}</p>
          ) : (
            <form onSubmit={enviar} className="mt-3 space-y-4" aria-busy={trabajando}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="monto" className="text-sm text-ink-soft">
                    {a.monto}
                  </label>
                  <input
                    id="monto"
                    inputMode="decimal"
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    className={campo}
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {MONTOS.map((m) => (
                      <Sugerencia key={m} activa={montoNum === m} onClick={() => setMonto(String(m))}>
                        {fmt.usd(m)}
                      </Sugerencia>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">
                    {creditos && creditos.length > 0 ? a.pistaDebe(debeTexto) : a.debeNada}
                    {topeUsd !== null ? ` ${a.pistaTope(fmt.usd(Math.round(topeUsd / 100) * 100))}` : ""}
                  </p>
                  {topeUsd !== null && montoNum > topeUsd ? (
                    <p className="mt-1 text-xs font-medium text-warn">{a.pistaPasa}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="plazo" className="text-sm text-ink-soft">
                    {a.plazo}
                  </label>
                  <input
                    id="plazo"
                    inputMode="numeric"
                    value={plazo}
                    onChange={(e) => setPlazo(e.target.value)}
                    className={campo}
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {PLAZOS.map((d) => (
                      <Sugerencia key={d} activa={numero(plazo) === d} onClick={() => setPlazo(String(d))}>
                        {a.dias(d)}
                      </Sugerencia>
                    ))}
                  </div>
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
          )}
        </Superficie>

        {/* 3. The decision */}
        <Superficie
          tono={trabajando || respuesta ? "normal" : "tenue"}
          aria-labelledby="p3"
          aria-live="polite"
        >
          <Paso n={3} id="p3" titulo={a.paso[2]} hecho={Boolean(respuesta)} />
          <div className={trabajando ? "mt-3" : undefined}>
            <Progreso clave="agente" activa={trabajando} />
          </div>
          {trabajando ? null : respuesta ? (
            <div className="mt-3 space-y-4">
              {respuesta.decisiones.length === 0 ? (
                <p className="text-sm text-ink-soft">{a.sinDecision}</p>
              ) : (
                <ul className="space-y-3">
                  {respuesta.decisiones.map((d, i) => (
                    <li key={i}>
                      <DecisionCard decision={d} tema={estado?.tema} plazoDias={respuesta.plazo} />
                    </li>
                  ))}
                </ul>
              )}
              {respuesta.decisiones.length > 0 ? (
                <p className="rounded-xl border border-line bg-wash px-4 py-3 text-sm">
                  <span className="font-semibold">{a.ahora.titulo} </span>
                  {pideFirma ? a.ahora.firma : otorgado ? a.ahora.abierto : a.ahora.nada}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-3">
                {pideFirma ? (
                  <LinkButton href="/today#firmas" variant="primary">
                    {a.irFirmar}
                  </LinkButton>
                ) : otorgado ? (
                  <LinkButton href="/credits" variant="primary">
                    {a.verCreditos}
                  </LinkButton>
                ) : null}
                <Button variant={pideFirma || otorgado ? "outline" : "primary"} onClick={otro}>
                  {a.otro}
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">{a.esperando}</p>
          )}
        </Superficie>
      </div>
    </>
  );
}

function Paso({ n, id, titulo, hecho }: { n: number; id: string; titulo: string; hecho: boolean }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-base font-semibold">
      <span
        className={cn(
          "grid size-6 place-items-center rounded-full font-mono text-xs",
          hecho ? "bg-ok/15 text-ok" : "bg-accent text-canvas",
        )}
      >
        {n}
      </span>
      {titulo}
    </h2>
  );
}

function Fila({ e, v, o }: { e: string; v: React.ReactNode; o: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line py-1.5">
      <dt className="text-ink-soft">{e}</dt>
      <dd className="flex items-baseline gap-2 text-right">
        <span>{v}</span>
        <span className="etiqueta text-[9px] text-ink-soft/70">{o}</span>
      </dd>
    </div>
  );
}
