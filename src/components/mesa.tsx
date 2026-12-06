"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { ErrorApi, enviar, iniciarSesion, textoApi } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { buscarMesa, fijarMesa, useMesa, verMuestra, type MesaInfo } from "@/lib/mesa";
import { ErrorBilletera, conectar, firmarMensaje } from "@/lib/wallet";
import { useTextoError } from "./billetera";
import { Aviso } from "./panel";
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
      const { mesa } = await enviar<{ mesa: MesaInfo }>("/api/mesa");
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
      <PageHeader eyebrow={m.eyebrow} title={m.abrirTitulo}>
        {m.abrirTexto}
      </PageHeader>
      <div className="max-w-xl space-y-5" aria-busy={fase !== "quieto"}>
        <Button variant="primary" onClick={() => void abrir()} disabled={fase !== "quieto"}>
          {fase === "firmando" ? m.firmando : fase === "abriendo" ? m.abriendoCorto : m.abrirBoton}
        </Button>
        {fase === "firmando" ? (
          <p role="status" className="text-sm text-ink-soft">
            {m.firmandoNota}
          </p>
        ) : null}
        {fase === "abriendo" ? (
          <p role="status" className="flex items-start gap-2 text-sm text-ink-soft">
            <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden />
            {m.abriendo}
          </p>
        ) : null}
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
