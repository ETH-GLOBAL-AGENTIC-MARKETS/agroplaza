"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { fijaciones } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { contratos, flete, fuentes, granos, precioLocal } from "@/lib/precios";
import type { Grano } from "@/lib/types";
import { cn } from "@/lib/utils";

const MARGEN = { arriba: 16, derecha: 58, abajo: 28, izquierda: 44 };

/** A round step that gives about five gridlines over a range. */
function paso(rango: number) {
  const bruto = rango / 5;
  const base = Math.pow(10, Math.floor(Math.log10(bruto)));
  const opciones = [1, 2, 5, 10].map((m) => m * base);
  return opciones.find((o) => o >= bruto) ?? opciones[3];
}

/**
 * One year of real grain prices, with the days the agent's rule locks a
 * tranche. Hover or use the arrow keys to read any day; the same numbers are
 * available as a table.
 */
export function PriceChart({ className }: { className?: string }) {
  const { t, fmt } = useT();
  const { mercado } = useMercado();
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(720);
  const [grano, setGrano] = useState<Grano>("soya");
  const [activo, setActivo] = useState<number | null>(null);
  const [tabla, setTabla] = useState(false);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const observador = new ResizeObserver(([entrada]) =>
      setAncho(Math.max(280, Math.round(entrada.contentRect.width))),
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const serie = mercado.series[grano];
  const conFlete = flete[grano] > 0;
  const locks = useMemo(() => fijaciones(serie), [serie]);
  const alto = ancho < 520 ? 230 : 320;
  const anchoPlot = ancho - MARGEN.izquierda - MARGEN.derecha;
  const altoPlot = alto - MARGEN.arriba - MARGEN.abajo;

  const escala = useMemo(() => {
    const valores = serie.flatMap((p) =>
      conFlete ? [p.chicago, precioLocal(grano, p.chicago)] : [p.chicago],
    );
    const salto = paso(Math.max(...valores) - Math.min(...valores));
    const minimo = Math.floor(Math.min(...valores) / salto) * salto;
    const maximo = Math.ceil(Math.max(...valores) / salto) * salto;
    const marcas: number[] = [];
    for (let v = minimo; v <= maximo + 0.001; v += salto) marcas.push(Math.round(v));
    return { minimo, maximo, marcas };
  }, [serie, grano, conFlete]);

  const x = (i: number) =>
    MARGEN.izquierda + (i / Math.max(serie.length - 1, 1)) * anchoPlot;
  const y = (valor: number) =>
    MARGEN.arriba +
    (1 - (valor - escala.minimo) / (escala.maximo - escala.minimo)) * altoPlot;
  const trazo = (valor: (i: number) => number) =>
    serie.map((_, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(valor(i)).toFixed(1)}`).join("");

  /** First trading day of each month, for the date axis. */
  const meses = useMemo(() => {
    const inicios: number[] = [];
    serie.forEach((p, i) => {
      if (i > 0 && p.fecha.slice(0, 7) !== serie[i - 1].fecha.slice(0, 7)) inicios.push(i);
    });
    const cada = ancho < 520 ? 3 : 2;
    return inicios.filter((_, n) => n % cada === 0);
  }, [serie, ancho]);

  const ultimo = serie.length - 1;
  const indice = activo ?? ultimo;
  const punto = serie[indice];
  const lockDelDia = locks.find((l) => l.indice === indice);

  function mover(clienteX: number, rect: DOMRect) {
    const relativo = (clienteX - rect.left - MARGEN.izquierda) / anchoPlot;
    setActivo(Math.min(ultimo, Math.max(0, Math.round(relativo * ultimo))));
  }

  /** Last close of each month, newest first, for the table view. */
  const filas = useMemo(() => {
    const porMes = new Map<string, (typeof serie)[number]>();
    serie.forEach((p) => porMes.set(p.fecha.slice(0, 7), p));
    return [...porMes.values()].reverse();
  }, [serie]);

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t.market.cultivo} className="flex gap-1">
          {granos.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGrano(g);
                setActivo(null);
              }}
              aria-pressed={g === grano}
              className={cn(
                "min-h-11 rounded-full px-4 text-sm font-medium transition-colors duration-200 ease-soft",
                g === grano ? "bg-ink text-canvas" : "text-ink-soft hover:bg-wash hover:text-ink",
              )}
            >
              {t.granos[g]}
            </button>
          ))}
        </div>
        <p className="etiqueta flex items-center gap-2 text-ink-soft">
          <span
            className={cn("size-1.5 rounded-full", mercado.vivo ? "bg-ok" : "bg-ink-soft")}
          />
          {mercado.vivo ? `${t.market.vivo} · ` : ""}
          {t.market.cierre(fmt.fecha(mercado.actualizado))}
        </p>
      </div>

      {/* Legend: a line key per series, names in text colour. */}
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
        {conFlete ? (
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-5 rounded-full bg-serie-local" />
            {t.market.local}
          </li>
        ) : null}
        <li className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded-full bg-serie-chicago" />
          {t.market.chicago}
        </li>
        {locks.length > 0 ? (
          <li className="flex items-center gap-2">
            <span className="size-2.5 rounded-full border-2 border-canvas bg-ink ring-1 ring-ink" />
            {t.market.lock}
          </li>
        ) : null}
      </ul>

      <div ref={caja} className="relative mt-3">
        {tabla ? (
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="etiqueta text-ink-soft">
                  <th scope="col" className="py-2 pr-5 font-normal">
                    {t.market.fecha}
                  </th>
                  <th scope="col" className="py-2 pr-5 text-right font-normal">
                    {t.market.chicago}
                  </th>
                  {conFlete ? (
                    <th scope="col" className="py-2 text-right font-normal">
                      {t.market.local}
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {filas.map((p) => (
                  <tr key={p.fecha} className="border-t border-line">
                    <td className="py-2 pr-5 text-ink-soft">{fmt.fecha(p.fecha)}</td>
                    <td className="py-2 pr-5 text-right font-mono">{fmt.usd(p.chicago)}</td>
                    {conFlete ? (
                      <td className="py-2 text-right font-mono">
                        {fmt.usd(precioLocal(grano, p.chicago))}
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <svg
              width={ancho}
              height={alto}
              role="img"
              aria-label={t.market.aria(t.granos[grano])}
              tabIndex={0}
              className="block touch-none outline-none focus-visible:ring-2 focus-visible:ring-brand"
              onPointerMove={(e) => mover(e.clientX, e.currentTarget.getBoundingClientRect())}
              onPointerDown={(e) => mover(e.clientX, e.currentTarget.getBoundingClientRect())}
              onPointerLeave={() => setActivo(null)}
              onBlur={() => setActivo(null)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                e.preventDefault();
                const delta = e.key === "ArrowLeft" ? -1 : 1;
                setActivo(Math.min(ultimo, Math.max(0, indice + delta)));
              }}
            >
              {/* Grid and value axis */}
              {escala.marcas.map((valor) => (
                <g key={valor}>
                  <line
                    x1={MARGEN.izquierda}
                    x2={ancho - MARGEN.derecha}
                    y1={y(valor)}
                    y2={y(valor)}
                    className="stroke-line"
                    strokeWidth={1}
                  />
                  <text
                    x={MARGEN.izquierda - 8}
                    y={y(valor)}
                    textAnchor="end"
                    dominantBaseline="middle"
                    className="fill-ink-soft font-mono text-[11px]"
                  >
                    {fmt.num(valor)}
                  </text>
                </g>
              ))}

              {/* Date axis */}
              {meses.map((i) => (
                <text
                  key={i}
                  x={x(i)}
                  y={alto - 8}
                  textAnchor="middle"
                  className="fill-ink-soft font-mono text-[11px]"
                >
                  {fmt.mes(serie[i].fecha)}
                </text>
              ))}

              {/* Series */}
              <path
                d={trazo((i) => serie[i].chicago)}
                fill="none"
                className="stroke-serie-chicago"
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {conFlete ? (
                <path
                  d={trazo((i) => precioLocal(grano, serie[i].chicago))}
                  fill="none"
                  className="stroke-serie-local"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ) : null}

              {/* End values, in text colour */}
              <text
                x={x(ultimo) + 8}
                y={y(serie[ultimo].chicago)}
                dominantBaseline="middle"
                className="fill-ink font-mono text-[11px]"
              >
                {fmt.num(Math.round(serie[ultimo].chicago))}
              </text>
              {conFlete ? (
                <text
                  x={x(ultimo) + 8}
                  y={y(precioLocal(grano, serie[ultimo].chicago))}
                  dominantBaseline="middle"
                  className="fill-ink font-mono text-[11px]"
                >
                  {fmt.num(Math.round(precioLocal(grano, serie[ultimo].chicago)))}
                </text>
              ) : null}

              {/* Days the rule locks a tranche */}
              {locks.map((l) => (
                <circle
                  key={l.indice}
                  cx={x(l.indice)}
                  cy={y(conFlete ? precioLocal(grano, l.chicago) : l.chicago)}
                  r={5}
                  className="fill-ink stroke-canvas"
                  strokeWidth={2}
                />
              ))}

              {/* Crosshair */}
              {activo !== null ? (
                <g>
                  <line
                    x1={x(indice)}
                    x2={x(indice)}
                    y1={MARGEN.arriba}
                    y2={alto - MARGEN.abajo}
                    className="stroke-ink-soft"
                    strokeWidth={1}
                  />
                  <circle
                    cx={x(indice)}
                    cy={y(punto.chicago)}
                    r={4}
                    className="fill-serie-chicago stroke-canvas"
                    strokeWidth={2}
                  />
                  {conFlete ? (
                    <circle
                      cx={x(indice)}
                      cy={y(precioLocal(grano, punto.chicago))}
                      r={4}
                      className="fill-serie-local stroke-canvas"
                      strokeWidth={2}
                    />
                  ) : null}
                </g>
              ) : null}
            </svg>

            {/* Readout: every series for that day, value first */}
            {activo !== null ? (
              <div
                className="pointer-events-none absolute top-2 z-10 w-60 rounded-xl border border-line bg-canvas p-3 text-sm shadow-xl shadow-black/50"
                style={{
                  left: Math.min(Math.max(x(indice) - 120, 0), ancho - 240),
                }}
              >
                <p className="font-mono text-xs text-ink-soft">{fmt.fecha(punto.fecha)}</p>
                {conFlete ? (
                  <p className="mt-2 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-xs text-ink-soft">
                      <span className="h-0.5 w-3 rounded-full bg-serie-local" />
                      {t.market.local}
                    </span>
                    <span className="font-mono font-semibold whitespace-nowrap">
                      {fmt.usd(precioLocal(grano, punto.chicago))}
                    </span>
                  </p>
                ) : null}
                <p className="mt-1 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-xs text-ink-soft">
                    <span className="h-0.5 w-3 rounded-full bg-serie-chicago" />
                    {t.market.chicago}
                  </span>
                  <span className="font-mono font-semibold whitespace-nowrap">{fmt.usd(punto.chicago)}</span>
                </p>
                {lockDelDia ? (
                  <p className="mt-2 border-t border-line pt-2 text-xs text-ink">
                    {t.market.lock}
                  </p>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <details className="max-w-2xl text-xs leading-relaxed text-ink-soft">
          <summary className="cursor-pointer select-none py-1.5 underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent">
            {t.market.comoSeCalcula}
          </summary>
          <p>
            {t.market.unidad}. {t.market.fuente}{" "}
            {conFlete ? t.market.flete(flete[grano]) : t.market.sinFlete}
          </p>
          <p className="mt-2">
            {t.market.fuentes}:{" "}
            <a
              href={fuentes.chicago(grano)}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-line underline-offset-4 transition-colors duration-200 ease-soft hover:text-ink"
            >
              {t.market.fuenteChicago(contratos[grano].simbolo)}
            </a>
            {conFlete ? (
              <>
                {" · "}
                <a
                  href={fuentes.flete}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-line underline-offset-4 transition-colors duration-200 ease-soft hover:text-ink"
                >
                  {t.market.fuenteFlete}
                </a>
              </>
            ) : null}
          </p>
        </details>
        <button
          type="button"
          onClick={() => setTabla((v) => !v)}
          className="min-h-11 rounded-full px-3 text-xs text-ink-soft transition-colors duration-200 ease-soft hover:bg-wash hover:text-ink"
        >
          {tabla ? t.market.grafico : t.market.tabla}
        </button>
      </div>
    </div>
  );
}
