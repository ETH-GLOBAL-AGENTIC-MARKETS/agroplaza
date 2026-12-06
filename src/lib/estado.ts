"use client";

import { startTransition, useEffect, useState, useSyncExternalStore } from "react";
import type {
  Decision,
  DecisionRegistrada,
  EstadoChain,
  Grano,
  PromesaChain,
} from "./chain/types";
import { getCliente } from "./clientes";
import { calcularLibro } from "./exposicion";

/**
 * The supplier's book, read from `/api/estado` and refreshed every 15 seconds
 * while any screen is looking at it. After an action, `recargar()` asks for a
 * fresh read that skips the server's short cache.
 */

const CADA = 15_000;

interface Lectura<T> {
  datos: T | null;
  /** Message in plain words when the last read failed. */
  error: string | null;
  cargando: boolean;
}

function crearAlmacen<T>(leer: (fresco: boolean) => Promise<T>) {
  let lectura: Lectura<T> = { datos: null, error: null, cargando: true };
  let reloj: ReturnType<typeof setInterval> | null = null;
  let enCurso: Promise<void> | null = null;
  // Reads are numbered; a response older than the last one applied is dropped.
  let pedidas = 0;
  let aplicada = 0;
  const oyentes = new Set<() => void>();

  const publicar = (siguiente: Lectura<T>) => {
    lectura = siguiente;
    oyentes.forEach((oyente) => oyente());
  };

  function actualizar(fresco = false) {
    if (enCurso && !fresco) return enCurso;
    const numero = ++pedidas;
    const esta: Promise<void> = leer(fresco)
      .then((datos) => {
        if (numero < aplicada) return;
        aplicada = numero;
        publicar({ datos, error: null, cargando: false });
      })
      .catch((falla: unknown) => {
        if (numero < aplicada) return;
        // Keep the last good data on screen when a refresh fails.
        publicar({
          datos: lectura.datos,
          error: falla instanceof Error ? falla.message : "unknown",
          cargando: false,
        });
      })
      .finally(() => {
        if (enCurso === esta) enCurso = null;
      });
    enCurso = esta;
    return esta;
  }

  function subscribe(oyente: () => void) {
    oyentes.add(oyente);
    if (oyentes.size === 1) {
      void actualizar();
      reloj = setInterval(() => void actualizar(), CADA);
    }
    return () => {
      oyentes.delete(oyente);
      if (oyentes.size === 0 && reloj) {
        clearInterval(reloj);
        reloj = null;
      }
    };
  }

  const vacio: Lectura<T> = { datos: null, error: null, cargando: true };
  return { subscribe, actualizar, vacio, actual: () => lectura };
}

function useLectura<T>(almacen: ReturnType<typeof crearAlmacen<T>>) {
  const actual = useSyncExternalStore(
    almacen.subscribe,
    almacen.actual,
    () => almacen.vacio,
  );
  return { ...actual, recargar: (fresco = true) => almacen.actualizar(fresco) };
}

async function pedir<T>(url: string): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(url, { cache: "no-store" });
  } catch {
    throw new Error("red");
  }
  if (!respuesta.ok) throw new Error(`http-${respuesta.status}`);
  return (await respuesta.json()) as T;
}

const almacenEstado = crearAlmacen<EstadoChain>((fresco) =>
  pedir<EstadoChain>(fresco ? "/api/estado?fresco=1" : "/api/estado"),
);

const almacenDecisiones = crearAlmacen<DecisionRegistrada[]>(async () => {
  const { decisiones } = await pedir<{ decisiones: DecisionRegistrada[] }>(
    "/api/agente/decisiones?limite=50",
  );
  return decisiones;
});

/** The book as it stands on the network. */
export const useEstado = () => useLectura(almacenEstado);

/** The agent's decisions, newest first, as read back from the topic. */
export function useDecisiones() {
  const lectura = useLectura(almacenDecisiones);
  const decisiones = lectura.datos
    ? [...lectura.datos].sort((a, b) => b.secuencia - a.secuencia)
    : null;
  return { ...lectura, datos: decisiones };
}

/** Current time in milliseconds. Null on the server and on the first render. */
export function useAhora() {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    const poner = () => startTransition(() => setAhora(Date.now()));
    poner();
    const reloj = setInterval(poner, 60_000);
    return () => clearInterval(reloj);
  }, []);
  return ahora;
}

/** What a call to the agent's routes can fail with. */
export class ErrorApi extends Error {
  constructor(
    readonly clase: "no-existe" | "sesion" | "permiso" | "ocupado" | "servidor" | "red" | "datos",
    readonly detalle?: string,
  ) {
    super(clase);
  }
}

