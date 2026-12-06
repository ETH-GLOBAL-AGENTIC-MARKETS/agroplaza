"use client";

import { useEffect } from "react";
import { useMarcarAlAbrir } from "@/lib/recorrido";
import { useState } from "react";
import { PedirBilletera, useFirma } from "@/components/billetera";
import {
  Aviso,
  Cargando,
  Cliente,
  Dato,
  Enlace,
  ErrorLectura,
  Vacio,
  campo,
} from "@/components/panel";
import { Button, PageHeader, SectionTitle } from "@/components/ui";
import { GRANO_DE_ID, LIMITES, type Grano } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import {
  abiertasDelProveedor,
  cotizarCesion,
  useAhora,
  useEstado,
} from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { ErrorBilletera, retirarTokens, retirarUsd } from "@/lib/wallet";

const numero = (texto: string) => Number(texto.replace(",", "."));

export function CajaView() {
  const alAbrir = useMarcarAlAbrir("caja");
  useEffect(alAbrir, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { t, fmt } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const ahora = useAhora();
  const a = t.caja;

  const fondoLibre = estado?.fondo.reduce((s, b) => s + b.libreUsd, 0) ?? 0;
  const fondoReservado = estado?.fondo.reduce((s, b) => s + b.reservadoUsd, 0) ?? 0;

  // The contract refuses to sell a credit that is past due or has a price lock,
  // and to quote against a network price older than its validity.
  const vigencia = LIMITES.vigenciaPrecioDias * 86_400_000;
  const cedibles =
    estado && ahora !== null
      ? abiertasDelProveedor(estado)
          .filter((p) => {
            const publicado = estado.precios[p.grano];
            return (
              p.fijadoToneladas === 0 &&
              !p.vencida &&
              new Date(p.vence).getTime() > ahora &&
              publicado !== null &&
              ahora - new Date(publicado.fecha).getTime() <= vigencia
            );
          })
          .map((p) => ({
            p,
            ...cotizarCesion(p, estado.precios[p.grano]?.usd ?? 0, estado.parametros.descuentoAnual, ahora),
          }))
      : [];

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      {error ? (
        <div className="mb-8">
          <ErrorLectura alReintentar={() => void recargar()} />
        </div>
      ) : null}

      {cargando && !estado ? (
        <Cargando />
      ) : estado ? (
        <>
          <section aria-labelledby="tuya" className="mb-21">
            <SectionTitle id="tuya">{a.tuya}</SectionTitle>
            <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4">
              <Dato etiqueta={a.dolares} valor={fmt.usd(estado.proveedor.cajaUsd)} />
              {(Object.keys(estado.proveedor.grano) as Grano[]).map((g) => (
                <Dato
                  key={g}
                  etiqueta={t.granos[g]}
                  valor={
                    estado.proveedor.grano[g] > 0 ? fmt.peso(estado.proveedor.grano[g]) : a.sinGrano
                  }
                />
              ))}
            </dl>
            <Retiros
              cajaUsd={estado.proveedor.cajaUsd}
              grano={estado.proveedor.grano}
              alTerminar={() => recargar(true)}
            />
          </section>

          <section aria-labelledby="fondo" className="mb-21">
            <SectionTitle id="fondo">{a.fondo}</SectionTitle>
            <p className="mt-2 max-w-2xl text-sm text-ink-soft">{a.fondoNota}</p>
            {estado.fondo.length === 0 ? (
              <Vacio>{a.sinFondo}</Vacio>
            ) : (
              <dl className="mt-5 grid grid-cols-2 gap-x-8 gap-y-8 sm:max-w-xl">
                <Dato etiqueta={a.libre} valor={fmt.usd(fondoLibre)} />
                <Dato etiqueta={a.reservado} valor={fmt.usd(fondoReservado)} />
              </dl>
            )}
          </section>

          <section aria-labelledby="cesion">
            <SectionTitle id="cesion">{a.cesion}</SectionTitle>
            <p className="mt-2 max-w-2xl text-sm text-ink-soft">{a.cesionNota}</p>
            {ahora === null ? (
              <Cargando />
            ) : cedibles.length === 0 ? (
              <Vacio>{a.sinCesion}</Vacio>
            ) : (
              <ul className="mt-3">
                {cedibles.map(({ p, usd, descuento }) => (
                  <li
                    key={p.id}
                    className="grid gap-3 border-t border-line py-5 last:border-b sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8"
                  >
                    <div>
                      <p className="font-semibold">
                        <Cliente id={p.cliente} />
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {t.granos[p.grano]} · {fmt.peso(p.pendienteToneladas)} ·{" "}
                        {fmt.fecha(p.vence)}
                      </p>
                      {usd > fondoLibre ? (
                        <p className="mt-1 text-xs text-warn">{a.fondoCorto}</p>
                      ) : null}
                    </div>
                    <div className="sm:text-right">
                      <p className="etiqueta text-ink-soft">{a.paga}</p>
                      <p className="titular mt-1 text-3xl">{fmt.usd(usd)}</p>
                      <p className="mt-1 text-xs text-ink-soft">{a.descuento(fmt.porc(descuento))}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}

/** Withdraw dollars, or grain as tokens, to the supplier's wallet. */
function Retiros({
  cajaUsd,
  grano,
  alTerminar,
}: {
  cajaUsd: number;
  grano: Record<Grano, number>;
  alTerminar: () => Promise<void>;
}) {
  const { t } = useT();
  const { puede, mesa, textoError } = useFirma();
  const [usd, setUsd] = useState("");
  const [cual, setCual] = useState<Grano>("soya");
  const [toneladas, setToneladas] = useState("");
  const [haciendo, setHaciendo] = useState<"usd" | "grano" | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const a = t.caja;

  async function retirar(que: "usd" | "grano") {
    if (!mesa) return;
    const cantidad = numero(que === "usd" ? usd : toneladas);
    const maximo = que === "usd" ? cajaUsd : grano[cual];
    if (!(cantidad > 0) || cantidad > maximo) {
      setAviso({ ok: false, texto: a.invalido });
      return;
    }
    setHaciendo(que);
    setAviso(null);
    try {
      const tx =
        que === "usd"
          ? await retirarUsd(mesa, cantidad)
          : await retirarTokens(mesa, cual, cantidad);
      setAviso({ ok: true, texto: a.hecho, tx });
      if (que === "usd") setUsd("");
      else setToneladas("");
      await alTerminar();
    } catch (falla) {
      const texto = textoError(falla);
      // A token the account has not accepted yet makes the transfer fail.
      const clase = falla instanceof ErrorBilletera ? falla.clase : "";
      setAviso({
        ok: false,
        texto: que === "grano" && clase === "falla" ? `${texto} ${a.asociar}` : texto,
      });
    } finally {
      setHaciendo(null);
    }
  }

  if (!puede) {
    return (
      <div className="mt-13">
        <PedirBilletera />
      </div>
    );
  }

  return (
    <div className="mt-13 grid gap-13 md:grid-cols-2">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void retirar("usd");
        }}
      >
        <p className="etiqueta text-ink-soft">{a.retirarUsd}</p>
        <label htmlFor="retirar-usd" className="mt-3 block text-sm text-ink-soft">
          {a.cantidadUsd}
        </label>
        <input
          id="retirar-usd"
          inputMode="decimal"
          value={usd}
          onChange={(e) => setUsd(e.target.value)}
          className={campo}
        />
        {puede ? (
          <Button type="submit" variant="outline" className="mt-4" disabled={haciendo !== null}>
            {haciendo === "usd" ? a.firmando : a.retirarBoton}
          </Button>
        ) : null}
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void retirar("grano");
        }}
      >
        <p className="etiqueta text-ink-soft">{a.retirarGrano}</p>
        <div className="mt-3 grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="retirar-grano" className="block text-sm text-ink-soft">
              {a.grano}
            </label>
            <select
              id="retirar-grano"
              value={cual}
              onChange={(e) => setCual(e.target.value as Grano)}
              className={campo}
            >
              {GRANO_DE_ID.map((g) => (
                <option key={g} value={g}>
                  {t.granos[g]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="retirar-t" className="block text-sm text-ink-soft">
              {a.cantidadT}
            </label>
            <input
              id="retirar-t"
              inputMode="decimal"
              value={toneladas}
              onChange={(e) => setToneladas(e.target.value)}
              className={campo}
            />
          </div>
        </div>
        {puede ? (
          <Button type="submit" variant="outline" className="mt-4" disabled={haciendo !== null}>
            {haciendo === "grano" ? a.firmando : a.retirarBoton}
          </Button>
        ) : null}
      </form>

      <div className="md:col-span-2">
        <PedirBilletera />
        {aviso ? (
          <div className="mt-3 space-y-2">
            <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
            {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
