"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { horarios, type ClaveEspera } from "@/lib/espera";
import { useT } from "@/lib/i18n";
import { useFaseFirma } from "@/lib/wallet";
import { cn } from "@/lib/utils";

type Estado = "hecha" | "en-curso" | "pendiente";

function Marca({ estado }: { estado: Estado }) {
  return (
    <span
      className={cn(
        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full",
        estado === "hecha" && "bg-ok/15 text-ok",
        estado === "en-curso" && "bg-accent/15 text-accent",
        estado === "pendiente" && "bg-wash text-ink-soft/50",
      )}
    >
      {estado === "hecha" ? (
        <Check className="size-3.5" aria-hidden />
      ) : estado === "en-curso" ? (
        <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
      ) : (
        <span className="size-1.5 rounded-full bg-current" aria-hidden />
      )}
    </span>
  );
}

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * A long wait made visible: stages with what is happening and where, why it
 * takes time, a running clock and what is usual. Show it while `activa`; when
 * the answer arrives every stage turns done for a moment before it goes.
 * `velocidad` speeds the clock up, for looking at a full run.
 */
export function Progreso({
  clave,
  activa,
  esperandoFirma = false,
  velocidad = 1,
}: {
  clave: ClaveEspera;
  activa: boolean;
  /** The wallet's signature prompt is open: the clock has not started. */
  esperandoFirma?: boolean;
  velocidad?: number;
}) {
  const { t } = useT();
  const e = t.espera;
  const textos = e[clave];
  const horario = horarios[clave];
  const firma = "firma" in textos ? textos.firma : null;

  const [seg, setSeg] = useState(0);
  const [fin, setFin] = useState(false);
  const antes = useRef(false);
  const corre = activa && !esperandoFirma;

  // The clock runs only while the request is out.
  useEffect(() => {
    if (!corre) return;
    const inicio = performance.now();
    const id = setInterval(() => setSeg(((performance.now() - inicio) / 1000) * velocidad), 250);
    return () => {
      clearInterval(id);
      setSeg(0);
    };
  }, [corre, velocidad]);

  // When the answer arrives, show everything done for a moment.
  useEffect(() => {
    if (antes.current && !activa) {
      const a = setTimeout(() => setFin(true), 0);
      const b = setTimeout(() => setFin(false), 900);
      antes.current = activa;
      return () => {
        clearTimeout(a);
        clearTimeout(b);
      };
    }
    antes.current = activa;
  }, [activa]);

  if (!activa && !fin) return null;

  const n = textos.etapas.length;
  const actual = fin
    ? n
    : esperandoFirma
      ? -1
      : Math.max(0, horario.desde.filter((d) => d <= seg).length - 1);
  const lento = corre && seg > horario.limite;

  const filas: { titulo: string; detalle: string; estado: Estado }[] = [];
  if (firma) {
    filas.push({
      titulo: firma.titulo,
      detalle: firma.detalle,
      estado: esperandoFirma ? "en-curso" : "hecha",
    });
  }
  textos.etapas.forEach((x, i) =>
    filas.push({
      titulo: x.titulo,
      detalle: x.detalle,
      estado: i < actual ? "hecha" : i === actual ? "en-curso" : "pendiente",
    }),
  );

  return (
    <div role="status" aria-live="polite" className="space-y-4 rounded-xl bg-wash/50 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="max-w-lg text-sm">{textos.porque}</p>
        {!esperandoFirma ? (
          <p className="text-xs text-ink-soft" aria-hidden>
            <span className="font-mono text-sm text-ink">{reloj(seg)}</span> · {textos.total}
          </p>
        ) : null}
      </div>
      <ol className="space-y-3">
        {filas.map((f) => (
          <li key={f.titulo} className={cn("flex gap-3", f.estado === "pendiente" && "opacity-55")}>
            <Marca estado={f.estado} />
            <div className="min-w-0">
              <p className={cn("text-sm", f.estado === "en-curso" && "font-semibold")}>{f.titulo}</p>
              {f.estado !== "pendiente" ? (
                <p className="text-xs text-ink-soft">{f.detalle}</p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {lento ? <p className="text-sm text-warn">{e.lento}</p> : null}
    </div>
  );
}

/** The two stages of a signed action: the wallet's signature, then the network. */
export function PasoFirma() {
  const { t } = useT();
  const fase = useFaseFirma();
  if (!fase) return null;
  const e = t.espera.firmada;
  const filas: [string, string, Estado][] = [
    [e.firma, e.firmaDetalle, fase === "firma" ? "en-curso" : "hecha"],
    [e.red, e.redDetalle, fase === "red" ? "en-curso" : "pendiente"],
  ];
  return (
    <ol role="status" aria-live="polite" className="mt-3 space-y-2 rounded-xl bg-wash/50 p-3">
      {filas.map(([titulo, detalle, estado]) => (
        <li key={titulo} className={cn("flex gap-3", estado === "pendiente" && "opacity-55")}>
          <Marca estado={estado} />
          <div>
            <p className={cn("text-sm", estado === "en-curso" && "font-semibold")}>{titulo}</p>
            {estado !== "pendiente" ? <p className="text-xs text-ink-soft">{detalle}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
