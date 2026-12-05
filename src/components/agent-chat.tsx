"use client";

import { ArrowUp, Check, ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { consultarCredito, pedirCupo, type Cupo } from "@/lib/agent";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import type { Productor, Promesa } from "@/lib/types";
import { cn } from "@/lib/utils";
import { CupoDetalle } from "./cupo-detalle";
import { Button } from "./ui";

/** A message keeps its data, not its text, so it follows the language. */
type Mensaje =
  | { id: number; de: "productor"; texto: string }
  | {
      id: number;
      de: "agente";
      clase: "saludo" | "faltan" | "documento" | "documento-invalido" | "sin-respuesta" | "deuda";
    }
  | { id: number; de: "agente"; clase: "cupo"; cupo: Cupo };

/** Shows only the last three digits: the document number is never kept. */
const ocultar = (documento: string) => `••••• ${documento.slice(-3)}`;

/**
 * The producer asks for a credit line. The agent works out the sum, asks for
 * the document number to check the public registry of debts in execution,
 * and answers with the line, or with no line when the registry shows a debt.
 * The check is a sample result today (`consultarCredito`). The number is
 * used once and not stored.
 */
export function AgentChat({
  perfil,
  promesas,
}: {
  perfil: Pick<Productor, "cumplidas">;
  promesas: Promesa[];
}) {
  const { t, fmt } = useT();
  const { precios } = useMercado();
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { id: 0, de: "agente", clase: "saludo" },
  ]);
  const [texto, setTexto] = useState("");
  const [pensando, setPensando] = useState(false);
  const [aceptados, setAceptados] = useState<number[]>([]);
  /** A line already worked out, waiting for the credit check. */
  const [enEspera, setEnEspera] = useState<Cupo | null>(null);
  const fin = useRef<HTMLDivElement>(null);
  const siguienteId = useRef(1);

  useEffect(() => {
    fin.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [mensajes, pensando]);

  async function enviar(contenido: string) {
    const limpio = contenido.trim();
    if (!limpio || pensando) return;

    setTexto("");

    if (enEspera) {
      const documento = limpio.replace(/\D/g, "");
      const valido = documento.length >= 5;
      setMensajes((prev) => [
        ...prev,
        {
          id: siguienteId.current++,
          de: "productor",
          texto: valido ? ocultar(documento) : limpio,
        },
      ]);
      setPensando(true);
      const consulta = valido ? await consultarCredito(documento) : null;
      setMensajes((prev) => [
        ...prev,
        consulta === "limpio"
          ? { id: siguienteId.current++, de: "agente", clase: "cupo", cupo: enEspera }
          : {
              id: siguienteId.current++,
              de: "agente",
              clase:
                consulta === "con-deuda"
                  ? "deuda"
                  : consulta === "sin-respuesta"
                    ? "sin-respuesta"
                    : "documento-invalido",
            },
      ]);
      // A clean answer or a debt closes the request; anything else asks again.
      if (consulta === "limpio" || consulta === "con-deuda") setEnEspera(null);
      setPensando(false);
      return;
    }

    setMensajes((prev) => [
      ...prev,
      { id: siguienteId.current++, de: "productor", texto: limpio },
    ]);
    setPensando(true);

    const respuesta = await pedirCupo(
      limpio,
      perfil,
      promesas,
      (grano) => precios.find((p) => p.grano === grano)?.precio ?? 0,
    );
    setMensajes((prev) => [
      ...prev,
      respuesta.tipo === "cupo"
        ? { id: siguienteId.current++, de: "agente", clase: "documento" }
        : { id: siguienteId.current++, de: "agente", clase: "faltan" },
    ]);
    if (respuesta.tipo === "cupo") setEnEspera(respuesta.cupo);
    setPensando(false);
  }

  function textoDe(m: Mensaje) {
    if (m.de === "productor") return m.texto;
    if (m.clase !== "cupo") {
      if (m.clase === "documento") return t.chat.pideDocumento;
      if (m.clase === "documento-invalido") return t.chat.documentoInvalido;
      if (m.clase === "sin-respuesta") return t.chat.sinRespuesta;
      if (m.clase === "deuda") return t.chat.rechazoDeuda;
      return m.clase === "saludo" ? t.chat.greeting : t.chat.faltan;
    }
    if (m.cupo.bloqueado) return t.chat.bloqueado;
    if (m.cupo.toneladas <= 0) return t.chat.sinCupo;
    return t.chat.respuesta(
      fmt.num(m.cupo.toneladas),
      t.granos[m.cupo.grano].toLowerCase(),
    );
  }

  return (
    <section
      aria-label={t.chat.label}
      className="flex h-[72svh] min-h-112 flex-col overflow-hidden rounded-3xl bg-surface"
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
            <div className="max-w-[92%] space-y-2 sm:max-w-[80%]">
              <p
                className={cn(
                  "w-fit rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.de === "productor"
                    ? "ml-auto rounded-br-md bg-ink text-canvas"
                    : "rounded-bl-md bg-wash text-ink",
                )}
              >
                {textoDe(m)}
              </p>

              {m.de === "agente" && m.clase === "deuda" ? (
                <div className="rounded-2xl border border-line p-4">
                  <p className="flex items-start gap-2 text-sm">
                    <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warn" aria-hidden />
                    <span>
                      <span className="block font-semibold">{t.chat.asfiDeuda}</span>
                      <span className="mt-0.5 block text-xs text-ink-soft">
                        {t.chat.asfiDeudaNota}
                      </span>
                    </span>
                  </p>
                </div>
              ) : null}

              {m.de === "agente" && m.clase === "cupo" && m.cupo.toneladas > 0 ? (
                <div className="rounded-2xl border border-line p-4">
                  <p className="mb-4 flex items-start gap-2 border-b border-line pb-4 text-sm">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok" aria-hidden />
                    <span>
                      <span className="block font-semibold">{t.chat.asfiOk}</span>
                      <span className="mt-0.5 block text-xs text-ink-soft">
                        {t.chat.asfiNota}
                      </span>
                    </span>
                  </p>
                  <p className="etiqueta text-ink-soft">{t.chat.titulo}</p>
                  <div className="mt-2">
                    <CupoDetalle cupo={m.cupo} />
                  </div>
                  <div className="mt-4">
                    {aceptados.includes(m.id) ? (
                      <p className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ok">
                        <Check className="size-4 shrink-0" aria-hidden />
                        {m.cupo.requiereFirma ? t.chat.firma : t.chat.aceptado}
                      </p>
                    ) : (
                      <Button
                        variant="primary"
                        onClick={() => setAceptados((prev) => [...prev, m.id])}
                        className="w-full"
                      >
                        {t.chat.aceptar}
                      </Button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ))}

        {pensando ? (
          <div className="flex justify-start">
            <p className="rounded-2xl rounded-bl-md bg-wash px-4 py-3 text-sm text-ink-soft">
              {enEspera ? t.chat.verificando : t.chat.thinking}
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
          placeholder={enEspera ? t.chat.placeholderDoc : t.chat.placeholder}
          inputMode={enEspera ? "numeric" : "text"}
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
