"use client";

import { Banknote, Wheat, type LucideIcon } from "lucide-react";
import { useRef, useState } from "react";
import { AccionFirmada } from "@/components/accion-firmada";
import { EntrarConWallet, useLlamada } from "@/components/billetera";
import { Aviso, Enlace, Sugerencia, campo } from "@/components/panel";
import { Progreso } from "@/components/progreso";
import { Button } from "@/components/ui";
import type { PromesaChain } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import { registrarEntregaDemo, useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { useMesa } from "@/lib/mesa";
import { marcar } from "@/lib/recorrido";
import { registrarPago, type MesaFirma } from "@/lib/wallet";
import { cn } from "@/lib/utils";

/** Tonnes of this credit that cash can still cover: what is left, less the locked-price part. */
export const cubribleToneladas = (p: PromesaChain) =>
  Math.max(p.pendienteToneladas - p.fijadoToneladas, 0);

type Modo = "efectivo" | "grano";

function Opcion({
  icono: Icono,
  titulo,
  texto,
  activa,
  deshabilitada,
  alElegir,
}: {
  icono: LucideIcon;
  titulo: string;
  texto: string;
  activa: boolean;
  deshabilitada?: boolean;
  alElegir: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      aria-disabled={deshabilitada}
      disabled={deshabilitada}
      onClick={alElegir}
      className={cn(
        "flex items-start gap-3 rounded-xl border p-3 text-left transition-colors duration-200 ease-soft focus-visible:outline-2 focus-visible:outline-accent",
        activa ? "border-accent bg-accent/10" : "border-line hover:border-ink-soft",
        deshabilitada && "cursor-not-allowed opacity-50 hover:border-line",
      )}
    >
      <Icono className="mt-0.5 size-6 shrink-0 text-accent" aria-hidden />
      <span>
        <span className="block text-sm font-semibold">{titulo}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{texto}</span>
      </span>
    </button>
  );
}

/**
 * The client pays the supplier, in cash or in grain. Cash is written down by
 * the owner and signed with the wallet; grain is certified by the silo (the
 * server stands in for it in this demo).
 */
export function PagoRegistro({
  promesa,
  precio,
  mesa,
  razonEfectivo,
  alCerrar,
}: {
  promesa: PromesaChain;
  /** Network reference price of the grain, in dollars per tonne (0 when there is none). */
  precio: number;
  mesa: MesaFirma;
  /** Why cash cannot be recorded on this credit, or null when it can. */
  razonEfectivo: string | null;
  alCerrar: () => void;
}) {
  const { t, fmt } = useT();
  const { recargar } = useEstado();
  const { clave } = useMesa();
  const f = t.creditos.pago;
  const [modo, setModo] = useState<Modo | null>(null);
  const [cantidad, setCantidad] = useState("");
  const [aviso, setAviso] = useState(false);
  const [hecho, setHecho] = useState<{ tx: string; texto: string } | null>(null);
  const ultimo = useRef({ peso: 0, quedaUsd: "" });

  const grano = t.granos[promesa.grano].toLowerCase();
  const numero = Number(cantidad.replace(",", "."));
  const valido = numero > 0;
  const cubrible = cubribleToneladas(promesa);
  const maxUsd = Math.floor(cubrible * precio);

  // What it counts for, both ways, and what would remain.
  const toneladas = modo === "efectivo" ? Math.min(numero / (precio || 1), cubrible) : numero;
  const queda = Math.max(promesa.pendienteToneladas - toneladas, 0);
  const quedaUsd = precio > 0 ? fmt.usd(queda * precio) : fmt.peso(queda);

  const llamada = useLlamada<{ tx: string }>(({ tx }) => {
    marcar(clave, "silo");
    setHecho({ tx, texto: f.exitoGrano(fmt.peso(ultimo.current.peso), ultimo.current.quedaUsd) });
    setCantidad("");
    void recargar(true);
  });

  const elegir = (m: Modo) => {
    setModo(m);
    setCantidad("");
    setAviso(false);
    setHecho(null);
  };

  return (
    <div className="space-y-3 rounded-xl bg-wash/60 p-3">
      <p className="text-xs text-ink-soft">{f.marco}</p>
      <p id={`como-${promesa.id}`} className="text-sm font-semibold">
        {f.pregunta}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`como-${promesa.id}`}
        className="grid gap-2 sm:grid-cols-2"
      >
        <Opcion
          icono={Banknote}
          titulo={f.efectivo.titulo}
          texto={f.efectivo.texto}
          activa={modo === "efectivo"}
          deshabilitada={razonEfectivo !== null}
          alElegir={() => elegir("efectivo")}
        />
        <Opcion
          icono={Wheat}
          titulo={f.grano.titulo}
          texto={f.grano.texto}
          activa={modo === "grano"}
          alElegir={() => elegir("grano")}
        />
      </div>
      {razonEfectivo ? <p className="text-xs text-ink-soft">{razonEfectivo}</p> : null}

      {modo ? (
        <>
          <div>
            <label htmlFor={`pago-${promesa.id}`} className="text-sm text-ink-soft">
              {modo === "efectivo" ? f.montoUsd : f.toneladas}
            </label>
            <input
              id={`pago-${promesa.id}`}
              inputMode="decimal"
              value={cantidad}
              onChange={(e) => {
                setCantidad(e.target.value);
                setAviso(false);
              }}
              className={campo}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {modo === "efectivo" ? (
              <Sugerencia onClick={() => setCantidad(String(maxUsd))}>
                {f.todo(fmt.usd(maxUsd))}
              </Sugerencia>
            ) : (
              <Sugerencia
                onClick={() => setCantidad(String(Math.round(promesa.pendienteToneladas * 100) / 100))}
              >
                {f.todo(fmt.peso(promesa.pendienteToneladas))}
              </Sugerencia>
            )}
          </div>

          {valido ? (
            <p className="text-sm">
              {modo === "efectivo"
                ? f.cuentaUsd(fmt.usd(numero), fmt.peso(toneladas), grano, fmt.peso(queda))
                : precio > 0
                  ? f.cuentaT(fmt.peso(numero), fmt.usd(numero * precio), fmt.peso(queda))
                  : f.cuentaTSinPrecio(fmt.peso(numero), fmt.peso(queda))}
            </p>
          ) : aviso ? (
            <p className="text-sm text-warn">{f.invalido}</p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            {modo === "efectivo" ? (
              <AccionFirmada
                etiqueta={f.boton}
                variante="primary"
                valida={valido}
                alInvalida={() => setAviso(true)}
                resumen={f.confirmarUsd(fmt.usd(numero), fmt.peso(toneladas), fmt.peso(queda))}
                exito={f.exitoUsd(fmt.usd(numero), fmt.peso(toneladas), quedaUsd)}
                firmar={() => registrarPago(mesa, promesa.id, numero)}
                alTerminar={async () => {
                  marcar(clave, "silo");
                  setCantidad("");
                  await recargar(true);
                }}
              />
            ) : (
              <Button
                type="button"
                variant="primary"
                disabled={llamada.trabajando}
                onClick={() => {
                  if (!valido) return setAviso(true);
                  setHecho(null);
                  ultimo.current = { peso: numero, quedaUsd };
                  void llamada.correr(() => registrarEntregaDemo(promesa.cliente!, numero));
                }}
              >
                {llamada.trabajando ? f.registrando : f.enviar}
              </Button>
            )}
            <Button type="button" variant="quiet" className="mt-3" onClick={alCerrar}>
              {f.cancelar}
            </Button>
          </div>

          {modo === "grano" ? (
            <>
              <Progreso clave="entrega" activa={llamada.trabajando} />
              {llamada.necesitaSesion ? (
                <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={llamada.trabajando} />
              ) : null}
              {llamada.error ? <Aviso>{llamada.error}</Aviso> : null}
              {hecho ? (
                <div className="space-y-2">
                  <Aviso tono="ok">{hecho.texto}</Aviso>
                  <Enlace href={enlaces.tx(hecho.tx)}>{t.decision.comprobante}</Enlace>
                </div>
              ) : null}
            </>
          ) : null}
        </>
      ) : (
        <Button type="button" variant="quiet" onClick={alCerrar}>
          {f.cancelar}
        </Button>
      )}
    </div>
  );
}
