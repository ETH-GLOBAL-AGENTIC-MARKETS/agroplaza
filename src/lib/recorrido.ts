"use client";

/** Small per-desk record of what was done in this browser, for the guided tour. */
import { useSyncExternalStore } from "react";
import { useMesa } from "./mesa";

export type Marca = "cartera" | "silo" | "caja" | "plegado" | "expandido";
type Registro = Partial<Record<Marca, number>>;

const oyentes = new Set<() => void>();
const llave = (clave: string) => `agroplaza-recorrido:${clave}`;

function leer(clave: string): Registro {
  try {
    return JSON.parse(window.localStorage.getItem(llave(clave)) ?? "{}") as Registro;
  } catch {
    return {};
  }
}

/** Remember that something happened on this desk, now. `plegado` stores 1 or 0. */
export function marcar(clave: string, marca: Marca, valor: number = Date.now()) {
  try {
    window.localStorage.setItem(llave(clave), JSON.stringify({ ...leer(clave), [marca]: valor }));
  } catch {
    // Storage unavailable: the tour just does not remember.
  }
  oyentes.forEach((o) => o());
}

const vacio: Registro = {};
let memo: { clave: string; texto: string; valor: Registro } | null = null;

function instantanea(clave: string): Registro {
  let texto = "";
  try {
    texto = window.localStorage.getItem(llave(clave)) ?? "";
  } catch {}
  if (memo && memo.clave === clave && memo.texto === texto) return memo.valor;
  memo = { clave, texto, valor: texto ? leer(clave) : vacio };
  return memo.valor;
}

function subscribe(o: () => void) {
  oyentes.add(o);
  window.addEventListener("storage", o);
  return () => {
    oyentes.delete(o);
    window.removeEventListener("storage", o);
  };
}

export function useRegistro() {
  const { clave } = useMesa();
  const registro = useSyncExternalStore(
    subscribe,
    () => instantanea(clave),
    () => vacio,
  );
  return { clave, registro };
}

/** Mark a screen as opened on this desk, once it mounts. */
export function useMarcarAlAbrir(marca: "cartera" | "caja") {
  const { clave } = useMesa();
  return () => marcar(clave, marca);
}