/** POST to one of the agent's routes. A missing or failing route becomes an `ErrorApi`. */
export async function enviar<T>(url: string, cuerpo?: unknown): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi("red");
  }
  if (respuesta.status === 404) throw new ErrorApi("no-existe");
  if (respuesta.status === 401) throw new ErrorApi("sesion");
  if (respuesta.status === 403) throw new ErrorApi("permiso");
  if (!respuesta.ok) {
    let detalle: string | undefined;
    try {
      const json = (await respuesta.json()) as { error?: unknown };
      if (typeof json.error === "string") detalle = json.error;
    } catch {
      // The body was not JSON.
    }
    // Another agent run is in progress: the server's own message says so.
    if (respuesta.status === 429) throw new ErrorApi("ocupado", detalle);
    throw new ErrorApi(respuesta.status >= 500 ? "servidor" : "datos", detalle);
  }
  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new ErrorApi("servidor");
  }
}

/** One plain sentence for a failed call to the agent, from the dictionary's `errorAgente`. */
export function textoApi(falla: unknown, textos: { [clase: string]: string }) {
  if (falla instanceof ErrorApi) {
    const base = textos[falla.clase] ?? textos.servidor;
    if (falla.clase === "ocupado") return falla.detalle ?? base;
    return falla.detalle && falla.clase === "datos" ? `${base} ${falla.detalle}` : base;
  }
  return textos.servidor;
}

/**
 * Open a session: the server gives a text, the supplier's wallet signs it and
 * the server sets a cookie. `firmar` is the wallet's `signMessage`.
 */
export async function iniciarSesion(firmar: (mensaje: string) => Promise<string>) {
  const { mensaje } = await pedir<{ activa: boolean; mensaje: string }>("/api/sesion");
  const firma = await firmar(mensaje);
  await enviar("/api/sesion", { mensaje, firma });
}

export interface RespuestaDecisiones {
  decisiones: Decision[];
}

export const evaluarSolicitud = (cliente: string, montoUsd: number, plazoDias: number) =>
  enviar<RespuestaDecisiones>("/api/agente/solicitudes", { cliente, montoUsd, plazoDias });

export const revisarAhora = () => enviar<RespuestaDecisiones>("/api/agente/tick");

export const registrarEntregaDemo = (cliente: string, toneladas: number) =>
  enviar<{ tx: string }>("/api/demo/entrega", { cliente, toneladas });

// ---- figures worked out from the book

const DIA = 86_400_000;

/** Reference price on the network, or the market's estimate while the agent has not published one. */
export function precioReferencia(
  estado: EstadoChain,
  grano: Grano,
  mercado: { grano: Grano; precio: number }[],
): number {
  return estado.precios[grano]?.usd ?? mercado.find((p) => p.grano === grano)?.precio ?? 0;
}

/** Promises the supplier still holds and that still owe grain. */
export const abiertasDelProveedor = (estado: EstadoChain) =>
  estado.promesas.filter(
    (p) => !p.cedida && p.estado === "vigente" && p.pendienteToneladas > 0,
  );

/** Name of a client from the directory, or null when the client is not in it. */
export const nombreCliente = (id: string | null) => (id ? (getCliente(id)?.nombre ?? null) : null);

export function cifras(
  estado: EstadoChain,
  ahora: number | null,
  precio: (grano: Grano) => number,
) {
  // The same figures the agent enforces: see `exposicion.ts`.
  const libro = calcularLibro(estado, precio);
  const abiertas = abiertasDelProveedor(estado);
  const limite = ahora === null ? null : ahora + 30 * DIA;
  const proximas =
    limite === null ? [] : abiertas.filter((p) => new Date(p.vence).getTime() <= limite);
  return {
    libro,
    enCredito: libro.expuestoUsd,
    enFirma: libro.enFirmaUsd,
    queda: libro.libreUsd,
    cajaUsd: estado.proveedor.cajaUsd,
    granoTotal: Object.values(estado.proveedor.grano).reduce((s, t) => s + t, 0),
    vencen: proximas.length,
    vencidas: abiertas.filter((p) => p.vencida).length,
  };
}

/** What the buyers' fund pays today for a credit: the contract's own formula. */
export function cotizarCesion(
  p: PromesaChain,
  precioUsd: number,
  descuentoAnual: number,
  ahora: number,
) {
  const vence = new Date(p.vence).getTime();
  const dias = vence > ahora ? Math.ceil((vence - ahora) / DIA) : 0;
  const descuento = Math.min(Math.floor(descuentoAnual * 10_000 * dias / 365) / 10_000, 0.5);
  return { usd: p.pendienteToneladas * precioUsd * (1 - descuento), descuento };
}
