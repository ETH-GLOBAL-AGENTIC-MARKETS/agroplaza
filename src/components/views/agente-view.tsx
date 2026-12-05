"use client";

import { PenLine } from "lucide-react";
import { PriceChart } from "@/components/price-chart";
import { Badge, PageHeader, SectionTitle } from "@/components/ui";
import { RECARGO, comparar, fijaciones, lecturaDeHoy } from "@/lib/agent";
import { getLibro, getPromesas } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { useMercado } from "@/lib/mercado";
import { cn } from "@/lib/utils";

interface Entrada {
  clave: string;
  cuando: string;
  tipo: "cupo" | "fijacion" | "espera" | "recargo" | "precio";
  titulo: string;
  motivo: string;
  firma?: boolean;
}

export function AgenteView() {
  const { t, fmt } = useT();
  const { mercado, precios } = useMercado();
  const libro = getLibro();
  const soya = mercado.series.soya;
  const a = t.agente;

  // Decisions computed from the real price series.
  const hoy = lecturaDeHoy(soya);
  const lectura = (cierre: number, promedio: number) =>
    a.lectura(fmt.usd(cierre), fmt.pct((cierre - promedio) / promedio), fmt.usd(promedio));
  const precioDe = (grano: string) =>
    fmt.usd(precios.find((p) => p.grano === grano)?.precio ?? 0);

  const reales: Entrada[] = [
    {
      clave: "hoy",
      cuando: a.hoy,
      tipo: hoy.fija ? "fijacion" : "espera",
      titulo: hoy.fija ? a.fijaTitulo : a.esperaTitulo,
      motivo: lectura(hoy.chicago, hoy.promedio),
    },
    {
      clave: "precio",
      cuando: a.hoy,
      tipo: "precio",
      titulo: a.precioTitulo,
      motivo: a.precioMotivo(precioDe("soya"), precioDe("maiz"), precioDe("trigo")),
    },
    ...fijaciones(soya)
      .filter((l) => l.indice !== soya.length - 1)
      .reverse()
      .map(
        (l): Entrada => ({
          clave: l.fecha,
          cuando: fmt.fecha(l.fecha),
          tipo: "fijacion",
          titulo: a.fijaTitulo,
          motivo: lectura(l.chicago, l.promedio),
        }),
      ),
  ];

  // Sample entries, tied to the sample accounts.
  const vencida = getPromesas().find((p) => p.estado === "vencida");
  const muestra: Entrada[] = [
    { clave: "cupo", cuando: "", tipo: "cupo", titulo: a.cupoTitulo, motivo: a.cupoMotivo, firma: true },
    ...(vencida
      ? [
          {
            clave: "recargo",
            cuando: "",
            tipo: "recargo" as const,
            titulo: a.recargoTitulo(vencida.id),
            motivo: a.recargoMotivo(
              fmt.ton(vencida.toneladas),
              fmt.ton(Math.round(vencida.toneladas * (1 + RECARGO) * 10) / 10),
              Math.round(RECARGO * 100),
            ),
          },
        ]
      : []),
  ];

  const comparacion = comparar(soya);
  const ingresos = libro.filter((m) => m.monto > 0).reduce((s, m) => s + m.monto, 0);
  const costos = libro.filter((m) => m.monto < 0).reduce((s, m) => s + m.monto, 0);
  const dinero = (valor: number) =>
    `${valor < 0 ? "−" : ""}US$ ${fmt.num(Math.abs(valor))}`;

  return (
    <>
      <PageHeader eyebrow={a.eyebrow} title={a.title}>
        {a.intro}
      </PageHeader>

      <section aria-labelledby="mercado" className="mb-21">
        <SectionTitle id="mercado">{a.mercado}</SectionTitle>
        <PriceChart className="mt-5" />
      </section>

      <div className="grid gap-21 lg:grid-cols-[1.618fr_1fr] lg:gap-13">
        <section aria-labelledby="decisiones">
          <SectionTitle id="decisiones">{a.decisiones}</SectionTitle>
          <p className="mt-5 text-xs text-ink-soft">{a.reales}</p>
          <Lista entradas={reales} />
          <p className="mt-13 text-xs text-ink-soft">{a.muestra}</p>
          <Lista entradas={muestra} />
        </section>

        <div className="space-y-21">
          <section aria-labelledby="comparacion">
            <SectionTitle id="comparacion">{a.comparacion}</SectionTitle>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">{a.comparacionNota}</p>
            {comparacion ? (
              <>
                <div className="mt-5 space-y-4">
                  <Barra
                    etiqueta={a.sinAgente}
                    valor={fmt.usd(comparacion.sinAgente)}
                    ancho={
                      (comparacion.sinAgente /
                        Math.max(comparacion.sinAgente, comparacion.conAgente)) *
                      100
                    }
                  />
                  <Barra
                    etiqueta={a.conAgente(comparacion.tramos)}
                    valor={fmt.usd(comparacion.conAgente)}
                    ancho={
                      (comparacion.conAgente /
                        Math.max(comparacion.sinAgente, comparacion.conAgente)) *
                      100
                    }
                    destacada
                  />
                </div>
                <p className="mt-5 border-t border-line pt-4">
                  <span className="titular text-4xl">
                    {fmt.pct(
                      (comparacion.conAgente - comparacion.sinAgente) /
                        comparacion.sinAgente,
                    )}
                  </span>{" "}
                  <span className="text-sm text-ink-soft">{a.porTonelada}</span>
                </p>
              </>
            ) : (
              <p className="mt-5 border-t border-line pt-4 text-sm text-ink-soft">
                {a.sinDatos}
              </p>
            )}
          </section>

          <section aria-labelledby="libro">
            <SectionTitle id="libro">{a.libro}</SectionTitle>
            <p className="mt-2 text-xs text-ink-soft">{a.muestra}</p>
            <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-line py-4 text-sm">
              <Total etiqueta={a.ingresos} valor={dinero(ingresos)} />
              <Total etiqueta={a.costos} valor={dinero(costos)} />
              <Total etiqueta={a.resultado} valor={dinero(ingresos + costos)} fuerte />
            </dl>
            <ul className="text-sm">
              {libro.map((m, i) => (
                <li key={m.id} className="flex justify-between gap-5 border-t border-line py-3">
                  <div>
                    <p>{t.data.libro[i].concepto}</p>
                    <p className="mt-0.5 font-mono text-xs text-ink-soft">
                      {t.data.libro[i].cuando} · {t.data.libro[i].contraparte}
                    </p>
                  </div>
                  <p className={cn("font-mono", m.monto > 0 ? "text-ok" : "text-ink-soft")}>
                    {m.monto > 0 ? "+" : "−"}
                    {fmt.num(Math.abs(m.monto))}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

function Lista({ entradas }: { entradas: Entrada[] }) {
  const { t } = useT();
  return (
    <ol className="mt-3 space-y-8 border-l border-line pl-5">
      {entradas.map((d) => (
        <li key={d.clave} className="relative">
          <span
            className={cn(
              "absolute top-1.5 -left-[25px] size-2.5 rounded-full",
              d.firma || d.tipo === "recargo" ? "bg-accent" : "bg-brand",
            )}
          />
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-soft">
            {d.cuando ? <span>{d.cuando}</span> : null}
            <Badge>{t.agente.tipos[d.tipo]}</Badge>
            {d.firma ? (
              <Badge tone="warn">
                <PenLine className="size-3" aria-hidden />
                {t.agente.esperaFirma}
              </Badge>
            ) : null}
          </div>
          <p className="mt-2 font-semibold">{d.titulo}</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{d.motivo}</p>
        </li>
      ))}
    </ol>
  );
}

function Barra({
  etiqueta,
  valor,
  ancho,
  destacada,
}: {
  etiqueta: string;
  valor: string;
  ancho: number;
  destacada?: boolean;
}) {
  return (
    <div>
      <div className="flex justify-between gap-3 text-sm">
        <span className="text-ink-soft">{etiqueta}</span>
        <span className="font-mono">{valor}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-wash">
        <div
          className={cn("h-full rounded-full", destacada ? "bg-accent" : "bg-brand/50")}
          style={{ width: `${ancho}%` }}
        />
      </div>
    </div>
  );
}

function Total({
  etiqueta,
  valor,
  fuerte,
}: {
  etiqueta: string;
  valor: string;
  fuerte?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{etiqueta}</dt>
      <dd className={cn("mt-1", fuerte ? "titular text-2xl" : "font-mono")}>{valor}</dd>
    </div>
  );
}
