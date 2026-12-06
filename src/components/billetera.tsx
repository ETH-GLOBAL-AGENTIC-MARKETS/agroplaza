"use client";

import { LogOut, Wallet } from "lucide-react";
import { useRef, useState } from "react";
import { ErrorApi, iniciarSesion, textoApi, useEstado } from "@/lib/estado";
import { enlaces } from "@/lib/config";
import { ofrecerMesa, useMesa } from "@/lib/mesa";
import { useT } from "@/lib/i18n";
import { ErrorBilletera, conectar, desconectar, firmarMensaje, useBilletera } from "@/lib/wallet";
import { Aviso } from "./panel";
import { Button } from "./ui";

const corta = (cuenta: string) => `${cuenta.slice(0, 6)}…${cuenta.slice(-4)}`;

/** One plain sentence for whatever went wrong with the wallet. */
export function useTextoError() {
  const { t } = useT();
  return (falla: unknown) => {
    const e = falla instanceof ErrorBilletera ? falla : new ErrorBilletera("falla");
    switch (e.clase) {
      case "sin-billetera":
        return t.billetera.sinBilletera;
      case "rechazada":
        return t.billetera.rechazada;
      case "cuenta-equivocada":
        return t.billetera.cuentaEquivocada;
      case "red":
        return t.billetera.red;
      default:
        return t.billetera.falla(e.detalle);
    }
  };
}

/** Wallet state for the screens that sign: who is connected and which desk is theirs. */
export function useFirma() {
  const { modo, cuenta, mesa } = useMesa();
  const { conectando } = useBilletera();
  const textoError = useTextoError();
  const [error, setError] = useState<string | null>(null);

  async function conectarYAvisar() {
    setError(null);
    try {
      await conectar();
    } catch (falla) {
      setError(textoError(falla));
    }
  }

  const propia =
    modo === "propia" && mesa !== null && cuenta !== null &&
    mesa.proveedor.toLowerCase() === cuenta.toLowerCase();

  return {
    modo,
    cuenta,
    mesa,
    conectando,
    /** Only on the connected wallet's own desk can the panel sign or command the agent. */
    puede: propia,
    error,
    setError,
    textoError,
    conectar: conectarYAvisar,
  };
}

/** Header chip: connect, or show the connected account and its desk. */
export function BilleteraChip() {
  const { t } = useT();
  const { cuenta, puede, conectando, conectar: alConectar, error } = useFirma();
  const { datos } = useEstado();

  if (!cuenta) {
    return (
      <div className="flex flex-col items-end gap-2">
        <Button
          variant="outline"
          className="min-h-9 px-4 text-xs"
          onClick={alConectar}
          disabled={conectando}
        >
          <Wallet className="size-3.5" aria-hidden />
          {conectando ? t.billetera.conectando : t.billetera.conectar}
        </Button>
        {error ? (
          <div className="fixed top-18 right-5 left-5 z-30 sm:left-auto sm:max-w-sm">
            <Aviso>{error}</Aviso>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <span
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line px-3 text-xs whitespace-nowrap"
      title={cuenta}
    >
      <span className={`size-1.5 rounded-full ${puede ? "bg-ok" : "bg-accent"}`} aria-hidden />
      <span className="font-mono">{corta(cuenta)}</span>
      {puede && datos ? (
        <a
          href={enlaces.contrato(datos.contrato.id)}
          target="_blank"
          rel="noreferrer"
          className="hidden font-mono text-[10px] text-ink-soft underline-offset-4 hover:text-ink hover:underline sm:inline"
        >
          {datos.contrato.id}
        </a>
      ) : null}
      <button
        type="button"
        onClick={() => void desconectar()}
        aria-label={t.billetera.desconectar}
        title={t.billetera.desconectar}
        className="-mr-1 inline-flex size-6 items-center justify-center rounded-full text-ink-soft hover:text-ink"
      >
        <LogOut className="size-3.5" aria-hidden />
      </button>
    </span>
  );
}

/**
 * Replaces any button that signs or commands the agent when the panel is not
 * on the connected wallet's own desk: says why, and offers the next step.
 */
export function PedirBilletera() {
  const { t } = useT();
  const { cuenta, puede, conectando, conectar: alConectar, error } = useFirma();
  if (puede) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
      <span>{cuenta ? t.mesa.otraMesa : t.mesa.invitacion}</span>
      {cuenta ? (
        <Button variant="outline" className="min-h-9" onClick={() => ofrecerMesa(cuenta)}>
          {t.mesa.abrirBoton}
        </Button>
      ) : (
        <Button variant="outline" className="min-h-9" onClick={alConectar} disabled={conectando}>
          {conectando ? t.billetera.conectando : t.billetera.conectar}
        </Button>
      )}
      {error ? <Aviso>{error}</Aviso> : null}
    </div>
  );
}

/**
 * A call to one of the agent's routes. On 401 it asks the supplier to sign in
 * with the wallet and then repeats the same call.
 */
export function useLlamada<T>(alExito?: (resultado: T) => void | Promise<void>) {
  const { t } = useT();
  const firma = useFirma();
  const [trabajando, setTrabajando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [necesitaSesion, setNecesitaSesion] = useState(false);
  const pendiente = useRef<(() => Promise<T>) | null>(null);

  async function correr(accion: () => Promise<T>): Promise<T | undefined> {
    pendiente.current = accion;
    setTrabajando(true);
    setError(null);
    setNecesitaSesion(false);
    try {
      const resultado = await accion();
      pendiente.current = null;
      await alExito?.(resultado);
      // A run that stopped midway still answers 200, with what it did and why it stopped.
      const parcial = (resultado as { error?: unknown } | null)?.error;
      if (typeof parcial === "string") setError(parcial);
      return resultado;
    } catch (falla) {
      if (falla instanceof ErrorApi && falla.clase === "sesion") setNecesitaSesion(true);
      else setError(textoApi(falla, t.comun.errorAgente));
      return undefined;
    } finally {
      setTrabajando(false);
    }
  }

  /** Sign in, then repeat the call that was refused. */
  async function entrar(): Promise<T | undefined> {
    const repetir = pendiente.current;
    if (!firma.cuenta || !repetir) return undefined;
    const mesa = { proveedor: firma.cuenta, trueque: firma.mesa?.trueque ?? "" };
    try {
      await iniciarSesion(firma.cuenta, (mensaje) => firmarMensaje(mesa, mensaje));
    } catch (falla) {
      setError(
        falla instanceof ErrorBilletera ? firma.textoError(falla) : textoApi(falla, t.comun.errorAgente),
      );
      return undefined;
    }
    return correr(repetir);
  }

  return { trabajando, error, necesitaSesion, correr, entrar, puede: firma.puede };
}

/** Shown when the agent asked the supplier to sign in. */
export function EntrarConWallet({
  entrar,
  trabajando,
}: {
  entrar: () => void;
  trabajando: boolean;
}) {
  const { t } = useT();
  const { puede } = useFirma();
  return (
    <div className="mt-4 space-y-3">
      <Aviso>{t.comun.errorAgente.sesion}</Aviso>
      <p className="text-sm text-ink-soft">{t.comun.entrarNota}</p>
      <Button variant="primary" onClick={entrar} disabled={!puede || trabajando}>
        {t.comun.entrar}
      </Button>
      <PedirBilletera />
    </div>
  );
}
