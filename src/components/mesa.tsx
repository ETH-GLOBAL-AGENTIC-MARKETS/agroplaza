"use client";

import { useEffect, useState } from "react";
import { ErrorApi, enviar, iniciarSesion, textoApi } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { buscarMesa, fijarMesa, useMesa, verMuestra, type MesaInfo } from "@/lib/mesa";
import { ErrorBilletera, conectar, firmarMensaje } from "@/lib/wallet";
import { useTextoError } from "./billetera";
import { Aviso, Esqueleto, TarjetasEsqueleto } from "./panel";
import { Progreso } from "./progreso";
import { Button, PageHeader } from "./ui";

/** One line at the top while the panel shows the sample desk. */
export function AvisoMuestra() {
  const { t } = useT();
  const { modo, cuenta, falloBusqueda, reintentar } = useMesa();
  const textoError = useTextoError();
  const [error, setError] = useState<string | null>(null);
  if (modo !== "muestra") return null;

  async function alConectar() {
    setError(null);
    try {
      await conectar();
    } catch (falla) {
      setError(textoError(falla));
    }
  }

  return (
    <div className="mb-13 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-accent/12 px-4 py-3 text-sm text-warn">
      <span>{falloBusqueda ? t.mesa.falloBusqueda : t.mesa.muestra}</span>
      {falloBusqueda ? (
        <Button variant="quiet" className="min-h-9" onClick={() => void reintentar()}>
          {t.comun.reintentar}
        </Button>
      ) : !cuenta ? (
        <Button variant="outline" className="min-h-9" onClick={() => void alConectar()}>
          {t.billetera.conectar}
        </Button>
      ) : null}
      {error ? <Aviso>{error}</Aviso> : null}
    </div>
  );
}

/** The wallet is connected and has no desk yet: explain, and open one on request. */
export function AbrirMesa() {
  const { t } = useT();
  const { cuenta } = useMesa();
  const textoError = useTextoError();
  const [fase, setFase] = useState<"quieto" | "firmando" | "abriendo">("quieto");
  const [error, setError] = useState<string | null>(null);
  const [sinFondos, setSinFondos] = useState(false);
  const m = t.mesa;

  async function abrir() {
    if (!cuenta) return;
    setError(null);
    setSinFondos(false);
    setFase("firmando");
    try {
      await iniciarSesion(cuenta, (mensaje) =>
        firmarMensaje({ proveedor: cuenta, trueque: "" }, mensaje),
      );
      setFase("abriendo");
      const { mesa } = await enviar<{ mesa: MesaInfo }>("/api/desk");
      fijarMesa(cuenta, mesa);
    } catch (falla) {
      if (falla instanceof ErrorBilletera) setError(textoError(falla));
      else if (falla instanceof ErrorApi && falla.estado === 409) await buscarMesa(cuenta);
      else if (falla instanceof ErrorApi && falla.estado === 429) setError(m.ocupada);
      else if (falla instanceof ErrorApi && falla.estado === 503) {
        setSinFondos(true);
        setError(m.sinFondos);
      } else setError(textoApi(falla, t.comun.errorAgente));
    } finally {
      setFase("quieto");
    }
  }

  return (
    <>
      <PageHeader title={m.abrirTitulo}>
        {m.abrirTexto}
      </PageHeader>
      <div className="max-w-xl space-y-5" aria-busy={fase !== "quieto"}>
        <Button variant="primary" onClick={() => void abrir()} disabled={fase !== "quieto"}>
          {fase === "firmando" ? m.firmando : fase === "abriendo" ? m.abriendoCorto : m.abrirBoton}
        </Button>
        <Progreso clave="mesa" activa={fase !== "quieto"} esperandoFirma={fase === "firmando"} />
        {error ? <Aviso>{error}</Aviso> : null}
        {sinFondos && cuenta ? (
          <Button variant="outline" onClick={() => verMuestra(cuenta)}>
            {m.verMuestra}
          </Button>
        ) : null}
      </div>
    </>
  );
}

const corta = (cuenta: string) => `${cuenta.slice(0, 6)}…${cuenta.slice(-4)}`;

/** While the wallet's desk is looked up: the shape of the page, and who it is for. */
export function BuscandoMesa() {
  const { t } = useT();
  const { cuenta, reintentar } = useMesa();
  const [lenta, setLenta] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setLenta(true), 6000);
    return () => clearTimeout(id);
  }, []);
  const m = t.mesa;
  return (
    <div aria-busy="true">
      <div className="mb-5 space-y-2">
        <Esqueleto className="h-8 w-40" />
        <Esqueleto className="h-3 w-72 max-w-full" />
      </div>
      <div role="status" className="mb-4 flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
        <span className="relative grid size-8 place-items-center" aria-hidden>
          <span className="absolute size-8 animate-ping rounded-full bg-accent/25 motion-reduce:animate-none" />
          <span className="size-3 rounded-full bg-accent" />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-semibold">{m.buscandoEn(cuenta ? corta(cuenta) : "")}</p>
          {lenta ? (
            <p className="mt-1 text-xs text-ink-soft">
              {m.lenta}{" "}
              <button
                type="button"
                onClick={() => {
                  setLenta(false);
                  void reintentar();
                }}
                className="text-accent underline-offset-4 hover:underline"
              >
                {t.comun.reintentar}
              </button>
            </p>
          ) : null}
        </div>
      </div>
      <TarjetasEsqueleto />
      <div className="mt-4">
        <TarjetasEsqueleto n={2} className="grid gap-3 lg:grid-cols-2" />
      </div>
    </div>
  );
}
