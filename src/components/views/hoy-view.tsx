"use client";

import Link from "next/link";
import { useState } from "react";
import { EntrarConWallet, PedirBilletera, useFirma, useLlamada } from "@/components/billetera";
import { DecisionCard } from "@/components/decision-card";
import { ListaDecisiones } from "@/components/lista-decisiones";
import {
  Aviso,
  BarraPartes,
  TarjetasEsqueleto,
  Dato,
  Enlace,
  ErrorLectura,
  Vacio,
} from "@/components/panel";
import { PasoFirma, Progreso } from "@/components/progreso";
import { Recorrido } from "@/components/recorrido";
import { Button, LinkButton, PageHeader, SectionTitle, Superficie } from "@/components/ui";
import type { Decision, EstadoChain, Grano, PropuestaChain } from "@/lib/chain/types";
import { enlaces } from "@/lib/config";
import {
  cifras,
  cotizarCesion,
  nombreCliente,
  precioReferencia,
  revisarAhora,
  type RespuestaDecisiones,
  useAhora,
  useDecisiones,
  useEstado,
} from "@/lib/estado";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { aprobar, rechazar } from "@/lib/wallet";

export function HoyView() {
  const { t, fmt } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const { precios } = useMercado();
  const ahora = useAhora();
  const decisiones = useDecisiones();
  const firma = useFirma();
  const a = t.hoy;
  // What the owner just signed: stays on screen after the proposal leaves the pending list.
  const [resuelta, setResuelta] = useState<Resuelta | null>(null);

  const c = estado
    ? cifras(estado, ahora, (g) => precioReferencia(estado, g, precios))
    : null;
  const pendientes = estado?.propuestas.filter((p) => p.estado === "pendiente") ?? [];

  return (
    <>
      <PageHeader title={a.titulo}>{a.sub}</PageHeader>

      {error ? (
        <div className="mb-4">
          <ErrorLectura alReintentar={() => void recargar()} />
        </div>
      ) : null}

      <Recorrido estado={estado} decisiones={decisiones.datos} puede={firma.puede} />

      {resuelta ? (
        <Superficie className="mb-4 border-ok/40">
          <p className="font-semibold">
            {resuelta.accion === "rechazar"
              ? a.hecho.rechazada
              : resuelta.funcion === "abrirPromesa"
                ? a.hecho.credito
                : a.hecho.caja}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            {resuelta.accion === "aprobar" ? (
              <LinkButton
                href={resuelta.funcion === "abrirPromesa" ? "/credits" : "/cash"}
                variant="primary"
              >
                {resuelta.funcion === "abrirPromesa" ? a.hecho.verCredito : a.hecho.verCaja}
              </LinkButton>
            ) : null}
            {resuelta.tx ? <Enlace href={enlaces.tx(resuelta.tx)}>{t.decision.comprobante}</Enlace> : null}
          </div>
        </Superficie>
      ) : null}

      {estado && pendientes.length > 0 ? (
        <section id="firmas" aria-labelledby="firmas-t" className="mb-4 scroll-mt-24">
          <SectionTitle id="firmas-t" className="mb-2">
            {a.firmas}
          </SectionTitle>
          <ul className="space-y-3">
            {pendientes.map((p) => (
              <Firma
                key={p.id}
                propuesta={p}
                estado={estado}
                alTerminar={async (hecho) => {
                  setResuelta(hecho);
                  await recargar(true);
                }}
              />
            ))}
          </ul>
          <PedirBilletera />
        </section>
      ) : null}

      <dl className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Dato
          etiqueta={a.credito}
          valor={c ? fmt.usd(c.enCredito) : "—"}
          nota={c ? a.creditoNota(fmt.usd(c.queda)) : cargando ? t.comun.cargando : undefined}
        >
          {c ? (
            <>
              <BarraPartes
                etiqueta={a.barra(fmt.usd(c.enCredito), fmt.usd(c.enFirma), fmt.usd(c.queda))}
                partes={[
                  { valor: c.enCredito, clase: "bg-brand" },
                  { valor: c.enFirma, clase: "bg-accent" },
                  { valor: c.queda, clase: "bg-ink-soft/30" },
                ]}
              />
              <p className="mt-1.5 text-[11px] text-ink-soft">
                {a.leyenda.usado} · {a.leyenda.firma}
                {c.enFirma > 0 ? ` ${fmt.usd(c.enFirma)}` : ""} · {a.leyenda.libre}
              </p>
            </>
          ) : null}
        </Dato>
        <Dato etiqueta={a.caja} valor={c ? fmt.usd(c.cajaUsd) : "—"} nota={a.cajaNota} />
        <Dato etiqueta={a.grano} valor={c ? fmt.peso(c.granoTotal) : "—"} nota={a.granoNota} />
        <Dato
          etiqueta={a.vencen}
          valor={c && ahora !== null ? `${c.vencen}` : "—"}
          nota={
            c && ahora !== null ? `${a.creditos(c.vencen)} · ${a.vencenNota(c.vencidas)}` : undefined
          }
        />
      </dl>

      <AgenteHizo tema={estado?.tema ?? null} alTerminar={() => recargar(true)} />
    </>
  );
}

