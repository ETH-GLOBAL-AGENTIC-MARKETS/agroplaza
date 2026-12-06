"use client";

/**
 * Which desk is the panel looking at. One place that knows, used by every view.
 *
 * - no wallet: the show desk, read-only;
 * - wallet with no desk: the "open my desk" screen;
 * - wallet with a desk: that desk, and only that desk.
 */
import { useEffect, useSyncExternalStore } from "react";
import { useBilletera } from "./wallet";

/** A supplier's desk, as `/api/mesa` returns it. */
export interface MesaInfo {
  proveedor: string;
  trueque: string;
  tema: string | null;
}

type Busqueda =
  | { estado: "buscando" }
  | { estado: "con-mesa"; mesa: MesaInfo }
  | { estado: "sin-mesa" }
  | { estado: "error" };

const busquedas = new Map<string, Busqueda>();
/** Wallets that chose to look at the sample desk instead of opening one. */
const omitidas = new Set<string>();
const oyentes = new Set<() => void>();
let version = 0;

const clave = (cuenta: string) => cuenta.toLowerCase();

function cambio() {
  version++;
  oyentes.forEach((oyente) => oyente());
}

function poner(cuenta: string, busqueda: Busqueda) {
  busquedas.set(clave(cuenta), busqueda);
  cambio();
}

/** Look up the wallet's desk. Safe to call again to retry. */
export async function buscarMesa(cuenta: string): Promise<void> {
  poner(cuenta, { estado: "buscando" });
  try {
    const respuesta = await fetch(`/api/mesa?cuenta=${encodeURIComponent(cuenta)}`, {
      cache: "no-store",
    });
    if (!respuesta.ok) throw new Error(`http-${respuesta.status}`);
    const { mesa } = (await respuesta.json()) as { mesa: MesaInfo | null };
    poner(cuenta, mesa ? { estado: "con-mesa", mesa } : { estado: "sin-mesa" });
  } catch {
    poner(cuenta, { estado: "error" });
  }
}

/** The desk was just opened (or already existed): use it. */
export function fijarMesa(cuenta: string, mesa: MesaInfo) {
  omitidas.delete(clave(cuenta));
  poner(cuenta, { estado: "con-mesa", mesa });
}

/** Look at the sample desk although the wallet has none. */
export function verMuestra(cuenta: string) {
  omitidas.add(clave(cuenta));
  cambio();
}

/** Stop ignoring the "open my desk" screen for this wallet. */
export function ofrecerMesa(cuenta: string) {
  omitidas.delete(clave(cuenta));
  cambio();
}

function subscribe(oyente: () => void) {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
}

export type ModoMesa =
  /** The show desk, read-only. */
  | "muestra"
  /** Looking up the connected wallet's desk. */
  | "buscando"
  /** Connected, and no desk yet. */
  | "sin-mesa"
  /** The connected wallet's own desk. */
  | "propia";

export function useMesa() {
  const { cuenta } = useBilletera();
  useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );

  const k = cuenta ? clave(cuenta) : null;
  const busqueda = k ? busquedas.get(k) : undefined;

  useEffect(() => {
    if (cuenta && !busquedas.has(clave(cuenta))) void buscarMesa(cuenta);
  }, [cuenta]);

  let modo: ModoMesa = "muestra";
  if (cuenta) {
    if (!busqueda || busqueda.estado === "buscando") modo = "buscando";
    else if (busqueda.estado === "con-mesa") modo = "propia";
    else if (busqueda.estado === "sin-mesa" && !omitidas.has(clave(cuenta))) modo = "sin-mesa";
  }
  const mesa = busqueda?.estado === "con-mesa" ? busqueda.mesa : null;

  return {
    modo,
    cuenta,
    mesa,
    /** The lookup failed (for example the route is not there yet). */
    falloBusqueda: busqueda?.estado === "error",
    /** Key of the data being shown: one per desk, never mixed. */
    clave: modo === "propia" && k ? k : "muestra",
    /** Query string that picks the desk in the read routes. */
    consulta: modo === "propia" && cuenta ? `cuenta=${encodeURIComponent(cuenta)}` : "",
    reintentar: () => (cuenta ? buscarMesa(cuenta) : Promise.resolve()),
  };
}
