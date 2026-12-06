"use client";

import { useEffect, useState } from "react";
import { AccionFirmada } from "@/components/accion-firmada";
import { PedirBilletera, useFirma } from "@/components/billetera";
import { Aviso, Cargando, Cliente, Dato, ErrorLectura, TarjetasEsqueleto, Vacio, campo } from "@/components/panel";
import { PageHeader, SectionTitle, Superficie } from "@/components/ui";
import { GRANO_DE_ID, LIMITES, type Grano } from "@/lib/chain/types";
import { abiertasDelProveedor, cotizarCesion, useAhora, useEstado } from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { useMarcarAlAbrir } from "@/lib/recorrido";
import { canjear, cederPromesa, retirarTokens, retirarUsd } from "@/lib/wallet";

const numero = (texto: string) => Number(texto.replace(",", "."));

export function CajaView() {
  const alAbrir = useMarcarAlAbrir("caja");
  useEffect(alAbrir, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { t, fmt } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const { puede, mesa } = useFirma();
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
      <PageHeader title={a.titulo}>{a.sub}</PageHeader>

      {error ? (
        <div className="mb-4">
          <ErrorLectura alReintentar={() => void recargar()} />
        </div>
      ) : null}

      {cargando && !estado ? (
        <TarjetasEsqueleto />
      ) : estado ? (
        <>
          {!puede ? <PedirBilletera /> : null}
          <section aria-label={a.titulo} className="mb-8 mt-3 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <TarjetaDolares cajaUsd={estado.proveedor.cajaUsd} alTerminar={() => recargar(true)} />
            {GRANO_DE_ID.map((g) => (
              <TarjetaGrano
                key={g}
                grano={g}
                tenencia={estado.proveedor.grano[g]}
                precio={estado.precios[g]?.usd ?? 0}
                alTerminar={() => recargar(true)}
              />
            ))}
          </section>

          <section aria-labelledby="convertir" className="mb-8">
            <SectionTitle id="convertir">{a.convertir}</SectionTitle>
            <p className="mb-3 mt-1 max-w-2xl text-xs text-ink-soft">{a.convertirNota}</p>
            {ahora === null ? (
              <Cargando />
            ) : cedibles.length === 0 ? (
              <Superficie>
                <Vacio>{a.sinCesion}</Vacio>
              </Superficie>
            ) : (
              <ul className="grid gap-3 lg:grid-cols-2">
                {cedibles.map(({ p, usd, descuento }) => (
                  <li key={p.id}>
                    <Superficie className="h-full">
                      <p className="font-semibold">
                        <Cliente id={p.cliente} />
                      </p>
                      <p className="text-xs text-ink-soft">
                        {t.granos[p.grano]} · {fmt.peso(p.pendienteToneladas)} · {fmt.fecha(p.vence)}
                      </p>
                      <p className="mt-3 text-xs text-ink-soft">{a.paga}</p>
                      <p className="titular text-3xl">{fmt.usd(usd)}</p>
                      <p className="text-xs text-ink-soft">{a.descuento(fmt.porc(descuento))}</p>
                      {usd > fondoLibre ? (
                        <p className="mt-2 text-xs text-warn">{a.fondoCorto}</p>
                      ) : (
                        <AccionFirmada
                          etiqueta={a.vender}
                          resumen={a.confirmCredito(fmt.usd(usd))}
                          firmar={() => cederPromesa(mesa!, p.id)}
                          alTerminar={() => recargar(true)}
                        />
                      )}
                    </Superficie>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="fondo">
            <SectionTitle id="fondo">{a.fondo}</SectionTitle>
            <p className="mb-3 mt-1 text-xs text-ink-soft">{a.fondoNota}</p>
            {estado.fondo.length === 0 ? (
              <Superficie>
                <Vacio>{a.sinFondo}</Vacio>
              </Superficie>
            ) : (
              <dl className="grid grid-cols-2 gap-3 sm:max-w-xl">
                <Dato etiqueta={a.libre} valor={fmt.usd(fondoLibre)} />
                <Dato etiqueta={a.reservado} valor={fmt.usd(fondoReservado)} />
              </dl>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}

function TarjetaDolares({
  cajaUsd,
  alTerminar,
}: {
  cajaUsd: number;
  alTerminar: () => Promise<void>;
}) {
  const { t, fmt } = useT();
  const { mesa, puede } = useFirma();
  const [usd, setUsd] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const a = t.caja;
  const cantidad = numero(usd);
  const valida = cantidad > 0 && cantidad <= cajaUsd;

  return (
    <Dato etiqueta={a.dolares} valor={fmt.usd(cajaUsd)} nota={a.dolaresNota}>
      {puede && cajaUsd > 0 ? (
        <div className="mt-3">
          <label htmlFor="retirar-usd" className="text-xs text-ink-soft">
            {a.cantidadUsd}
          </label>
          <input
            id="retirar-usd"
            inputMode="decimal"
            value={usd}
            onChange={(e) => {
              setUsd(e.target.value);
              setAviso(null);
            }}
            className={campo}
          />
          <AccionFirmada
            etiqueta={a.retirar}
            valida={valida}
            alInvalida={() => setAviso(a.invalido)}
            resumen={a.confirmRetiro(fmt.usd(cantidad))}
            firmar={() => retirarUsd(mesa!, cantidad)}
            alTerminar={async () => {
              setUsd("");
              await alTerminar();
            }}
          />
          {aviso ? (
            <div className="mt-2">
              <Aviso>{aviso}</Aviso>
            </div>
          ) : null}
        </div>
      ) : null}
    </Dato>
  );
}

function TarjetaGrano({
  grano,
  tenencia,
  precio,
  alTerminar,
}: {
  grano: Grano;
  tenencia: number;
  precio: number;
  alTerminar: () => Promise<void>;
}) {
  const { t, fmt } = useT();
  const { mesa, puede } = useFirma();
  const [toneladas, setToneladas] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const a = t.caja;
  const cantidad = numero(toneladas);
  const valida = cantidad > 0 && cantidad <= tenencia;
  const nombre = t.granos[grano];

  return (
    <Dato
      etiqueta={`${a.grano} · ${nombre}`}
      valor={tenencia > 0 ? fmt.peso(tenencia) : "—"}
      nota={tenencia > 0 ? undefined : a.sinGrano}
    >
      {puede && tenencia > 0 ? (
        <div className="mt-3">
          <label htmlFor={`t-${grano}`} className="text-xs text-ink-soft">
            {a.cantidadT}
          </label>
          <input
            id={`t-${grano}`}
            inputMode="decimal"
            value={toneladas}
            onChange={(e) => {
              setToneladas(e.target.value);
              setAviso(null);
            }}
            className={campo}
          />
          <div className="flex flex-wrap gap-x-3">
            <AccionFirmada
              etiqueta={a.venderGrano}
              valida={valida && precio > 0}
              alInvalida={() => setAviso(precio > 0 ? a.invalido : a.sinPrecio)}
              resumen={a.confirmGrano(fmt.peso(cantidad), nombre, fmt.usd(cantidad * precio))}
              firmar={() => canjear(mesa!, grano, cantidad)}
              alTerminar={async () => {
                setToneladas("");
                await alTerminar();
              }}
              esGrano
            />
            <AccionFirmada
              etiqueta={a.retirarTokens}
              valida={valida}
              alInvalida={() => setAviso(a.invalido)}
              resumen={a.confirmTokens(fmt.peso(cantidad), nombre)}
              firmar={() => retirarTokens(mesa!, grano, cantidad)}
              alTerminar={async () => {
                setToneladas("");
                await alTerminar();
              }}
              esGrano
            />
          </div>
          {aviso ? (
            <div className="mt-2">
              <Aviso>{aviso}</Aviso>
            </div>
          ) : null}
        </div>
      ) : null}
    </Dato>
  );
}
