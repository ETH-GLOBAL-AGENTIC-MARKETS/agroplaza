"use client";

import { ArrowUp, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { pedirPropuesta, type Propuesta } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "./ui";

/** A message keeps its data, not its text, so it follows the language. */
type Mensaje =
  | { id: number; de: "productor"; texto: string }
  | { id: number; de: "agente"; clase: "saludo" | "poco" }
  | { id: number; de: "agente"; clase: "propuesta"; propuesta: Propuesta };

export function AgentChat() {
  const { t, fmt } = useT();
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { id: 0, de: "agente", clase: "saludo" },
  ]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [aceptadas, setAceptadas] = useState<number[]>([]);
  const fin = useRef<HTMLDivElement>(null);
  const siguienteId = useRef(1);

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mensajes, pensando]);

  async function enviar(contenido: string) {
    const limpio = contenido.trim();
    if (!limpio || pensando) return;

    setTexto("");
    setMensajes((prev) => [
      ...prev,
      { id: siguienteId.current++, de: "productor", texto: limpio },
    ]);
    setPensando(true);

    const respuesta = await pedirPropuesta(limpio);
    setMensajes((prev) => [
      ...prev,
      respuesta.tipo === "propuesta"
        ? {
            id: siguienteId.current++,
            de: "agente",
            clase: "propuesta",
            propuesta: respuesta.propuesta,
          }
        : { id: siguienteId.current++, de: "agente", clase: "poco" },
    ]);
    setPensando(false);
  }

  function textoDe(m: Mensaje) {
    if (m.de === "productor") return m.texto;
    if (m.clase !== "propuesta") {
      return m.clase === "saludo" ? t.chat.greeting : t.chat.pocoTexto;
    }
    return t.chat.respuesta(
      fmt.num(m.propuesta.toneladas),
      t.granos[m.propuesta.grano].toLowerCase(),
    );
  }

  return (
    <section
      aria-label={t.chat.label}
      className="flex h-[70svh] min-h-112 flex-col overflow-hidden rounded-3xl bg-surface"
    >
      <div className="flex items-center gap-3 border-b border-line px-5 py-3">
        <span className="relative grid size-9 place-items-center rounded-full bg-accent text-sm font-semibold text-canvas">
          A
          <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-surface bg-ok" />
        </span>
        <div>
          <p className="text-sm font-semibold">{t.chat.name}</p>
          <p className="text-xs text-ink-soft">{t.chat.sub}</p>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5" aria-live="polite">
        {mensajes.map((m) => (
          <div
            key={m.id}
            className={cn(
              "flex animate-rise",
              m.de === "productor" ? "justify-end" : "justify-start",
            )}
          >
            <div className="max-w-[88%] space-y-2 sm:max-w-[75%]">
              <p
                className={cn(
                  "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.de === "productor"
                    ? "rounded-br-md bg-ink text-canvas"
                    : "rounded-bl-md bg-wash text-ink",
                )}
              >
                {textoDe(m)}
              </p>

              {m.de === "agente" && m.clase === "propuesta" ? (
                <PropuestaCard
                  propuesta={m.propuesta}
                  aceptada={aceptadas.includes(m.id)}
                  onAceptar={() => setAceptadas((prev) => [...prev, m.id])}
                />
              ) : null}
            </div>
          </div>
        ))}

        {pensando ? (
          <div className="flex justify-start">
            <p className="rounded-2xl rounded-bl-md bg-wash px-4 py-3 text-sm text-ink-soft">
              {t.chat.thinking}
            </p>
          </div>
        ) : null}
        <div ref={fin} />
      </div>

      {mensajes.length === 1 ? (
        <div className="flex gap-2 overflow-x-auto px-5 pb-3">
          {t.chat.sugerencias.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => enviar(s)}
              className="min-h-11 shrink-0 rounded-full border border-line px-4 text-left text-xs text-ink-soft transition-colors duration-200 ease-soft hover:bg-wash hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          enviar(texto);
        }}
        className="flex items-center gap-2 border-t border-line p-3"
      >
        <label htmlFor="mensaje" className="sr-only">
          {t.chat.inputLabel}
        </label>
        <input
          id="mensaje"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={t.chat.placeholder}
          autoComplete="off"
          className="min-h-11 flex-1 rounded-full bg-wash px-4 text-sm outline-none placeholder:text-ink-soft/70 focus-visible:ring-2 focus-visible:ring-brand"
        />
        <button
          type="submit"
          aria-label={t.chat.send}
          disabled={!texto.trim() || pensando}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-canvas transition-[background-color,transform] duration-200 ease-soft hover:bg-ink/85 active:scale-95 disabled:opacity-40"
        >
          <ArrowUp className="size-5" aria-hidden />
        </button>
      </form>
    </section>
  );
}

function PropuestaCard({
  propuesta,
  aceptada,
  onAceptar,
}: {
  propuesta: Propuesta;
  aceptada: boolean;
  onAceptar: () => void;
}) {
  const { t, fmt } = useT();
  const grano = t.granos[propuesta.grano];
  const margen = Math.round(propuesta.margen * 100);

  return (
    <div className="rounded-2xl border border-line p-4">
      <p className="etiqueta text-ink-soft">{t.chat.propuesta}</p>
      <p className="titular mt-2 text-3xl">
        {fmt.ton(propuesta.toneladas)}
        <span className="ml-2 font-sans text-sm font-normal tracking-normal text-ink-soft">
          {t.chat.reservadas(grano.toLowerCase())}
        </span>
      </p>

      <dl className="mt-4 space-y-2 text-sm">
        <Fila etiqueta={t.chat.compra} valor={t.chat.productos[propuesta.producto]} />
        <Fila etiqueta={t.chat.valor} valor={fmt.usd(propuesta.monto)} />
        <Fila
          etiqueta={t.chat.precio}
          valor={`${fmt.usd(propuesta.precio)} / t · ${propuesta.fuente}`}
        />
        <Fila etiqueta={t.chat.margen} valor={`${margen}%`} />
      </dl>

      <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-ink-soft">
        {t.chat.motivo(grano, fmt.usd(propuesta.precio), propuesta.fuente, margen)}
      </p>

      <div className="mt-4">
        {aceptada ? (
          <p className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ok">
            <Check className="size-4 shrink-0" aria-hidden />
            {t.chat.aceptado}
          </p>
        ) : (
          <Button variant="primary" onClick={onAceptar} className="w-full">
            {t.chat.aceptar}
          </Button>
        )}
      </div>
    </div>
  );
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-5">
      <dt className="text-ink-soft">{etiqueta}</dt>
      <dd className="text-right font-medium">{valor}</dd>
    </div>
  );
}
