"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface Tallo {
  x: number;
  /** 0 = lejos, 1 = cerca. */
  fondo: number;
  alto: number;
  fase: number;
  curva: number;
}

const LEJOS = [96, 122, 62];
const CERCA = [253, 166, 38];

const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Campo de trigo que se mueve con el viento y con el cursor.
 * Canvas 2D sin dependencias. Se pausa fuera de pantalla y queda quieto
 * si la persona pidió menos movimiento.
 */
export function FieldCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const puntero = { x: -9999, y: -9999 };
    let tallos: Tallo[] = [];
    let ancho = 0;
    let alto = 0;
    let tiempo = 0;
    let cuadro = 0;
    let visible = true;

    function armar() {
      const rect = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = rect.width;
      alto = rect.height;
      canvas!.width = Math.round(ancho * dpr);
      canvas!.height = Math.round(alto * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cantidad = Math.round(ancho / (ancho < 768 ? 4.2 : 2.6));
      tallos = Array.from({ length: cantidad }, (_, i) => {
        const fondo = Math.pow(Math.random(), 0.8);
        const x = (i / cantidad) * ancho + (Math.random() - 0.5) * 8;
        // El campo crece hacia la derecha: deja limpio el lado del texto.
        const lado = Math.min(Math.max(x / ancho, 0), 1);
        const crecida = 0.42 + 0.58 * lado * lado * (3 - 2 * lado);
        return {
          x,
          fondo,
          alto:
            alto *
            (0.1 + fondo * 0.3) *
            (0.75 + Math.random() * 0.5) *
            crecida,
          fase: Math.random() * Math.PI * 2,
          curva: 0,
        };
      }).sort((a, b) => a.fondo - b.fondo);
    }

    function dibujar() {
      ctx!.clearRect(0, 0, ancho, alto);

      for (const t of tallos) {
        const rafaga =
          Math.sin(tiempo * 0.9 + t.x * 0.011 + t.fase * 0.25) * 0.55 +
          Math.sin(tiempo * 0.34 + t.x * 0.0035) * 0.9;
        const punta = alto - t.alto;
        const dx = t.x - puntero.x;
        const dist = Math.hypot(dx, punta - puntero.y);
        const empuje =
          dist < 190 ? (1 - dist / 190) * (dx < 0 ? -1 : 1) * 46 * t.fondo : 0;
        const destino = rafaga * (8 + t.fondo * 24) + empuje;
        t.curva += (destino - t.curva) * 0.07;

        const xPunta = t.x + t.curva;
        const r = Math.round(mezclar(LEJOS[0], CERCA[0], t.fondo));
        const g = Math.round(mezclar(LEJOS[1], CERCA[1], t.fondo));
        const b = Math.round(mezclar(LEJOS[2], CERCA[2], t.fondo));
        const alfa = 0.16 + t.fondo * 0.7;

        ctx!.beginPath();
        ctx!.moveTo(t.x, alto);
        ctx!.quadraticCurveTo(t.x, punta + t.alto * 0.42, xPunta, punta);
        ctx!.strokeStyle = `rgba(${r},${g},${b},${alfa})`;
        ctx!.lineWidth = 0.5 + t.fondo * 1.2;
        ctx!.stroke();

        // La espiga.
        ctx!.beginPath();
        ctx!.ellipse(
          xPunta,
          punta,
          0.8 + t.fondo * 1.7,
          3 + t.fondo * 8,
          t.curva * 0.012,
          0,
          Math.PI * 2,
        );
        ctx!.fillStyle = `rgba(${r},${g},${b},${Math.min(alfa + 0.15, 1)})`;
        ctx!.fill();
      }
    }

    function ciclo() {
      if (visible) {
        tiempo += 0.016;
        dibujar();
      }
      cuadro = requestAnimationFrame(ciclo);
    }

    function moverPuntero(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      puntero.x = e.clientX - rect.left;
      puntero.y = e.clientY - rect.top;
    }

    function quitarPuntero() {
      puntero.x = -9999;
      puntero.y = -9999;
    }

    armar();

    if (quieto) {
      // Un cuadro asentado, sin animación.
      for (let i = 0; i < 80; i++) dibujar();
      const alRedimensionar = () => {
        armar();
        for (let i = 0; i < 80; i++) dibujar();
      };
      window.addEventListener("resize", alRedimensionar);
      return () => window.removeEventListener("resize", alRedimensionar);
    }

    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
    });
    observador.observe(canvas);
    window.addEventListener("resize", armar);
    window.addEventListener("pointermove", moverPuntero);
    window.addEventListener("pointerleave", quitarPuntero);
    cuadro = requestAnimationFrame(ciclo);

    return () => {
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      window.removeEventListener("resize", armar);
      window.removeEventListener("pointermove", moverPuntero);
      window.removeEventListener("pointerleave", quitarPuntero);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden className={cn("size-full", className)} />
  );
}