/** One proposal waiting for the supplier: what it is, the facts that matter, Approve and Reject. */
interface Resuelta {
  accion: "aprobar" | "rechazar";
  funcion: PropuestaChain["funcion"];
  tx?: string;
}

function Firma({
  propuesta,
  estado,
  alTerminar,
}: {
  propuesta: PropuestaChain;
  estado: EstadoChain;
  alTerminar: (hecho: Resuelta) => Promise<void>;
}) {
  const { t, fmt } = useT();
  const { puede, mesa, textoError } = useFirma();
  const [haciendo, setHaciendo] = useState<"aprobar" | "rechazar" | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const [ver, setVer] = useState(false);
  const ahora = useAhora();
  const a = t.hoy;
  const d = propuesta.detalle;
  const h = a.hechos;

  const credito = typeof d.promesa === "number" ? estado.promesas[d.promesa] : undefined;
  const grano = (g: unknown) => t.granos[g as keyof typeof t.granos] ?? String(g);
  const quien =
    nombreCliente(String(d.cliente ?? credito?.cliente ?? "")) ?? t.comun.fueraDirectorio;
  const g = (d.grano ?? credito?.grano) as Grano | undefined;
  const precio = g ? (estado.precios[g]?.usd ?? 0) : 0;

  // What the supplier is signing, worked out at today's network price.
  const hechos: [string, string][] = [];
  const extra: [string, string][] = [];
  let frase = "";
  if (propuesta.funcion === "abrirPromesa" && g) {
    const monto = Number(d.montoUsd);
    frase = a.frase.abrir(quien, grano(g));
    hechos.push(
      [h.monto, fmt.usd(monto)],
      [
        h.seConvierte,
        precio > 0 ? fmt.peso((monto / precio) * (1 + Number(d.margen))) : a.det.sinPrecio,
      ],
      [h.vence, fmt.fecha(String(d.vence))],
    );
    extra.push(
      [a.det.margen, fmt.porc(Number(d.margen))],
      [a.det.recargoTemprano(Number(d.diasTemprano)), fmt.porc(Number(d.recargoTemprano))],
      [a.det.recargoTardio, fmt.porc(Number(d.recargoTardio))],
      [a.det.umbral, fmt.porc(Number(d.umbral))],
    );
  } else if (propuesta.funcion === "cederPromesa" && credito) {
    frase = a.frase.ceder(quien);
    hechos.push(
      [h.credito, `${quien} · ${grano(credito.grano)}`],
      [h.toneladas, fmt.peso(credito.pendienteToneladas)],
      [h.vence, fmt.fecha(credito.vence)],
    );
    if (precio > 0 && ahora !== null) {
      extra.push([
        h.paga,
        fmt.usd(cotizarCesion(credito, precio, estado.parametros.descuentoAnual, ahora).usd),
      ]);
    }
  } else if (propuesta.funcion === "canjear" && g) {
    frase = a.frase.canjear(fmt.peso(Number(d.toneladas)), grano(g));
    hechos.push([h.grano, grano(g)], [h.toneladas, fmt.peso(Number(d.toneladas))]);
    if (precio > 0) {
      hechos.push([h.dolares, fmt.usd(Number(d.toneladas) * precio)]);
      extra.push([h.precio, fmt.usd(precio)]);
    }
  } else if (propuesta.funcion === "fijarPrecio" && credito) {
    frase = a.frase.fijar(quien, fmt.peso(Number(d.toneladas)));
    hechos.push(
      [h.credito, `${quien} · ${grano(credito.grano)}`],
      [h.toneladas, fmt.peso(Number(d.toneladas))],
      [h.precio, precio > 0 ? fmt.usd(precio) : a.det.sinPrecio],
    );
  }
  if (!frase) frase = propuesta.funcion;

  async function firmar(accion: "aprobar" | "rechazar") {
    if (!mesa) return;
    setHaciendo(accion);
    setAviso(null);
    try {
      const tx = await (accion === "aprobar" ? aprobar : rechazar)(mesa, propuesta.id);
      setAviso({ ok: true, texto: accion === "aprobar" ? a.aprobada : a.rechazada, tx });
      await alTerminar({ accion, funcion: propuesta.funcion, tx });
    } catch (falla) {
      setAviso({ ok: false, texto: textoError(falla) });
    } finally {
      setHaciendo(null);
    }
  }

  return (
    <li>
      <Superficie tono="acento">
        <p className="font-semibold leading-snug">{frase}</p>
        <dl className="mt-3 flex flex-wrap gap-2">
          {hechos.map(([e, v]) => (
            <div key={e} className="rounded-xl bg-wash px-3 py-1.5">
              <dt className="text-[11px] text-ink-soft">{e}</dt>
              <dd className="font-mono text-sm">{v}</dd>
            </div>
          ))}
        </dl>

        {(
          <div className="mt-3">
            <button
              type="button"
              aria-expanded={ver}
              onClick={() => setVer(!ver)}
              className="text-xs text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
            >
              {ver ? a.ocultar : a.verCondiciones}
            </button>
            {ver ? (
              <div className="mt-2 space-y-2">
                <p className="text-sm">
                  <span className="text-ink-soft">{a.porque}: </span>
                  {a.porqueTexto(fmt.peso(estado.parametros.topeAgenteToneladas))}
                </p>
                <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {extra.map(([e, v]) => (
                    <div key={e} className="flex justify-between gap-4">
                      <dt className="text-ink-soft">{e}</dt>
                      <dd className="text-right font-mono">{v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-xs text-ink-soft">{a.det.aviso}</p>
              </div>
            ) : null}
          </div>
        )}

        <p className="mt-2 font-mono text-[11px] text-ink-soft">{fmt.fechaHora(propuesta.fecha)}</p>

        {puede ? (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              disabled={haciendo !== null}
              onClick={() => void firmar("aprobar")}
            >
              {haciendo === "aprobar" ? a.firmando : a.aprobar}
            </Button>
            <Button
              variant="outline"
              disabled={haciendo !== null}
              onClick={() => void firmar("rechazar")}
            >
              {haciendo === "rechazar" ? a.firmando : a.rechazar}
            </Button>
          </div>
        ) : null}
        {haciendo ? <PasoFirma /> : null}
        {aviso ? (
          <div className="mt-3 space-y-2">
            <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
            {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
          </div>
        ) : null}
      </Superficie>
    </li>
  );
}

/** What the agent did: only what did something, and "Revisar ahora" in the header. */
function AgenteHizo({
  tema,
  alTerminar,
}: {
  tema: string | null;
  alTerminar: () => Promise<void>;
}) {
  const { t } = useT();
  const { datos, error, cargando, recargar } = useDecisiones();
  const [nuevas, setNuevas] = useState<Decision[] | null>(null);
  const llamada = useLlamada<RespuestaDecisiones>(async ({ decisiones }) => {
    setNuevas(Array.isArray(decisiones) ? decisiones : []);
    await Promise.all([alTerminar(), recargar(true)]);
  });
  const a = t.hoy;

  return (
    <section id="agente-hizo" aria-labelledby="hizo-t" className="scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <SectionTitle id="hizo-t">{a.agente}</SectionTitle>
        {llamada.puede ? (
          <div className="sm:text-right">
            <Button
              variant="outline"
              disabled={llamada.trabajando}
              onClick={() => {
                setNuevas(null);
                void llamada.correr(revisarAhora);
              }}
            >
              {llamada.trabajando ? a.revisando : a.revisar}
            </Button>
            <p className="mt-1 text-xs text-ink-soft">{a.revisarNota}</p>
          </div>
        ) : null}
      </div>

      {!llamada.puede ? <PedirBilletera /> : null}
      <div className={llamada.trabajando ? "mb-4" : undefined}>
        <Progreso clave="revisar" activa={llamada.trabajando} />
      </div>
      {llamada.necesitaSesion ? (
        <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={llamada.trabajando} />
      ) : null}
      {llamada.error ? (
        <div className="mb-3">
          <Aviso>{llamada.error}</Aviso>
        </div>
      ) : null}

      {nuevas ? (
        <div className="mb-4">
          <p className="mb-2 text-xs font-medium text-ink-soft">{a.revisado}</p>
          {nuevas.length === 0 ? (
            <Vacio>{a.nada}</Vacio>
          ) : (
            <ul className="space-y-3">
              {nuevas.map((d, i) => (
                <li key={i}>
                  <DecisionCard decision={d} tema={tema} completa={false} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {cargando && !datos ? (
        <TarjetasEsqueleto n={2} className="grid gap-3" />
      ) : error && !datos ? (
        <Aviso alReintentar={() => void recargar()}>{t.comun.errorAgente.servidor}</Aviso>
      ) : datos && datos.length === 0 ? (
        <Superficie>
          <Vacio>{a.sinDecisiones}</Vacio>
        </Superficie>
      ) : datos ? (
        <>
          <ListaDecisiones decisiones={datos} tema={tema} limite={5} />
          <Link
            href="/agent"
            className="mt-4 inline-flex min-h-11 items-center text-sm text-accent underline-offset-4 hover:underline"
          >
            {a.verTodas}
          </Link>
        </>
      ) : null}
    </section>
  );
}
