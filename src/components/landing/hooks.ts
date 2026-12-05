"use client";

import { useEffect, useState } from "react";

/**
 * Verdadero recién después de montar en el navegador.
 * Antes de eso se muestra la versión estática: el contenido nunca queda
 * oculto esperando una animación.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);
  return mounted;
}

/** Verdadero en pantallas medianas o más grandes. */
export function useMdUp() {
  const [mdUp, setMdUp] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setMdUp(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return mdUp;
}
