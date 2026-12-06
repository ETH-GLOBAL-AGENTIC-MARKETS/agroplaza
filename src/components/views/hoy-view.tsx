"use client";

import Link from "next/link";
import { useState } from "react";
import { DecisionCard } from "@/components/decision-card";
import { EntrarConWallet, PedirBilletera, useFirma, useLlamada } from "@/components/billetera";
import { Recorrido } from "@/components/recorrido";
import { Aviso, Cargando, Dato, Enlace, ErrorLectura, Vacio } from "@/components/panel";
import { Button, PageHeader, SectionTitle } from "@/components/ui";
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
import { proveedor } from "@/lib/proveedor";
import { aprobar, rechazar } from "@/lib/wallet";

export function HoyView() {
  const { t, fmt } = useT();
  const { datos: estado, error, cargando, recargar } = useEstado();
  const { precios } = useMercado();
  const ahora = useAhora();
  const a = t.hoy;
  const decisionesTour = useDecisiones();
  const firma = useFirma();

  const c = estado
    ? cifras(estado, ahora, (g) => precioReferencia(estado, g, precios))
    : null;
  const pendientes = estado?.propuestas.filter((p) => p.estado === "pendiente") ?? [];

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

      <dl className="mb-21 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        <Dato
          etiqueta={a.credito}
          valor={c ? fmt.usd(c.enCredito) : "—"}
          nota={
            c
              ? a.creditoNota(fmt.usd(c.queda), fmt.usd(proveedor.capitalParaCredito)) +
                (c.enFirma > 0 ? ` · ${a.enFirma(fmt.usd(c.enFirma))}` : "")
              : undefined
          }
        />
        <Dato
          etiqueta={a.caja}
          valor={c ? fmt.usd(c.cajaUsd) : "—"}
          nota={a.cajaNota}
        />
        <Dato
          etiqueta={a.grano}
          valor={c ? fmt.peso(c.granoTotal) : "—"}
          nota={a.granoNota}
        />
        <Dato
          etiqueta={a.vencen}
          valor={c && ahora !== null ? `${c.vencen}` : "—"}
          nota={c && ahora !== null ? `${a.creditos(c.vencen)} · ${a.vencenNota(c.vencidas)}` : undefined}
        />
      </dl>

      <section id="firmas" aria-labelledby="firmas-t" className="mb-21 scroll-mt-24">
        <SectionTitle id="firmas-t">{a.firmas}</SectionTitle>
        {cargando && !estado ? (
          <Cargando />
        ) : !estado ? null : pendientes.length === 0 ? (
          <Vacio>{a.sinFirmas}</Vacio>
        ) : (
          <>
            <ul className="mt-3">
              {pendientes.map((p) => (
                <Firma key={p.id} propuesta={p} estado={estado} alTerminar={() => recargar(true)} />
              ))}
            </ul>
            <PedirBilletera />
          </>
        )}
      </section>

      <Recorrido estado={estado} decisiones={decisionesTour.datos} puede={firma.puede} />

      <Revisar alTerminar={() => recargar(true)} />

      <Ultimas tema={estado?.tema ?? null} />
    </>
  );
}

