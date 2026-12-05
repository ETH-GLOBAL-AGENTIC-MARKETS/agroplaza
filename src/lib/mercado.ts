"use client";

import { useSyncExternalStore } from "react";
import { mercadoInicial, resumen } from "./precios";
import type { Mercado } from "./types";

let mercado: Mercado = mercadoInicial;
let precios = resumen(mercado);
let pedido = false;
const listeners = new Set<() => void>();

async function actualizar() {
  try {
    const respuesta = await fetch("/api/precios");
    if (!respuesta.ok) return;
    const nuevo = (await respuesta.json()) as Mercado;
    if (!nuevo?.series?.soya?.length) return;
    mercado = nuevo;
    precios = resumen(mercado);
    listeners.forEach((callback) => callback());
  } catch {
    // Offline or blocked: the bundled closes stay on screen.
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  if (!pedido) {
    pedido = true;
    void actualizar();
  }
  return () => {
    listeners.delete(callback);
  };
}

/**
 * Real grain prices. Starts with the closes bundled with the app and
 * replaces them with a fresh series as soon as it arrives.
 */
export function useMercado() {
  const actual = useSyncExternalStore(
    subscribe,
    () => mercado,
    () => mercadoInicial,
  );
  return { mercado: actual, precios: actual === mercado ? precios : resumen(actual) };
}