/** One proposal waiting for the supplier, in plain words, with Approve and Reject. */
function Firma({
  propuesta,
  estado,
  alTerminar,
}: {
  propuesta: PropuestaChain;
  estado: EstadoChain;
  alTerminar: () => Promise<void>;
}) {
  const { t, fmt } = useT();
  const { puede, mesa, textoError } = useFirma();
  const [haciendo, setHaciendo] = useState<"aprobar" | "rechazar" | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string; tx?: string } | null>(null);
  const a = t.hoy;
  const d = propuesta.detalle;

  const credito = typeof d.promesa === "number" ? estado.promesas[d.promesa] : undefined;
  const grano = (g: unknown) => t.granos[g as keyof typeof t.granos] ?? String(g);
  const quien =
    nombreCliente(String(d.cliente ?? credito?.cliente ?? "")) ?? t.comun.fueraDirectorio;
  const ahora = useAhora();
  const det = a.det;

  // What the supplier is signing, worked out at today's network price.
  const g = (d.grano ?? credito?.grano) as Grano | undefined;
  const precio = g ? (estado.precios[g]?.usd ?? 0) : 0;
  const filas: [string, string][] = [];
  let frase = "";
  if (propuesta.funcion === "abrirPromesa" && g) {
    const monto = Number(d.montoUsd);
    frase = a.abrir(quien, fmt.usd(monto), grano(g), fmt.fecha(String(d.vence)));
    filas.push([det.cliente, quien], [det.monto, fmt.usd(monto)], [det.grano, grano(g)]);
    filas.push([
      det.toneladas,
      precio > 0 ? fmt.peso((monto / precio) * (1 + Number(d.margen))) : det.sinPrecio,
    ]);
    filas.push(
      [det.margen, fmt.porc(Number(d.margen))],
      [det.recargoTemprano(Number(d.diasTemprano)), fmt.porc(Number(d.recargoTemprano))],
      [det.recargoTardio, fmt.porc(Number(d.recargoTardio))],
      [det.umbral, fmt.porc(Number(d.umbral))],
      [det.vence, fmt.fecha(String(d.vence))],
    );
  } else if (propuesta.funcion === "cederPromesa" && credito) {
    frase = a.ceder(quien);
    filas.push(
      [det.credito, `${quien} · ${grano(credito.grano)}`],
      [det.pendiente, fmt.peso(credito.pendienteToneladas)],
      [det.vence, fmt.fecha(credito.vence)],
    );
    if (precio > 0 && ahora !== null) {
      filas.push([
        det.paga,
        fmt.usd(cotizarCesion(credito, precio, estado.parametros.descuentoAnual, ahora).usd),
      ]);
    }
  } else if (propuesta.funcion === "canjear" && g) {
    frase = a.canjear(fmt.peso(Number(d.toneladas)), grano(g));
    filas.push([det.grano, grano(g)], [det.toneladas, fmt.peso(Number(d.toneladas))]);
    if (precio > 0) {
      filas.push(
        [det.precio, fmt.usd(precio)],
        [det.dolares, fmt.usd(Number(d.toneladas) * precio)],
      );
    }
  } else if (propuesta.funcion === "fijarPrecio" && credito) {
    frase = a.fijar(quien, fmt.peso(Number(d.toneladas)), fmt.usd(precio));
    filas.push(
      [det.credito, `${quien} · ${grano(credito.grano)}`],
      [det.toneladas, fmt.peso(Number(d.toneladas))],
      [det.precio, precio > 0 ? fmt.usd(precio) : det.sinPrecio],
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
      await alTerminar();
    } catch (falla) {
      setAviso({ ok: false, texto: textoError(falla) });
    } finally {
      setHaciendo(null);
    }
  }

  return (
    <li className="border-t border-line py-5 last:border-b">
      <p className="font-semibold">{frase}</p>
      <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="flex justify-between gap-4 border-t border-line pt-2">
            <dt className="text-ink-soft">{etiqueta}</dt>
            <dd className="text-right font-mono">{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-soft">{det.aviso}</p>
      <p className="mt-1 font-mono text-xs text-ink-soft">
        {fmt.fechaHora(propuesta.fecha)} ·{" "}
        {a.porque(fmt.peso(estado.parametros.topeAgenteToneladas))}
      </p>
      {puede ? (
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant="primary"
          disabled={haciendo !== null || propuesta.funcion === "desconocida"}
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
      {aviso ? (
        <div className="mt-3 space-y-2">
          <Aviso tono={aviso.ok ? "ok" : "error"}>{aviso.texto}</Aviso>
          {aviso.tx ? <Enlace href={enlaces.tx(aviso.tx)}>{t.decision.comprobante}</Enlace> : null}
        </div>
      ) : null}
    </li>
  );
}

/** "Review now": the agent goes over prices, credits and due dates. */
function Revisar({ alTerminar }: { alTerminar: () => Promise<void> }) {
  const { t } = useT();
  const { datos: estado } = useEstado();
  const [decisiones, setDecisiones] = useState<Decision[] | null>(null);
  const { recargar } = useDecisiones();
  const llamada = useLlamada<RespuestaDecisiones>(async ({ decisiones }) => {
    setDecisiones(Array.isArray(decisiones) ? decisiones : []);
    await Promise.all([alTerminar(), recargar(true)]);
  });
  const a = t.hoy;
  const { puede } = useFirma();

  if (!puede) {
    return (
      <section aria-label={a.revisar} className="mb-21">
        <PedirBilletera />
      </section>
    );
  }

  return (
    <section aria-label={a.revisar} className="mb-21">
      <div>
        <Button
          variant="primary"
          onClick={() => {
            setDecisiones(null);
            void llamada.correr(revisarAhora);
          }}
          disabled={llamada.trabajando}
        >
          {llamada.trabajando ? a.revisandoCorto : a.revisar}
        </Button>
      </div>
      {llamada.trabajando ? <Cargando texto={a.revisando} /> : null}
      {llamada.necesitaSesion ? (
        <EntrarConWallet entrar={() => void llamada.entrar()} trabajando={llamada.trabajando} />
      ) : null}
      {llamada.error ? (
        <div className="mt-4">
          <Aviso>{llamada.error}</Aviso>
        </div>
      ) : null}
      {decisiones ? (
        <div className="mt-6">
          <p className="etiqueta text-ink-soft">{a.revisado}</p>
          {decisiones.length === 0 ? (
            <Vacio>{a.nada}</Vacio>
          ) : (
            <ul className="mt-3 space-y-8">
              {decisiones.map((d, i) => (
                <li key={i} className="border-t border-line pt-5">
                  <DecisionCard decision={d} tema={estado?.tema} completa={false} />
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}

function Ultimas({ tema }: { tema: string | null }) {
  const { t } = useT();
  const { datos, error, cargando, recargar } = useDecisiones();
  const a = t.hoy;

  return (
    <section aria-labelledby="ultimas">
      <SectionTitle id="ultimas">{a.ultimas}</SectionTitle>
      {cargando && !datos ? (
        <Cargando />
      ) : error && !datos ? (
        <div className="mt-3">
          <Aviso alReintentar={() => void recargar()}>{t.comun.errorAgente.servidor}</Aviso>
        </div>
      ) : datos && datos.length === 0 ? (
        <Vacio>{a.sinDecisiones}</Vacio>
      ) : datos ? (
        <>
          <ul className="mt-3 space-y-8">
            {datos.slice(0, 5).map((d) => (
              <li key={d.secuencia} className="border-t border-line pt-5">
                <DecisionCard decision={d} tema={tema} completa={false} />
              </li>
            ))}
          </ul>
          <Link
            href="/agente"
            className="mt-8 inline-flex min-h-11 items-center text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            {a.verTodas}
          </Link>
        </>
      ) : null}
    </section>
  );
}
